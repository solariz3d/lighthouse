# Map: the further from the main roads, the more desert on the tar (librarian, L, 2026-12-24 02:44)

## READ FIRST
1. **His words.** 12-24 02:39: "the roads further away from the hub can have more dirt on the roads sorta like a real desert road, but its like, further from the main artieries u know". 02:31, of the drive: "it looks unmaintained or dirty". 02:33: "i guess it should look as clean as the concept in the artifact". 12-23 22:4x, of the first road pictures: ask was joined roads and lamps, still before him.
2. **The tool is there:** B has given `look()` in `hub/roads_surface.js` a number `kept` (0 worn as now, 1 freshly laid) and a `paint` for lines, and `roadside/ring/kept.js` says where on the drive (`b-l405-ring`, not committed at 02:42). Build on it, after B's commit.
3. The roads: `outside/network.js` `ROADS`, 32 of them; `hub/roads_joins.js` `JOINS`, 3.

## Must do
**Every paved road has a rank, and its rank says how clean it is. It gets worse the further it runs from a main road, without a line where one rank meets the next.** *Test of it: his eye, six pictures: the rim road, the river road, a town street, the mountain road, the way to the nuclear plant near its start and near its end, the narrow way at its far end.*

| rank | roads (metres long; from the hub) | what he sees |
|---|---|---|
| 0, the entrance | the drive, round the fountain, the round place | the concept: spotless (B has it) |
| 1, the arteries | up the river 1,262; down the river 1,429; the town's main street 876; the rim road 9,655; the tower way 1,300 | good dark tar, clear lines, whole edges. A little sand along the sides. No holes, no patches |
| 2, off the arteries | the town's side streets and lanes; the ways into the stations, motel and drive-in; to the dam 965; the mountain road 4,574; to the nuclear plant 1,608 (to 3.1 km out) | tar gone paler, lines worn, a sealed crack now and then, sand lying in from the sides |
| 3, far out | the narrow way 2,646 (to 3.7 km out); the last kilometre to the nuclear plant | a real desert road: tongues of sand across it, dust on all of it, broken edges, a hole now and then |
| dirt | the gate track, to the solar farm, to the dwellings, behind the stands | packed earth, as now |

- **Dirt means sand and dust,** by his word, not holes. The holes with bare gravel are what made the drive look neglected: only in rank 3, and few.
- Along one road it changes slowly: some 300 m from the artery it still looks like it, then the sand comes.
- The mountain road is a driving road: the line he would drive stays clean of sand; the sand lies outside it.

## Mine, not his (the chair or the builder may rule otherwise)
Which road has which rank, and the 300 m. The rim road as an artery is my reading: it is the ring that joins all the others.

## Seams
- `hub/roads_surface.js`, `outside/desert.js`, `roadside/ring/kept.js`: B's, open now. Kerbs, posts and lamps along the roads: `roadside/`, P's branch.
- The land is cut from `network.js` (`tools/hub-land.cjs`): a new field on a road may move a checksum in a test. A small table by name beside `kept.js` does not.
- The areas' own roads call `look()` too (`areas/base`, `solarfarm`, `solartower`): they stay as they are.

## Absent
No picture of the far roads was looked at for this. No figure for the cost; it is one number along the road.

**06:26: how much is ruled anew, half as bad at the worst: `change_l406_weathered_not_abandoned_2026-12-25.md`.**
