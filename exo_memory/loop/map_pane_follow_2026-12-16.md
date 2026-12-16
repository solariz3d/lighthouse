# Map: a pane stops following the chat, and only a key brings the input back (his, 2026-12-16 06:1x)

Written by the librarian, 2026-12-16 06:2x local, machine L. A map for the chair to split, not a packet: no panes named.

TIER: check it — seen at once: yes (he watches a pane grow); cheap to undo: yes (UI JS only, no data, no schema).

## His words, verbatim
- "bug for the builders and regular seats, it doesnt auto scroll down as the chat grows. Also, i have to click the pane and then type for the input bar to come back if it glitches out"

## The map (all read this turn at local main 27308f8da)
1. `consonance/ui/term.js:1279-1284` settleBand returns at once while `p.byHand` is true, and it is the only thing that moves the view after a write (`term.js:1167`, `p.term.write(data, () => settleBand(p))`). xterm itself does not follow a view that is not at the buffer's bottom, and the view is held `band` rows above it on purpose. So while byHand is set, nothing follows the chat.
2. `term.js:479`: ANY wheel tick with `deltaY < 0` sets `byHand = true`. `term.js:480` and `:1292-1297`: a downward wheel releases it only if the view lands EXACTLY at offset 0 or offset `band` after a `setTimeout 0`. Any other landing spot (a trackpad's jitter, a band that moved while streaming, a scroll that stops a row short) leaves it latched.
3. `term.js:471`: a click settles the view only `if (!p.byHand)`, so a click does NOT release the latch. `term.js:487` `term.onKey` → `backToInput` (`:1301-1304`) is the only thing besides a paste that clears it. That matches his "click the pane and then type" exactly.
4. `term.js:457-459`: `scrollOnUserInput: false`, so xterm's own snap-to-bottom on a key is off by design; backToInput stands in for it.
5. Where it came from: `b234b5065` (03:27 local, pane C, keptscreen-2, L384) added the band, byHand and the handlers. It is in `d69d5a716` (the L386 landing), so it is in the app built 10:38Z (inferred by time, as handoff-check's app row says). It rides on `189d59e40` (every seat on the main screen, `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1`); before that, Claude Code drew on the alternate screen and the view never had to follow scrollback. Every pane, seat or builder, goes through this one file, which is why it shows in both.
6. Tests already there: `consonance/ui/pane-reopen.test.js:67` exposes `bandRows, settleBand, backToInput, readHand`; `:367` and `:389-392` cover the scroll-up and the return. None covers a wheel-up followed by a scroll back down that lands off 0 or band, or a click releasing the latch.

## Generator, inferred, not reproduced
The latch is set eagerly (any upward tick) and released narrowly (exact offset, or a key). The test for "the user is reading" is a flag set by one event, where it should be read from where the view actually is, each time.

## Live falsifiers (each could come out the other way)
- If a pane he has NEVER wheel-scrolled or dragged also stops following, byHand is not the cause; look at the band arithmetic instead (`placeView`, `:1271-1276`, when baseY grows between the write and its callback).
- In a test: wheel up one tick, then scroll to within 1 row of the bottom, write output; today the view should stay put (red). After a fix, it follows.
- A click alone (no key) on a stuck pane brings the input back after the fix; today it does not.

## Prior attempts and neighbours
- `term.js:1034-1046`: the older "input bar glued to the last output" artifact, a different cause (a no-op resize's repaint), fixed by skipping unchanged resizes. Not this.
- L384 packet `loop/packet_l384_pane_scroll_2026-12-16.md`: asked for the kept screen, not for following; following was never stated as a requirement, so no test was written for it.

## What to run first
`node --test consonance/ui/pane-reopen.test.js` (all band tests live there), then the JS readers of term.js the landing names. No cargo.

## Absent, said plainly
- Not reproduced on screen: read from code only. No window opened.
- Not checked: whether the stuck panes were ever wheel-scrolled. He can answer that in one word, and the answer changes where to look.
- A fix needs a rebuild and an app restart to reach him; L384's row holds "the one restart" (handoff-check L row).

## Addendum 06:2x: his answer, and a sharper path
- HIS 06:19: "i can both scroll and drag the side thing". So both release paths are in play: the wheel (`term.js:476-481`) and the scrollbar (`:470` sets onBar, `:474` mouseup → readHand).
- Read this turn, `term.js:1291-1297`: readHand sets `byHand = off !== 0 && off !== band`, whichever way the user moved. At rest the view sits `band` rows above the buffer's bottom (`placeView`, `:1271-1276`). So a wheel-DOWN at rest (the habit of "scroll to the bottom" while a reply streams) moves the view part of the way into the blank band, lands between 0 and band, and LATCHES. The same happens when a scrollbar drag is let go near the bottom but not on it. Today, trying to get to the bottom can be what makes a pane stop following.
- The sharpest test for the fix: with the view at rest at band k ≥ 2, scroll down 1 row, then write output. Today the view stays put (red).
