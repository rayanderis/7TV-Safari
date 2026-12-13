# 7TV Safari

Use 7TV emotes in Twitch chat on macOS. 7TV Safari is an unofficial Safari port of [7TV Web Extension 3](https://github.com/SevenTV/Extension). It supports the main channel page and popout chat. Each tab starts its own worker and gets two retries if startup fails.

**[Download source ZIP](https://github.com/rayanderis/7TV-Safari/archive/refs/heads/main.zip)** · [Troubleshooting](#troubleshooting) · [How it works](docs/DEVELOPMENT.md) · [Changes](CHANGELOG.md)

| Release | Upstream version | Scope | Distribution |
| --- | --- | --- | --- |
| r5 | 7TV 3.1.27 | Twitch on macOS | Build locally with Xcode |

## Before you start

- A Mac running macOS 15 or newer with Safari. The original r5 runtime was tested on Apple silicon with macOS 26.5 and Xcode 26.6. Other configurations may vary.
- [Xcode](https://developer.apple.com/xcode/) with its first-launch setup complete. Add your Apple account under **Xcode → Settings → Accounts** and select a team available for Mac development.
- [Node.js](https://nodejs.org/) 20 or newer with npm, plus Python 3.9 or newer.
- [7TV in Chrome](https://chromewebstore.google.com/detail/7tv/ammjkodgmmoknidbanneddgankgfejfh) version **3.1.27**, or a trusted unpacked copy or ZIP of that version with the extension files at its root. Check the version in Chrome’s extension details before installing. A newer release needs an updated adapter and checksum list.

The download contains the Safari code and Xcode project. Setup copies 96 verified extension resources locally. It does not read browsing history, cookies, passwords, or Twitch credentials. Once built, 7TV Safari runs independently of Chrome.

## Install

1. Unzip the download. Open Terminal, type `cd ` with a trailing space, drag the extracted folder into Terminal, and press Return.
2. Run the setup command below. It installs the pinned TypeScript compiler, generates the Safari resources, runs the tests, and opens Xcode.

   ```sh
   bash setup.sh
   ```

   If you have a separate 7TV folder or ZIP, use `bash setup.sh "/path/to/7tv-3.1.27.zip"` instead. The path must point to the upstream extension files, not the 7TV Safari download.

3. In Xcode, select the blue **7TV Safari** project. Under **Targets**, select **7TV Safari**, then **Signing & Capabilities**. Enable automatic signing and choose your team. Repeat for **7TV Safari Extension** with the same team.
4. Select the **7TV Safari** scheme and **My Mac**, then press **Command-B**. Choose **Product → Show Build Folder in Finder** and open the **Release** folder. Copy **7TV Safari.app** to your Applications folder and open it once.
5. In **Safari → Settings → Extensions**, enable **7TV Safari**. Disable any older 7TV ports to avoid duplicate chat instances. Open Twitch, select the extension in Safari’s toolbar, and allow access to **twitch.tv**. Reload any Twitch tabs that were open during installation.

This is a local development build. Keep the app in Applications. Your Apple account and signing credentials stay on your Mac. You may need to rebuild when your signing credentials expire. No pre-signed installer is included.

## Open 7TV Settings on Twitch

On a full Twitch channel page, click the **7TV logo in Twitch’s top navigation bar**, between **Whispers** and **Turbo**. Hover over the logo to see **7TV Settings**. If the changelog opens first, choose a category in the sidebar such as **Chat**, **Highlights**, **Appearance**, or **Backup**.

The 7TV Safari button in Safari’s own toolbar opens the connection and emote counters. Use the in-page logo to customize chat.

## Check the result

Open a live channel first, then its popout chat. Click the 7TV Safari toolbar button in each tab. On a working stream the panel looks like this. Counts change with chat activity.

| Panel | Meaning |
| --- | --- |
| Worker connected | The worker acknowledged startup. |
| 7TV interface mounted | The page has a 7TV interface. |
| Chat elements 711 | The chat renderer has created elements. This is not a message count. |
| Emote images 24 | Images loaded from 7TV’s emote CDN. A quiet chat can show zero. |

Quit and reopen Safari and load a live channel again to check persistence. Xcode can stay closed.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Setup cannot find 7TV | Verify the Chrome extension version or supply a trusted 3.1.27 directory or ZIP explicitly. |
| Unexpected 7TV resource | The files differ from the tested release. Leave the checksum checks enabled and use a matching copy. |
| Signing error | Select the same team on both targets. If you change bundle IDs, the extension ID must be the app ID followed by `.Extension`. |
| No toolbar button | Open the copy in Applications, check Safari’s Extensions settings, then use **View → Customize Toolbar**. |
| Chat stays native | Check the Twitch site permission and disable duplicate 7TV ports. Try a fresh channel tab and check the worker status. |
| A worker error persists | Report the exact panel text, Safari and macOS versions, and whether the failure occurs in a channel or popout. Remove account names, private chat, tokens and cookies from any logs. |

## Privacy and scope

The manifest requests Twitch host access and active-tab access. The extension runs code in Twitch’s page, reads chat content, and contacts upstream emote and event services including 7TV, BetterTTV and FrankerFaceZ. The toolbar reads the current tab’s local status. 7TV Safari adds no analytics or native command interface. The Chrome onboarding wizard and automatic Chrome updates are omitted. Kick, YouTube and iOS are outside this release.

## Credits and license

7TV Web Extension 3 is by SEVENTV SARL and its contributors. 7TV Safari is independent and has no official affiliation with 7TV or Twitch. See [LICENSE.md](LICENSE.md) for Apache 2.0 with the Commons Clause, including the restriction on selling the software, and [NOTICE.md](NOTICE.md) for attribution and changes.
