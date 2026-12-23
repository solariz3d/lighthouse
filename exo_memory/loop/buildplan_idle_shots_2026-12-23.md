# Build plan: more idle shots, and one that rolls (2026-12-23)
Builds on `map_idle_shots_2026-12-23-L.md`. Read at T-180 200fe70 (`C:/consonance-scratch/e-d765-base`). Paths are under `app/home/world/` unless said.
**SEEN** = read at that line. **GUESS** = mine, untested. **SUM** = hand arithmetic on SEEN sizes; no shot below has been run, framed or rendered.
TIER: check it. Seen at once: yes; cheap to undo: yes.
## 1. The map is out of date: most of it is built
- 63 shots, not 12: car 14, cars 8, inside 10, hub 12, world 19. SEEN `idleshots.js:48-180` (counted by loading the file).
- No fixed order, any car, the chosen car in one of every three car shots, a seed, the next shot made ready one ahead. SEEN `idlecam.js:14-19, 54, 76-105, 144`.
- A car nobody chose gets its full pictures and its light before the cut. SEEN `world.js:344-391`.
- The "never two outside shots in a row" rule was dropped on purpose. SEEN `idlecam.js:63-69`, `note_l403_shots_his_picks_2026-12-23.md`. Do not put it back.
- No shot may show what is in the cave. SEEN `app/test/world-idleshots.test.js:100`.
- "15 test rules" is also old: by my count `world-idlecam.test.js` runs 33 tests, `world-idleshots` 14, `world-idleclear-hub` 5, `-land` 3.
**So what is left is four things:** 20 more shots (section 2), a picker that remembers more (3), the rolling shot (4), and the list of what need not be drawn (5).
## 2. Twenty new shots, 63 to 83
Typed as the table takes them: `[ref, degrees or along, distance or across, height]`, `>` is from > to, one entry means it stays. Day/night is `ev`/`evNight`.
Car shots work on any car. All numbers are GUESS. Pan speed, closeness and room beside the next car were checked by SUM for cars of 5.0 and 6.2 m in the smallest room (ring 30 m).
### Car, standing (family `car`; before the cut: the car's full pictures and light, as today)
| # | name | lens, s, kind | cam | look | ev |
|---|---|---|---|---|---|
| 1 | dark against the open side | 35, 8, mid, `out` | `car,172,7.3,0.9 > car,186,7.3,0.9` | `car,0,1.5,0.95` | -0.8/0.5 |
| 2 | the rear wheel, other side | 35, 7, close | `own,'-1-0.9','-1-2.9',0.35 > own,-0.5,'-1-3.1',0.35` | `own,-0.6,-0.95,0.36` | 0/0 |
| 3 | dead astern, drawing back | 50, 8, mid | `own,'-1-3.2',0,0.55 > own,'-1-4.3',0,0.62` | `own,-0.4,0,0.5` | 0/0 |
| 4 | along the roof, other side | 35, 8, mid | `own,-0.9,'-1-2.6','1+0.35' > own,0.7,'-1-2.6','1+0.35'` | `own,-0.5,0,0.75 > own,0.5,0,0.75` | 0/0 |
| 5 | turning the other way | 40, 8, mid, `spin: -14` | `car,-30,6.8,0.7 > car,-34,6.8,0.7` | `car,0,0,0.6` | 0/0 |

Why these: every side-on car shot today stands on the car's left (SEEN: across is `1+...` at `idleshots.js:54-55, 62-65, 70-71`), and none sets it dark against the light.
### Car, rolling (family `car`, new field `roll: { v: 5.5, from: 30 }`: m/s, degrees past the car's own bay)
| # | name | lens, s, kind | cam (moves with the car) | look | ev |
|---|---|---|---|---|---|
| 6 | rolling, off the front wheel | 24, 7, wide, `out` | `own,0.85,'-1-1.9',0.38 > own,0.7,'-1-1.7',0.38` | `own,-0.1,-0.5,0.62` | -0.4/0.4 |
| 7 | rolling, the row going by | 28, 7, mid | `own,0.25,'1+2.4',0.55 > own,-0.15,'1+2.4',0.55` | `own,0.25,0,0.55 > own,-0.15,0,0.55` | 0/0.3 |
| 8 | rolling, behind it on the loop | 28, 7, mid | `own,'-1-2.6',0.3,0.7 > own,'-1-3.2',0.1,0.8` | `own,0.3,0,0.5` | 0/0.3 |

