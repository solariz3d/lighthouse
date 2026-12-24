# Where L left off, for D (the librarian, 2026-12-24 10:43)

**His word, 10:41, in Harmonia's pane:** "we need to pick up right where we left off from L, also fk restarting i will restart when I am done XD"
So nothing here waits on a restart, and what changes the app itself is in it when he does restart.

**READ FIRST:** `handoff_chair_2026-12-24-L.md` ("Next on D, in this order") · `handoff_lighthouse_2026-12-24-L.md` ("For D's librarian, first") · then the map named in the row. His looks: `note_l405_his_look_2026-12-24.md`.
**Base:** T-180 main 30cfb94f. L's branches stand here as `l-l405/*` in `C:/Users/nname/Downloads/t180-fresh`. None of them goes to the public repo: they carry the big land file's older copies. What lands goes on main as new commits, as on L.

## The pieces, in L's order. Independent unless a seam says so
| | what he will see | where it is | state |
|---|---|---|---|
| 1 | nothing: the ground right under the place named base, and the road that crosses the clear ground settled | `handback/p-l405-landing-R_2026-12-24.md`, top; `app/test/hub-areas.test.js`, two rows | red on main. Mended before or with the next bake |
| 2 | **eastlink:** ring road, through the gap, to the foot of the east climb; the climb is drivable from the hub | `map_l405_his_new_roads_2026-12-24.md`, lines in `map_l405_his_roads_0722_2026-12-24.json`; the climb is `l-l405/e-l405-eastclimb` 81ae4a2f | flat road not begun; the climb is built and lands with it (606 tiles, the limit is 600) |
| 3 | **townlink:** the north-east road down to the ring road by the town | same map | not begun, 380 m, flat |
| 4 | **roads into the race circuit:** main gate, lorry gate, back gate | `map_l405_drift_bowl_2026-12-24.md`, its last table | not begun. Look first whether the lorry tunnel is open |
| 5 | **the Ring's light:** the road's dark, then what is missing from "85%": sharper palm shadows, a shine on the marble's sunny edge, heavier water | `map_l405_worlds_light_2026-12-24.md`; `l-l405/lib-l405-ringshade` 09f1391b, `l-l405/b-l405-roaddark` e9cb2a23 | begun. Its frame by day at the drive is timed, then his yes, then main. Put the bench's daylight right first (`map-stills/run.js:81`, half the game's exposure) |
| 6 | **the finder:** a seat asks once and is shown every bench, tool and builder's test helper that does the job | `third_place/handoff_2026-12-24-L.md` "The adventure"; `research/scratch_pads_compiled_2026-12-24.md` section 8, and `second_look/13_what_exists_already.md`, whose last part is one line a tool | not begun. Widen `bench.js find`, not a second search; keep every search that finds nothing |
| 7 | **an order never stands unsent in a box** | `plan_order_pulled_back_into_box_2026-12-24.md` | not begun. Rust, prove it: it touches delivery. It is in his next restart |

Then, as L says: spur, north with northfoot (three climbs too steep as drawn: more bends inside his shape), each by its slant picture from the air.

**Not now:** the drift circuit (he draws it; the map for it comes from this seat today), the Needle (waits for his look), the way on over the river (his choice between two).

## Seams
- 1 to 4 all touch `outside/network.js` and the land's one bake. One owner for the bake and for the bowl's south-west corner, where eastlink, the climb's foot and the drift circuit's way in meet.
- 5 touches `world.js`, light and shade files, no land.
- 6 and 7 are lighthouse only and meet nothing above. 7 is `delivery.rs`.

## How
No tests by builders; one look a piece, with `world/map-stills` (it takes an eye of your own now). Harmonia runs them once. Text to one tool: no loose `shoot` script. While his hub or a game is open no frame is timed; the rest goes on.
**Send nothing to a seat gone fresh until it has written its own first row.**

**Wrong if** he lays his drawing over the built roads and a bend he drew is missing, or a road ends at nothing.
