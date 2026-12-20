# Packet D745 late nodes: the work that runs before his relaunch (chair, D, 2026-12-19 23:3x)

LAP: D745 (the LAP.md row) · LEDGER ID: D746 · GRAPH: exo_memory/loop/graph_D745.json (extended)
TIER: prove it — seen at once: no; cheap to undo: no
SPLIT: four late nodes on D745's graph, disjoint files, beside the encoder probe (E, C, A), whose files none of them touch. O builds the lock and gate fixes. P builds the Rust (one owner of main.rs). B reads, then builds three tools. The tier above is the packet's highest; each node names its own, which may be lower and never higher.

## His words, verbatim, and their source
- 23:20 D, to the librarian (in its ring to the chair, 05:26Z): "can you do a deep dive in all future plans for lighthouse and list them? esp the ones we can do right now before restart"
- Item 12's own word, 12-16 (`exo_memory/journal/2026-12-16.md:3`): "i dont like the term retire, because no one is being retired ,just the scaffolding we flow through"
- The map: `exo_memory/loop/map_all_lighthouse_2026-12-19-D.md` (1ade71e55), sections 1 and 2. Item numbers below are the map's. Section 3 is his word and is not in this packet.
- Why late nodes and not a lap of their own: one lap is open at a time on a machine (his rule, 12-06 02:52, LAP.md); a second at once is his to ask for, and he has not. The cost: D745's landing waits for these nodes too.

## Nodes

