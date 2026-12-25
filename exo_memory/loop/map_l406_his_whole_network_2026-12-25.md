# His whole road network, joined as he drew it (librarian, L, 2026-12-25 00:49)

**This replaces `map_l406_canyon_top_roads_2026-12-25.md` and its line file.** That one held loose pieces laid at 140 m; he stopped it at 00:39: "no those roads arent right stop".

## HIS, tonight
- 00:34: "i noticed when testing on desktop hub, the side roads on top of the canyons are not there"
- 00:40, with his picture of 12-24 07:22: "look very closely"
- 00:42: "not just the blue circles, but the east and west roads"
- 00:42: "they also need to connect to the rest of the network in ways its drawn"

- **00:49, HIS YES, looking at the picture: "that artifact looks decent enough to clean up the flow of the roads and build it"**

## The flow (his word; what it means in metres is my reading)
**The green lines are his hand, not the road. Keep every bend, its order and every meeting point; take out the shake of the pen.** One bend runs into the next.
- **Every curve eases in and out; no straight meets an arc at once, no two pieces of a line meet in a corner.** Figures by class, in `research/roads_for_real_cars_2026-12-24/02_geometry_for_speed.md:396-407`: along a rim class B (radius 140 m at least, 180 to 300 to aim for, easing 50 to 60 m); a climb class C (50 to 90 m, hairpins 14 to 15 m, easing 30 to 40 m); the flat roads A or B. Rule 7 at :425.
- `:369`: "Long flowing curves fit to the topography are preferable to long tangents which slash artificially across the land." His own rule from the drift track, 12-24 11:04: "dont go off my strict drawing for it, refine it where it makes sense"; 12:05: "some of the track isnt like smooth from the concept". Not too even either, 11:0x: "its too organized".
- **Where two roads meet it is one place:** same height, the tar runs through, and the side road comes in on a curve or square, never as a stub beside it.
- **Built roads that break the flow where the new ones join** (seen on the picture, mine to say, his to overrule): the north-east road's two hard corners south of 4, and the zigzag of the north descent's lower half above 2. Smooth them in the same bake if the rock allows.
- Each seat lays its cleaned line over the picture before it touches rock and posts the path; I put it on his page. Nobody waits for a yes on it.

**What he will see:** he can lay his drawing over the hub and follow any line of it with a car, from one road on to the next, wherever two of his lines touch.

## READ FIRST
1. **The picture: `C:/consonance-scratch/lib-l406/network_todo.jpg`.** His own drawing; black is built, green is to build, the numbers are the meeting points below. His picture without mine: `C:/Users/zackn/OneDrive/Pictures/Screenshots/new roads marked with blue circle.png`.
2. The green lines in metres, both ends joined: `loop/map_l406_his_network_to_build_2026-12-25.json` ([x, z], west +x, north +z). Good to about 40 m.
3. `loop/map_l405_climbs_2026-12-24.md` and `loop/change_l405_climbs_follow_the_rock_2026-12-24.md`: the rims place by place, his words on them; the rock decides where a climb goes.
4. `handback/p-d799-roads-C_2026-12-24.md` ("Where they leave his line, and why") and `p-d799-river-C_2026-12-24.md`: how the last climbs were laid.
5. `research/land_shaped_for_roads_2026-12-23.md` 49 to 135. Bench `world/land-from-above`.

## The meeting points (checked: read on the built land and network at 29eb311e)
| | what meets there, as he drew it | place | what is there now |
|---|---|---|---|
| **1** | **the corner on top:** the north rim, the east climb and the east rim road | (-3514, 2395), ground 431 m | **nothing. The built north rim leaves his line at about (-4284, 3288), 290 m, and drops under the rim to 196 m, where the east climb ends too.** So no road goes on along the top, and the east rim has nowhere to begin |
| **2** | the north descent comes down on to the canyon road | (-3491, 3373), 10 m | the built descent turns west along the wall; the canyon road has no road at that place |
| **3** | the high canyon's arm runs into the start of the north road | (-3237, 4297), 90 m | no arm |
| **4** | the high canyon leaves the north-east road | (-1944, 3088), 5 m | no high canyon; the built north-east road lies up to 500 m south of his line here |
| **5** | the solar farm's east arm climbs to the east rim | (-4884, -1669), 188 m | neither road |
| **6** | the east rim meets the road over the river | (-4784, -2901), 428 m | the river road ends on a round and waits |
| **7** | the way down meets the south loop | (-3607, -3671), 5 m | the south loop only |
| **8** | the east valley meets the road behind the solar farm, and the panels | near (-2980, 320), 4 m | none of the three |
| **9** | the west climb goes on to the west rim | from (4695, -488), 197 m, up to (5100, -668), 438 m | the climb stops on a bench. He drew three big round hairpins here |
| **10** | the west rim comes down on to the gooseneck and the airfield's road | (2952, -4571), 7 m | that road only |
| **11** | the two roads behind the power plant | (3137, 425), 6 m | the road past the plant only |

## What is to build, 41.9 km
| | km | ground |
|---|---|---|
| west rim, with 9 and 10 | 9.6 | high |
| east rim, 1 to 6 | 11.1 | high; down to about 190 m at 5 and up again |
| the corner: north rim along the top, and the east climb up to it | 1.3 + 0.35 as drawn | high; **from 196 m to 431 m needs about 2.6 km at 9 %**; from the built north rim near (-4404, 3422), 313 m, it is about 1.8 km at 6 to 7 % |
| the way down, 6 to 7 | 3.4 | 431 m to the floor |
| the east valley | 2.2 | flat |
| the road behind the solar farm, its west arm, its east arm up to 5 | 2.8 + 0.8 + 1.4 | flat, but the last 0.3 km at 5 |
| the two behind the power plant | 1.2 + 0.4 | flat |
| the north descent's foot, 2; the canyon road to its end, its side arm | 0.1 + 0.8 + 0.5 | flat; the foot has some 90 m to lose, so it needs more road than drawn |
| the high canyon, its arm to 3 | 2.6 + 1.0 | flat; the arm ends 80 m under the built north road |
| the south gap's two arms | 1.3 + 0.9 | flat |

**The north-east road itself** (built, black) runs south of his line from the town up to 4. Flat ground: lay it on his line if nothing standing there is in the way; otherwise join 4 to it by a short piece and say so.
**The three north roads that are built** lie close to his pen (median 12 to 18 m); their bends stay.

## Order
The corner, the east rim and the west rim first: they are what he named. The flat ones need little rock and can go beside them. The way down after the east rim. The south gap last.
Each stands by itself when both its ends are joined; none goes in with a loose end.

## Seams
- **One bake.** The land's files are 9.38 MB each and C counted to a limit of 10. If the roads do not fit, his roads come first: say what they need, and the limit is ours to look at.
- No car leaves the map: `flood` says `edge cells 0`.
- Speed is still first tonight: the hub's camera, the gate and the drive are read before beside after on L, before the install.
- Look for what already stands on the lines (`areas/`).

**Wrong if** he lays his drawing over the hub and one line of it has no road, or two lines that touch on his drawing do not touch in the hub; or he sees one ladder twice; or the rim reads as a table with a road on it.
