# B's carry (2026-12-25, 14:30, on D)

**D849 cdrive: code committed on `b-d849-cdrive` in `b-d799-hall-rec`, NOT handed on; D841 is inside it and gets no hand-on of its own.** Draft `handback/p-d849-cdrive-B_2026-12-25.md`.
- **ON THE RING, in this order:** D846's two films, D848's picture, then (this branch checked out) `sh C:/consonance-scratch/b-d849-out/ring.sh` in the background: tests, mutants, the rehearsal; no real delete or move. Then the figures into the draft, the librarian reads `<data>/janitor-rehearsal.json`, hand_on.
- D848's draft is on `b-d848-pool-rec`, D846's on `b-d846-shadows-rec`: switch this folder for each hand-back. The D841 lines below are replaced by this.

**D848 pool: half done, NOT handed on; waits for MAIN's ring (his hub is open).** `b-d848-pool` 7ba0bd08 in `b-d799-hall`; draft `handback/p-d848-pool-B_2026-12-25.md` on `b-d848-pool-rec` in `b-d799-hall-rec`. The bushes are proven and mended; the dark squares in the spray are not looked at.
- **ON THE RING, in this order:** 1. D846's two films (switch both folders to the D846 branches first). 2. Back to the D848 branches, then `sh C:/consonance-scratch/b-d848-out/shot.sh C:/consonance-scratch/b-d848-out/now`. 3. D841's runs.
- Squares gone in the picture: say so, change nothing. Still there: a softer edge for the spray only (`ringShade` in `ring/marble.js` is the stone's too) and shaded drops no darker than the sky behind them (`shade` in `ring/jets.js`).

**D847 steer: GREEN, handed on, not joined.** `b-d847-steer` affd08e3; `handback/p-d847-steer-B_2026-12-25.md`. Classic, Modern and Active are out of the hub; D839 and its one opening of the game are withdrawn (his 13:55).
Gates green 14:1x; both folders are back on D846. His word on the installed build, without D846: the popping is much better, "still happens like 15-25% the orignal amount".

**D846 shadows: code committed, NOT handed on; waits for MAIN's ring (his hub is open).** `b-d846-shadows` b8018576 in `b-d799-hall`; draft `handback/p-d846-shadows-B_2026-12-25.md` on `b-d846-shadows-rec`.
- On the ring: `sh C:/consonance-scratch/b-d846-out/go.sh <checkout> <out> "the reactors behind the hub" <a git folder to stand in>`, twice: `b-d846-out/before` (the base) into `noon-before`, `b-d799-hall` into `noon-after`; about 3 minutes each. Then the figures into the draft, a look at the films, Alpha's "D846 CAUSES" on the board, hand_on.
- **The mark: no jump left in a shot.** His 15-25% is an estimate, on 1e42c2bf, without this mend or Alpha's. In both films look also for the rock's picture sharpening or changing, not only its shadow: he says canyon textures (`loop/update_d846_what_is_left_2026-12-25.md`). Tell Alpha what is seen.
- What to turn if he speaks: how long a shadow takes to creep, `RAMP` in `outside/landdraw.js`; when a place's own picture is taken, `due` in `kit/shadow.js`; the building's, `keep` in `hub/sun.js`.

**D841 archive: code committed, NOT handed on; waits for MAIN's ring after the build.** `b-d841-archive` 49e6101f1 in `b-d799-hall-rec`. On the ring: `git switch b-d841-archive`, then `sh C:/consonance-scratch/b-d841-out/all.sh` in the background (tests, 34 mutants in three runs, two dry runs). No hand-back written yet; what goes in it:
- Nothing went over since 11-29: no script calls the seal, and it refuses a folder with no LAP.json (2 of about 720 have one). Logs (class b): last moved 11-12; Claude Code now names its temp folders by a code, and `ROOM_PROJECT` in `janitor.js` looks for "consonance".
- BRIEF wrong in part: of 239 GB of ours on C: about 180 are git worktrees (380 folders), which the packet rules out. `worktrees_dirs` in his config does not name `C:\consonance-scratch`. The first dry run is `b-d841-out/dry.json`; the second in `all.sh` measures it with that folder named.
- 3 days for builds and laps alike. The low-space line goes to `janitor.jsonl`: the janitor has no way onto the board.

**D837 stops: GREEN, handed on, not joined.** `b-d837-stops` in `b-d799-hall`; `handback/p-d837-stops-B_2026-12-25.md`; sheet `C:/consonance-scratch/b-d837-out/clips.jpg`. What to turn if he speaks:
- The shade's posts: every third line, `k += 3` in `drift_paddock/index.js`. The drive-in's sign: `board` in `cinema/index.js`.
- A thing beside the drift track hangs or is missing: `seated` in `drift/where.js`. A lamp at the Needle: `lampsOf` in `circuit_needle/lamps.js`. After a new land bake look at both.
- Not judged by night: one drift mast and two Needle lamps shine from a new place.

**HANDED ON, 11:15, not joined:** depth D830 `b-d830-depth` d173d5e5 (in `b-d812-begin`); engines D827 `b-d827-engines` 1c3996c2 (in `b-d804-music`). His ear and eye have judged neither.
- **Owed: the hub's frame time before and after the depth,** when the chair rings (Echo first). Bench `world/frame-times`, before = `r-d799-t180` 4f5fa73a.
- If he says the reactors still shimmer after the build: what is left is palms and pylons thinner than a dot, not depth and hardly the sheet of shade; softer edges or fewer of them from afar. Not begun.
- What to turn for the sounds: `p-d827-engines-B`, "What to turn if he speaks". Page: `C:/consonance-scratch/b-d827-out/index.html`.
- My run scripts put the time limit INSIDE the slot (`b-d830-out/shot2.sh`, `eye2.sh`, `look2.sh`, `voices.sh`); outside it, waiting for a slot kills the run.

**Everything below was written on L at 05:00; the first order in it, own environments in the real app, has still not run.**

**FIRST ON D, in this order (chair, 12-25 06:03). Own environments, `b-l406-own-environments` 623a508f; nothing new before 1 has run:**
1. **The real app:** its file window, Add environment, Add object, Rename, Remove, then close it and open it again: do the environment, its objects and a saved track come back? `environment_add` and `environment_write` (`src-tauri/src/environments.rs`) have never run in it and have no test of their own.
2. **Size:** a third handle on the ring. `size` is in the data, and `placed` in `app/core/objects.js` and the ground's sums reckon with it already.
3. **A `.blend` picked as it is.** His: "most creators prob use blender". `src-tauri/src/blender.rs` finds Blender and runs it with no window; run it with the file's scripts off, and export with Apply Modifiers on, so that mirror and array come along (that they are left out otherwise I have not tried). What comes out goes through `environmentfile.js` like any other. No Blender here: say so, and how to export.
4. **Changing an environment changes it for every track drawn there.** Say it on the screen at that moment, with how many tracks (`tracksIn`), not only afterwards.
5. **Bench:** `steps` (the ground in its level steps) into the picture job of `world/land-from-above`; it is `rimsouth/steps.cjs` in L's scratch.
Every `C:/consonance-scratch` path below is on L only.

**Meetings of roads, `b-l406-meet1` 080ebd17: eight built, not joined, he has not judged them** (15, 19, R, C, H, 1, 9, 6; `handback/p-l406-meet1-B_2026-12-25.md`). FIRST THERE: 6 from the seat, its fan is too hard to see and its dust begins with a straight cut. The list with the other batches: `loop/meetings_list_2026-12-25.md`. What to turn if he speaks:
- A corner too wide or too tight: `sharp`, `wide`, `ease` of its row in `hub/roads_meets.js`. The wedge between two roads looks like a lane, or too broken: `PALE` in `hub/roads_splits.js`. The dirt fan too big, or too much dust on the tar: `wide`, `tail`, `SPILL` in `hub/roads_dirt.js`.
- 9 has its elbow again: `ROUND` in `roads_splits.js`.
- He misses the old way to the farm: the first points of 'to the solar farm' in `outside/network.js`.

**Own environments and Objects: built, not joined, he has not judged them.** `b-l406-own-environments` 623a508f. Hand-backs: `p-l406-own-environments-B`, `p-l406-pieces-B` (2026-12-25). What to turn if he speaks:
- The light or the sky over a brought in scene: `app/preview/ownworld.js` skyPicture, the sun's 3.4, environmentIntensity 0.42. The plain ground's colour: `flat` there.
- How a thing is taken hold of, or from what width it counts as ground: `app/core/objects.js` thingAt, LAND. Its words and buttons: `draw` there.
- What a file may be: `app/core/environmentfile.js`, the limits at its head.
**The rim road's south: a line, nothing dug,** waits for his yes on places 3, 6, 9, 10. Newest: `b-l406-rimcross` 8c5e7ae7 (both bridges straight, `p-l406-crossings-B`), over `b-l406-rimsouth` 0870e65e. **The square junction** waits for his eyes: ccd9918a.
**Before a browser:** `sh C:/consonance-scratch/b-l406-out/browser.sh "<what>" <program>`: it stops by itself while the hold stands or his app or game is open.

**L406 environments: handed back.** `b-l406-environments` 36303945, must land with E's line in `app/preview/index.js` (`worldHere`). The rows: `app/core/environments.js`. The desert is on only where `%APPDATA%/com.solariz3d.t180-track-builder/environments.json` holds `["desert"]`, no byte-order mark. If he does not see the list: that file first. The first view from high up is E's. The junction table is C's now, my lines in `C:/consonance-scratch/b-l406-out/meetings/lines_B.md`.

**L406 square: one junction built whole, waits for his eyes.** Code `b-l406-square` (in `b-l406-west`, its baked land uncommitted there); page `C:/consonance-scratch/b-l406-out/square/index.html`; hand-back `handback/p-l406-square-B_2026-12-25.md`, row 6 is what the next 36 need. All in `hub/roads_square.js`: corner `r` in SQUARES, WIDER and OPENS the flare, STOP and DASHES the paint, SWEPT how far the sand is kept off. Pictures: `b-l406-out/sq_eyes.sh <checkout> <out>`, with CONSONANCE_PUPPETEER set.
**The sound page's list:** `b-l406-soundpage` 5703d1e0, for D.

**L411 starts: each car its own start.** Code `b-l406-starts`, its words `b-l406-words` ea0a9fa8 (Rust, one clause). Hand-back: `handback/p-l406-starts-B_2026-12-25.md`. His ear has not judged it: `C:/consonance-scratch/b-l406-out/starts/index.html`. All of it stands in `app/home/world/sound/start.js`. What to turn if he speaks:
- One start too long or too short: `turn`, `row`, `wind`, `apart`, `climb`, `gap` in `planOf`. The knock too loud: `pop` there. A squeeze too soft: `depth`.
- A car takes the wrong kind: `saysOf`; `told` in the voice says where each number came from.
- To hear any change: `bash C:/consonance-scratch/b-l406-out/voices.sh <out> --checkouts <old>,<new> --labels Old,New` (the bench `world/car-voices`).
- `data.acd` is encrypted and stays shut, by the app and by a helper (chair, 12-25 01:59).

**L410 west: handed on.** The road along the west rim, 13.0 km, from the end of the west climb to the gooseneck. Code `b-l406-west`; C joins and bakes it with the other roads. Hand-back: `handback/p-l406-west-B_2026-12-25.md`. Everything of it stands in one file, `outside/westhigh_line.js`: UP, RIM, DOWN are its places, then what the rock does.
**To try a change in seconds:** `C:/consonance-scratch/b-l406-out/west/go.sh a c3` (figures and pictures), `seat.sh <name> <metres>` (the driver's seat). The bench does the work: `rock` and `settle` in `world/land-from-above`, on `b-l406-rec`.
**If he says the way down is not his line:** it winds round the canyon because 350 m of height want 4 km of road; he drew 1.
**If he says the wall behind the three bends is too big or too even:** the poly at y 317 (its ledge) and `lays` in the same file.
**If he says the rock beside the tar looks cheap:** in the bowl it was my ground standing over the road, mended in `tools/land/laid.cjs`. In real rock it is `face` in the road's `rock` (height, how much it varies, how much the ledge jumps, how steep); a pale strap is left at 9900 m.
**If a car gets out of the map in the west:** LEDGE and KNOBS there, the third row of LINES in `tools/land/hogback.cjs`. Flood the BAKED land, never only the trial: the grid blurs a step.

**L406 heard: GREEN, handed on.** The new cars' packed banks play again (`b-l406-heard` 4839cf0a). His ear has not judged it: `C:/consonance-scratch/b-l406-out/heard/index.html`.

**D812, D804, D799, D802: in main 29eb311e, installed.** What to turn if he speaks:
- The road starts in the ground: `app/core/worldground.js` LIFT, SIDE, LEAN. He loses the road after the click: `hold` in `app/core/panel.js`.
- The music is a filter, or too much hall: `sound/speakers.js` HALL (3); the dip under the revs: `dip` there; too quiet at first: controller.js DEFAULTS.music.
- The Hall is too dark or too bright: `areas/drift_hall/index.js`, `back` by day, the 1.5 and 2.2 at the lamps; its shape is `solid` in `shape.js`.
**The first Assetto test:** `research/assetto_big_maps_and_baked_light_2026-12-24.md`.
**The Ring's light:** waits for his yes. On D the pair (`b-d795-out/pair/pair.jpg`); owed before it installs: the marble's veins run across the cars' paint. After each change for the day, look at the night: it is his pick and stays.

**Read the hold before EVERY command, a git commit too.** The check goes first in the same command. While it stands, Read, Edit and Write only.
