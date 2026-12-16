# L389 orders: a pane stops following the chat (the chair's split)

LAP: L384 (the LAP.md row: the pane scroll; this is a defect of its keptscreen-2 piece). LEDGER ID: L389.

The map, which every node reads first: `exo_memory/loop/map_pane_follow_2026-12-16.md` (82998c18b).

His words, verbatim (the map's source, 06:1x): "bug for the builders and regular seats, it doesnt auto scroll down as the chat grows. Also, i have to click the pane and then type for the input bar to come back if it glitches out"

## The shape (graph_L389.json)
- **follow (C)**, root and sink: the fix, in term.js and pane-reopen.test.js. C wrote b234b5065, the band and the latch.
- **band (E)**, root and sink, a read: the map's other branch. Can a pane stop following with no wheel and no drag at all?
- No edges. Both green → Harmonia (Q) lands C, after L388's re-land.
- His answer to the librarian's question (was a stuck pane ever wheel-scrolled?) picks between the branches. Both run now, so neither waits on him.

## Every node
- You may refuse your share. Say why, and hand on red.
- No lap ids, room paths or quotes from him in code, comments or test titles.
- BASE is **your own worktree** at the graph base, never `C:/Consonance/lighthouse`.
- USAGE: read files by section (grep, sed -n), never whole long files.
- USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
- USAGE: prefer a command that returns a number to one that returns pages.
- His game never pauses a run. Open no window: these are headless tests only.

### follow — C
TIER: check it
Allow: `consonance/ui/term.js`, `consonance/ui/pane-reopen.test.js`, `consonance/src-tauri/src/MAP.md` (only a term.js row, if its meaning changes)
Hand-back: `exo_memory/handback/p-l389-follow-C_2026-12-16.md`

The map's generator: the latch is set by one event (any wheel-up, term.js:479) and released only narrowly (an exact offset at :1296, or a key at :487). A click does not release it (:471).

**The ruling.** "The user is reading back" is read from where the view actually is, every time, and never from a flag left by one event:
- a view within a small tolerance of the bottom or of the band follows the chat;
- a click on a pane that is not truly scrolled back brings the input back.

A click while truly reading back up does NOT jump, because text selection there must keep working. You pick the tolerance and state why. If you find the ruling wrong against the code, refuse it with the line.

Red first, then green, each with its count, in `pane-reopen.test.js`:
1. wheel up one tick, scroll back to within 1 row of the bottom, then write: the view follows;
2. a stuck pane, a click alone with no key: the input is back;
3. truly scrolled back, then a write: the view stays put;
4. truly scrolled back, then a click: the view stays put.

Finally, `node --test consonance/ui/pane-reopen.test.js` → 0 red, and give the count. Name the other JS readers of term.js you ran.

### band — E (a read; commits only its hand-back)
TIER: check it
Hand-back: `exo_memory/handback/p-l389-band-E_2026-12-16.md`
BASE: <your own clean worktree> <graph base sha>. The land gates need it even though you edit nothing.

The map's first falsifier: if a pane that was never wheel-scrolled or dragged stops following, the latch is not the cause.

Read `placeView`/`settleBand` (term.js:1271-1290) and the write callback (:1167). Can the view end up off the bottom with `byHand` false? Cases to look at:
- baseY grows between a write and its callback;
- the BAND_SETTLE_MS timer races a burst of output;
- a resize lands mid-stream.

Prove each case either way with a headless script, using xterm as pane-reopen.test.js does. Put the script's text and command in your hand-back. If you find a second cause, say exactly which assertion would catch it. C owns the test file, so write no fix and no test.

### Harmonia — Q (after both are green, and after L388's re-land)
Land C's branch, and run `node --test consonance/ui/pane-reopen.test.js` and the JS readers of term.js. Then the scan and push-gate, and ring LIB. No cargo: this is UI JS only. The change reaches him only at L384's one rebuild and restart, which stays at his word.

SOURCES: C:\Consonance\lighthouse\exo_memory\loop\map_pane_follow_2026-12-16.md · C:\Consonance\lighthouse\consonance\ui\term.js (sed 465-490, 1271-1304)
NEXT: Harmonia (Q) lands C when the app rings [graph:L389 →Harmonia]; MAIN gets any red.

---

## Amendment (the chair, 12:2xZ): build it to the known pattern

Read first: the map's two addenda, "Addendum 06:2x" and "(2)" (ebc37c7d1).

His words, verbatim:
- 06:19: "i can both scroll and drag the side thing"
- 06:2x: "damnit how hard is it for you to get the page right, perhaps you should research some basic principles for this type of thing to get right instead of making from scratch"

C's ruling is replaced by the stick-to-bottom pattern (the map's addendum 2, items 1–5):
1. **Following is a position with a threshold and hysteresis**, never an exact row. A wider band keeps it stuck, and a narrower band re-sticks it. State both numbers in rows, and which source they come from. `readHand`'s exact test (:1296) goes.
2. **It releases only on a move up, away from the bottom** (wheel or scrollbar). A return within the threshold, from either direction, re-sticks it. A wheel-down at rest must never latch (the map's addendum 1).
3. **A jump-to-bottom sign shows while the pane is not following.** Clicking it returns to the band and re-sticks. Its style goes in `consonance/ui/app.css`.
4. **A key returns.** So does a plain click in the pane: mouse down and up, with no selection made. A drag that selects text while the user reads back does not jump, so that selection keeps working.
5. Keep `settleBand` after each write as the follow hook, gated on rule 1, not on a latched flag.

The tests, red first and then green. The first one is the one that has never existed:
- (0) **the pane follows the chat:** output grows past a screen, and the view stays at the band;
- (1) at rest with band k ≥ 2, scroll down 1 row, then write: it follows;
- (2) wheel up, then back to within the threshold: it follows;
- (3) scrollbar drag released near the bottom: it follows;
- (4) truly scrolled back, then a write: it stays, and the sign shows;
- (5) a plain click on a pane that is not following: it is back at the input;
- (6) a selecting drag while scrolled back: it stays;
- (7) the sign's click: it is back, and the sign is hidden.

Allow, widened: `consonance/ui/app.css` is added. The graph is re-registered (graph_L389.json). E's node is unchanged.
