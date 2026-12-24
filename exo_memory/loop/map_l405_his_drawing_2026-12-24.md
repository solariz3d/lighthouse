# His drawing on the road map (L405, 04:21, 2026-12-24, librarian): what it adds to `map_l405_roads_for_real_cars_2026-12-24.md`

TIER: check it — seen at once: yes; cheap to undo: yes

## READ FIRST: his words, 04:21, with a picture he drew on
- "but also look at the bottom of the map, the purple loop goes outside the canyon, that means the canyons expands with the yellow line, letting the river blue expanded flow through, more context look at the red lines i drew as a reference to fill in more of the space where it should go like i designed, not word for word how i drew it, but the idea behind it"
- The picture's name is his too: "look for the red lines i drew in the middle of the ring and at the bottom left didnt fill it all in but look how i drew the roads thicker roads leading off the ring into smaller ones in the town at top"
- The picture: in his Screenshots folder, 12-24 04:20. It has nothing private on it: our map, with his lines.
- Then the first map's own READ FIRST, and `research/roads_for_real_cars_2026-12-24/04_route_and_network.md:98-118` and `:198-219` (the order of roads by size; a small desert town).

## What stands
Everything in the first map. P's valley and the mountain road's rock are not touched by this.

## What he adds, in one line each
1. **The canyon grows to the south and south-east**, so the south loop runs inside rock all the way, and the river leaves through a canyon of its own.
2. **A town at the top, inside the ring:** a thick road off the ring, smaller streets off that, a few that curl.
3. **Roads into the rock at the bottom left:** one off the ring, splitting into smaller ones that end in side canyons.
4. **The same idea wherever the map is empty:** thick to thin, like branches. "Not word for word".

This also changes a line of mine: "nothing new inside the ring". He drew inside it himself. The town goes at the top; the rest of the plain stays open for his track until he says otherwise.

## The canyon's new edge, traced off his picture (world metres, x west, z north; good to about 15 m)
The rock stands on the OUTSIDE of these lines, away from the hub.
- **South:** [174,-5571] [-159,-5853] [-563,-5982] [-979,-6024] [-1401,-6026] [-1820,-6071] [-2237,-6103] [-2661,-6146] [-3087,-6195] [-3368,-6174] [-3782,-6085] [-4035,-5968] [-4250,-5784] [-4305,-5657] [-4260,-5377] [-4243,-5241] [-4269,-4962] [-4431,-4729] [-4670,-4585], then the river's south wall: [-4897,-4722] [-5030,-4969] [-5151,-5228] [-5312,-5461] [-5498,-5638]
- **East, the river's north wall:** [-4673,-3410] [-4925,-3539] [-4927,-3677] [-4801,-3915] [-4784,-4035] [-4925,-4094] [-5167,-4224] [-5368,-4420] [-5569,-4613] [-5816,-4743] [-5899,-4777]
- **The river, on from where it stops today:** [-4963,-4601] [-5187,-4789] [-5408,-4963] [-5628,-5144] [-5809,-5351] [-5949,-5513]

**What stands in the way.** The baked land is a square that ends 6,400 m out (`outside/land.js`, `HALF`), and his south edge runs at about 6,200, so there is no room for the rock behind it. Two ways, the builder's to choose: make the square larger (7,680 m fits the tiles; the far ones are 20 m tiles and cost little), or bring the loop and the edge in by 700 m or so ("not word for word"). The first keeps what he drew, so it is the one to try first. The rock outside is the same kind as now: ledges, noses, side canyons, not one smooth wall.

## The redrawn map (04:28, on his page)
All the points are in `loop/map_l405_his_lines.json` (roads by name, `k`: main or street, `c`: curled or straight; the canyon's edge; the river). Pictures: `C:/consonance-scratch/lib-l405-roads-out/new2.png`, `town.png`, `hidden.png`. The new rock in new2.png is a sketch of where it goes.
- **The town at the top** is his drawing straightened: a thick road that swings from the ring to the river road, a grid of three streets and four crossings at a slant, a crescent, two curls to the west, a lane out to the ring in the east. About 850 m across.
- **The hidden canyon** at the bottom left is his drawing exactly: his lines lie along the floor of a Y-shaped canyon that is in the land already, and which my search had missed. One road in, three arms, four small loops where houses can stand.
- **The same idea in the other floors** (mine; found by tinting every floor a car can reach): north-east from the stands' plain, behind the solar farm, behind the power plant, two short arms by the south gap. 27 km of branches in all: 11 thick, 16 thin.
- Thick roads 7 m, thin ones 5 to 6. The thin ones carry no lamps and cost little: a strip of tar or dirt on the floor that is there, with the earthwork of piece 2 beside it.
- **Two towns, two ages** (a proposal for him, not decided): the old one in the south with its main street, the new one at the top by the dam for the people who built it. It would settle the open question of 12-23 (`buildplan_places_2026-12-23.md:28-30`) by having both. Its houses are a later piece; the streets come first.

**It goes wrong if** the small roads look like lines dropped on a map, each ending nowhere: every arm needs one thing at its end worth driving to.