6 is the photo's framing: hub height, front corner out of the frame, the car falling away behind, the open side as background. No tilt: the research says no roll (`showroom_idle_cameras:15`).
Before the cut: section 4's set.
### Hub (before the cut: nothing extra; the outdoor ones wait for all areas, as today)
| # | name, family | lens, s, kind | cam | look | ev |
|---|---|---|---|---|---|
| 9 | the first car, from inside the gate, `cars` | 40, 8, mid | `gate,-7,'edge-3',1.1 > gate,-3,'edge-4',1.0` | `gate,0,'rr',0.9` | 0/0.3 |
| 10 | a column between two cars, `cars`, `least: 2` | 24, 8, wide | `col,0,'rr+10.5',1.2 > col,0,'rr+8.8',1.2` | `col,0,'ramp',3.4` | 0/0.6 |
| 11 | one column, foot to head, `inside`, `out` | 24, 9, wide | `col,9,'rr+10',0.5 > col,9,'rr+10',3` | `col,0,'rr+14.9',1 > col,0,'rr+14.9',5.8` | -0.8/0.6 |
| 12 | the butte between the pillars, `inside`, `out` | 50, 8, mid | `gap,-60,'rr+9',1.5 > gap,-60,'rr+12',1.5` | `gap,-60,'edge+40',3.5` | -0.9/0.4 |
| 13 | in along the road, low, `hub`, `out`, `dip` | 28, 9, wide | `gate,0,'edge+80',1.1 > gate,0,'edge+38',1.1` | `gate,0,'edge',4` | -1/0.5 |
| 14 | rising before it, `hub`, `out`, `dip` | 40, 9, mid | `room,-75,150,4 > room,-75,150,30` | `room,0,0,9` | -1/0.5 |
### Desert (family `world`, `out`, `dip`, 9 s, ev -1/0.5, the hub in every one)
| # | name | lens, kind | cam | look | needs |
|---|---|---|---|---|---|
| 15 | over the dark rows | 50, mid | `room,168,3350,42 > room,168,3290,40` | `room,0,0,8` | `solarfarm` |
| 16 | from the top seats | 50, mid | `room,105,3590,92 > room,105,3560,80` | `room,0,0,10` | `grandstand` |
| 17 | down the aqueduct | 35, mid | `room,72,620,30 > room,70,590,28` | `room,0,0,10` | none |
| 18 | from the rim road | 50, mid | `room,-30,1480,9 > room,-31.5,1440,8` | `room,0,0,10` | none |
| 19 | low over the open ground | 28, wide | `room,150,420,3.5 > room,150,385,3.5` | `room,0,0,10` | none |
| 20 | a slow turn, high | 40, mid | `room,-150,640,150 > room,-138,640,150` | `room,0,0,6` | none |

- 15 and 16 give the solar farm and the stands their first close view; no shot names either today (SEEN `idleshots.js:142-179`). The hub is about 4 % of the picture's width in both (SUM). An earlier rows shot was dropped for that (`p-l403-shotpage-B`), so these two are the likeliest to go.
- The base gets none: rock hides the hub from it (SEEN `p-l403-shots-C`, "Left out").
- Driveway and Ring shots land with those places. The table already takes a `needs` for a place that is not there.
- The clear-of-walls and `needs` tests will move some of these. Move the number, never the test.
## 3. Picking the next one
Keep today's rules whole. What still lets it feel like a loop:
1. **Every idle run starts with no memory.** A new picker is made each run (SEEN `idlecam.js:158`), so shots from the last run can come straight back.
2. **The first shot comes from a small set:** it must start within 15 m of the hub's camera if any does (SEEN `:146-148`, `idleshots.js:46`).
3. **It knows shots, not subjects.** Five shots look along the dam's bearing (SEEN `idleshots.js:144-151, 170`); two can follow each other if the lens differs by two steps (SEEN `idlecam.js:67`).
4. The same car can fill two car shots running (SEEN `:85`: only the last *other* car is avoided).
**The rule, in order.** The first two are today's and never bend.
1. Never two wides or two closes in a row; the view turns over 30 degrees or the lens moves two steps.
2. No shot again until more than half of the others have shown. With 83 that is 42 shots, near 5.7 minutes (SUM, 8.2 s a shot); with 63 it is about 4.4.
3. New, bends if nothing else is left, and is counted when it does: not the same `about` as any of the last 3 shots; not a third shot of one family in a row; not the same car as the last car shot, if the ring has 3 or more. One of three car shots is still the chosen one.
4. Among what is left, at random, preferring one that keeps three good cuts open (as today).

