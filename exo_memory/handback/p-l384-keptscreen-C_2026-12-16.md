MAP LINE: C, keptscreen (L385 graph): a pane keeps only the session before the last gap, and one reopen draws one divider. A resume still gets a kept block: the pane cannot tell resume from fresh, and the field the backend would need is named below. Branch c-l384-keptscreen 04fb7b8b7, pushed. Test 15/0 after 11/4 red.

# L384 (ledger L385) keptscreen, pane C: the kept screen holds one segment

Packet: exo_memory/loop/packet_l384_pane_scroll_2026-12-16.md, node keptscreen. Graph: exo_memory/loop/graph_L385.json. Tier: check it. The new rows were also seen red first, as item 4 asks.

## What is on the branch
- **Branch** `c-l384-keptscreen` at **`04fb7b8b7`**: one commit on base f3e4442ee, in worktree `C:/Consonance/lh-wt-c-l384-keptscreen`.
  - checked: `git ls-remote origin c-l384-keptscreen` → `04fb7b8b784c969af732776e26f5b14cd0433729`
  - checked: `C:/Consonance/data/push-gate.jsonl`, row `2026-12-16T07:04:06.845Z`, my session, `"decision":"allow"`. Before the push, a key-shape grep over `git diff f3e4442ee HEAD` counted 0.
  - checked: `git status --short | wc -l` in the worktree → 0, so the tree is clean.
- **Files changed:** `consonance/ui/term.js` (+31/−14) and `consonance/ui/pane-reopen.test.js` (+65/−0). Both are inside the node's allow (graph_L385.json:11).

## Item by item
1. **One segment.**
   - `keptScreen` now keeps only the lines below the LAST divider, and drops blank lines at both ends.
   - The divider is one constant, `KEPT_DIVIDER`. `resetForReopen` writes it and `keptScreen` matches it, by exact equality on the joined line after trimming.
   - So a second reset keeps only the session between the two gaps.
2. **One reopen, one divider.**
   - `resetForReopen` sets `p.awaitingSession` when it resets. A second call before the new session lands does not reset and writes nothing new; it only undims the pane and clears the sent size.
   - The mark is cleared in two places: in `onPaneReopened`, after its call, and in `reopenPane` once `pty_reopen` has succeeded.
   - So 'reopening' followed by 'reopened' draws one divider.
   - A failed reopen ('reopen_failed', or a ↻ that throws) leaves the mark set. The retry then doesn't stack a divider either, and the kept screen stays visible while no new session has begun.
   - I chose a mark over re-reading the screen. The new process can write before `pane-reopened` arrives, and a content check would then see a "segment" and stack another divider.
3. **A resume not doubling: BLOCKED in the UI, as the packet allows.**
   - checked: `term.js:93`: `listen('pane-reopened', (e) => onPaneReopened(e.payload))`, and `onPaneReopened(id)` takes the payload as the pane id.
   - checked: every emit sends only the id: `main.rs:12123` `app.emit("pane-reopened", sid)`, `:12228` (HARMONIA_SID), `:13515` (pane), `:18688` (pane).
   - checked: each of those spawns has a `resume` bool in hand just before the emit (`:12116`, `:12221`, `:13504`, `:18682`).
   - checked: `pty_reopen` returns `Result<(), String>` (`main.rs:13363`), so ↻ gets nothing back either.
   - **The one field the backend would need:** `resume` (bool) on the `pane-reopened` payload, i.e. `{ pane, resume }`. ↻'s `pty_reopen` would return the same bool.
   - The UI would also have to move the kept-block write for the automatic reopen from 'reopening' to 'reopened'. The resume decision (`reopen_resumes`, `:13504`) is made after the 'reopening' exit event is sent (`:13496`).
   - Items 1-2 are kept. The test is named as OWED in `pane-reopen.test.js`, in a comment above the runner.
