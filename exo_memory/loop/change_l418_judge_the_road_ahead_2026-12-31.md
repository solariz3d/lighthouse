# Change for L418: the start in gear, and the override that looks ahead (librarian, L, 2026-12-31 01:37)

HIS, 01:34, on drive 5: "its take off was too low and then flew off the track, it shouldnt always turbine if its straight enough, it should still judge the road as it comes"

REPLACES: my own line in `update_l418_the_override_2026-12-31.md`, "flat and the nose near its way means the override is on, until the brake or the throw", and point 1 of `update_l418_the_override_by_nose_2026-12-31.md` where it says "then held". Built as I wrote it (30c5274), and it is too simple. The nose says whether a press pays; the road ahead says whether there is time for it.

## 1. The start: it stood in neutral
Drive 5: first gear asked from the first moment, in at 10.6 s. Till then neutral at 9,000 to 9,250 rpm, pushed by the turbine alone. 100 km/h after 8.0 s and 200 after 10.6; drives 1 and 2, put on the line with a gear in, 2.3 and 3.4 s. It takes full gas while it waits at the lights (9054 rpm at rest in drive 6 too, so Sakura likely starts the same way: inferred).
My guess at the cause: the box takes no first gear at such revs. To look up in the game's own way: gear in, revs low, before the lights.
**Seen right when** first is in at the green on every track, and 100 km/h comes in under 3 s from the grid.

## 2. The first bend: pressed again 20 m before it had to stop
| | drive 1, stayed on here | drive 5, fell |
|---|---|---|
| after the old bend | on the brake at row 349, still straight | override ON again at rows 358 to 367 |
| the brake | 349 to 370, nose 2 to 8 degrees | 384 to 404, nose 19 to 30, in the bend |
| speed at row 389 | 261 | **288** |
| off its line at row 446 | 1.3 m | **3.7 m**, stick at its end, and gone |

## What to build, for every track
1. **Before a press, look at the road ahead:** where does the next brake or throw have to begin, at the speed the press will give? Press only if there is time for a hold that pays, turbine's coming up counted. Else foot flat without it, or straight to the brake.
2. **While it is on, look on:** off in time for the brake, not at it.
3. **The brake is done before the throw.** Late means the last place from which it is DONE by then, on a straight nose; not the last place from which the speed would still be met in the middle of the bend.
4. Between two linked bends there is seldom time: that falls out of 1, no rule of its own.
Keep the two states of the foot; this is about when, not how much.
**Wrong if** the long holds go too (his first spiral, 7 s), or the start of the brake moves so early that the bend is slower than drive 1's without being safer.
TIER: check it — seen at once: yes; cheap to undo: yes
