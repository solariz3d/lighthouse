# E's own read, L401 lapgates (written before the leads file was opened)

Read: graph_gates.rs :1-548 whole and its test names; graph.rs :216-265 and :1343-1560 (the size bar, form_return, hand_on_exec); mcp.rs :3860-4204 (the ring's digest gate); graph_register.rs :1-60 and its function list; tier-gate.js whole; dispatch-gate.js :170-435; lap-open.js whole; LAP.md :1-12 and :82-84; BUILDING.md :300-320; COMMITTEE.md :222-250. Not read: lap_holders.rs past its header, graph.rs `finish`/`run_each`, GATES.md past its headings.

## What is there, row by row
1. tier-gate.js `decide` :215-227: from the named-since day a check it may carry a "no"; nothing refuses it for the four names under-tiering has no area row for (geometry, stored data, deletes, concurrency).
2. No code reads a `BRIEF:` line. COMMITTEE.md :225-229 lists the form reds and has no such line. The form machinery is graph_gates.rs `form`/`is_form` and graph.rs `form_return` (2 returns, then the red route).
3. No rule reads READ FIRST. dispatch-gate.js only warns on unranged pointers (:171-228). The packet rules (tier, lap, split, landing) all sit in tier-gate.js, at the Write and at the commit.
4. graph_gates.rs `handback_file` :150-170 tries the room's copy FIRST and the path handed on second, so digest, map, scope, tests and private read a stale room copy when one exists. Only verdict has its own reader (`verdict_text` :489), and it goes red when the two copies differ (:501-510): a true hand-back handed on beside an older room copy of the same name is refused there.
5. `clean_tree` :379 asks git for `--untracked-files=no`, so a file never added is invisible to scope and tests, and the map gate reads only the committed diff.
6. `verdict_shaped` :467-478 takes "verdict", then marks, then a colon: `Verdict::Green` in a quoted line of Rust reads as a verdict line, and `verdict_word` gives none, so it is a malformed second line.
7. Two sites could be meant. graph_gates.rs `digest` (covered by row 4). And mcp.rs `digest_gate` :3995, the ring's: a committed blob at origin/main or HEAD wins over any working copy (:4059), and one path with different files in two worktrees gets no digest (:4103). I read row 7 as the second.
8. LAP.md's rule is prose (:8-9). lap-open.js `openSet` keeps only the newest open row per machine (:147-155), so a second `open` row silently shuts the first lap: orders for it are then denied at dispatch-gate.js :389. Nothing reads the write of LAP.md itself.

## What I would do
1. In `decide`, check it with a "no" and a title naming one of the four is refused, giving `prove it (<that name>)`.
2. A BRIEF check inside the verdict gate, as a form red (missing, or not `held` / `wrong: <what>`); a HOLD or RED verdict keeps the red route.
3. `decideReadFirst` in tier-gate.js: new packets need a READ FIRST block naming a research file, or a line saying none was found and what was searched. Existing packets are not re-judged.
4. `handback_file`: an absolute path handed on is the file, read there or red; a relative one is the room's. Drop the two-copies red in verdict_text, its rule having changed.
5. `clean_tree` lists untracked files too (git leaves ignored ones out), named, private ones counted only.
6. `Verdict` followed by `::` and an identifier character is code, not a verdict line; `VERDICT:: HOLD` stays a near miss.
7. In the ring's gate, rank the copies by time and hash the newest, saying which. Wants the leads' view of which site is meant before I build it.
8. A pure rule over (LAP.md before, after), wired into tier-gate.js at Write, Edit, MultiEdit and the commit: refuse a row that becomes `open` while another row on its machine is `open`, and a row that becomes `parallel` without `PARALLEL: "…" (<date>, <path>)` in it.

## What could break
- 4: tests pin room-first and the disagree red; they change with the rule. A relative hand-on must still read the room.
- 5: every worktree holding scratch files or an uncommitted hand-back goes red. Measure on the real worktrees before trusting it.
- 6: narrowing the shape could let a held line hide; keep the mutant on it.
- 2: a lap in flight at the install gets one return per node. A hand-back that starts a line with BRIEF: for another reason reads as malformed; count on disk.
- 3: packets with no READ FIRST at all (landings, one-line orders). The on-disk count decides the form.
- 8: a `landed` row whose sha is not yet on origin reads open to the dispatch gate; judging that at the write would refuse the usual close-and-open edit, so the write rule reads the status word only. Replay LAP.md's 105 commits through it.
- 1: title words; the ruling takes that cost.
- graph.rs :2519-2807 and mcp.rs :2560 are A's this lap; main.rs is not mine.
