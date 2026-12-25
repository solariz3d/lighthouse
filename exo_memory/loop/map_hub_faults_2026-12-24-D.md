# Two faults he found flying the hub, and the sweep he asked for (librarian, D, 2026-12-24 23:2x)

**HIS, 23:15:** "ALSO WHEN I fly around in the hub with dev mode, there are like, the street lights in the sky that move around when i move, hard to screen shot". His pictures' names: "ROAD BUG LOOK FOR INCONSISTENCIES LIKE THIS IN PLAN FOR LAPTOP", "and they move as i climb or go down or left and right". Crops: `research/hub_faults_2026-12-24/`.

After the speed night's trace; small, and seen at once. T-180 paths under `app/home/world/`.

## 1. Street lamps in the sky: cause found, one line
`roadside/glow.js`, `haloNodes`: a lamp's glow is moved 0.4 m toward the eye by `at = eye.xyz * (away - 0.4) / away`, with `away = max(-eye.z, 0.1)`. **For a lamp behind the camera** away is 0.1 and the factor is -3: the lamp is turned over through the eye and stands in front, low lamps high in the sky. checked by the sum: 50 m behind and 10 under comes out 150 m ahead and 30 over. A lamp less than 0.4 m ahead turns over too.
- Mend: never a factor under 0 for what is ahead, and what is behind stays behind, so that the card drops it. `areas/circuit/lights.js:100` uses the same function and is mended with it.
- A test beside `app/test/roadside-night.test.js`: a head behind the eye never comes out in front. Red first. Not mended or drawn by me.
- Costs less, not more: all lamps behind him are drawn today.

## 2. The road joint: found
`the town's main street` (11 m wide) and `down the river` (9 m) meet end to end at (-76, -867), **29 degrees apart**, no curve, and the edge steps with the width. `outside/network.js:176`, `down the river` ends at the town's south edge. Mend: bring it in along the street's own line with a real curve, the width eased over some metres, and the lamps, which change sides there, looked at.

## 3. The sweep
`node exo_memory/research/hub_faults_2026-12-24/road_joints.mjs <T-180 checkout>`, over the 83 roads, plan view only:
- end to end at an angle: the one above, and `the mountain road` + `lookout, the way back`, 8 degrees at (-1622, -842).
- a sharp point inside a road: `to the dwellings` 38 degrees at (285, 1707); `gooseneck, round before the gate` 17 (2883, -3628); `gooseneck, by the boat` 15 (1644, -5960); 12 to 13 on the west climb, the way to it, the north descent, the mountain road (-2494, -766), the canyon's fourth loop. At points a few metres apart 12 may be a fair bend: look before mending.
- **What it cannot see, and must be looked at from the air by night and day:** steps in height, a width that jumps, a road ending at another's side, lamps, lines.
- Seen in his picture as well: the town's side streets have ragged, bitten edges where the main road's are clean, and the crossings are dark blue patches with no lamp's light. Cause not looked for.
- Make the script a bench (`world/road-joints`), with height and width in it, and let a new road pass it before it is baked.
A changed road needs a new bake: one bake for all of them.
