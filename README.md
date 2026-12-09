# EZ Move Count

A local browser extension that shows the latest move number above the move list during a live Chess.com game. The counter follows the latest move when you look back and hides when the move list is unavailable.

## Install for development

In Chrome, open `chrome://extensions`, enable Developer mode, select **Load unpacked**, and choose the `extension` directory.

In Firefox, open `about:debugging#/runtime/this-firefox`, select **Load Temporary Add-on**, and choose `extension/manifest.json`. Firefox removes temporary add-ons when it closes.

Reload open Chess.com tabs after installation. The extension processes the rendered move list locally.

## Verify

Run `npm ci`, `npm test`, and `npm run typecheck` from the project directory.