- `about` is one new word per row: `front, rear, side, wheel, whole, row, gate, spiral, roof, edge, hub, dam, cliffs, stands, tower, farm, plant, butte, aqueduct`.
- The memory lives as long as the hub is open. `start(seed)` still begins clean, so a seeded run repeats.
- First shot: near and not lately shown; else any ready one not lately shown, in through dark; else any ready.
**No stop at a cut.** Moves run at an even speed and do not slow at the ends (SEEN `idleplace.js:57-70`, `idlecam.js:173`). Two stops are possible:
- Nothing is ready: the picture freezes for up to 3 s (SEEN `idlecam.js:56, 172`). Indoor shots need nothing, so with the shipped table this should never happen (GUESS). New row holds it.
- A long frame on the cut: about 20 meshes change material there and nobody has timed it (SEEN `p-l403-picker-O`, "inferred: no late frame"). Time it once the machine is free. If it shows, hand the materials over a few frames early.
## 4. The rolling shot
| option | honest? | verdict |
|---|---|---|
| a. The car really drives the hub's loop lane, wheels turning, the camera beside it | yes | **take this** |
| b. The car stands; ground and pillars slide past | no, the room is known to be still | no |
| c. Only the lens rolls past a standing car | yes, but nothing turns; we have that ("in profile, sliding by") | fallback |
| d. Drive the gate's road outside | yes, straight, with sky | later: the paint mirrors the room from inside (SEEN `themes/solar_carpark.js:63-77`), so it would look wrong in the open |
| e. Wait for the driveway | yes | no need to wait |

**Why the loop works.** It is a full circle, 7.8 m wide, middle at `rr+9.3` (SEEN `hub/sizes.js:73`). At 5.5 m/s the view turns 8.0 degrees a second in the smallest room, under the limit for 24 mm (10.5) and 28 mm (9.35), over it for 35 mm (7.8) (SUM). So: 24 or 28 mm only. In 7 s the car covers 38 m. The outermost camera is at `rr+13.0`, about 1.4 m from an outer column's face (SUM). The car is already rolling at the first frame and still rolling at the last.
**How.**
- Its place is one pure function of the shot's time: bearing `bay + from + v*t/R`, nose along the lane, height 0. The camera and the car both read it, so they cannot drift apart. `pointAt` adds the table's 0.16 m to `own` heights (SEEN `idleplace.js:65`): a rolling car must not get it.
- Move the car's group inside its own slot; do not take it out. The deck is a sibling in the same turntable group (SEEN `world.js:322`, `themes/og.js:306`) and the mirror finds cars by slot (SEEN `og.js:120, 151`). Its table stands empty while it is away, which is true.
- Wheels: every car's geometry already says which points are wheels, and the car carries each axle and radius (SEEN `world.js:290, 294`, `kn5car.js:129-134`). Turn by distance over radius, no steering. The Reflection Point's version is closed inside `mirror.js:406-419`; write a small one and leave that file alone.
- **It needs its own material set, even for the chosen car,** since turning wheels change the shader. Today the chosen car skips making (SEEN `world.js:381-383`) and so does any car already sharp (SEEN `:355`). Both need a way round for `roll`.
- A soft dark patch under the car. On its table the deck does this; on the floor nothing will (GUESS), and without it the car floats.
- Any input: cut, never glide. Today a camera within 15 m glides for 0.5 s (SEEN `idlecam.js:178`), and the car would jump home in view.
- No blur in this lap. At 20 km/h the turning can be seen (GUESS).
**Risks, worst first:** the car looks pasted on, since bay lights stay at the table and the sun's share is per bay (SEEN `hub/sun.js:184`); it floats; it is not ready in time and is passed over too often; a wheel with a missing axle stands still (leave that car out of rolling shots).
**Stop rule:** if after two tries it still looks pasted on, ship option c and wait for the driveway.
## 5. What each shot need not draw
Off-screen things are skipped already. This is about what stands behind something. Script time is the slowest lane, about 1 ms per 100 draws (SEEN `sheet_world_cost_2_2026-12-23.md`). These are candidates, all GUESS; a command decides.
| shots | try hiding |
|---|---|
| 1-8 and today's car shots | `hub-roof`, `area-*`, `desert-lake`, `desert-tower` |
| 9-11 | the same, and cars behind the spiral |
| 12 | `hub-roof`, all cars, areas not on that bearing |
| 13, 14 | cars behind the spiral, `hub-floor` from below its edge, areas behind the lens |
| 15-20 | all cars, `hub-room`, `hub-floor`, `night-ring` by day; areas behind rock |

