# Development and verification

## From a clean checkout

Run the following from the repository root on a Mac with Xcode, Node, Python and the supported 7TV release. The last command checks compilation only and produces an unsigned build.

```sh
npm install --ignore-scripts --no-audit --no-fund
npm run setup
npm test
npm run build -- --check
```

To supply an unpacked extension folder, run `npm run setup -- "/path/to/extension"`. To build with a configured development identity, run `TEAM_ID=YOURTEAMID npm run build` with your ten-character team ID. The script verifies the app and nested signature with codesign. If signing fails, configure the targets in Xcode as described in the [installation guide](../README.md).

## Startup sequence

1. The main-world script captures the Worker constructor at document start. It waits for the isolated extension bridge to mark the page ready.
2. The bridge supplies packaged URLs, loads emoji sprites and answers a status request from the toolbar. The page code starts the upstream chat modules once.
3. The worker creates a MessageChannel and sends a port to the page. The page waits for INIT before notifying the chat modules. No null connection message is sent.
4. If startup fails or times out after six seconds, the adapter disposes of the failed worker and retries in a hidden same-origin frame. The third attempt uses a module worker. The popup reports the final error if all attempts fail.

## Tests

The Node tests compare the bundle with the tested r5 runtime after removing its modification notice. They execute its worker initialization with zero through three simulated failures and check that readiness fires exactly once on success. The adapter runs offline and omits real IndexedDB and Safari APIs. It cannot validate live network or browser behavior.

For a browser test, enable the locally signed app, open a live channel, and check that the chat and emote counters update. Open a separate popout and repeat. Close the popout, confirm the main channel still updates, then quit Safari and repeat on first load. Never include session credentials in bug reports.

## Updating upstream

`tools/upstream.json` lists the only upstream resources copied into the generated Web directory. Review upstream changes and the license before changing the version. Recheck module names and the replacement boundaries in `tools/bundle.cjs`, then regenerate the expected hashes from a verified release. Review the generated output and run the browser test before changing the r5 reference hash. Do not commit the generated Web directory, signing identities or Xcode user data.

## Rebuild the Userscripts file

After generating Safari/Web with the pinned 3.1.27 inputs, run `npm run userscript` from the repository root, then `npm test`. The generator checks the r5 runtime and resource hashes. Commit the generated file alongside changes to the generator. A clean rebuild should yield an identical file.

The script runs in the page context at document start to capture Worker. Once a body exists it inserts the style and startup marker. The original r5 code then loads the embedded worker. The offline document tests stub the Twitch application entry point. Simulated dates check the script's own startup logic only. For a release check, disable the native port, verify the in-page settings and emotes in live and popout chat, quit Safari, and repeat after reopening and again the next day.
