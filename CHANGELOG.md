# Changes

## r5 · Safari startup and recovery

- Capture the worker constructor at document start and initialize chat when the Safari bridge is ready.
- Wait for the worker's INIT message before reporting that chat is ready. Retry twice in a separate same-origin context if necessary.
- Count loaded emote images using the browser-selected image URL, including images selected through srcset.
- Package a portable Xcode project, derive identifiers from the local development team, and verify input files before building.

The r5 runtime was verified with a live Twitch stream after reopening Safari, a simultaneous popout, and the main stream after the popout closed.

## Earlier prototypes

The first shared-worker build could stall. A dedicated worker restored chat, but sending a null startup message could break listeners. Later revisions moved channel creation into the worker and added bounded startup recovery.
