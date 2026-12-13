// Run after npm run setup. No code is downloaded by the userscript loader.
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const hashes = require('./upstream.json');
function asset(name) {
    const data = fs.readFileSync('Safari/Web/' + name);
    if (createHash('sha256').update(data).digest('hex') !== hashes[name])
        throw Error('Unexpected asset ' + name);
    return data;
}
function replaceOnce(src, from, to) {
    if (src.split(from).length !== 2) throw Error('Unexpected r5 resource reference: ' + from);
    return src.replace(from, () => to);
}
let chat = fs.readFileSync('Safari/Web/chat.js', 'utf8');
if (createHash('sha256').update(chat.slice(chat.indexOf('\n')+1)).digest('hex') !==
    '29dd65753dda185c8e4f97785e6292f829a2e42ab59c2e9a393946d04c589647')
    throw Error('Expected the verified r5 bundle');
chat = replaceOnce(chat, 'await (await fetch(s + "/emoji/emoji.json")).json().catch(() => { })',
    JSON.stringify(JSON.parse(asset('assets/emoji/emoji.json'))));
chat = replaceOnce(chat, 'e + "/sound/ping.ogg"',
    JSON.stringify('data:audio/ogg;base64,' + asset('assets/sound/ping.ogg').toString('base64')));
chat = chat.replace(/<video autoplay muted loop>\s*<source x-src="~\/picture\/[^"]+" \/>\s*<\/video>/g, '')
    .replace(/^!\[.*?\]\(~\/picture\/.*?\)$/gm, '');
const css = asset('assets/seventv.style.3.1.27.css').toString();
const license = fs.readFileSync('LICENSE.md','utf8').replaceAll('*/','* /');
const script = `// ==UserScript==
// @name         7TV Safari
// @namespace    https://github.com/rayanderis/7TV-Safari
// @version      3.1.27.1
// @description  Unofficial 7TV chat and emotes for Twitch on macOS Safari.
// @match        https://twitch.tv/*
// @match        https://*.twitch.tv/*
// @run-at       document-start
// @inject-into  page
// @grant        none
// ==/UserScript==
/*
7TV Web Extension 3 by SEVENTV SARL and contributors.
Modified for Safari with per-tab worker recovery, page bootstrap and embedded resources.
${license}
*/
(() => {
    if (location.protocol !== 'https:' || !/(^|\\.)twitch\\.tv$/i.test(location.hostname)) return;
    const installed = () => document.getElementById('seventv-extension') || document.getElementById('seventv-root');
    if (installed()) return;
    function mount() {
        if (installed()) return;
        const marker = document.createElement('script');
        marker.id = 'seventv-extension';
        marker.type = 'application/json';
        marker.setAttribute('extension_origin', '');
        marker.setAttribute('worker_url', 'embedded:worker');
        const style = document.createElement('style');
        style.id = 'seventv-stylesheet';
        style.textContent = ${JSON.stringify(css)};
        document.head.append(style, marker);
    }
    if (document.head && document.body) mount();
    else document.addEventListener('DOMContentLoaded', mount, {once: true});
    // Capture the page Worker now. The r5 observer waits for mount().
    ${chat}
})();
`;
new (require('node:vm').Script)(script);
fs.writeFileSync('7TV-Safari.user.js', script);
