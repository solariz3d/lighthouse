# Packet L405, node outside: pane P: the desert goes on beyond the map

LAP: L405 — outside: the land you see from the top of the rim roads (graph L405)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: P this one land and, after it, the second join; B the circuit's floor; O the track; E the west road; A the pits, then the east road; C the canyon's road, then the ring road.

## His words
- 05:19: "one thing i just thought of, the mountain roads that look down outside the map, what type of illusion should we do to make it look real without destroying perfomance. since before the plan was to keep everything inside the canyon so it didnt expose the outside world, but now you can be on top and look down"
- 01:13: "simply build it with confidence,thats how id prove it"

## Make
**You reach the top of the rim, look the other way, and the desert goes on to the end of the world.** A wide plain far below, a white dry lake, dark mesas standing alone, a river's green line leading away, pale mountains at the back, cloud shadows crossing slowly. Today the square ends there in plain haze.
How it is built, in numbers: `exo_memory/loop/map_l405_outside_2026-12-24.md`, section "Make": one ring of land from the square's edge out to 70 km, one mesh, one draw, 50 to 75 thousand triangles, the earth's curve in it, colour by height and slope in the shader and no picture loaded. The librarian's model to stand in: `C:/consonance-scratch/lib-l405-circuit/rimview/index.html`, its height rule `wild(x, z)` in `make.mjs` beside it.

**In this order,** each a commit that stands by itself:
1. The land, its colours and its air, seen from the top. The flat disc of 11 km that lies there today (`desert.js` 137, `desert-ground-far`) goes, if yours covers what it covered.
2. The two painted ranges: they stay for low eyes and go over into the real ones as the eye climbs.
3. Cloud shadows, inside the square and out alike, slow.
4. By night the few points of light and the one mast.

## How
- Worktree `C:/consonance-scratch/p-l405-outside`, new branch `p-l405-outside`, from your `p-l405-join` 205badc. Yours: one new file in `app/home/world/outside/`, and the lines in `desert.js` that call it. No push.
- **It costs him nothing where he is most:** below about 60 m of eye height inside the canyon the ring is not drawn at all, if the rock hides it; one look from the ring road and one from the south basin tells.
- The edge of the square must not show: same colours on both sides of it, first row under it as the map says.
- If far things flicker against each other with the far plane at 75 km, draw the ring first with a depth range of its own.
- One look, three pictures: from the mountain road's lookout by day looking outward (that is the highest eye that stands today; add one free eye at 450 m over the east rim for what the new roads will see), the same by night, and the ring road, which has to look as it did. Through `heavy-run.js`, BelowNormal, muted, title `zz-headless-test`; none while his hub or game is open or a hold stands. No test run; Harmonia runs them once.
- **Wrong if** he can point at the line where our square ends, or if it reads as a painting when he drives along the rim, because nothing in it moves against anything else.
- When part 1 stands, post `SHEET READY: <path>` with the sha, and go on. Refuse or change what you like: say why.
- **The second join waits for you:** when it is delivered while you are on part 3 or 4, commit what stands, hand this on, and take the join.

## READ FIRST
`exo_memory/loop/map_l405_outside_2026-12-24.md`, whole. `exo_memory/research/land_shaped_for_roads_2026-12-23.md` 49 to 135, for how the rock here is stepped, so that the far mesas are its brothers.

## Hand-back, ten lines
`exo_memory/handback/p-l405-outside-P_2026-12-24.md` in `C:/consonance-scratch/p-l405-rec`: verdict, brief, which parts stand, the pictures, the sha, triangles and draws, the changelog and map lines, the BASE line below.
Aim: part 1's pictures within thirty minutes of your start.

BASE: C:/consonance-scratch/p-l405-outside 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/loop/map_l405_outside_2026-12-24.md
NEXT: P hand_on exo_memory/handback/p-l405-outside-P_2026-12-24.md when the parts that will stand tonight stand
