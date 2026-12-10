# Stationary move counter for Chess.com

## Problem Statement

When someone plays or analyzes a Chess.com game, the move list changes position as the game progresses. Finding the current move number or the moves for that number takes attention away from the board. Players and analysts need a compact, stationary display they can read at a glance.

## Solution

Provide a desktop browser extension for Chrome and Firefox that displays a fixed-size counter above Chess.com's existing move list in active Live Chess and on the Analysis Board. A toolbar dropdown lets people choose between the move number alone and the number with the known moves for that number. The default is the number alone. The counter follows the latest played move in live games and the viewed position in analysis.

## User Stories

1. As a live chess player, I want to see the move number in a stationary place, so that I can find it without following the scrolling move list.
2. As an analyst, I want to see the move number above the move list, so that I can find it while stepping through a game.
3. As a desktop Chrome user, I want to install the extension locally, so that I can use the counter in my browser.
4. As a desktop Firefox user, I want to install the extension locally, so that I can use the counter in my browser.
5. As a player, I want the counter to update when a new move is played, so that it reflects the current game.
6. As a player, I want the counter to follow the latest played move when I look back, so that I can still see how far the live game has progressed.
7. As an analyst, I want the counter to follow the viewed position, so that its move number matches the position on the board.
8. As an analyst, I want the counter to update when I step forwards or backwards, so that it matches the position I am studying.
9. As an analyst, I want the counter to follow the variation I am viewing, so that it reflects my analysis line.
10. As an analyst, I want the counter to omit moves later than the viewed position, so that I can understand how that position was reached.
11. As a player, I want the move number to remain the same after White's move and Black's reply, so that it follows chess notation.
12. As a user, I want a toolbar dropdown with two display options, so that I can choose the amount of information I see.
13. As a user, I want Number only to be the default, so that the display starts compact.
14. As a user, I want Number only to show a value such as `24`, so that I can see the move number at a glance.
15. As a user, I want Number and moves to show a value such as `24. Bb5 h4`, so that I can see both players' moves together.
16. As a user, I want a partial move row such as `24. Bb5` after White moves, so that the display reflects the moves played so far.
17. As an analyst, I want an imported position starting with Black to move to show `24... h4` after Black moves, so that the missing White move is not implied.
18. As a user, I want the counter to show `—` at a recognized starting position, so that an empty game has a stable display.
19. As an analyst, I want the counter to show `—` before the first move of an imported position, so that it does not invent a move.
20. As a user, I want text notation even when Chess.com shows piece icons, so that the counter has a consistent format.
21. As a user, I want captures, checks and promotions preserved in notation, so that the displayed moves remain accurate.
22. As a user, I want the box to keep its width and height as moves change, so that updates do not make it jump.
23. As a user, I want the Number and moves box to fit two long moves, so that I can read both without the box changing size.
24. As a user, I want the box size to change only when I change the display setting, so that the interface remains steady.
25. As a user, I want the native move list to remain available, so that I can continue to use Chess.com's navigation.
26. As a user, I want the counter to hide when reliable move information is unavailable, so that I am not shown a stale or incorrect value.
27. As a Focus Mode user, I want the counter to hide when the move list is unavailable, so that I am not shown an unreliable value.
28. As a user, I want my display choice saved in my browser, so that it persists between visits.
29. As a user with multiple Chess.com tabs, I want my display choice to apply to open tabs, so that the experience is consistent.
30. As a user, I want the counter and settings to operate on my device, so that my moves do not need to be sent to a separate service.

## Implementation Decisions

- Build a shared browser extension for desktop Chrome and Firefox, with a toolbar popup containing the two-option dropdown. Use Extension.js for development and browser-specific builds.
- Add a stationary display above the existing move list, leaving the native list usable. Give each display setting a fixed box width and height that stay unchanged through move updates. Size the move display to accommodate two long moves.
- Treat a move number as shared by White's move and Black's reply. Render the known move row in White–Black order and use `...` when only Black's move is known.
- Follow the latest played move during live play and the viewed position during analysis. Analysis variations and navigation must follow the active line, with no moves beyond the viewed position.
- Use the moves rendered by Chess.com as the source of move information, consistent with the existing architecture decision. Recognize an empty starting position separately from missing or unreliable information.
- Render text notation for pieces regardless of Chess.com's notation setting. Preserve the notation needed to describe each known move.
- Store the setting in the browser and propagate changes to open Chess.com tabs. Process move information and settings locally.
- The live number-only implementation and page-level tests are present. Verify the actual page structure and how live moves and analysis selections are exposed as the remaining features are developed.

## Testing Decisions

- Test externally observable behavior through the highest practical seam, ideally the extension interacting with a representative Chess.com page and its toolbar settings. Prefer one integrated seam, adding narrower tests only when they cover a specific regression that the integrated tests would miss.
- Verify placement and stable dimensions across both modes and varying move lengths. Check that switching settings is the only cause of a size change.
- Verify live updates, navigating to earlier positions while a live game progresses, analysis navigation and variations, partial rows, imported Black-to-move positions, the starting state, notation conversion, and unavailable move information.
- Verify setting persistence and propagation to open tabs, plus installation and behavior in both desktop browsers. Inspect the actual live and analysis pages because their rendered structures are not yet verified.
- The existing page-level live-counter tests exercise the extension against representative Chess.com markup. Use these as prior art for behavior tests.

## Out of Scope

Safari support, mobile layouts, Game Review support, store submission in the first milestone, chess engines, move suggestions, game automation, and a separate service for move data.

## Further Notes

Chess.com can change its page layout, so the extension must tolerate unavailable or unrecognized move information without displaying stale values. Chess.com's third-party extension guidance restricts scraping, undocumented endpoints, and gameplay assistance. Verify the intended use of rendered page content against that guidance as implementation proceeds.
