# The other places: seen from above, and what each should become (D933, P, 2026-12-26)
Pictures: `C:/consonance-scratch/p-d933-out/places9.jpg` (three rows of three, left to right in the order below), singly in `places/`. Real ones: `real.jpg`, `fuel_teec.jpg`; photographs in `C:/consonance-scratch/lib-l406/realjoints/kinds/`.
Seen = photographed today. What it should become = my proposal; the keeper has not seen it.

| place | seen | should become | after |
|---|---|---|---|
| station west | black box some 30 m off the highway, two short strips; a second road runs close past its end | a station on a corner: no mouths, the yard open to the highway along its front, stones and bushes at the junction | `fuel_sinclair` |
| station town | a sand-coloured box, two long tar strips with yellow dashes that stop dead at it | one worn gravel yard drawn out to one wide slanted mouth, wheel marks in curves; needs a second surface in the maker | the yard in `fuel_teec` |
| motel | black T, a strip at each end | open along its front: one long floor beside the highway, bays before the rooms, a thin strip of sand with the sign | `inn_mexhat` |
| drive-in | no floor: two tar strips end in bare sand, the rows are low banks | tar mouths a car's length or two deep, then packed earth fanning out into the rows; one way in, one out | no photograph: find one first |
| visitors | the best of them: rounded box, curved mouths; still two colours of tar with a line between | the same outline worn at its edge, one colour; small work | `fuel_teec` |
| under the plane | wheel tracks round the plane, nothing paved | let be | |
| lookout | a gravel pull-out along the bend, one with its road | let be | |
| nuclear plant | its middle only: grey yard, lanes. The GATE was not seen | a gate with its lane and triangle | `plant_navajo` |
| solar farm | its middle only: earth lanes between the panels. The way in was not seen | look first | |

NOT PHOTOGRAPHED: the ends of the roads at the plant's gate, the solar farm's way in, the dam, the dwellings, the paddocks. My run for them was ended at 90 s with nothing saved, and the two long runs of this tier were used. The eyes are ready: `gates-eyes.txt`. First step of the next piece.
Order I would build in: motel, station west, station town (these three are the box and strips again), drive-in, visitors.
How: a row in `YARDS` (`hub/roads_yards.js`), its name in `OPEN` (`outside/network.js`), its two rows out of `ranks.js`, `yard:` in the place's make() instead of `court()`. See the outline first without a browser: `node p-d933-plan.mjs "<place>"`.
