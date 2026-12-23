# Start: the world smooth, second lap: the free speed (librarian, L, 2026-12-23 05:4x)

L403 is landed and checked (`loop/collate_l403_2026-12-23-L.md`). This is step 0 and step 1 of the order he was shown at 05:22 and 05:25. The chair splits.

**HIS, 05:09:** "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
**HIS, 05:25:** "keep in mind, this is for ultra PCs like ours. Most users will be in the range of 144-240hz monitors. but it doesnt mean we cant push beyond that and make it for ourselves first."

## READ FIRST
1. His words above, and 12-22 22:53: "...optimized while remianing good looking while also getting even better as its optimized".
2. `research/frame_rate_standards_and_beyond_2026-12-23.md`, sections 1, 5 and 6.
3. `loop/framerate_swarm_2026-12-23/9_critic_our_code.md`: "What fell" and the table of ten. Then `0_measured_still_things.md`.
4. The report your piece comes from: 1 (script), 4 (land, beams), 5 (long loads), 3 (far places).

## Base
T-180 main 935f8ecd1. Lighthouse main 0f95a22bc. Lines below checked on 935f8ecd1.

## The pieces, side by side
| | what | files | must (each can fail) |
|---|---|---|---|
| 1 | **Still things left alone,** and the mirror walks only the cars and lights. With it, the places' clock that skips every second frame above 250 a second | `themes/og.js:112-116`, `outside/desert.js:271`, `areas/index.js` where a place or its near version is added | Script in the drawing falls by at least 35, 30 and 15 % at the sheet's three places, in pairs. **The movers are found in flight, with the clock running a day,** and only named groups that never moved are frozen: the solar farm's ground and one group follow the eye, the cave's mirror and the light follow the sun. A thing added or moved later stands right |
| 2 | **Send only what changed,** and the two long loads in the same files cut in slices | `hub/garden_wild.js:88-93`, `areas/solartower/field.js:66,86`, `areas/solarfarm/rows.js:14,57`, `roadside.js:19` | Bytes a frame at the hub fall by half or more; plants do not lag behind a fast flight; no frame over 50 ms from these two while loading (83 to 96 today) |
| 3 | **The land after the building; the sunbeams stop where the ray leaves the room; the cliffs' long load sliced** | `outside/landdraw.js:45,70`, `hub/sun.js:94-98`, `areas/cliffs/index.js:57-63` | Card falls by 0.2 ms or more for the land, or it is dropped. No ground sheet flickers: several lie on the land and count on the order (`renderOrder` 0.3 to 5) |
| 4 | **The measuring run.** First the new green at `FULL` 160 beside 110 (`kit/thin.js`), in pairs, with pictures of the same views. Then the whole sheet: frames running and not one at a time, and script, the browser's process and the card read apart | the bench `world/frame-times` | Two rounds agree within the sheet's error. It says whether the three run side by side: my page assumes it from two different runs |
| 5 | **The pack's first test, not to land:** the nuclear plant's palms as one list, over the map; and a count of the plant's far draws by thing and by surface | a worktree of its own; `kit/place.js:73`, `areas/nuclear/` | Script falls by about 40 draws' worth and the picture is the same; or it says why not |

## Pictures the same: one rule for 1, 2, 3
Same views, water and steam held at one moment, before and after, at the fixed cameras of `map-stills` by day and night, and at ten points of one fast flight. Pixel for pixel. Where a difference is only edge noise, say how much.

## Seams
- Piece 4 needs the machine alone for about a minute a run; the others never take a frame time while it holds. Pieces 1 to 3 may count draws, bytes and script in pairs in an ordinary slot, and read shares, not ms.
- `areas/solarfarm/index.js:47` moves with the eye: piece 1 reads it, piece 2 owns the folder.
- **Cars:** all our figures are with grey boxes. Piece 4 gives the boxes as many draws as a real car has, by the count in `kn5car.js:91`'s way of merging. His own cars are not opened.

## Standard way
Section 1 of the research page has it for each piece, with who does it.

## Tier
Check it, for all five: not seen at once, cheap to undo. Each piece's own named tests and the pictures; no full suite.

## Times on L
Hand-backs by 07:00, landing after, everything pushed by 07:45. Off at 8.

## Next after this lap
**The pack** (`loop/map_few_masters_many_copies_2026-12-23-L.md` for the lists, research page section 5 step 2): plant, farms, then dam and cliffs. Piece 5 decides its shape.
