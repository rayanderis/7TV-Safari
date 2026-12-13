const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = fs.readFileSync('7TV-Safari.user.js', 'utf8');
const chat = fs.readFileSync('Safari/Web/chat.js','utf8');
const worker = source => source.match(/const ATTACHED_WORKER=(.*);\n/)[1];
const init = source => source.slice(source.indexOf('async function ta(n) {'), source.indexOf('function ks(n, e) {'));
test('standalone build preserves the tested worker and has no extension asset requests', () => {
    new vm.Script(script);
    assert.equal(worker(script), worker(chat));
    assert.equal(init(script), init(chat));
    assert.ok(script.includes('// @inject-into  page'));
    assert.doesNotMatch(script, /~\/picture\/|\/emoji\/emoji.json|\/sound\/ping.ogg|browser\.runtime\.getURL/);
    assert.match(script, /data:audio\/ogg;base64,/);
});

// Keep the bootstrap and r5 observer intact, replacing only the Twitch application entry point.
const entry = "load('./seventv.site.app.3.1.27.js')";
assert.equal(script.split(entry).length, 2);
const bootstrap = new vm.Script(script.replace(entry, 'window.starts++'));
function page(hostname, ready, existing, days = 0) {
    const nodes = new Map();
    if (existing) nodes.set(existing, {});
    const observers = new Set();
    const listeners = [];
    const head = {append(...items) {
        for (const item of items) nodes.set(item.id, item);
        for (const observer of observers) observer.callback();
    }};
    const document = {
        head, body: ready ? {} : null,
        getElementById: id => nodes.get(id),
        createElement: tag => ({tag, dataset:{}, setAttribute(k,v) { this[k] = v; }}),
        addEventListener: (event, fn) => { if(event === 'DOMContentLoaded') listeners.push(fn); }
    };
    const window = {starts:0, addEventListener() {}};
    const ctx = vm.createContext({window, document, location:{protocol:'https:',hostname},
        Date: class extends Date {static now() {return Date.now() + days * 86400000;}},
        MutationObserver: class {
            constructor(fn) {this.callback = fn;}
            observe() {observers.add(this);}
            disconnect() {observers.delete(this);}
        }});
    bootstrap.runInContext(ctx);
    document.body = {};
    listeners.forEach(fn => fn());
    bootstrap.runInContext(ctx);
    return {nodes, starts: window.starts};
}
for (const days of [0, 2, 30]) {
    test('fresh Twitch document on simulated day ' + days + ' starts only once', () => {
        const result = page('www.twitch.tv', days === 2, null, days);
        assert.equal(result.starts, 1);
        assert.equal(result.nodes.get('seventv-extension').type, 'application/json');
        assert.equal(result.nodes.get('seventv-stylesheet').textContent,
            fs.readFileSync('Safari/Web/assets/seventv.style.3.1.27.css','utf8'));
    });
}
test('ignores unrelated hosts and existing 7TV', () => {
    assert.equal(page('nottwitch.tv',true).nodes.size,0);
    assert.equal(page('twitch.tv.example.org',true).nodes.size,0);
    for (const id of ['seventv-extension','seventv-root'])
        assert.equal(page('www.twitch.tv',true,id).starts,0);
});
