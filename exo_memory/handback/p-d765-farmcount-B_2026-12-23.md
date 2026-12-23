VERDICT: GREEN
BRIEF: held

**The farms make 275 draws over the map, on D as on L, and every one is traced. In a version for afar they become 37 (-87 %), under the 69 asked, with nothing plainer than today.** Not built: the 37 is a sum over the counted rows.

| from over the map | draws now | then |
|---|---|---|
| lists, one a shape: fruit tree 24+24, palm 16+16, shade cloth 17, wall steps 16 | 113 | 6 |
| joined by the surface they wear: walls, sheds, crates, sluices, lamps, channels, crops, pump house, tank water, flumes, bulbs | 151 | 20 |
| left alone: tanks 6, water, gravel, ground shadow, lamp light, rooms | 11 | 11 |
| **all** | **275** | **37** |

checked: `farmcount.js`, noon and night: 1,626 draws, 1,351 without the farms, rows add up to 275 (night 1,624, 1,349, 275). `pack.js` -> `count.txt`; each draw in `rows.txt`.

## The count by thing
| thing | draws | copies | far version | triangles drawn |
|---|---|---|---|---|
| sluice | 36 | 66 | yes | 5,544 |
| walls | 28 | 14 lengths | yes | 13,112 |
| crates | 27 | 10 | yes | 840 |
| fruit tree, wood / leaf | 24 / 24 | 724 | thins | 70,952 / 98,464 |
| shed | 24 | 9 | yes | 1,152 |
| shade cloth | 17 | 1,017 | yes | 158,652 |
| wall steps | 16 | 2,568 | **none** | 30,816 |
| palm, wood / leaf | 16 / 16 | 108 | thins | 20,952 / 28,080 |
| lamp post by a shed | 12 | 6 | **none** | 864 |
| crops | 6 | 6 strips | none | 206,960 |
| tank | 6 | 3 | yes | 1,038 |
| tank water 3, flumes 2 | 5 | | | 636 |
| channels / lane lamps | 4 / 4 | | none / yes | 15,716 / 294 |
| pump house 3, bulbs 2, five single things | 10 | | | |

## What puts nothing on the screen
- Each drawn mesh was hidden alone between two whole frames on a stopped clock. **147 of the 274 change no dot by more than 8 of 255 at noon, 178 at night; all of them together change 63 dots at noon (one by 9), 183 at night.** The whole farms change 4,357.
- That is distance (2.4 km), not waste: from the air all but 27 show. So they are joined, not dropped. "No dot at all" is not steady: 96, then 60, in two runs.
- **Free by day: the lamps' light on the ground** (17,296 triangles, 0 dots at noon, 228 at night). Hide it while `night` is under 0.35.

## The plan, for the builder
- **Where it starts:** when the nearest point of the farms' box is over 330 m off. By then every piece but the tanks (420 m) already wears its far shape, so nothing changes at the switch. The area's own `swap` (640 m from the middle) is too near a corner for this. The camera of `farms-air` is 350 m off by this rule, so it gains too (275 there today; *inferred*).
- **Nearer than that, nothing changes:** the tiles stay. A list for the whole place would draw all 724 trees when one is in view.
- **Shade cloth and steps are lists, not joined:** joined, the cloth alone is 317,304 points.
- The joined rest is 222,685 points, 148,110 of them the crops, which already are strips in one material.
- The far group casts no shadow of its own (`cast: false`), or each piece is in the sun's picture twice.
- The three tanks' water needs one material in place of three alike.
- For the game: joined pieces under 65,535 points: the crops 3, the rest 1 a surface.

## What C's list must be able to do (told 13:06, `for_C.md`)
1. Take a finished material that is not the kit's, and hand it the copy's tone: the farms' leaves wear `leaves.js` `leafy()`.
2. Keep the number a copy had in its tile: for a palm it picks how many fronds are left (`leaves.js:68`, `:70`), not only a shade.
3. Count a trunk's own `userData.wood`: `joined()` in the first patch leaves it out, so 144 triangles of palm and 54 of tree would be missing.
4. Joined pieces: carry the height above the foot and the tone in the points (`surface.js` reads `positionGeometry.y` for `low`, `instanceIndex` for `vary`).

## Not known, and mine
- No time was taken. No picture of the 37 exists; the next pass has to lay them side by side, day and night.
- The dots on the ground camera are not used: it sees almost only land there. From the air something still moved (76 dots).
- I ran small checks inside E's hold (19:20Z) and the first 24 s of O's (19:30Z), and told both.

**Opened:** the start note, the masters map, the palms hand-back and its patch, the cost sheet whole; the research page's sections 1 to 5. Not opened: items 6 and 7.
**Changelog:** none. **MAP.md lines for Harmonia:** none.
**On disk:** `C:/consonance-scratch/b-d765-farmcount` (the hub at 200fe70f9, unchanged), `b-d765-out`.

BASE: C:/consonance-scratch/b-d765-farmcount-rec a48f2ac513b20baef0a593632154184d9041208e
NEXT: B hand_on exo_memory/handback/p-d765-farmcount-B_2026-12-23.md when the plan the farms are built from is in; the app rings Harmonia when the pass is in
