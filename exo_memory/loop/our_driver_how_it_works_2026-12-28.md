# Our AI driver: how it works now, and his corner beside it (librarian, L, 2026-12-28)

His, 05:35: "but wait you should reference all the content of what we do know about the ai drivers now and how they work". The first page of tonight (`loop/his_line_the_road_and_the_foot_2026-12-28.md`) was written from one line of a hand-back; this one from the code and the record. Where they differ, this one holds.
Read for it: the newest built car, `driver_new13-jump8.zip` (private release `d-to-l-private-2026-12-27`), its `t180_driver.lua`; the driver repository at 3fd4933; the hand-backs named below. Nothing was driven.

## Which driver it is
- **The new car (v0.13.0) carries car11's driver of December, not car21's** (`driver/new13/build13.js`, step 3), plus the jump that works itself out and, for a field, a line and a pace of each car's own.
- car21 (old car, 101 to 102 s on Thunderhead) had two things more: a ceiling on its grip from the real tyre, and a drift angle aimed at the turn rate. Neither is in the new car. car11 had been the quicker of the two: 99.5 to 101.1 s.

## How it drives, one step
1. **Where:** it finds its metre on a line made beforehand from the road's own mesh, one tool and one set of numbers for every track (`driver/lines/`).
2. **How fast:** the line's speed there, or 0.2 s ahead if that is lower, times **a pace of 0.70**. A take-off speed is held whatever the pace.
3. **Pedals:** by how far it is off that speed, and nothing else: 20 km/h under is full gas, 20 over is full brake. **It does not know it is in a corner**, and it never trades push for grip.
4. **Steering:** it aims at two points up the road and is pulled back to the line; on a bank the line's own bend is added.
5. **The wheels are ours, not the game's.** Each is pushed 5,000 N along the way the wheel points at full gas, and gives sideways force by how fast it slides sideways, times the load on the car. **That load counts from 1 to 4 g and no more** (`gripForce = -localVel.x * 300 * clamp(gForces.y, 1, 4)`, the car's author's own opponent wheel).
6. **The wheels are turned from the way it travels, not from the nose.** So the nose turns only the jet, and the wheels do 20,000 N of the pushing.
7. **The jet:** the player's own rule. 40 % at full gas, more only past 30 degrees of slide, all of it past 60; the override button and the burner are **never pressed on the ground** (`commandClutch = 1`; only the flight changes it).
8. **Jumps:** it reads lip, gap and landing by rays, holds the jack for the least that clears, and catches the nose with the override. Thunderhead 3 of 3, Sakura 1 of 1, Hazen Loop 6 of 7 at the first try, then a whole lap 8 of 8 (`handback/p-d987-jump-O_2026-12-27.md`).
9. **Others:** it does not see them. Ten keep apart by pace and by a wandering line.

## His lap and its laps, same track, read the same way
Thunderhead, the old car, his 89.235 s against car11's run 11 (six laps, 99.5 to 101.1 s); speeds of 216 km/h and up, flights left out of ours. `our_driver_how_it_works_2026-12-28_evidence/both.txt`.

| sideways pull | his km/h | its km/h | his nose in | its nose in | its foot flat | on the brake |
|---|---|---|---|---|---|---|
| 0 to 2 g | 433 | 369 | 1 deg | 2 | 41 % | 29 % |
| 2 to 5 g | 388 | 327 | 7 | 9 | 60 % | 21 % |
| 5 to 9 g | 334 | 299 | 24 | 13 | 74 % | 5 % |
| 9 to 14 g | 383 | 461 | 28 | 14 | 31 % | 7 % |

- His pedals are not in that recording; from his test-track lap: flat 76 % at 5 to 9 g, 84 % at 9 to 14.
- **It is not scared of the brake in most corners:** up to 9 g its foot is about as flat as his. It goes in slower and its nose is half as far in.
- Its hardest pulls (over 9 g) come at other places than his, at higher speed; that row does not compare like with like.

## What holds it back in a corner: its wheels
Its own wheel law says how far the wheels must be turned for a given pull, and what that costs in speed. Worked out beside what it did, foot flat, in m/s2:

| sideways pull | load on the road | wheels turned | push | lost to scrub | left over | it did |
|---|---|---|---|---|---|---|
| 0 to 2 g | 2.9 g | 1 deg | 22.9 | 0.2 | 22.7 | 22.5 |
| 2 to 5 g | 2.9 | 6 | 22.9 | 4.0 | 18.9 | 17.0 |
| 5 to 9 g | 6.6 | 9 | 22.9 | 11.2 | 11.8 | 8.1 |
| 9 to 14 g | 10.1 | 10 | 22.9 | 17.2 | 5.8 | -15.1 |

- Up to 9 g the law nearly accounts for it. **Half its push goes into scrub in an ordinary hard corner**, his own word for it ("scrub the least amount of speed").
- In the last row something more takes 21 m/s2, and I do not know what. Air drag at 461 km/h is part of it.
- **The load stops counting at 4 g, and it is pressed harder than that in the hard corners.** A real tyre holds more the harder the road presses it, though less for each g. So where a steep bank ought to give it the most, it gets nothing extra: it turns the wheels further and scrubs. That is the higher line's whole gain, taken away. Inferred: this is also most of what holds it at 390 to 470 km/h on Centrifuge's banks with 679 asked. Not checked: that run's record is on D.
- The hand-back's reason for those banks was the jet at 0.4 (`handback/p-d987-newcar-B_2026-12-27.md`, item 5). It counts, but it is the smaller part: the burner whole is 6,000 N, 3,600 with the nose straight, beside 20,000 from the wheels.

