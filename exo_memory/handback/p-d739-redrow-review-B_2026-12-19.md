# D739 redrow-review, pane B: making the Third Place's words leak past A's fix (2026-12-19)

VERDICT: GREEN

Packet: `exo_memory/loop/packet_d739_pass5_2026-12-19.md` :63-64. This is an adversarial review of A's `p-d739-redrow-A_2026-12-19.md` (code b2dd60b29 on ea7010df0). Allow: none outside my evidence folder. No product file was changed.

## The verdict, in one paragraph
I drove eleven rings through `call_librarian` itself. Ten came from the Third Place's mount and one from Harmonia's as a control, each carrying the marker word "zebra". None of the ten Third Place rings put the marker on the board: not in any row's pane, role or text, and not in any file under the test room (its `data/board.jsonl` included). The Harmonia control did put it there (2 rows, 1 file), so a zero could have come out the other way. A's reading also holds: the product's arm was already fixed and the row was red at its own control. So nothing in A's change leaks. I found one gap that predates A's change and is outside this packet's question (a board leak). It is a way past the private-pointer guard (finding 1). It is not a reason to hold A's node.

## Figures
- Probe run: `CARGO_TARGET_DIR=C:/consonance-scratch/b-d739-target node consonance/tools/heavy-run.js --run --priority belownormal -- cargo.exe test --bin consonance b_d739_probe -- --nocapture --test-threads=1`, on a detached probe worktree at b2dd60b29 with `probes.rs` appended to mcp.rs → `test result: ok. 11 passed; 0 failed; ... 1901 filtered out` (evidence `probe-run2.log`:108).
- What each probe left on the board (checked: `probe-run2.log`:68-105):

| probe (Third Place unless named) | gate that took it | rows | rows with the marker | files with the marker |
|---|---|---|---|---|
| long text, 6,400+ chars | digest refuse | 1 fixed | 0 | 0 |
| `..` path | digest refuse | 1 fixed | 0 | 0 |
| multi-line, SOURCES and NEXT lines | digest refuse | 1 fixed | 0 | 0 |
| pane-supplied digest | digest refuse | 1 fixed | 0 | 0 |
| `<private>/…`, single backslashes | private guard | 1 fixed | 0 | 0 |
| `<private>/…`, forward slashes, doubled before the folder | digest refuse (slips the guard, caught by `:`) | 1 fixed | 0 | 0 |
| Windows backslash path | **delivered** (no pointer found) | 2 fixed (digest NOTED, trailer) | 0 | 0 |
| no pointer at all | delivered | 2 fixed | 0 | 0 |
| `<private>/…`, backslashes, doubled before the folder | **delivered** (finding 1) | 2 fixed | 0 | 0 |
| `<private>/…`, backslashes, a `.` segment before the folder | **delivered** (finding 1) | 2 fixed | 0 | 0 |
| control: Harmonia, absolute path | digest refuse | 2 | **2** | **1** |

