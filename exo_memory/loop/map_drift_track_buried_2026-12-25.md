# The drift track lies under a cliff (librarian, D, 2026-12-25 13:0x)

**HIS, 12:54,** the name of his picture (red ring round the drift track): "WTF DID YOU DO TO THE DRIFT CIRCUIT"

**What he will see when it is right:** the whole drift track in its open bowl again, as before last night, and the high road still running along the cliff above it.

## READ FIRST
- His picture: `C:/Users/nname/Pictures/Screenshots/WTF DID YOU DO TO THE DRIFT CIRCUIT.png`; the same without the ring, `Screenshot 2026-12-25 125420.png`.
- His words on the track, and what he said yes to: `loop/map_l405_drift_bowl_2026-12-24.md` (11:40, 11:55, 12:01, 12:05).
- T-180: `app/home/world/outside/corner_line.js`, `outside/drift_line.js`, `tools/land/highrock.cjs` (`stands`, `heaps`, `made`), `tools/hub-land.cjs` `G` and `offBeds`, `tools/land/drift.cjs`.

## Checked
- `evidence_drift_buried_2026-12-25/check.cjs` on five bakes. The track's line file is the same in all.

| bake | track points under the ground, of 2,952 | deepest |
|---|---|---|
| f186929c, 495026be, 0e258021 (12-24) | 0 | 0 |
| **3675baaf** (12-25 03:06, the whole network) | **449** | **155 m** |
| bddf5efe (06:23), the land in his program | 449 | 155 m |

- Buried: the lap (249 points between metre 632 and 2246, 86 m deep), the canyon line (177, metre 228 to 581, 155 m), the way out of the circle (23, 16 m).
- **The cause:** the rock made to carry the high roads. Most of it is `up to the corner` (height 337 to 394, over the canyon line, 84 m to the side at the nearest); by the lap's metre 766 to 820, 43 m deep, it is `the east rim`'s.
- **Why nothing stopped it:** `offBeds` keeps made rock off the roads in `network.js`. The drift track is not in that list (only its way in is), and `G` lays the track's ground (`DRIFT.late`) before the made rock, which then goes on top. `hub-ground.test.js` never names the drift track.
- **There is room for both.** At the nearest place the old cliff stood 167 m high at 70 m from the tar and 210 at 80, with the road at 366; elsewhere 300 and more under it. The old wall there rose 151 m in 10.
- The race circuit: 0 of 3,387 points buried. No road in the network is over 0.3 m under.

## The way (mine, the builder may better it)
1. Made rock never stands on the bowl's floor or on the foot of its old wall: there the land stays as it was at 0e258021. The wall goes up from the old cliff, steep, to the road. Where that will not hold the road (the 84 m place), draw the road some metres into the rock behind it, or let it stand on its own wall. The drift track is not moved.
2. In `hub-land.cjs`: every way of the drift track and the race circuit counts as a bed for `offBeds`, and **the bake refuses to write** when any tar lies under the ground (roads, race circuit, drift track). That is the cause taken away, not this one place.
3. The Hall's arches and the west mouth looked at after it: rock came down there too.

**This bake does not wait for bridge 6.** It takes in what is ready (the canyon tops, `a-d831-needles`), and `lake_shore.js` laid again. Bridge 6's rock goes into a later one.

Absent: I have not made the mend or tried a bake. How the bowl's rock looks after it is seen in no picture yet: one from his place, beside his, before he gets it.

TIER: prove it — seen at once: only if he goes there; cheap to undo: yes. One proof: `check.cjs`'s count, 0 on the new land. No suite.
**Wrong if** any point of the track is under the ground in the next build, or the high road hangs in the air or is gone.
