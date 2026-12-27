# Map: light that stops at a seam, and surfaces that poke through each other, everywhere

HIS, 06:01, the name of his picture (`C:/Users/nname/Pictures/Screenshots/lots of texture and lighting bugs fix everywhere .png`): "lots of texture and lighting bugs fix everywhere". Two red rings: the south end of the town's main street, and its corner with front street, by night, build a2ce8f1f.
**What he will see:** a street lamp lights all that lies under it, road, side road, pavement and sand alike, fading softly; no saw teeth, nothing showing through a pavement. In the town and at every other place.

## READ FIRST
- His picture. `loop/map_road_paint_handover_2026-12-26.md` (the same seams, for the lines). `loop/map_clean_joints_2026-12-25-D.md`. `loop/map_road_junctions_2026-12-25.md`.

## In the picture
1. The tar goes from warm to dark blue on a straight cut, at front street on both sides and where the road out to the river begins.
2. The pavement at the lower left is warm and dark blue, parted by saw teeth.
3. A white line and a strip of tar run on over the pavement where the kerb swings in.
4. Sand shows through the kerbs in slivers, on both sides.
5. The crossing reaches from the right kerb to the middle only.
6. Two reflector posts stand on the pavement's edge.

## Where it comes from (paths under `app/home/world/`)
- **1, checked in the code:** a road's tar takes the light of its own lamps only (`outside/desert.js:166` `beside.onRoad(R, D)`; `roadside/index.js:178` "each length of road takes its own rows' lamps"). The main street has lamps, the side streets are `dark: true` (`outside/town_line.js:30`, `:35`). So a lamp's light ends where its road ends. **The rule is the whole network's: the same cut can come wherever a road with lamps meets one without.**
- 2, inferred: three hands light the ground there and none knows the others: the town's own list (`areas/town_streets/index.js`, `S`), the roadside's light laid in the land's triangles (`roadside/index.js:78`, `glow.js`), and the tar's. The teeth look like those triangles.
- 3, inferred: the main street's tar is 18.4 m wide to its very end and wears its own edge line; the pavement swings in over it (`street.js` `kerbLine`), and the tar is lifted 0.04 m and more toward the eye (`landdraw.js:325`), so it comes through.
- 4, inferred: the pavement follows one flat slope (`street.js` `plane`), the sand under it does not quite.
- 5, not known: the code lays the bars from kerb to kerb (`street.js:36`), so half of them lies under something.
- 6, checked: the road out to the river is `calm: false`, so it gets posts up to its first metre (`town_line.js:37`).

## What to build
1. **One rule for light:** a lamp lights whatever is in its reach, whoever laid it: the next road, the pavement, the sand. By the world's place and not by the road's row. Mind the cost: only the few lamps near a piece.
2. **One rule for what lies over what:** where a pavement covers tar, the tar and its lines end there; the sand is cut away or sunk under both.
3. The town's corner mended by those two, and his very view looked at again, night and noon.
4. **Then everywhere:** each place where a lit road meets another, and each place with a pavement or floor of its own (stops, motel, stations, circuit, gooseneck, lookout, base). One night look from the seat and one from his height at each; what is wrong goes on one list with its picture. The world that stays open (D890) makes this quick.
**Not to be done:** mending the town's corner alone by hand.
**Wrong if** he finds one more straight cut in the light, or one thing showing through another, at a place on that list.

Beside Bravo's paint piece (D886): the same joints and the same files, so not two hands at once.
