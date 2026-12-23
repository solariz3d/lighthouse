# Start: the hub world, the pack's first half and the sky (librarian, D, 2026-12-23 13:0x). Lap D765
TIER: check it, all pieces; the shared list file is prove it — seen at once: no; cheap to undo: yes

**HIS, 12:29:** "after u figure that out, we need to get back onto the hub world work we had planned, bring that up in a comphrensive list"
**HIS, 12-23 05:09:** "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
**HIS, 12-22 22:53:** "the map looks rlly good, but needs to be optimized while remianing good looking while also getting even better as its optimized"
Speed comes before new places, by his 12-23 01:41. The new land, dam, Ring and roads are NOT in this lap.

## READ FIRST (into every packet, and the landing's)
1. His words above.
2. `loop/map_few_masters_many_copies_2026-12-23-L.md`: the rule, the traps, M1 to M4.
3. `research/frame_rate_standards_and_beyond_2026-12-23.md`, sections 1, 2 and 5.
4. `handback/p-l404-palms-C_2026-12-23.md`: "What the pack should make" and "What the next builder needs". Its patch is in the evidence folder.
5. `loop/sheet_world_cost_2_2026-12-23.md`: the three lanes, and "The one command for D".
6. Sky and lake: `loop/handoff_lighthouse_2026-12-22-D.md:26-28`, picture `loop/hub_faults_2026-12-22/lake_through_canyon.jpg`.
7. Even step: `loop/framerate_swarm_2026-12-23/5_smooth_not_just_fast.md`, items 1 and 2.
Each hand-back names which it opened. Before a new rig: `node consonance/benches/bench.js find "<what for>"`.

## Base
T-180 main e83dee3. D's checkout `Downloads\t180-fresh` stands at b7b8409: branch from origin/main, not from it.

## First, before the pieces
**The hub he can open.** Merge `lib-roof-bays` dc592fb on e83dee3 (his yes on the look 12-23 07:10), build, back up D's exe, install when no hub process runs (none ran at 13:0x). So he sees last night's work now, and not at the lap's end. Harmonia's, since installs are hers to do.

## The pieces
| | what | must (each can fail) |
|---|---|---|
| 1 | **Measured on D.** The sheet's own command, on the base, at his window's size | the three lanes at hub, outside and map, twice, agreeing within the sheet's error. Power mode and card limit written down (13:0x: Balanced, 360 W). Every later gain is read against this |
| 2 | **The plant and the power lines.** Palms, trees, reeds, bushes as lists; the rest joined by surface in far versions; the power lines a place of their own | over the map the plant's draws fall from 459 to 80 or fewer; near things stay as they look; the 34 draws that show nothing go |
| 3 | **The farms, the same way** | counted first, as C did for the plant; draws over the map (275 on L) fall by three quarters or it says why not |
| 4 | **The one list and its reader:** where each repeated thing stands, its turn, size and tone, in a form an export can read later. Pieces 2 and 3 write to it | the same list gives the same spots twice; a tone never changes when copies are skipped |
| 5 | **The lake and the stars.** The sheet cut to the ground joined to the lake, whole shore; real stars from a catalogue, Milky Way as a small picture, a softened copy in the water | no lake drawn past its own shore, by a test over the whole shore; stars sharp on a still at his window's size, and they turn with the hub's clock. Licence and credit read on the source's own page first |
| 6 | **The even step, and the shader store.** One clock for world and water; `desert.js:271`'s lost beats; `--gpu-disk-cache-size-kb` tried | its two first tests from the report, on D; dropped if they fail |

## Seams
- 4 has to be settled before 2 and 3 write lists; C's patch is its start, and C knows it.
- 1 needs the machine alone for each run, about a minute; it goes first. Nobody takes a frame time while it holds. The others count draws and script shares.
- 5 and 6 touch other files than 2 to 4 (`landdraw.js`, `desert.js` sky; `loop.js`, `desert.js:271`): 5 and 6 share `desert.js`, different places.

## Pictures
Same fixed cameras before and after, day and night (`map-stills`, `--against shelf:hub-pass` for the round-two look). A difference that looks worse comes out. For 5 the picture is meant to change: he sees before and after on a page before it lands.

