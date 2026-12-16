# Packet D729: lap 3, tools and gates (chair, 2026-12-16 11:5x D)

LAP: D729 (the LAP.md row). LEDGER ID: D729. Graph: exo_memory/loop/graph_D729.json.
Shape: six nodes build side by side, no edges; each is a sink; Harmonia (R) lands when all six are green.

TIER: prove it — seen at once: no; cheap to undo: no (gates, hooks, heavy-run, the install script). Nodes gates (A), lapgraph (B), lock (C), stop (P), and the hook half of tools (O) are prove it. Node board (E) and the two tools halves of O are check it. A node may raise its own tier, never lower it.

HIS WORDS:
- 08:50 D, via the librarian's ring (map_all_lighthouse_2026-12-16-D.md:3): "do all of lighthouse work in planned out chunks per lap. No restart till all is done"
- 08:54 D (map :10): "dont try and be cheap work as normal, our fixes should expand our 6 percent to around 6+ hours of work"

THE OBJECT: exo_memory/loop/map_all_lighthouse_2026-12-16-D.md, "Lap 3" (lines 34-45). Read your items there yourself. This packet splits them and gives the sites a reader found (room-reader, 11:5x). Check each site; lines may have moved.

STANDING FOR EVERY NODE
- BASE: your own worktree under C:\consonance-scratch\<you>-d729\, made from origin/main 8fde68fc061ee53f2a9aa471f8789d4b443fe901. The hand-back's line is `BASE: <your worktree> 8fde68fc061ee53f2a9aa471f8789d4b443fe901`.
- Branch d729-<node>-<you>. Commit by named paths, only inside your node's allow (graph_D729.json), plus your hand-back, its _evidence and exo_memory/map/<you>.md.
- No restart; nothing installed into the live ~/.claude or the running app. These pieces go live without a restart, so they go live at Harmonia's landing, not yours.
- Prove it: the red test first, then the fix, then green; the mutation run that covers your file (consonance/tools/mutate or the room's mutation runner, named in your hand-back with its command and score); at most 3 test files need no heavy-run lock, more go through `node consonance/tools/heavy-run.js --run --priority belownormal` in the background.
- Check it: run your touched files' tests; a new test where the behaviour can't be seen by looking.
- src/MAP.md (consonance/src-tauri/src/MAP.md, the only code map): add only your own rows, a row for any new file. Harmonia merges.
- You may refuse any part; write which part and why. Hand back with hand_on.
- SPLIT: every committee pane has a piece. Item 5 of the map (D's 53 JS reds of 12-14) is NOT in this lap: laptop.md:74 left it for its own lap after the restart.

## Node gates (A): items 3 and 9, consonance/hooks/tier-gate.js
- 3: `packetsInCommit` (tier-gate.js:361-372): the cd regex at :364 matches `cd` and not PowerShell's `Set-Location` (or `sl`, `pushd`, `Push-Location`). Source: handback/p-l306-read-O_2026-12-06.md:155 (F9).
- 9: the SPLIT line gate (map :43; librarian/2026-12-16.md:4; laptop.md:111, :113): a packet under exo_memory/loop/packet_*.md without a `SPLIT:` line is refused, the same way a packet without its TIER line is. The split is the chair's; the line names each idle pane's piece or why none. Packets written before the gate lands are not re-judged.
- Tests: consonance/hooks/tier-gate.test.js, consonance/hooks/tier-gate.lap.test.js.
- Allow: consonance/hooks/tier-gate.js, consonance/hooks/tier-gate.test.js, consonance/hooks/tier-gate.lap.test.js, consonance/src-tauri/src/MAP.md.
- HAND-BACK: exo_memory/handback/p-d729-gates-A_2026-12-16.md. Map line: A, D729 gates, Set-Location followed + SPLIT line gate.

## Node lapgraph (B): items 6 and 8
- 6: lap-open.js:20 (and SHA/onOrigin ≈ :55-68) takes a t180 sha for a t180 lap: an ancestor check against the wrong repo's origin. Read how a t180 lap's sha is written in LAP.md first.
- 8: graph-write-gate.js:101-113 refuses a read-only `cat` of a graph_*.json (Harmonia D726 "Corrections"; the header at :21 already admits `cat graph_L370.json 2>/dev/null`). It matches the path, not the write. Read WRITES before changing it; a real write must still be refused.
- Tests: consonance/tools/lap-open.test.js, consonance/hooks/graph-write-gate.test.js.
- Allow: consonance/tools/lap-open.js, consonance/tools/lap-open.test.js, consonance/hooks/graph-write-gate.js, consonance/hooks/graph-write-gate.test.js, consonance/src-tauri/src/MAP.md.
- HAND-BACK: exo_memory/handback/p-d729-lapgraph-B_2026-12-16.md. Map line: B, D729 lapgraph, t180 sha + graph read allowed.

## Node lock (C): item 2c, consonance/tools/heavy-run.js
- heavy-run.js takes over a 0-minute lock as stale. Stale decision :496-512 (YOUNG_MS :118, used :500), takeover :513-530, age :529. Source: handback/p-l306-readE-C_2026-12-06.md §7 (it points on to p-l306-mutants-E_2026-12-06.md).
- Every seat runs through this lock: a wrong takeover is two heavy runs at once. Test the young-lock case and the truly dead-holder case both.
- Tests: consonance/tools/heavy-run.test.js.
- Allow: consonance/tools/heavy-run.js, consonance/tools/heavy-run.test.js, consonance/src-tauri/src/MAP.md.
- HAND-BACK: exo_memory/handback/p-d729-lock-C_2026-12-16.md. Map line: C, D729 lock, a young lock is never taken.

## Node tools (O): items 1, 2a, 2b
- 1 (prove it, a hook): consonance/hooks/sessionstart-body.js:52 HANDOFF_CHECK_MS = 3500, invoked :251-257; on D it times out at every wake (`[handoff-check] not read: ETIMEDOUT`). Measure how long handoff-check takes on D first; raising the cap is a choice to argue, the wake's own budget is the bound.
- 2a (check it): consonance/tools/landed-live.js false OWED (:181-186 sets OWED; :108 names an earlier false-OWED). Find the case in OWED.md first.
- 2b (check it): consonance/tools/leftovers.js:315 minAgeMin 120 (doc :12, compare :276) misses 99-min orphans.
- Tests: consonance/hooks/sessionstart-body.test.js, consonance/tools/landed-live.test.js, consonance/tools/leftovers.test.js.
- Allow: those three files and their three tests, consonance/src-tauri/src/MAP.md.
- HAND-BACK: exo_memory/handback/p-d729-tools-O_2026-12-16.md. Map line: O, D729 tools, handoff-check cap + OWED + orphans.

## Node stop (P): item 7, before lap 6 (must)
- dev/shell/install.ps1:345-348 lists stop.js `Excluded` under his 09-06 ruling, while D726 registered it live; `-Check` says EXCLUDED BUT LIVE and the launch prints it (consonance/launch.ps1:188). The row changes to reflect the live registration (handback p-d726-stop-A "Read these first" 3; Harmonia D726 §8). Don't run install.ps1 against the live ~/.claude; test with -Check or a scratch target.
- dev/shell/hooks/stop.js:65 `meta.cwd` throws when stdin is the literal `null` (safeParseJSON :35, returns null :55; meta :60). Exit 0 on null with no write.
- No stop.js test exists: add one (name it, beside stop.js).
- Allow: dev/shell/install.ps1, consonance/launch.ps1, dev/shell/hooks/stop.js, one new dev/shell/hooks/*.test.js, consonance/src-tauri/src/MAP.md.
- HAND-BACK: exo_memory/handback/p-d729-stop-P_2026-12-16.md. Map line: P, D729 stop, the live row + null stdin.

## Node board (E): item 4, consonance/src-tauri/src/mcp.rs tests (Rust)
- Your own L386 §3(b): unguarded board tests write the LIVE board (handback/p-l386-sweep-E_2026-12-16.md:35, :43, :57; p-l386-land-Q_2026-12-16.md:96). §3(a): the 60 s throttle's order-dependence (verbs_throttle_independently ≈ mcp.rs:1722). Also named in map :38: the 18,042 B fixture and unstamped fresh panes; locate them, build what is in mcp.rs's tests, list the rest.
- Test-only: no non-test code changes unless a test can't be isolated without one; then stop and say so. cargo through heavy-run, CARGO_TARGET_DIR under C:\consonance-scratch\e-d729\, in the background. Name the filter and its `test result:` line, and show the live board's line count unchanged across your run.
- Allow: consonance/src-tauri/src/mcp.rs (its test modules), consonance/src-tauri/src/MAP.md.
- HAND-BACK: exo_memory/handback/p-d729-board-E_2026-12-16.md. Map line: E, D729 board, board tests never touch the live board.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.