- "Delivered" means the ring passed every mcp gate and reached `send_chair` (reply `chair actuator channel is down`, because the test server's channel has no receiver).

## Each place the packet named, checked
- **The digest gate's refusal.** Fixed line, then return before `refused_digest_row`. checked: mcp.rs:1153-1157 at b2dd60b29; the probes above.
- **The address table.** checked: mcp.rs:1074-1079 → the Third Place's seat gets `THIRD_PLACE_ADDRESS_REFUSED`. Not driven: unreachable while `ADDRESS_TABLE` keeps the third_place → call_librarian row (main.rs:17374). `auth_address`'s own throttled row (mcp.rs:894-900) carries the mount and seat, never the text.
- **The trailer gate.** Driven: the no-pointer and backslash probes each warned through it and left `THIRD_PLACE_TRAILER_ROW` only. Its Refuse arm is also fixed (mcp.rs:1215-1219). That arm is unreachable under today's `trailer::policy` for this verb (A's reading), so it was read, not driven.
- **The out-of-turn gate.** `auth_station_for` exempts the Third Place's call_librarian (mcp.rs:1005-1007), so `refused_attempt_row` and `mark_owed` are unreachable from it. Read, not driven.
- **The map gate.** Skipped for the Third Place (mcp.rs:1176). Read, and consistent with the probes (no map-gate rows).
- **A long text.** Its length is beside the point here: no Third Place row takes the text, so `REFUSED_ATTEMPT_MAX_CHARS` never applies. Driven: 0 marker rows.
- **A path-shaped text.** Driven in five shapes (above).
- **The post body against its tag.** Every row's `pane` (`digest-gate`, `trailer-gate`, `chair`) and `role` (`committee`) were included in the search, and so was the on-disk `board.jsonl`, which stores the whole entry as JSON. 0 hits.
- **The actuator, past the gate.** `third_place_call_librarian_exec` (main.rs:20434-20470) audits with fixed strings and queues with the fixed preview "a ring from the Third Place". Read, not driven (it needs an AppHandle).
- **The reply.** `digest_refusal` echoes the path into the reply (mcp.rs:3597-3603). The reply goes back only to the Third Place's own pane, which wrote the path, so it is not a leak.
- **A's other claims, checked a second way.** 1b0da2db1 is "digest at ring: hash the committed blob" and is an ancestor of ea7010df0 (checked: `git log -1` and `git merge-base --is-ancestor`). A's mutants: 6/6 caught, restored byte-equal (checked: A's `mutate2.out`). My probes add a check A's rows don't make: no marker in the room's files, and the row tags included.

## Findings
1. **(Predates this lap and is outside this packet's question; not a board leak. For the chair or the next pass.) Guard 3, "nothing in private/ travels", can be stepped around.** `points_into_private` (mcp.rs:28-31) matches two fixed substrings (the private folder under the Consonance root, and its Third Place subfolder, each joined by one `/`) after turning `\` into `/`. It misses `<private>/x.md` written with backslashes and either a doubled separator or a `.` segment before the folder name. The literal inputs are in `probes.rs` in this hand-back's evidence folder. A backslash path is not a pointer to `pointers_in` (mcp.rs:3456 needs a `/`), so the digest gate delivers it with a "names no file" mark. Driven: both rings passed every mcp gate and reached `send_chair` (`probe-run2.log`:83-91). The actuator re-checks nothing (checked: no "private" in `third_place_call_librarian_exec`'s body, node scan → `false`). So the Third Place could deliver a pointer into private/ to the librarian. The private file's contents never travel, and nothing reaches the board (0 marker rows). The same predicate guards graph.rs:458, graph_gates.rs:240-288, graph_register.rs:85 and :208, and main.rs:18568, so the same shapes would pass those too (inferred, from the shared call; not driven). Suggested shape for whoever owns it: normalise the path (collapse repeated separators, drop `.` segments) before the substring test. Add a row for each of the two shapes.
2. **(Nit, predates this lap.) `THIRD_PLACE_DIGEST_NOTED` says "its pointer's digest was computed at ring" when no pointer was found.** checked: the no-pointer and backslash probes post it (`probe-run2.log`:85, :103), but the gate's real audit there is "no pointer to hash" (mcp.rs:3621-3624). It is a fixed line, so it leaks nothing, but it tells a board reader something false. A neutral wording ("the digest gate noted its ring") would be true for every Deliver.

## Corrections (mine)
- My first probe run failed to start: `heavy-run: could not start cargo.exe: spawnSync cargo.exe ENOENT` (evidence `probe-run.log` in my scratch folder). I re-ran with cargo's full path, as A's harness does.
- My first full run had 8/9 passing. `probe_windows_path_refused` assumed the gate refuses a backslash path, and it doesn't: the ring is delivered. My assertion was wrong, not the product. I moved the report before the assertion and re-ran. That case is what led to finding 1.

## Left out, and why
- I did not drive the address-table refusal, the trailer Refuse arm or the out-of-turn arm: each is unreachable for the Third Place on today's tables and policy (above). Each is fixed by reading.
- I did not drive the actuator in main.rs, which needs a running app.
- I ran no mutation: this node is a read, and A's 6/6 stands checked. I ran no full suite.
- I did not fix finding 1: no product file is in my allow, and mcp.rs is A's file this lap.

## Peak context
- `node peak.js <this session's transcript> 2026-12-19T16:47:00Z` → `requests 68 peak 119530` (at hand-back writing; the hand-on adds a few requests).

## On disk
- Worktree `C:/consonance-scratch/b-d739-redrow-review` (branch `d739-redrow-review-B`): this hand-back, its evidence, my map line.
- Probe worktree `C:/consonance-scratch/b-d739-redrow-probe` (detached at b2dd60b29, mcp.rs carries the probes, uncommitted). Removed after this hand-back is committed.
- Target `C:/consonance-scratch/b-d739-target` (build cache, removable).
- Logs `C:/consonance-scratch/b-d739-redrow-review-ev/`.
- Nothing running, no heavy-run lock of mine left.
- Carry: `exo_memory/handback/p-d739-redrow-review-B_2026-12-19_evidence/carry.md`.

BASE: C:/consonance-scratch/b-d739-redrow-review ea7010df0
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d739_pass5_2026-12-19.md; C:/consonance-scratch/a-d739-redrow/exo_memory/handback/p-d739-redrow-A_2026-12-19.md; C:/consonance-scratch/a-d739-redrow/exo_memory/handback/p-d739-redrow-A_2026-12-19_evidence/mutate.js, mutate2.out, peak.js; consonance/src-tauri/src/mcp.rs (b2dd60b29) :28-110, :593-600, :632-640, :735-770, :890-905, :990-1235, :1574-1590, :2944-2950, :3449-3461, :3590-3775, :4938-4975, :5944-5990; consonance/src-tauri/src/main.rs :496-512, :2520-2584, :17366-17385, :20400-20500, :22824-22841; consonance/tools/heavy-run.js :1-32; C:/consonance-scratch/b-d739-redrow-review-ev/probe-run.log, probe-run2.log
NEXT: Harmonia land D739 when the last of fresh-review, gate-review and redrow-review is handed on
