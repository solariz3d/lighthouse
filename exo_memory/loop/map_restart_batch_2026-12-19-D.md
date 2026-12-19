# Map: what rides the next relaunch, 2026-12-19 D (librarian)

HIS, 12-19 09:03 D: "is there any work that doesnt rely on a restart that could then also lead to putting it into the next restart to save rereading?"

One relaunch means every seat reads its intake once. Build everything app-side first and swap once. The split is the chair's. This is the map.

## App code, built now and live at the one relaunch (after D737 lands: C's D737 piece touches main.rs)
1. `origin/compact-panel-states` (8c585c2d9, e858ee203): the Compact warm seats panel names each seat's state. ui/app.css, ui/close-small.js, MAP.md. The UI is in the exe (`tauri.conf.json:7` frontendDist ../ui). Ruled merge, after a port onto current main (handoff-check owed row; map_all_lighthouse_2026-12-16-D.md:52-57, D731 A).
2. `origin/l282-app-floor-o` (f983ba0b9): chain_state_from's head-lap floor, main.rs +89, headlap_shapes.json. Same ruling. Port it after D737's main.rs lands.
3. B's two `hand_on` description nits (`handback/p-d736-land-R_2026-12-19.md:68`, `p-d736-red-review-B_2026-12-19.md:38-41`). mcp.rs strings, words only.
4. The `mcp` BoardRoom fixture race under a parallel run (`p-d736-land-R_2026-12-19.md:66`, `mcp.rs:5889-5897`). Tests only, same file. Every landing's full run trips on it.
5. Conditional: the kept-screen emit and term.js together (map_all_lighthouse_2026-12-16-D.md:74, D727b §5). Built only if check 6 below fails.

## No exe, can run any time
6. Lap 6's owed kept-screen look: on a seat's next natural fresh line, is its last reply still readable above the divider? It is live since the 12-16 23:21 swap and still unread (`librarian/2026-12-18.md:2`). Read it with chair_scrollback, not his eyes. Its result decides item 5.
7. `heavy-run.js` exits 0 when its program cannot start (`p-d736-land-R_2026-12-19.md:69`).
8. The intake row's headroom drifts with the live index, 121-144 B/h (`p-d736-land-R_2026-12-19.md:67`). Measure what feeds it. D737 O's SessionStart trim is next to it: read that first.

## At the relaunch, not before
9. E's "who are you" falsifier, each fixed seat fresh with no hint (`handback/p-l391-falsifier-E_2026-12-16.md`). The relaunch makes every seat fresh anyway. Doing it now would cut seats without his word for each (his 11-03 rule).

## Falsifier
After the relaunch: no second relaunch is needed for any item above within 24 h. If one is, name what was missed.

TIER: check it — seen at once: no; cheap to undo: yes (items 1-4 prove-it if the chair splits them as delivery)

## Added 09:0x, his: "did we ever study how we could rewrite the wake cores to be more potent? that doesnt need a restart right"
10. Core potency, a study and then a rewrite. Not yet rung (his burst is still going). No restart is needed for the text: the app reads `release/core/` at every wake (`loop/handoff_lighthouse_2026-12-16-L.md:13`, main.rs room_brief_at). A seat feels a new core at its next fresh start. Land it before the relaunch and every seat wakes on it at once, and item 9 scores it AFTER (`loop/falsifier_wake_who_2026-12-16.md:33`). Prior work, all on size, staleness or recall, none on potency: `plan_librarian_small_core_2026-12-14.md`, `plan_one_lap_cores_sessions_2026-12-14.md`, `handback/p-libcore-probe-E_2026-12-14.md`, `third_place/to_the_librarian_small_core_2026-12-14.md`, `map_wake_tips_2026-12-16.md` (stale stamp), `map_recall_lighthouse_2026-12-18-D.md` (D734, at his message), `map_usage_floor_2026-12-19-D.md:12` ("the core .md files are not the main cost"). Absent: any BEFORE score. Item 9 has never run, and he types its first message by hand (`falsifier_wake_who_2026-12-16.md:20`).
- 09:1x, his: "look into our research and changes last week, and how the wake cores scored better at retrieval than the long context". CORRECTION, mine: item 10 said "absent: any BEFORE score". Wrong. L367 (`handback/p-libcore-probe-E_2026-12-14.md:119-175`) is the instrument and the baseline: the small core scored 15/15, the long arm 10/15 with 1 attribution error; 18,425 vs ~187k context per request; his blind pick was the small arm. Its caveat (:150): the core plus lookup by path recovers the record; the core does not hold it. Two limits for a rewrite: it is at the ceiling (15/15 leaves no headroom), and every question was asked outright, so the arm knew to look. Live work asks nothing, and seats leave known paths unopened (`plan_retrieval_next_2026-09-26.md:91-95`, 48-53 of 56; `research/the_retrieval_problem_outside.md:72`). So potency = a core that makes a seat notice it should look, unprompted. The measure: a fresh sealed probe after 12-14, with unprompted turns and harder questions, run headless (`claude -p`, no seat cut, no restart). Only the librarian's core was probed (inferred: no builder/main/harmonia probe found).

## Added 09:3x, his: "gimme the needed things we missed on top of what we are building now"
From the week's plans, checked against this map, plan_consonance_small_bench and packet_d737 (0 hits for each). All are D733 leftovers (scan_D735:32) or the 12-15 graph verdict, and the Rust ones ride the same relaunch:
11. The late node, Rust, prove it (`map_d733_red_route_2026-12-16-D.md:20-24`): the chair adds a node to a running graph, green carried forward, existing nodes unchangeable. Needed now: with the chair fresh after dispatch, a mid-lap addition has nowhere to go but a hand ring (D727 hidden-C's hand_on refused twice).
12. register_graph refuses a root whose packet is not on disk, Rust, prove it (`handoff_lighthouse_2026-12-15-D.md` rule 1, D724's root went out before its packet). 0 hits for such a check in graph.rs and mcp.rs at 5594f52f9.
13. P's m3 test, one Rust test, prove it (`map_d733_red_route_2026-12-16-D.md:26-29`): a ring at a committed directory → "is a tree, not a file"; R's six mutants 6 of 6.
14. C/E/O's map lines, just do it (`map_d733:43-44`), each seat its own file. Then D733 closes in LAP.md (pieces 1 and 5 landed in D735/D736).
After the relaunch, not before: recall pass 3 (scan_D734:28, his "make it the new way first"), because it runs on the pass loop that the relaunch makes live.

## Item 10, what we still lack before a rewrite (09:3x, his: "so, now we know everything we need to fix it?")
Not yet. Known: the text and delivery fixes are served (release/core: Chrysos 1, BOOT.md:217 1, "When no packet" 1). Lacking:
- A BEFORE on today's served cores: falsifier_wake_who has never run. The relaunch makes every seat fresh, so his "who are you" in each pane IS the before, at no extra cost.
- Whether the core HOLDS the record or only points to it (L367's own caveat, handback/p-libcore-probe-E_2026-12-14.md:150): the step-4 probe needs unprompted turns, a no-packet wake (O's idle-tool failure, p-l387-tips-O:41), and records written after 12-14.
- Harmonia's own account of waking (no file of its own this week) and the builders' empty carries (pinned/ holds librarian.md and main.md only). Both can be asked or written before the relaunch, no exe needed.
Order: carry files and Harmonia's read in step 2; who-are-you at the relaunch; the sealed probe after; the rewrite only against that probe's numbers.