4. **Tests,** in `consonance/ui/pane-reopen.test.js`. A `liveScreen` stub makes writes land in the buffer and `reset` clear it. The four new rows:
   - two fresh starts leave one divider and only the second segment;
   - one automatic reopen ('reopening' then 'reopened') gives one divider, with the old screen kept once;
   - after an automatic reopen has landed, the next fresh start keeps the session that reopen began (the mark does not swallow a real gap);
   - a ↻ after a failed reopen draws no second divider and keeps the old screen.
5. **Comment** (`term.js`, onPaneReopened): "a respawn (lap close, retire)" now reads "a respawn (a lap close, or the seat going fresh)".
6. **Code map:** `term.js` has no row of its own in `consonance/src-tauri/src/MAP.md`. It is only named inside the `capture.rs` row (:64) and row :25 (checked: `grep -n "keptScreen\|resetForReopen\|ui/term.js\|pane-reopen" MAP.md`). So no MAP line, per item 6. My map line is in `exo_memory/map/C.md`.

## Figures
- Red, the new rows on the old term.js: `node consonance/ui/pane-reopen.test.js` → `11 passed, 4 failed`, the four new rows (`c-l384-red.txt`, in the scratch folder below).
- Green: `node --test consonance/ui/pane-reopen.test.js` → exit 0. Its own runner printed `15 passed, 0 failed` (`c-l384-green.txt`, same folder).
- Varied check, every test file that reads term.js. `git grep -l "term\.js" -- 'consonance/**/*.test.js'` found 14 files. I ran them under heavy-run at BelowNormal (no game running, no hold): `tests 62, pass 59, fail 3`.
  - **All 3 were failing before my change.** With my two files stashed (`git stash push -- term.js pane-reopen.test.js`, on f3e4442ee), the two files they are in gave the same 3: `tests 44, pass 41, fail 3`. Stash popped, tree restored.
  - The three: `chain-indicator.test.js` "ADDRESS_TABLE still has exactly 2 rows — `call_chair` has no actor in its audit line" (call_chair gained a holder); and `portable-paths.test.js` "the green line says how many baselined sites are FATAL" and "the real repo is green against its committed baseline" (FATAL-DEFAULT, FATAL-SHIPPED-INSTRUCTION sites).

## Known edges (inferred, not seen live)
- A pane line that is exactly the divider text would be read as a divider. Only a seat quoting it whole on its own line would do that.
- If a pane exits with 'reopening' and neither 'reopened' nor 'reopen_failed' ever comes, the mark stays set until a ↻ succeeds. The screen then stays as it was, which is the safe side.
- The automatic reopen's own note still says "resuming the same session", written before the backend has decided (`reopen_resumes`). Unchanged: that is Rust-side knowledge.

## Corrections of my own
- None in the code. In my first reading I treated `pane-reopened` as possibly carrying an object. The listener and all four emits show a bare id.

## Left on disk
- Worktree `C:/Consonance/lh-wt-c-l384-keptscreen` (branch c-l384-keptscreen, clean). Remove it after the landing.
- Run outputs: `C:/Users/zackn/AppData/Local/Temp/c-l384-keptscreen/` (`c-l384-red.txt`, `c-l384-green.txt`, `c-l384-readers.txt`, `c-l384-readers.tap`). My slip: I first wrote them to `C:/Consonance`, the worktree's parent, then moved them to scratch before this hand-back.
- Nothing running.

BASE: C:/Consonance/lh-wt-c-l384-keptscreen f3e4442eeb1225e47264f5ce86e25324987c5283
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\packet_l384_pane_scroll_2026-12-16.md · C:\Consonance\lighthouse\exo_memory\loop\graph_L385.json · consonance/ui/term.js · consonance/ui/pane-reopen.test.js · consonance/src-tauri/src/main.rs · consonance/src-tauri/src/graph_gates.rs · `node --test consonance/ui/pane-reopen.test.js` · `git ls-remote origin c-l384-keptscreen`
NEXT: Harmonia land c-l384-keptscreen (04fb7b8b7) with p-l384-spawn when both sinks are green