## What December already tried, so nobody walks it again
- **"Nose further in" by itself does not pay on this car.** car21 slid at nearly his angles (21.8, 31.0, 26.3 degrees against his 23.6, 33.2, 37.6) and was still 12.5 s off him: 3.46 s of it in the same slides on the same full gas (`librarian/2026-12-06.md`:878, :900). His nose turns his push; ours turns only the jet.
- **"Full gas in the slides" gave 0.09 s** (car21b, :918). Its foot was already down.
- **Why its slides are dear:** wheels turned further than the pull needs, about 1.7 times his drag for the same pull (`handback/p-d706-grip-C_2026-12-07.md`; :912).
- **Taking the scrub away alone threw it off.** The scrub had kept it 40 km/h under its target; without it, it drove at the target and left the road at the first crest (car21c, car21d). So the speeds asked must be worked out again in the same step.
- Four changes stacked in one car, twice, taught nothing. One at a time.

## So, for his three things
| his | ours now | what it would take |
|---|---|---|
| the height that needs the least turning | one line per track; for Thunderhead a least-steer line that moved 3 of 21 banked stretches, 3 m under the outer edge (brief :289) | score the line by sideways pull against length, at every height. Pays only once the wheels feel the load |
| brake before, not in, the corner | it brakes when it is over the speed, wherever that is | the speeds carry the braking to the entry already; a check, not a build |
| nose in, foot down, push as steering | the push follows the wheels | either the wheels' push turns with the nose, or the override in hard corners. A change of how the car works |

## To try, when he opens the driver again (mine), one at a time
0. **No game:** this same table from D's record of the new car on Centrifuge (`Z:/consonance/e-d987/runs`). Does the 4 g limit account for the 390 to 470?
1. **The wheels feel the load past 4 g**, by the real tyre's own curve and never more than it (his: no cheating, "without obviously cheating and being unfair to what real drivable t-180s can do"), **with the speeds asked worked out again in the same step.** Centrifuge first: no jumps.
2. The override in a hard corner on full gas. Its heat counts.
3. Then the line scored by height.
4. Pace over 0.70 last: it does not reach 0.70 yet.

**Open:** the swing up to 58 degrees after a touch at 435 km/h; it starts in the steering or the drift loop (O, inferred). A car that learns to hold a larger angle should settle that first.
**Wrong if** step 0 shows the load on those banks under 4 g, or the wheels less turned than 8 degrees there; then the jet is the reason after all.

## Classic, Modern or Active? None (his question, 05:45)
- The new car asks first whether a car is the AI's; only a player's car runs a steering controller (`script.lua`:217-240 of the built car). Ours works its wheels itself, so the setting does nothing to it.
- In kind it is nearest to Modern: its steering asks for a body angle, as Modern's stick does; Classic's asks for a turn rate (`research/t180_v013_against_the_builder_2026-12-25/06_controls_setups_csp.md` 2.3).
- What it is measured by is Classic: his laps are from the old car, before there was a choice. His rule stands: "we will make it after the classic config" (brief :391). So Classic's limits are the fair ones for the top level, and his new laps should be driven on Classic.

## The power cut has not reached our driver (from his 05:47, checked in the files)
HIS, from driving: the classic cars are the same car with much less power; what feels different is the new CSP's tyres and suspension.
- **The files agree on most of it** (`research/t180_v013_against_the_builder_2026-12-25/02_car_numbers.md`): mass, T-180 tyres, wings, brakes, gears, default springs and damping are the same; the Mach 6 kept its size. Its engine lost about 56 % of its torque with the boost counted (sum, not driven).
- **CSP:** by default 0.3 gives each T-180 tyre extra contact points at its sides, and finds the road under a tyre in a new way (same folder, `07_csp_pairings.md` D.2; read from its settings and change log, not measured).
- **Three things did change in the car besides power:** the pull to the road (150 for 200, but it reaches 2.0 m and not 0.9), the jump jacks' law, a stronger burner. The final drive a hair.
- **Ours has none of the cut.** It never uses the engine: 5,000 N a wheel at full gas, at any speed (`t180_driver.lua`:131), 20,000 N in all, its jet on top. The real new Mach 6 with foot down and no burner, jet included, is about 8,950 N at 460 km/h, the old one 16,300 (sums, 02 "Drive force by speed"). So ours pushes more than twice what his car does there. About equal at 100 km/h.
- **So:** it must be given the new car's real push, by speed, before any lap of it is called fair. It will be slower on the straights, and will come to the corners slower, where its wheels are weak.
- Its tyres are switched off and replaced by its own (`script_opponent.lua`:477), so CSP's new tyres do not change its grip.
**Wrong if** the game's own record of a full-gas run shows his new car pushing near 20,000 N at 460 km/h without the burner.
