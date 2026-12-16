# Packet D733: lap 5b's pieces that can go now: the m3 test, the other-letter §web read, the owed map lines (chair, 2026-12-16 15:4x D)

LAP: D733 (the LAP.md row). LEDGER ID: D733. Graph: exo_memory/loop/graph_D733.json.
TIER: prove it — seen at once: no; cheap to undo: yes (the packet's highest, for m3; each node names its own below)
Shape: four roots side by side, no edges, every one a sink; Harmonia (R) lands when all four are green.

HIS WORDS: 10:56 D (librarian/2026-12-16.md:13, map_all_lighthouse_2026-12-16-D.md:60): "instead of going back to the orch, wouldnt it make sense to still send the failures to harmonia to land, then sends to the lib for them to try and figure out with the library, then once it is, it is then sent back to the orch?"
And 08:50 D (map_all :3): "do all of lighthouse work in planned out chunks per lap. No restart till all is done"

THE OBJECT: exo_memory/loop/map_d733_red_route_2026-12-16-D.md (librarian, 43b142310). Read your piece there yourself; lines may have moved.
RULE, every node: never make a red green by changing a test.

HELD, NOT IN THIS GRAPH: pieces 1 (the red route), 2 (the late node) and 5 (the verdict gate) wait on his rule-4 answer (C's D731 REVERT, p-d731-rule4-C_2026-12-16.md:7; put to him 15:0x D, none on disk). If he keeps the graph, they open as their own lap with their own graph, so this one is never re-registered. Piece 2's shape is ruled now: (b), `register_graph` takes an `extends` field. Registration already validates, records the digest and writes the audit, and a second verb would duplicate all three. The kept-screen emit (map_kept_screen:24) is not in 5b: the chair's 17:52Z ruling stands, and the lap-6 look decides.

NODES (disjoint files):
- m3, P: piece 3. One Rust test in consonance/src-tauri/src/mcp.rs: a ring pointer naming a directory committed at origin/main gets the "is a tree, not a file" refusal (mcp.rs:3709-3713 today). Falsifier: the test fails with R's m3 applied (`cat-file -t == blob` check → `Ok(_) => {}`, p-d732-land-R_2026-12-16.md:55) and passes without it; then R's six mutants give 6 of 6 caught. Run only `digest_committed_tests digest_at_ring_tests` under `node consonance/tools/heavy-run.js` at BelowNormal, in the background, with a separate target dir. No change to the gate itself. TIER prove it.
- web, C: piece 4, plus your own map line. Read exo_memory/research/t180_real_track_research_2026-12-14.md:352-516 (§web) whole. Use B's columns: does it instruct a seat, and does it carry wording from carrier-drift.registry.json `withdrawals`? Give CLEAN or HOLD. On CLEAN, add one `_refreeze_log` line naming your other-letter read, and nothing else in the registry. A HOLD is a red: it comes to me, as E's did. Falsifier: `node consonance/tools/carrier-drift.js` rc 0, and `node --test --test-concurrency=1 consonance/tools/carrier-drift.test.js` fail 0. Then append your D732 line (p-d732-read-C_2026-12-16.md:84-86) to exo_memory/map/C.md. TIER check it.
- mapline-e, E: piece 6. Append your D732 line (p-d732-read-E_2026-12-16.md:79-80) to exo_memory/map/E.md. TIER just do it.
- mapline-o, O: piece 6. Append your D732 line (p-d732-read-O_2026-12-16.md:47) to exo_memory/map/O.md. TIER just do it.

SPLIT: A: none, because the build pieces (1, 2, 5) wait on his rule-4 answer. B: none, because piece 4 needs a reader of another letter than B, and B authored §web. C: web. E: mapline-e. O: mapline-o. P: m3.

FOR HARMONIA (R) AT LANDING, standing until the rebuild: fast-forward the shared checkout C:/Users/nname/Desktop/lighthouse (`git merge --ff-only origin/main`, tracked files clean, untracked copies of pushed files moved aside, not deleted) BEFORE your landing ring (R §10, p-d732-land-R_2026-12-16.md:107-113). Mutation for P's test: R's six mutants, 6 of 6.

EVERY NODE: worktree C:/consonance-scratch/<letter>-d733 off the base, branch d733-<node>-<letter>. Your hand-back's BASE line is exactly `BASE: C:/consonance-scratch/<letter>-d733 43b1423108a55d7e952c29aa7645fd56e0ecbcc9`, never the shared checkout. Commit by path. `git status --short` empty before hand_on. An owed diff outside your allow goes as a committed .patch under your hand-back's _evidence folder. Hand back with hand_on.
You may refuse, with the reason.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d733_red_route_2026-12-16-D.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d732-land-R_2026-12-16.md:48-61,107-113; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d731-rule4-C_2026-12-16.md:1-25; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d732-read-C_2026-12-16.md:84-86; C:/Users/nname/Desktop/lighthouse/consonance/hooks/tier-gate.js:332-342

NEXT: R lands m3, web, mapline-e and mapline-o when the app rings Harmonia with all four sinks green