- The command plays each shot, hides one group at a time and compares ten points along the move, day and night, for 7 and 14 cars. Only an identical picture earns a place on the list. Car shots also need several bays, so they come last.
- Hide the area's whole group (`area-<name>`), not its near or far half: the loader sets those every frame (SEEN `areas/index.js:106`).
- Traps: a hidden car also leaves the floor mirror; a hidden thing is skipped by a compile (SEEN `world.js:607`), so show everything while one runs; put all back on input.
## 6. Tests: what holds, what is new
**Hold unchanged:** every cut rule and 10,000-pick row, `least`, `needs`, seeds, entry, return, dips, one ahead, dropped once (`world-idlecam.test.js:49-262`); pan speed, names, lens kit (`world-idleshots.test.js:20-60`); clear of walls, hub in sight, `needs` exact (`world-idleclear-*.test.js`).
**Need a change, and why:** the three car-placing rows (`world-idleshots.test.js:64, 77, 85`) take the car to be in its bay, so they must leave out `roll` shots, which get their own rows. The `infoOf` helper in four test files needs the loop's radius. `state().shot` counts one run (`:196`): keep that when the memory outlives a run.
**New rows:**
1. 10,000 picks at 3, 7, 14 and 24 cars: the soft rules hold in at least 99 % (bar is a GUESS), counted from the picks. A picker without them fails the same count.
2. Two runs with an input between: no shot of the second had shown within the last half of the others.
3. Cars and areas never ready, ten minutes: no two frames running have the same camera.
4. A rolling car, 1 to 24 cars, every bay: car and camera 0.3 m clear of columns, planters and parked cars for the whole move; camera 1.2 m from its own car.
5. Wheel turn times radius equals distance covered, within 1 %.
6. After a rolling shot, or an input in the middle of one, the car is on its table at its old angle.
7. An input in a rolling shot cuts in one frame.
8. After any shot or input nothing stays hidden.
## 7. Parts: no file has two owners
| part | files | rows |
|---|---|---|
| A. Picker | `idlecam.js`, `app/test/world-idlecam.test.js` | 1, 2, 3, 7 |
| B. Table and placing | `idleshots.js`, `idleplace.js`, `app/test/world-idleshots.test.js`, `app/test/world-idleclear-hub.test.js`, `-land.test.js` | 4 |
| C. Rolling, the world's side | new `idleroll.js` (wheels, patch, standing the car), `world.js` (the idle stage only), `themes/solar_carpark.js` (`info()` gives `loop`), new `app/test/world-idleroll.test.js` | 5, 6 |
| D. Not drawn | new `idleseen.js`, its command in `tools/`, new `app/test/world-idleseen.test.js`; then one call in `world.js` once C has handed it on | 8 |
`MAP.md` and `CHANGELOG.md`: whoever lands. Also check who else holds `world.js` in D765.
**Settle first, in one message:** `shot.roll = { v, from }`; `shot.about`; `info().loop` in metres; `rollAt(shot, u, ctx, m) -> { x, z, nose, dist }` in `idleplace.js`, B's, read by C.
**Order.** 1: A, and B with the 17 standing shots, side by side. 2: B adds `rollAt` and the three rolling rows; C builds against the agreed shape from the start. 3: a page of stills, day and night, plus a short clip of each rolling shot, since stills cannot show it. He looks before it lands. 4: D, after the shots he drops are gone. A and the 17 can land without the rolling shot.
## 8. What would prove this wrong
- With names hidden he can tell what comes next, or says "that one again" inside five minutes.
- The soft rules bend in more than 1 % of picks: too few shots per subject. Add shots, do not loosen.
- The rolling car reads as pasted on, floating, or as a toy at that speed.
- The rolling set is ready in time in under 9 of 10 picks (GUESS for the bar).
- A frame at a cut is longer than two of its neighbours.
- The lists save under 0.5 ms a frame (GUESS for the bar), or anything pops: drop part D.
