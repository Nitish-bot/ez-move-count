# EZ Move Count

EZ Move Count shows the latest move number above the move list during a live Chess.com game. The display stays fixed while the move list scrolls. It follows the latest move when you look back and hides when the move list is unavailable.

This first implementation supports the number-only display for live games. The Analysis Board and the option to show both moves are tracked separately.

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

## Development and checks

Run `npm run dev` to start Extension.js in development mode. To choose Firefox, run `npm run dev -- --browser=firefox`. Run `npm test` and `npm run typecheck` for the automated checks.
