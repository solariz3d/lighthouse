# Packet L404, landing: Harmonia (R): the free speed

LAP: L404 — the landing of the smooth world's second lap (T-180 and the room)
When the app rings that L404's pass is in: 7 nodes, three of them ends (free, lanes, palms).
TIER: prove it (install, push, deletes) — seen at once: no; cheap to undo: yes
SPLIT: none: one lander, one landing, at the lap's end; P has joined the three parts already.

## His words
- 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 05:25: "keep in mind, this is for ultra PCs like ours. Most users will be in the range of 144-240hz monitors. but it doesnt mean we cant push beyond that and make it for ourselves first."
- 12-22 22:53: "...optimized while remianing good looking while also getting even better as its optimized"
- 04:14: "what is taking so long btw, over relying on tests again there is no way?"
- 05:38: "ahhh the confusion is the stupidity of not having the themed option both in builder settings, and hub settings"
- 05:40: "also, some of the car camera shots come way too close up. also weird bug", with a picture of the road at the gate cut off in a straight line close to the camera

## What lands
1. **On T-180 main:** branch `p-l404-free`, if free's hand-back says `VERDICT: GREEN` and its gates are green. It holds O's still things and the mirror's short list, B's "send only what changed" and two sliced loads, A's land order, beams and cliffs, less whatever P took out by name.
2. **On lighthouse main:** `p-l404-free-rec` (the picture check on `map-stills`, and the records of O, B, A and P), `e-l404-lanes` (the bench and the page `loop/sheet_world_cost_2_2026-12-23.md`), `c-l404-rec` (the count and the trial's patch). Each pane's earlier branch is inside a later one: check with `git merge-base --is-ancestor`, and merge whatever is not.
3. **On T-180 main, after free: `lib-sheets-lie`, tip 469ed3e** (changed 06:35; the librarian's; `loop/note_l404_three_hub_fixes_2026-12-23.md`). It holds `lib-hub-theme` d06c88f, so one merge brings all four fixes: e84b6d3 the gate's road 2 cm over the sand, 456ec56 seven car shots moved back, d06c88f the theme on the hub's own Settings page, c859910 the places' shade and lamplight and the desert's roads lying on the land's own points (469ed3e is its map line). It changes the picture on purpose, so it is merged here and never into a branch P compares. At 06:35 it merged without a conflict onto each of O's, B's, A's and C's branches; if `CHANGELOG.md` conflicts, keep both sides. If the fourth fix is wrong, land d06c88f instead. Its finer sheets build in 16 ms at most, as before (`landPatch` timed by itself, old beside new); what they cost a frame is not measured: say so in the hand-back, E takes it next lap.
4. The MAP.md lines the hand-backs carry for you, in both repositories. This time the file lists let the `map` gate read them, so a `map` red is a real one: a new file with no line. Write the line from the file's head, say so, and land.

If free is HOLD or RED, or never came: none of the free speed lands on T-180; `lib-sheets-lie` lands by itself on 935f8ec and is installed, and the room's side still lands. If lanes or palms is late, free lands without it. Say what stayed out.

## What does NOT land
- **C's trial, `c-l404-palms`,** on T-180: a test for the next lap. Its branch and its worktree stay on this machine; its patch is in C's evidence.
- **The curved ramp, `lib-ramp-curve`:** it waits for his word. Leave it and every other `lib-*` thing alone, except `lib-sheets-lie` above.
- **`FULL` in `kit/thin.js`:** E times 160 beside 110. The number changes only on his word.

## Checks
- The tests of the touched files on the merged tree, in parts that run side by side; two heavy slots, no more. On plain main at 935f8ec I ran the 13 files these pieces touch: 118 of 118, 19 s. **No full suite.**
- The pictures were compared by P. You take one look at the merged main in the headless page: the hub opens, the plants stand, the mirror shows the cars, the solar farm's ground lies right from the air, and no page error. For `lib-sheets-lie`: the gate's road and the track by the plant, seen from close to, have no straight cut across them, and Settings in the hub shows the theme row. Its own tests: `world-lie`, `hub-roads`, `world-idleshots`, `home-settings-page`, `home-windows`.
- The four timing rows that stood red on L before are known (`handback/p-d760-landing-R_2026-12-23.md`, sections 5 and 6). Any other red is new: look at it first.
- Before the push: the credential scan (`push-gate.js`), and a look through both diffs for his email, lap ids, room paths or words of his in T-180, other makers' names or pictures, and any private project.
- **Ruled by MAIN, so not a reason to hold:** O's still things miss their must on script (25.6, 28.8 and 13.9 % off, against 35, 30 and 15) and stay in, because the must was wrong. A's land (commit 004817a) stays in, though P can see a difference over the map: it is for the better. Main draws dotted dark lines across the plain where the land's tiles meet, and with the change they are nearly gone (P's `plain_main_above_join_below.png`, looked at by MAIN at 06:48). Without the land the whole set, 126 views, was the same as main.
- A gain not measured is not a red; it is a line in your hand-back, in P's and E's own words.
- No run without an end of its own at 6 minutes, a build apart.

## Install, on L only
Build and install T-180 main when no `t180-track-builder.exe` is running; never close it. Keep a copy of the present program beside it first. If it is open, leave the build ready and say so. No public release. Nothing on D.

## Leave nothing behind
Once a branch is on GitHub or in main, its worktree under `C:/consonance-scratch/` named `*-l404-*` goes, and so do the `*-l404-out` folders; the same for E's `e-l403-*`, which were kept for this run. The worktree `lib-hub-theme` stays (07:12: it stands on `lib-roof-bays` now, and the librarian works in it). With main, push the branches `lib-roof-bays` 6641197 and `lib-ramp-curve` 8b9395c to origin, not merged. `c-l404-palms` stays. Before removing one, look in it: no uncommitted work, and no junction or link (a removal follows a link and empties what it points to). Everything else there is somebody else's.

## READ FIRST (paths under `exo_memory/`)
1. His words, above, and `loop/start_smooth_2_2026-12-23-L.md`, where they stand.
2. `research/frame_rate_standards_and_beyond_2026-12-23.md`, sections 1, 5 and 6.
3. `loop/framerate_swarm_2026-12-23/9_critic_our_code.md`: "What fell" and the table of ten. Then `0_measured_still_things.md`.
4. The ends' hand-backs: `handback/p-l404-free-P_2026-12-23.md`, `handback/p-l404-lanes-E_2026-12-23.md`, `handback/p-l404-palms-C_2026-12-23.md`; then the four behind free.
The hand-back names which of these you opened.

## Hand-back
`exo_memory/handback/p-l404-landing-R_2026-12-23.md`: what is on main in each repository, by commit; the tests' figures with their commands; what stayed out and why; whether it is installed; what was removed and what was left. At most 6000 bytes. Everything pushed by 07:45; this machine goes off at 08:00. If time runs short: push first, install second, clean up last.

SOURCES: exo_memory/loop/start_smooth_2_2026-12-23-L.md; exo_memory/loop/graph_L404.json
NEXT: Harmonia lands and rings the librarian with exo_memory/handback/p-l404-landing-R_2026-12-23.md when the app rings that L404's pass is in
