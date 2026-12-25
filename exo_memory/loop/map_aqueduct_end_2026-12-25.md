# The aqueduct gets somewhere to go (librarian, L, 2026-12-25 04:15)

**HIS, 04:10:** "also remove the aquaduct, i keep forgetting, the river exists, or at least, if you like it, make it go to somewhere instead of just a dead end, make it feed into the hubs water ways or something IDK look up aquaduct endings or something"

So it is mine to choose, and I keep it: it is the line that ties the dam to the hub. **If the pictures do not make him like it, it goes, whole.** (`PICK === 'b'` in `areas/links.js` and `areas/dam/index.js` is already "none".)

**What he will see:** the water comes in over the desert, reaches the hub, falls into the hub's own round water, and one can follow it from there out to the fountain and on to the river.

## As it is (T-180 a7851c1d; looked at: `C:/consonance-scratch/lib-l406/aqueduct/sheet_eyes.jpg`)
- 2,361 m from the dam. It ends at (33, 132), 136 m from the hub's middle, its water 21.3 m up. There it drops into a plain round tank (`areas/dam/index.js`, "the spill at the hub's end"). Nothing leaves the tank.
- It points straight at the hub, and stops some 60 m short of the round pool at the hub's foot (`roadside/ring/pools.js`, `jets.js` `'foot'`; my estimate from the picture, measure it).
- The river runs beside it nearly all the way, 6 to 70 m off and 12 to 27 m lower (`C:/consonance-scratch/lib-l406/aq3.mjs`). That is why it reads as a second river for nothing: until it does what the river cannot, bring water in HIGH.

## How real ones ended
At the edge of the town in a small tank, the castellum, which parted the water to where it was wanted. At Nîmes that was a round basin about 5.5 m across and 1 m deep with ten pipes out of its wall, made to be looked at as well (Water 2021, 13, 54, https://mdpi.com/2073-4441/13/1/54, by its summary, not opened). The water never stood still: it ran on through. So: an end is a place where one stream becomes several. Ours has the tank and lacks the "several".

## How
1. **The last arches go on to the hub.** One or two spans more, to a tall end pier at the outer edge of the foot's pool, clear of the drive and of the roads round it.
2. **It comes down as a thing worth standing under:** not one bare 20 m drop. A stepped face on the end pier, the water breaking from ledge to ledge into the pool; the concrete is the hub's.
3. **Several ways out:** a small channel over to the hub's planted terraces (the reason they are green in a desert), and at ground level a narrow stone channel from the foot's pool to the fountain's water and from there to the river by the bridge, 235 m off. Small, straight, with the palms by it. A road it meets goes over it on a flat slab.
4. **The old tank goes.**
- What moves is what is there: `whiteWater`, `jet` (`areas/aqueduct/water.js`), the foot's own jets. No new shader. The view from the hub's gate to the dam stays open, and the loop stays the first thing one sees.
- The path is `AQUEDUCT` in `areas/links.js`: note what else reads it (idle shots "down the aqueduct", the land's cut, plants, the sound of water). If the ground must change for the low channel, lay it on the ground as it is.

## Tonight
A sample on a branch, not landed: pictures at noon and by night, from the hub's gate, from the foot of the fall, from the air, and the same without the aqueduct at all. He picks. Bench: `world/map-stills`, `--areas dam` and near; mine took a minute.

**Wrong if** the fall hides the loop or the dam from the gate; or it still reads as a second river; or one cannot say where the water goes next.
