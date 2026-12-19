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
