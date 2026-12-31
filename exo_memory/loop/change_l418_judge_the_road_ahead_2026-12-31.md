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

## Added 01:37, drive 6, Sakura: the same start put it UNDER the track (HIS: "its like it drives in N and takes 10 years to shift into first off the line"; "bro its under the track WTF")
- First gear never went in: neutral for all of the 34 s I read. 35 km/h at 5 s.
- **And it did not join its line:** from 9.5 m beside it, across it at row 16, and on to 8.7 m on the other side at row 28 with the stick at only -0.2 to -0.33 of its way; over the edge there, 4.8 m down, and then it drove on under the road.
- So a second fault of the start, the hands': **at a crawl the way back to the line must be steered in time, with as much stick as it takes**, and it should swing onto the line, not cross it. Thunderhead's start did join (off 9.9 to 2.0 by row 17, then on).
- And the harness: a car that is 3 m or more under its line, or off the road for some seconds, is a fall: end the run there, instead of filming a car under the road.
**Seen right when** from any place on the grid it is on its line, in gear, without crossing it by more than a metre, on Thunderhead, Sakura and Centrifuge. Looked at together with the gear, before the next drive opens: this one is seconds long.

## Added 01:38: there is a second road under the road
HIS, 01:37: "more context, there is a plane or track underneath the real track, that you can sometimes glitch into and drive underneath, like there is a semi traversable invis version of the track under the track"
True, in the tracks' own physical meshes (`node exo_memory/librarian/2026-12-31_road_under_the_road.cjs <track folder> <layout or ""> <profile csv>`; every 10th row):
- **Sakura:** something drivable 1.5 to 15 m under the line at 2051 of 2175 looks, 6.3 m down in the middle, all named `1ROAD_MainTrack`. Where drive 6 ended (y -8.7) there is one at -8.9, the road above it at -4.9.
- **Thunderhead:** at 230 of 963 looks, `1ROAD_Underside...`, 1.7 m down in the middle.
- Centrifuge not looked at.
**So "wheels on the ground" and the game's "on the road" do not mean on the track.** Both the driver and the harness believed it: wheels 4, foot flat, stick over.
1. **Lost is told by the height against the line,** beside the metres off it: well under the line's own road, wheels down or not, is a fall. The driver lets go, the harness ends the run. The limit is above 1.7 m where Thunderhead's underside lies near, so take the road's own surface under the line and not one number for every track, if one number does not part them.
2. **Whatever reads the road from the mesh** (line, speeds, the trial, the jump's landing) takes the surface nearest the line, never the lowest or the first one found. Whether it does so everywhere: to be looked up, not assumed.
