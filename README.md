# EZ Move Count

EZ Move Count shows a move number above the move list during a live Chess.com game, a completed game replay, or on the Analysis Board. The display stays fixed while the move list scrolls. It follows the latest move in live games and the viewed position in replays and analysis, and hides when reliable move information is unavailable.

Use the extension's **Show moves** toolbar switch to choose **Number only** (off, the default) or **Number and moves** (on). The choice is saved locally in the browser and applied to open Chess.com tabs.

## Build for review

Install dependencies with `npm ci`. The project uses Extension.js to build browser-specific packages. The Extension.js development tool collects anonymous command telemetry by default. Set `EXTENSION_TELEMETRY_DISABLED=1` to opt out. [Extension.js telemetry documentation](https://github.com/extension-js/extension.js/blob/main/docs/TELEMETRY.md)

### Chrome

1. Run `npm run build`.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Select **Load unpacked** and choose the `dist/chrome` folder inside this project.
4. Reload any Chess.com tab that was already open.

### Firefox

1. Run `npm run build:firefox`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Select **Load Temporary Add-on** and choose `dist/firefox/manifest.json` inside this project.
4. Reload any Chess.com tab that was already open. Firefox removes this temporary add-on when it closes.

## Review the counter

1. Open or start a live game on Chess.com. The counter should show `—` at the starting position, then the current chess move number as moves are played.
2. Look back at an earlier move while the game continues. The counter should keep showing the latest move number.
3. Scroll through the move list and check that the counter stays in place and keeps the same dimensions.
4. Switch away from the Moves tab or turn on Focus Mode. The counter should disappear when the move list is unavailable and return when the list is visible again.
5. Open the Analysis Board. Step through moves and variations and check that the counter follows the viewed position. At the starting position, including before the first move of an imported position, it should show `—`.
6. Turn on **Show moves** in the toolbar popup. Check partial and complete move rows in live play and analysis, including a variation, an imported Black-to-move position, figurine notation, captures, checks and promotions. Reopen the popup and check that the setting persists; check another open Chess.com tab for the same setting.
7. Check that each format keeps its dimensions as moves change and that long move rows fit. Repeat the checks in Chrome and Firefox.

## Development and checks

Run `npm run dev` to start Extension.js in development mode. To choose Firefox, run `npm run dev -- --browser=firefox`. Run `npm test` and `npm run typecheck` for the automated checks.
