// 7TV Safari modifies the 7TV content script for Safari startup and per-tab diagnostics.
(() => {
    if (document.getElementById('seventv-extension')) return;

    const marker = document.createElement('script');
    marker.type = 'application/json';
    marker.id = 'seventv-extension';
    marker.setAttribute('extension_origin', browser.runtime.getURL('/'));
    marker.setAttribute('worker_url', browser.runtime.getURL('worker.js'));
    document.head.append(marker);

    browser.runtime.onMessage.addListener(message => {
        if (message !== 'status') return;
        return Promise.resolve({
            stage: marker.dataset.stage || 'Waiting for page script',
            root: Boolean(document.querySelector('#seventv-root')),
            chat: document.querySelectorAll('[class*="seventv-chat"],.seventv-message').length,
            emotes: Array.from(document.images).filter(image =>
                image.naturalWidth > 0 && /7tv\.(app|io)\/emote\//.test(image.currentSrc || image.src)
            ).length
        });
    });

    // Read only the packaged SVG sprites verified by the setup script.
    async function loadEmoji() {
        const container = document.createElement('div');
        container.id = 'seventv-emoji-container';
        container.style.cssText = 'display:none;position:fixed;top:-1px;left:-1px';
        for (let i = 0; i < 11; i++) {
            const sprite = document.createElement('div');
            sprite.id = 'emojis' + i;
            const url = browser.runtime.getURL('assets/emoji/' + sprite.id + '.svg');
            sprite.innerHTML = await (await fetch(url)).text();
            container.appendChild(sprite);
        }
        document.head.appendChild(container);
    }
    setTimeout(() => loadEmoji().catch(console.warn), 1000);
})();