## Not in it
Rocks from new masters (Blender, his M1 look), dam, cliffs and the other places: the second half. Real cars: his are not opened; use `--beside cars:30`.

## Landing
Two landings, so he has something to open early: 5 and 6 when green, then 2 to 4. Harmonia. Named tests and pictures; the suite once at the last one. Headless, muted. No public release. The ultra review is his to start, on the joined branch of 2 to 4.

## Wrong if
- The frame did not get shorter on D though the draws fell: then the time is elsewhere, and piece 1's lanes say where. Stop and ask before joining more.
- He can point at something that is gone or plainer.

## For the next lighthouse piece, not here
`heavy-run.js` without `--run` runs nothing and exits 0: it should refuse. L: add `bench_shelf_repo` and try one fetch (`handback/p-d764-landing-shelf-R_2026-12-23.md`, "What L does").

## Added 13:16: smooth in free flight too (his, after opening the installed hub)
**HIS, 13:16:** "it runs smoother in the hub for sure. but lags when i noclip around, even tho players cant do that, i still want it to be smooth, bc if its smooth in our render it might be smoother when we export the world to assetto"
- **Nobody times a flight.** `frame-times` has the turn, the idle shots and standing cameras (L's second sheet says so: every frame "taken standing"). `map-stills` has a flight, for pictures only: `world/map-stills/same.js`, 8.0 km at 9 m a frame. Its path can be used.
- **Two causes to tell apart,** by one flight flown twice in one opening:
  1. Lag the FIRST time only: a place's near version is built as the camera comes within 1.35 times its swap distance (`areas/index.js:31, :40`), shaders and all.
  2. Lag BOTH times: too many draws in view. On L a frame over the map took 21.3 ms against 9.3 in the hub.
- **Must:** a phase `flight` in the bench `world/frame-times`: median, p95, longest, frames over 8 ms, first pass and second, and which place was near at each of the ten longest. Red first on a planted stall. Run on the base after E's sheet, and again on each landing's main.
- **Then the bar:** on D, second pass p95 under 6.9 ms at the end of this lap; first pass no frame over 50. 2.8 is the goal after the pack's second half. (Mine, set before any figure from D; put the figure beside it.)
- The pack answers cause 2. Cause 1 is not in any piece yet: read the first figures before giving it to someone.
- For the game: joined far places and lists carry over; the near versions' loading and three's own script do not. So a smooth flight here helps the export and does not prove it.
- **Wrong if** the flight reads smooth and he still feels it lag: then the path or the window is not his.

## Added 13:19: it froze (his)
**HIS, 13:18:** "it like froze multiple times, not even frame hitching or low fps."
- So cause 1 comes first: single long stops, not a low rate. It needs a piece now, before the figures: **find the stops and remove them.**
- **Where to look, read at 200fe70f9, not run:** six or more places build a near version the first time the camera comes within 1.35 times the swap (`areas/index.js:90-94`), and at flying speed several can ask at once: nothing queues them, each builds, compiles and stands on its own (`askNear`; `pending` is only a set). The opening does take them one at a time (`done`, with `ctx.breathe()` between).
- It was that build's first opening on D, so its shaders were not on disk yet (inferred). A second opening may freeze less: fly both.
- **Our own runs may have added to it:** seats had browsers on the same card while he flew (O's run at 13:16; the card at 56 % and 8.4 GB at 13:19 with his hub closed). So the flight is timed with the machine alone, and then once with another browser running.
- **Must, in place of the first-pass bar above:** no frame over 50 ms in the first flight, first opening, with real order and speed; every stop over 50 is named by what the page was doing. The near versions come in one at a time, nearest first, in slices.
- **Wrong if** the flight alone on the machine shows no stop over 200 ms: then it was our load, or his real cars, or his window, and the search starts there.

## CORRECTION, 13:24: he was flying the OLD hub
Found when he said the ramp looked old. The program open on his screen since 13:18:41 is `G:\consonance-temp\d760\T-180 hub preview.exe`, the 12-22 round-three build (ff2bcec), and the installed program's own data folder was last written 12-22 23:08, so the new hub has not been opened on D yet. **So the lag and the freezes are of ff2bcec, before the free speed, the sliced loading and the rest of last night.**
- The flight's timing stands and gains a use: fly ff2bcec and 200fe70f9 in turn. If the old one freezes and the new does not, last night's work was the cure and no new fix is needed.
- **The fix piece ("near versions one at a time") waits for that figure.** The missing queue in `areas/index.js` is still true of 200fe70f9.
- "Smoother in the hub" at 13:16 may be the old one as well. No report of his on the new hub exists yet.

## Added 13:28: the opening is far too long (his, in the NEW hub: opened 13:27:06, the installed program)
**HIS, 13:27:** "right away it takes way too long to loead"
- It was this build's first opening on D, with every processor thread at 100 % from our runs (read 13:27; two heavy slots held). So no figure from it. P on L: whole after 15.7 s the first time, 10.6 the second, and 43 s more for the nine places; shaders are 11.5 and 6.7 s of it; held to four threads 38 s, to one 127.7.
- F2 of the fast plan stands and no piece has it: half of today's time, first and second. O's shader store may give the second opening about 5 s.
- **For the first opening, the thing to map next:** shaders are the cost, so fewer of them. The step `compile` waits on its slowest, `hub-roof` (4.4 to 5.2 s); the plant alone has 180 of the places' 551. Shared surfaces in pieces 2 to 4 cut that too: count shaders before and after, not only draws.
- **Read 13:30, O's own runs on 200fe70f9 (`C:/consonance-scratch/o-d765-out/store-plain.log`, `store-big.log`; held to 8 of 16 threads, machine shared):** opened in 16.8, 21.7, 30.7 and 15.4 s. `compile` makes 185 pipelines at the first AND the second opening, with the plain store and the big one: the store does not help, so the "about 5 s" above falls unless O finds more. The logs' `longest`, 4.3 to 5.0 s, is the slowest single SHADER in `compile` (`store.js`), not a frame. *Corrected 13:3x, the chair's catch: I had it as a freeze in the new build and told him so. These logs hold no frame times.*
- **A new piece, "the opening":** (1) the slowest shader, 4 to 5 s, which the opening waits on; (2) why the browser compiles the same 185 again; (3) open the hub on fewer shaders: a surface that is not in the first view waits, and nothing waits on `hub-roof`. Must: F2, and no frame over 50 ms after the hub is shown. Wrong if the hub shows sooner but bare or in the wrong colours.

## Added 13:31: dropped frames in the new hub, looking round and changing cars (his)
**HIS, 13:28:** "it drops hella frames in the hub looking around or changing cars"
- Read at about 13:30: our browser took 2.8 processor cores beside his hub's 2.9, on the same card (24 to 97 % in use). So part is ours and it is not known how much.
- **No figure of ours has real cars in it.** Every sheet uses grey boxes, and no run has timed a change of car. On L, boxes of 30 draws added 4.0 ms a frame at the hub; what his cars cost is not known. That is the first suspect for the hub's own drops.
- **Must:** the frame bench gets "change car" as a phase: each step from car to car, longest frame and frames over 8 ms, first visit and second. With boxes that carry real-size pictures, since plain boxes carry none. With his own cars (`--cars-from`, read only) only at his yes; asked 13:31.

## Added 13:33: his hub and our figures do not agree, and that comes first
**HIS, 13:30, the new hub, installed, on D:** "it runs horrible just gonna say it"
- E's first two rounds on the same version (`C:/consonance-scratch/e-d765-out/round-1`, `round-2`; round 1 disturbed): a frame every 4.1 to 4.2 ms at the hub, grey boxes, camera standing, all places already in. About 240 a second. He does not see that.
- **What his has and ours has not,** each to be tried alone, biggest first:
  1. Real cars, and full pictures read and swapped in at every change of car for the chosen one and one either side (`world.js:70, :330-332`).
  2. The first minute: he looks round while the nine places still load and shaders still build. Ours waits for all of it.
  3. Our own load: about 2.8 processor cores beside his 2.9, on one card.
  4. The installed window (web view, 360 Hz, full size), not a headless page.
- **The piece, ahead of the plant, the farms and the pack:** one run that looks as bad as his. The hub opened as he opens it, turned and cars changed from the first second, frames kept. Then take the four away one at a time. No fix is written before a run is as bad as his.
- **Wrong if** all four together still read smooth: then our way of measuring is at fault, and frames are read from the installed program itself.
