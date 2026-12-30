# Seams L416: two of ours race on Thunderhead: who makes what, and where the pieces meet: ASSETTO

By the chair, 2026-12-30. The map is `loop/map_third_line_thunderhead_2026-12-30.md`. Whoever finds a seam wrong changes their side and says so on the board under `SEAM L416:`; the pieces below are a proposal, the outcome is not.

## The pieces
| seat | piece | owns, in `t180-ai-driver` |
|---|---|---|
| A | **the race car:** what a car sees, what it tells, how a chosen way is driven, how cars leave the pits and the grid, the build | `driver/race/build.js`, `driver/race/hook.lua`, `driver/race/t180_see.lua`, `driver/race/t180_race.lua` |
| B | **the choosing:** own line or another way, blocking, how hard, not nervous | `driver/race/t180_choose.lua`, `driver/race/duel.js` and what it needs (the two of them outside the game) |
| C | **the room beside the line, and the picture** | `driver/race/room.js`; in lighthouse the bench `consonance/benches/world/race-paths/` |
| E | **the game:** the runner on this laptop, its second way in (the grid), the baselines, then the races | `harness/`; from the join on all of `driver/race/` too |
| Harmonia | the one join | |

`driver/README.md`, `CHANGELOG.md`: nobody writes them in a branch; each hand-back carries its lines, Harmonia puts them in. The repository has no MAP.md.

## What is on this laptop, only read
- `C:/consonance-scratch/l416-base/car/o_d987_t180_jump`: today's driver, byte for byte the car installed in the game. **It does not hold the Thunderhead line itself, only the corrections to it:** the line and the way out of the pits are given by the runner.
- `C:/consonance-scratch/l416-base/lines/`: those files: `t180_profile_…csv` (9,629 rows, one a metre: `s_m,x,y,z,speed_kmh,floor_kmh,ceiling_kmh,air,holds`), `t180_pit_…csv`, `t180_up_…csv` (the road's up at each row, none over the jumps).
- `C:/consonance-scratch/l416-base/O-8b-jump-bar/`: December's run of today's driver, three whole laps on Thunderhead, with its record. `C:/consonance-scratch/l416-base/p5b/P-5b-ten-room-by-load/`: ten at once, with its record: real drivers beside each other, to try a reader on before there is a race.

## The game's queue: one seat drives it
`C:/consonance-scratch/l416-game/`: `queue/` (orders), `runs/` (answers), `work/`, `store/`, `cars/`, `film/`. Echo starts it and nobody else opens the game. Anyone puts an order in `queue/<letter>-<number>-<what>/order.json` (form: head of `"harness/tools/queue987.js"`); the answer is `runs/<same name>/done.json`. A run is a lap's time each and about a minute more: ask for the fewest laps that answer you.
- Cars of ours are named `<letter>_d416_<what>` (the runner refuses `_d1`). A finished car is `cars/<name>/` with its list `cars/<name>.sha`, written last: **the list is the sign that it is ready.** Waiting for one: a background loop that ends on the file or on a time, never a rest without an end. A row on the board wakes nobody.
- **Before anything else after a restart of the machine:** `node "harness/tools/place286.js" restore <the last run's work folder>`. Echo keeps that folder's name in `work/CURRENT.txt`, written before each launch.
- While the game is open: no hidden hub, browser or Blender, nothing over 3 GB, work at BelowNormal. If he plays or opens the game himself, the queue waits (`work/HOLD`).

## Seam 1: seeing and choosing (A calls B)
Plain Lua, no call into the game, so it runs outside it too. Metres across the line are **+ to the left**, as in `driver/field/`. Rows as the driver counts them, 1 to n.
```lua
local Choose = require('t180_choose')
local st = Choose.new(room, settings)            -- once a car
local way = Choose.step(st, me, others, dt)      -- as often as A finds right; A holds the way between
-- me     = { row, off, v, voff, air, settled, own = function(row) -> m, target = function(row) -> m/s, halfWidth, halfLength }
-- others = at most four: { id, ahead (m along the road, - behind), off, closing (m/s), voff, air, halfWidth, halfLength,
--                          way = function(row) -> m or nil (what it told; nil: a guess from where it goes now) }
-- way    = nil: its own line, nothing changed; or { off = function(row) -> m, pace (1 = the row's own target), cap (m/s or nil), why }
```
Either of the two may be the one that moves: the old rule "only the car behind moves" is out (the map, "Added 01:3x", 1); with it race 3 could not differ from race 2.
**`nil` is today's driver, to the byte of what it asks of the car.** The rule that a car alone drives as today lives there.

## Seam 2: the settings, one file in the car (`t180_race.txt`, A reads it)
By the car's index, so one car folder serves both: `sees` 0/1 (0: today's driver, which sees nobody) · `line` (its own habit beside the line, by seed, **the same every lap and every run**) · `pace`, whole or by stretch of the road · `wait` (s in the box) · `block` 0/1/2 (none, one move then hold, harder) · `hard` 0 to 1 · `way` (a test only: a fixed share of the room to one side, all round). His to change later: `block` and `hard`.

## Seam 2b: the grid (his, 30 December 01:21)
"it could be good to start the framework for the starting spawns of the ai starting in the grid of the tracks, and that they dont ram into each other finding their lines." The map's "Added 01:21" is the brief.
- **Echo, the runner:** a race that starts on the track's own places, asked for by name in the order: `"start": "grid"`; without it the pits, as now. His empty car on the last place. A track with too few places is refused by name.
- **Alpha, the car:** it reads from where it stands which of the two starts it is; still until the lights; then no pit exit, but its own column as the way beside its line.
- **Bravo, the choice:** no second system. The place on the grid is an `off` like any other, so `step` is asked from the first metre; until its line is free it keeps its column, straight; the car ahead has the first claim; nobody cuts across one beside it. `me.start` is true from the lights until it is first on its line.
- **Order:** the lone laps and the first race of two do not wait for the grid. Once it stands, races 2 and 3 both start from it, **never one of each**.

## Seam 3: the room (C makes it, B and A read it)
`t180_room_<track id>.csv` in the car's data, made from the road's mesh, **never committed**: `row,left,right,bank_deg,vmin_left,vmin_right`, one row in five: how far the car's middle may go to each side of the line on road, the car's width at an angle and a margin already taken off, and the speed that way needs to stay on. Until it is there: 2.0 m where the road presses with 2 g or less, 0.5 m at 8 g (`driver/field/t180_field.lua`). Charlie puts it at `C:/consonance-scratch/l416-game/cars/room/`.

## Seam 4: what a run writes
The runner's record has every car's place about every 0.1 s. The race car adds one line to the patch's log at each change of mind, and one a second while another is near: `RACE|car|t|row|off|own|chosen|why|other|ahead|across|closing`. Charlie's picture reads both.

## The experiment, for all
1. **Alone:** A twice, B twice. 2. **One sees:** A sees, B is today's driver. 3. **Both see.** Races 2 and 3 with two starts, **and each start twice:** two runs of the same race differ by themselves, and that difference is the measure beside the lone laps'. The third line is race 3 against race 2, larger than either race against its own repeat.
Nothing but `sees` may differ between race 2 and race 3.
They must meet more than once in a race. One way (mine): one is quicker on one part of the road and the other on another, so that they come together again each lap; no help that knows where the other car is.

## Clock
Alpha, Bravo, Charlie: hand on by 3:15 with what stands. Echo's first piece as soon as the queue runs and the baselines are in. The races: by 6:30. Harmonia: on origin by 7:40. Sooner is better: every hour saved is races.
