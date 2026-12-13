// Exercise the actual r5 bundle in an offline worker with a small Web API adapter.
const assert = require('node:assert/strict');
const { Worker: Thread } = require('node:worker_threads');
const { readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const vm = require('node:vm');
const { test } = require('node:test');

const bundle = readFileSync('Safari/Web/chat.js', 'utf8');
const upstream = JSON.parse(bundle.match(/const ATTACHED_WORKER=(.*);\n/)[1]);
const initializer = bundle.slice(bundle.indexOf('async function ta(n) {'), bundle.indexOf('function ks(n, e) {'));

test('chat runtime matches the verified Safari r5 build', () => {
    const runtime = bundle.slice(bundle.indexOf('\n') + 1);
    assert.equal(createHash('sha256').update(runtime).digest('hex'),
        '29dd65753dda185c8e4f97785e6292f829a2e42ab59c2e9a393946d04c589647');
    const manifest = JSON.parse(readFileSync('Safari/Web/manifest.json', 'utf8'));
    assert.deepEqual(manifest.host_permissions, ['*://*.twitch.tv/*']);
    assert.equal(manifest.content_scripts.find(s => s.world === 'MAIN').run_at, 'document_start');
});

for (const failures of [0, 1, 2, 3]) {
    test('startup with ' + failures + ' failed attempts', {timeout: 12000}, async () => {
        const marker = {dataset: {}};
        const events = [];
        let count = 0;
        class ChatWorker {
            constructor(url) {
                const fail = ++count <= failures;
                fetch(url).then(response => response.text()).then(source => {
                    const adapter = `
                        const {parentPort} = require('node:worker_threads');
                        global.self = global;
                        global.postMessage = (data, ports) => parentPort.postMessage({data, ports}, ports);
                        global.caches = {open: async () => ({})};
                        global.fetch = async () => {throw Error('offline')};
                        // Only the INIT exchange is under test. IndexedDB is unavailable here.
                        process.on('unhandledRejection', () => {});
                    `;
                    this.thread = new Thread(adapter + (fail ? 'throw Error("simulated failure")' : source), {eval: true});
                    this.thread.on('error', error => this.onerror(error));
                    this.thread.on('message', message => this.onmessage(message));
                });
            }
            terminate() { this.thread?.terminate(); }
        }
        const context = {
            document: {
                querySelector: () => marker,
                createElement: () => ({contentWindow: {Worker: ChatWorker}, setAttribute() {}, remove() {}}),
                body: {appendChild() {}}
            },
            pe: {emit: event => events.push(event)}, na() {}, ra() {}, addEventListener() {},
            StartupWorker: ChatWorker, ATTACHED_WORKER: upstream, Or: null,
            Blob, URL, setTimeout, clearTimeout
        };
        const result = await vm.runInNewContext(initializer + '\nta()', context);
        try {
            assert.equal(count, Math.min(3, failures + 1));
            assert.deepEqual(events, failures < 3 ? ['ready'] : []);
            assert.match(marker.dataset.stage, failures < 3 ? /^Worker connected/ : /^Worker error/);
        } finally {
            result?.port.close();
            result?.worker.terminate();
        }
    });
}
