# The parked driver: everything he asked of it, and where each stands (librarian, L, 2026-12-30 06:5x)

HIS, 06:53: "but did we implement everything i said into the parked model, or at least keep it close so we dont lose it"
**The car:** tag `race-driver-1` (2a1e4bb), built as `l416-game/cars/e_d416p_four_m16`, in `t180-tools-and-car-l416.tar.zst` on the private page. **Open this page first when it is taken up again; every row that changes is changed here.**
Checked = read in the parked code or in Echo's races. His words whole are in the page named.

## In it
| what he asked | how it stands |
|---|---|
| start from the grid, any number, skins by chance (01:21, 01:24) | in. Driven on Thunderhead only; the second track is laid and not driven |
| no rocking at the launch (01:39, 02:00) | in (`build.js`, 'the nose') |
| no hovering or gliding while waiting (02:17) | in (`stand()`) |
| land the jump clean, keep the jump right (01:44, 02:06, 02:22) | in; 12 of 12 in the last race |
| moving the window throws the cars off (02:26) | in: place from the physics; held through a 4.6 s freeze |
| bumpy, the suspension fights the road (02:26) | the real tyre's damping is in. **His eye on it never heard** |
| stay on the fast line until the pass (05:15) | in, better and not whole: on it 57 to 71 % of the time on banks, 37 before |
| pass on the brakes, by its own ability (05:00) | in |
| no catch-up speed (03:39) | the set-in extra is out. The stronger still gains 10 to 16 km/h on a few fast pieces, not explained |
| more than two cars (00:37) | four |

## Half in
| what he asked | what is missing |
|---|---|
| no scared braking, at any level (05:28, 05:33, 05:54) | out of the car being passed; the one passing still does it, 17 to 21 % of the looks beside. The mend is branch `e-l416-pass-next` (dbf1735); **the car's real size first,** about 2.9 by 5 m |
| not always the inside; the high side when it is free (05:17, 05:51) | it goes low less. It keeps its own line while that is free, but no rule sends it over the top |
| a new line, not force (03:39) | no pass by a quicker line yet: 0 of 10 |
| the third line (00:37) | cannot tell; the repeat was not driven |

## Not in it
| what he asked | where it is kept |
|---|---|
| the late cut, at the last second (05:50) | `loop/update_l416_leave_the_line_last_second_E_2026-12-30.md`. A trial, never driven: `e-l416-pass-out/choose_m17.lua` (in the readers' or tools' archive), three lines, written out below |
| shut the door after (05:50) | same page. **Nothing is made:** the hand-backs name m17 for it, and m17 has only the late cut |
| wider into the banked bends (04:20) | note `librarian/2026-12-30.laptop.md` 04:20 and 04:47: 2225 and 3586 |
| a real engine, revs, gears; the endless backfire (01:33, 02:07) | not in: still 5,000 N a wheel, one gear, the revs written in (`t180_driver.lua`:163, 434, 2029). It is the real car's lap, L417. If this car stays the opponent, it is owed here |
| the override on straights (05:00) | `loop/plan_driver_next_rounds_2026-12-29.md`, last part; with the engine |
| the levels: one brain, the funnel, the turn-in too soon or too late (01:31, 05:35 to 05:55, 07:04) | `loop/plan_driver_difficulty_2026-12-28.md`. Only a car's share of grip is there (`entry`, `exit`) |
| Clean, Aggressive, Dirty (05:57 to 06:03) | `loop/idea_carfu_driver_2026-12-30.md`. An idea, no GO |
| the S-125 as the measure (01:32) | the next-rounds plan, top |

## The late cut, whole (against the parked `t180_choose.lua`)
In `SET`: `CUT_S = 0,  -- s before the line begins to slow at which it is out of the lane`. In the braking places, `set.EARLY_S` becomes `set.CUT_S` in two lines: `d > (set.EARLY_S + 0.4) * v` and `me.row + d - set.EARLY_S * v`.

SOURCES: handback/p-l416-pass-E_2026-12-30.md · handback/p-l416-landing-R_2026-12-30.md · `git show race-driver-1:driver/race/build.js` · librarian/2026-12-30.laptop.md