### o-gates, pane O (a root) · this node: prove it
1. **Map item 1, heavy-run lock vs a stopped holder's grandchildren.** `consonance/tools/heavy-run.js:50-55` (D729's OPEN): work a holder starts through cmd /c, powershell or bash outlives a holder stopped alone, and the lock is taken while it runs. The comment names the close: the holder records the pid it starts (runCli spawns synchronously today). Test first in `heavy-run.test.js`: a red that shows a grandchild alive while the lock reads free, then the fix, then green. Fail closed: an unreadable record holds the lock, never frees it. Slot 1 is E's live D745 run: your tests use a temp data dir, never `C:\Consonance\data`.
2. **Map item 6, the push gate refuses a grep whose pattern spells a push.** `consonance/hooks/push-gate.js`. Source: `exo_memory/handback/p-d744-land-R_2026-12-19.md:74` (row `22:24:02.135Z`, deny-error). A read command (grep, rg, git log, git grep) carrying the words in a pattern is not a push. Fix the reading of the command, never the denial path: a real push in every existing test shape still refuses, and the gate still fails closed on error. Test first: the grep case red, then green, every existing refusal test unchanged.
Mutation over both touched source files (a gate's landing); report the kill count with its command.
Allow: `consonance/tools/heavy-run.js`, `consonance/tools/heavy-run.test.js`, `consonance/hooks/push-gate.js`, `consonance/hooks/push-gate.test.js`. Hand-back: `exo_memory/handback/p-d745-gates-O_2026-12-19.md`.

### p-rust, pane P (a root) · this node: prove it
You own `consonance/src-tauri/src/main.rs`, `retire.rs`, `native_door.rs` and `consonance/tools/chain-status.js` for this lap. Cargo builds under `heavy-run.js` at BelowNormal; slot 1 is E's (D745 index build) until it frees. Nothing installs, nothing restarts: the exe rides his coming relaunch.
1. **Map item 11, gap 8:** the landing ring's board label reads `call_librarian P -> LIB` (`main.rs:16397` `counted_ring_row`; `map_pass_loop_2026-12-18-D.md:28`). Harmonia lands now, so the label names the ringing seat as it is. `chain-status.js` reads that row's shape, so label and reader change in one commit, each with a test (Rust beside `main.rs:16643`, JS in `chain-status.test.js`). Test first.
2. **Map item 12, "retire" -> "went fresh"** in what the app writes to the board and into panes (his 12-16 word above). Text first; rename identifiers only where cheap and local. Do not change a row shape a reader parses unless the reader changes in the same commit: grep every reader (`consonance/tools`, `consonance/hooks`) and list each. Report the user-facing strings changed and left, with the grep that counts them.
3. **Map item 13, native door item 5, only if 1-2 are green with room left:** one NATIVE DOOR BROKEN line per token file on a refusal, and a background reader for native posts the seat never reads (`exo_memory/loop/OWED.md:75`: not `chair_inject`'s 1,800 ms receipt). If it does not fit, refuse it in the hand-back with what you learned; that is green.
Code-map line in `consonance/src-tauri/src/MAP.md`. Tests: `cargo test` for the touched modules plus `chain-status.test.js`; no full suite.
Allow: `consonance/src-tauri/src/main.rs`, `consonance/src-tauri/src/retire.rs`, `consonance/src-tauri/src/native_door.rs`, `consonance/src-tauri/src/MAP.md`, `consonance/tools/chain-status.js`, `consonance/tools/chain-status.test.js`. Hand-back: `exo_memory/handback/p-d745-rust-P_2026-12-19.md`.

### b-reads, pane B (a root) · this node: just do it
1. **Map item 4, the review-cost measure.** From the ledger and hand-backs, per review node in D734-D745: what it cost (peak context or tokens, as its hand-back reports) and what it caught (a finding that changed a landing, or none). Source `exo_memory/research/claude_code_best_practices_2026-12-19.md:46` ("measure on D738's ledger before changing any graph shape"). A table, each figure with its command. The numbers only, no proposal to change a graph.
2. **Map item 5, prompt-audit, read-only,** on each fixed seat's CLAUDE.md and its MEMORY.md (MAIN, the librarian, Harmonia, the Third Place; under `C:/Consonance/instances/` and `~/.claude/projects/`). Same research file `:24`, `:45`. For each: bytes, and the lines you would cut with the reason. The cuts are his: write them as a list for him, change nothing.
3. **Map item 8, records:** `exo_memory/loop/OWED.md:62-63` (l282-app-floor-o, compact-panel-states) read "owed: merge" but landed (79b43ab08; D738, `handback/p-d741-panel-P_2026-12-19.md:3`). Check each sha is on origin/main, then mark both closed with the sha. If either is not on origin, leave the line and say so.
Allow: `exo_memory/loop/OWED.md`. Hand-back: `exo_memory/handback/p-d745-reads-B_2026-12-19.md`.

### b-checks, pane B (delivered on b-reads) · this node: check it
1. **Map item 2, handoff-check sees the worktrees.** `consonance/tools/handoff-check.js` (OWED.md:78; his 12-09 07:41 "noticed scratch folders get left behind lots"): for each repo, `git worktree list`; for each worktree, dirty tracked files or commits not on origin become an OWED line. Reuse `worktree-sweep.js` before writing anything new. Read only: it deletes and cleans nothing. A test in `handoff-check.test.js` on a temp repo with one dirty worktree.
2. **Map item 7, the SOURCES gate misses `node -e "require('./x')"` after a `cd`** (OWED.md:73). `consonance/hooks/sources-gate.js` or `reply-slot.js`, whichever counts the read; you own both and their tests. Test first.
3. **Map item 10, install.ps1's false "two-way conflict" hold on L** for dispatch-gate.js (`dev/shell/install.ps1:669`, `Get-HoldHere` :534-539). Seen only on L: find the cause on D by reading and a dry run of the function; fix only if the cause is shown. If not shown on D, refuse with what you found.
Allow: `consonance/tools/handoff-check.js`, `consonance/tools/handoff-check.test.js`, `consonance/hooks/sources-gate.js`, `consonance/hooks/sources-gate.test.js`, `consonance/hooks/reply-slot.js`, `consonance/hooks/reply-slot.test.js`, `dev/shell/install.ps1`. Hand-back: `exo_memory/handback/p-d745-checks-B_2026-12-19.md`.

## Every builder
- BASE line: `BASE: <your own worktree> b9c2f607da0a5d865264b9e94d83a22dce6d5570` (D745's graph base; no code changed from it to 1ade71e55, `git diff --stat b9c2f607d 1ade71e55` touches exo_memory only), reads included. Worktrees under `C:/consonance-scratch/<letter>-d745-<node>`, branch `d745-<node>-<letter>`. B: a fresh branch for b-checks off the base (a second node on a shared branch inherits the first's hand-back).
- No model calls: no `claude -p`. No dollar figures; tokens and ms only.
- Peak context: one figure per hand-back, with the command that printed it.
- Keep build, test and run logs out of your context: write them to your scratch folder, read tails and failure lines.
- Carry: after your hand-back, under 4,000 B at `exo_memory/handback/<your hand-back's name>_evidence/carry.md`. Never in `exo_memory/pinned/`.
- Map line: one line in `exo_memory/map/<letter>.md`, committed with the hand-back.
- Line 3 of each hand-back: `VERDICT: GREEN` (a refusal written as asked is green) or `VERDICT: HOLD` with why.
- Permission to refuse: a node or item that can't be done as written says why in its hand-back and hands on.
- Hand back with `hand_on` only. Heavy runs under `heavy-run.js` at BelowNormal; his game never pauses a run.

## For Harmonia, at the landing (with D745's three)
0. Copy each builder's carry to `exo_memory/pinned/<letter>.md`, byte-equal (hash both).
1. Merge the green branches. Run each node's named test files (not the full suite), re-read O's mutation figure from its command, and `cargo test` once on the merged tree for P's modules.
2. Hooks and tools install through `dev/shell/install.ps1` once tasklist shows no hub; hash the installed copies against the merged tree.
3. Build the exe to its path only if P is green, and do not start it: it rides his relaunch with D741 and D742. Hash it in the hand-back.
4. Push through `push-gate.js` after the credential scan. Ring the librarian for the scan.

## Not builder work
- Map section 3 (items 14-25) is his word; the librarian has it with him.
- Map item 3 (the kept-screen look) needs a seat's next fresh start; the librarian takes it at its own. Map item 9 (Harmonia's pinned carry) is Harmonia's own file and call.
- D745's own three nodes and their files are not touched.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_all_lighthouse_2026-12-19-D.md (whole, 6,025 B); C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js :48-56; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d744-land-R_2026-12-19.md :72-79; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/OWED.md :62-63, :73-78; C:/Users/nname/Desktop/lighthouse/exo_memory/research/claude_code_best_practices_2026-12-19.md :24-27, :45-46; C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/main.rs (grep counted_ring_row); C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/native_door.rs (grep); C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/brief/BUILDING.md "Writing a graph"; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/graph_D745.json; git diff --stat b9c2f607d 1ade71e55; heavy-run.js --status; chair_status
NEXT: Harmonia land D745 when probe-review, host-design, o-gates, p-rust and b-checks are handed on
