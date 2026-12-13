(async () => {
    const output = document.querySelector('p');
    try {
        const [tab] = await browser.tabs.query({active: true, currentWindow: true});
        const status = await browser.tabs.sendMessage(tab.id, 'status');
        output.textContent = [
            status.stage,
            '7TV interface ' + (status.root ? 'mounted' : 'pending'),
            'Chat elements ' + status.chat,
            'Emote images ' + status.emotes
        ].join('\n');
    } catch {
        output.textContent = 'Open Twitch, allow access and reload the tab.';
    }
})();
