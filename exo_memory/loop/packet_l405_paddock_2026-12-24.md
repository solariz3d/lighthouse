# Packet L405, node paddock: pane A: the race circuit's pits, garages, main stand and paddock

LAP: L405 — paddock: everything that stands along the start straight of the race circuit (graph L405)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: A the pits, garages, stands and paddock, with two helpers; O the circuit's line after the south loop; B the ground; E and C the two mountain roads. Each place in a file of its own.

## His words
- 04:34: "i want a full circuit made, terraform the land for the track itself, and its environemnt, go deep into research dozens of real life racing circuits from their shape and structure, to their environment and how the rest of the place around the track itself flows, service roads, the spectator stands, garages and pitlanes, everything, the whole fucking thing, it will BLOW PEOPLES MINDS, people in the assetto community t-180s, they love the t-180s, but also love driving the regular cars in assetto, if we give them a genuine good track to drive on in the world, it could be the coolest thing, the idea is it should be for regular cars, but t-180s can also whip it around there too."
- 04:38: "the sensation of the track, hmmm make like a willow springs on crack mixied with nurburgring philosophy not strict structure"
- 01:13: "simply build it with confidence,thats how id prove it"

## Make
**The place you see when you roll onto the grid.** On your left the main stand with its roof, on your right the pit wall, the lane and thirty-six garages; ahead the start lights on their gantry; over the low pit roof the wild half of the circuit and the great cliff. An old desert circuit that got rich once: concrete, steel and paint that has seen sun, with one made landmark, the timing tower, built like a desert water tower.
- **Pit building:** two storeys and no more than 9 m, or the crowd cannot see over it; 280 m; 36 garages, doors front and back, some up and some down, things in the open ones; race control at one end, the podium facing the stand.
- **Pit lane, pit wall, signal platforms, grid** with its slots and numbers, the chequered finish line, the gantry with lights that work.
- **Main stand:** 180 m, 22 rows, a roof against the low sun, stairs, a walk behind it with food stalls. Coloured seats that spell something from across the track, if it comes out well.
- **Timing tower,** 30 to 35 m, that can be read from the far side of the circuit: a real board with places and lap times.
- **Paddock:** hard paving behind the garages, breaking up into gravel further back as at Willow Springs; lorries, awnings, tyre stacks, fuel, the medical centre with its helicopter pad; the lorry tunnel's mouth and the footbridge.
- **By night** only this half is lit, and lit well: this is where people will take pictures.

## How
- Worktree `C:/consonance-scratch/a-l405-paddock`, new branch `a-l405-paddock`, from 6ba801d (`p-l405-valley`). Yours: `app/home/world/areas/circuit_pits/` (new), and one line each in the areas' plan and index. Your two shared files for the light on the sand may come in from `a-l405-town`. No push.
- **Do not wait for the line.** Build in the place's own frame: the start line at 0, the straight along x in the direction of racing, the pits on one side and the stand on the other, everything on one level, the straight 1,000 m long. The librarian's map of the circuit, due about 05:15, says where that frame stands; O lays the track into it.
- Two helpers: one the pit building, lane, wall and tower; one the stand, the footbridge and the gantry; you the paddock, the light and how it all sits together. You name their files.
- **The hub's frame must not get longer:** the whole place put away beyond its distance as the canyon's and the stops' things are; seats, garages, lorries and posts drawn as copies of a few shapes; lamplight laid on the ground as you do at the stops, not dozens of true lamps.
- No names or liveries of real teams, makers or circuits; no crowd of people.
- One look: from the driver's seat on the grid (eye 1.15 m), from the top row of the stand, and from above at a slant; by day, and the grid by night. Through `heavy-run.js`, BelowNormal, muted, title `zz-headless-test`; none while his hub or game is open or a hold stands. No test run; Harmonia runs them once.
- **Wrong if** from the grid it looks like boxes along a strip, or the stand and the pits do not look at each other.
- When the pictures stand, post `SHEET READY: <path>` with the sha, then hand on. Refuse or change what you like: say why.

## READ FIRST
`exo_memory/research/race_circuit_2026-12-24/03_the_place_around_it.md`: the plan, the strip depths north to south through the pits, and section 2. `exo_memory/research/race_circuit_2026-12-24/02_built_to_the_rules.md`: the kit of parts, items 11 to 22.

## Hand-back, ten lines
`exo_memory/handback/p-l405-paddock-A_2026-12-24.md` in `C:/consonance-scratch/a-l405-rec`: verdict, brief, what stands there, the pictures, the sha, triangles and draws, the changelog and map lines, the BASE line below.
Aim: a first picture from the grid within thirty minutes of your start, whatever is missing from it; the rest goes in after he has seen it.

BASE: C:/consonance-scratch/a-l405-paddock 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/research/race_circuit_2026-12-24/02_built_to_the_rules.md · exo_memory/research/race_circuit_2026-12-24/03_the_place_around_it.md
NEXT: A hand_on exo_memory/handback/p-l405-paddock-A_2026-12-24.md when the pictures stand
