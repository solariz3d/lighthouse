# Packet L405, node floor: pane B: the circuit's slow section: its hill, its banked corners, the pits' level ground

LAP: L405 — floor: the ground of the race circuit's lower half (graph L405)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B the ground and the line's file; O the track on it, its edges, kerbs and boards; A the pits and the stand; P the outside land and the second join.

## His words
- 05:27: "that is a good base for the circuit, love the artifact u made, however, i wish there was a more technical section like very slow tight turns to contrast how many straight there are, and maybe, even in some corners, subtle banking, not like a t-180 track, but say a mound is built up higher on the edges of some turns to make some banking into it."
- 05:27: "also it puts it into perspective how big the damn canyon is, makes me see we could spread out the track a little bit with more turns"
- 05:18: "the circuit looks solid, would have to see how it is built into the environment with the elevation changes"
- 01:13: "simply build it with confidence,thats how id prove it"

## Make
You asked at 05:33 whether your ground should carry the floor's hills: **yes, all of it is yours,** the way it carries the shelf.
1. **First, within ten minutes, the line as one file** both you and O read: `app/home/world/outside/circuit_line.js`: corners [x, z, radius, lean in degrees], heights, widths, the start line, the short lap's link, word for word from `exo_memory/loop/map_l405_circuit_2026-12-24.md` (05:36, `plan6f.json`). Commit, post its sha for O. From then on a bend is changed in this file and nowhere else, by you: O posts what it wants moved.
2. **The hill under the tight part:** sixteen bends on one low hill, 5 to 25 m high. The ground follows the road's heights between the bends and dies away into the floor some 300 m out: one hill, not a road on a dam.
3. **The banked corners are earth:** where a corner has a number after its radius, the tar's bed leans by that many degrees, eased in and out with the bend; on the outside, past the kerb, the ground goes on up to 2.5 m over the tar's edge 15 to 20 m from the middle and falls away to the floor 36 m out. A mound of earth, a little grown over, never a wall.
4. **The pits' level ground:** A's place needs its pad level and its ramp dug: `PAD` and `TUNNEL` in `app/home/world/areas/circuit_pits/layout.js` on `a-l405-paddock` 64bdbbc, set at the new start line (-1950, -5940), racing towards (-2690, -5843), 5 m high.
5. **The run home** over its low back, and the last corner, 180 degrees round and banked by 9.

## How
- Your worktree `C:/consonance-scratch/b-l405-dive`, new branch `b-l405-floor` from your 12a1312. Yours: `tools/land/circuit_land.cjs`, `outside/circuit_line.js`, and the lines in `tools/hub-land.cjs` that call them. No push.
- Coarse ground carries all of this; the fine grid only where the bed of a banked corner needs it. The closed edge stays closed: `edge cells 0`. The land may lie in two files now (P's join 205badc); your own bake may stay one, P bakes the joined one.
- Shape first, then post `LAND READY: <path>` with the sha: O lays the tar on it.
- One look, two pictures: from above at a slant with the whole tight part in it, and from the driver's seat (eye 1.15 m) going into the second hairpin with its mound on the outside. A stand-in for the tar will do. Through `heavy-run.js`, BelowNormal, muted, title `zz-headless-test`; none while his hub or game is open or a hold stands. No test run; Harmonia runs them once.
- **Wrong if** the hairpins come out with corners in them (he has caught that once), or a mound reads as a kerb or as a T-180 bank.
- Refuse or change what you like: say why.

## READ FIRST
`exo_memory/loop/map_l405_circuit_2026-12-24.md`, whole. `exo_memory/research/race_circuit_2026-12-24/04_cut_into_the_land.md`: sections 1 and 2.

## Hand-back, ten lines
`exo_memory/handback/p-l405-floor-B_2026-12-24.md` in `C:/consonance-scratch/b-l405-rec`: verdict, brief, what stands, the pictures, the sha, the megabytes, the changelog and map lines, the BASE line below.
Aim: the line's file ten minutes after your start, `LAND READY` within thirty.

BASE: C:/consonance-scratch/b-l405-dive 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/loop/map_l405_circuit_2026-12-24.md
NEXT: B hand_on exo_memory/handback/p-l405-floor-B_2026-12-24.md when the ground is seen and O has its sha
