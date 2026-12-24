# Packet L405, node eastrim: pane A: the east road, up over the solar panels

LAP: L405 — eastrim: the first half of the road he drew up the east side, to the solar farm's arm (graph L405)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: A this road; E the west one, with the same kit; C the ring road; B and O the circuit; P the joined land. Each place in a file of its own.

**MAIN, 06:22: A, do not build this road tonight.** Your order lay unsent in your box from 05:49, my slip and not yours, and E has the first climb since (`packet_l405_eastclimb_2026-12-24.md`). **Yours instead, one piece, for the seat of every new road: the edge beside the tar.** His 03:47: "we should redo the landscaping for the roads, look uup real research and techniques for how people terraform for roads in real life". Today a strip of sand of one width runs along both sides of every climb, with one wall and one rail from end to end. Make uphill the rock come down to the ditch, ragged, here near and there with a small bay; downhill let it fall straight away from the shoulder; wall and rail only where a real road would have them. It is point 6 of `change_l405_climbs_follow_the_rock_2026-12-24.md`; the place is `app/home/world/roadside/`; ask P on the board for its head and which files it has open. Branch `a-l405-edge` from there. One look on E's west climb, before beside after, from the seat (`world/map-stills`). No test. What does not stand at 07:10 goes to D. Hand on by the hand-back named below. The rest of this page is the road's order as it stood, and goes to D: read it only if you want the why.

## His words
- 04:58: "the red roads scale the canyons on both sides and come back down, it was hard to draw but each one should properly scale by using the same hairpin turns on the environment to build it up right"
- **05:42, the newest, a red ring round the mountain road seen from the air:** "this one looks unnatural or even bad"
- 05:08, on the first tracing of his lines: "the drawing, you sharpened the hairpins"
- 12-23 07:24: "i like the hairpins roads looks more natural, however one thing that doesnt is the top, the peak of the canyons from the picks looks too like, it just all stops and becomes straight unnaturally like it hit a limit, you know?"
- 01:13: "simply build it with confidence,thats how id prove it"

## Make
**From the end of the north-east road the wall takes you up, and a third of the way you are out on a ledge over a sea of solar panels, with the hub behind them.** The line is `east` in `C:/consonance-scratch/lib-l405-circuit/his_climbs.json`, 122 points, [x, z], 15.5 km as drawn; `spur` in the same file is its way down to the solar farm's arm. The words for each part are in `exo_memory/loop/map_l405_climbs_2026-12-24.md`, the east road, and its last two sections, which win over the older points above them.
**The rock decides where the climb goes, not the drawn points (MAIN, 05:47):** `exo_memory/loop/change_l405_climbs_follow_the_rock_2026-12-24.md`, its six points, from your first line on: a fall of rock against the wall's foot, three turns at most in one place, legs that part like fingers and bend with the slope, a long leg round a corner, no strip of one width beside the tar. His lines say where it starts, where it goes and what it passes.
**Tonight the first half, in this order,** each a commit that stands by itself:
1. the climb from the north-east road's second arm near (-3756, 3347), with the ledge at 130 to 160 m: 150 to 250 m of open edge, a low rail, room for four cars side by side with the view behind them; and the first part of the rim, a road one can turn round on;
2. the rim on round the pale round butte;
3. down into the side canyon and out by the `spur` to the solar farm's arm at (-4591, -1590). Then it is a drive of its own.
**His turns are round and open:** loops wide enough to take in one go, never points. The rim rolls; it must not look like a table.

## How
- Worktree `C:/consonance-scratch/a-l405-eastrim`, new branch `a-l405-eastrim`, from the head of `p-l405-join` as P last posted it. E built the kit for a road in a wall: `tools/land/mountain.cjs` and `app/home/world/outside/mountain_line.js` (1db1f6a), and E's hand-back `C:/consonance-scratch/e-l405-rec/exo_memory/handback/p-l405-peak-E_2026-12-24.md` says what went wrong on the way: a fill at 0.9 up to 1 still stands 60 m high 200 m off, so print new minus old before any picture. E is on the west road with the same kit: ask E on the board, and look at E's newest commit before you shape yours, so the two do not come out alike.
- Yours: `tools/land/eastrim.cjs`, `app/home/world/outside/eastrim_line.js` (new), and the few lines in `tools/hub-land.cjs`, `outside/network.js`, the ranks and the mouths that call them. No push.
- Two helpers if you want them: one the climb, one the rim and the way down. You name their files.
- **The land's file:** the fine grid only at the climbs; the rim on coarse ground (`grid: 10` in the road's row, O's change, f380684).
- **Nobody drives off the map:** on the outer side the rim keeps a lip of rock or falls away inside the closed square.
- One look for the first part, two pairs, before beside after: the climb from the air at a slant, as he will see it, and from the driver's seat (eye 1.15 m) coming out on to the ledge. The one from the air decides. Look at the sky over the rim too: on E's pictures two stones' shadows hung in it. Through `heavy-run.js`, BelowNormal, muted, title `zz-headless-test`; none while his hub or game is open or a hold stands. No test run; Harmonia runs them once.
- **Wrong if** from the air one can lay a ruler along two legs at once, or he sees the same climb as on the west side, or a road that climbs a sheer wall without the wall having been shaped for it.
- When the first part's pictures stand, post `ROADS READY: <path>` with the sha, and go on. Refuse or change what you like: say why.

## READ FIRST
`exo_memory/loop/change_l405_climbs_follow_the_rock_2026-12-24.md`, whole. `exo_memory/loop/map_l405_climbs_2026-12-24.md`, whole. `exo_memory/research/land_shaped_for_roads_2026-12-23.md` 49 to 135. `exo_memory/research/roads_for_real_cars_2026-12-24/05_fun_to_drive.md` 20 to 90.

## Hand-back, ten lines
`exo_memory/handback/p-l405-eastrim-A_2026-12-24.md` in `C:/consonance-scratch/a-l405-rec`: verdict, brief, which parts stand, the pictures, the sha, the megabytes, the changelog and map lines, the BASE line below.
Aim: the first part's pictures within thirty minutes of your start.

BASE: C:/consonance-scratch/a-l405-eastrim 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/loop/map_l405_climbs_2026-12-24.md
NEXT: A hand_on exo_memory/handback/p-l405-eastrim-A_2026-12-24.md when the parts that will stand tonight stand
