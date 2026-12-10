# EZ Move Count

<img src="extension/icons/logo.svg" alt="EZ Move Count logo" width="96">

A tiny browser extension that puts the move count right where you can see it on Chess.com.

I built this after watching GothamChess struggle to show the move count during his recap of the 2026 World Chess Championship. It felt like one of those little problems that deserved a little solution. So, here we are. ♞

## What does it do?

It adds a small counter above the move list on Chess.com. That's it, really.

- In a live game, it follows the latest move, even if you're looking back through the game.
- In a replay or on the Analysis Board, it follows the position you're looking at, including variations.
- Click the extension icon and switch on **Show moves** if you'd like to see the moves too: `24. Bb5 h4` instead of just `24`.
- Your preference is saved in your browser and shared with your open Chess.com tabs.

At the starting position you'll see `—`. If the extension can't reliably find the moves, it hides the counter until it can. Everything runs locally in your browser.

## Give it a try

You'll need [Node.js](https://nodejs.org/) and a desktop browser. Clone this repo, open a terminal in the project folder, and install the dependencies:

```sh
npm ci
```

Then pick your browser:

### Chrome

1. Run `npm run build`.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `dist/chrome` folder in this project.
4. Reload any Chess.com tabs you already had open.

### Firefox

1. Run `npm run build:firefox`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on** and select `dist/firefox/manifest.json` in this project.
4. Reload any Chess.com tabs you already had open. Firefox removes the temporary add-on when it closes, so you'll need to load it again next time.

## Tinkering

This is a hobby project, and you're very welcome to poke around.

```sh
npm run dev          # start the extension in development mode
npm test             # run the tests
npm run typecheck    # check the JavaScript types
```

For Firefox development, run `npm run dev -- --browser=firefox`. The project uses Extension.js, which collects anonymous command telemetry by default. Set `EXTENSION_TELEMETRY_DISABLED=1` to opt out; [their telemetry docs](https://github.com/extension-js/extension.js/blob/main/docs/TELEMETRY.md) have the details.

If you're checking a change by hand, try a live game and an analysis board, flip the **Show moves** switch, and resize the browser or sidebar. The counter should stay in place, fit the available space, and follow the right move. Long notation can wrap on narrow layouts. The [project notes](docs/move-counter.md) have more detail on the intended behavior.

Built for the love of chess and the joy of fixing a tiny annoyance. Not affiliated with Chess.com or GothamChess.
