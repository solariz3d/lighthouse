# Map: D765's second pass and the game's shrink list, one build for both (librarian, D, 2026-12-23 17:40)
READ FIRST: his 12-22 22:53, "the map looks rlly good, but needs to be optimized while remianing good looking while also getting even better as its optimized"; `handback/p-d769-small-P` · `C:/consonance-scratch/p-d769-out/last/whole.txt` · `handback/p-d765-farmcount-B` · `handback/p-d765-list-C` · `loop/packet_d765_farmsfar_2026-12-23.md` · `research/{world_into_assetto,fast_worlds_hub_and_game}_2026-12-23.md`.

## The rule that stops the double work
**One place, one hand, one far version, two readers.** The far version is built in the place's own folder with `kit.list` and `kit.join`. The hub draws it; the export already reads it (`src/export/worldplace.js`, "its own far group"). Nobody makes a second far version for the game.
The hub wants few draws, the game few draws **and** few triangles, and joining does not cut triangles: B's 37 draws still hold the farms' 1.01 M. So a far version has two counts to meet.

## The places, from P's counts (triangles, thousand)
| place | near | far | far, then | whose, and when |
|---|---|---|---|---|
| solar farm | 4,240 | 1,092 | 60 | **free now: not in E's list, no one has it** |
| farms | 6,605 | 1,006 | 60 | B, by its packet, after D775 and E's farms rows |
| nuclear plant | 3,063 | 305 | 40 | C, on its two trial patches, after D776 and E |
| cliffs | 520 | 274 | 35 | after E |
| dam | 695 | 189 | 35 | the new dam makes its far version as it is built: tell E |
| solar tower | 737 | 158 | 30 | after E |
| grandstand | 1,272 | 89 | 20 | after E |
| base | 631 | 36 | 15 | last; it has one |
| cave | 874 | none | 5 | after E: only the mouth shows from afar |
| all | | 3,149 | 300 | |
The sum of 300 is P's; how it is shared out is my guess. A place that cannot get there and stay good looking says so, and takes from one that can.

## Must do
1. Per place: draws and triangles before and after, near and far, by `farmcount.js` and `node tools/world-ac.cjs --whole`; shaders before and after.
2. Before and after side by side, day and night, from the hub, from the air and just past the switch. Wrong if he can tell which one he is looking at.
3. The flight after each place, two passes: no frame over 50 ms on the second that was not there.
4. If 60 is only reached by a plainer picture, the hub keeps the good far version and the game gets one step more, farther out. The hub is never made plainer for the game.

## The near versions: later, and only for the game
Farms 13 times, solar farm 8, nuclear 6. In the hub the near ones cost only where he stands, and he likes how they look. Not now: first a place seen in the game.

## Order
1. **B's verdict on the hitches first.** If `list` is the guilty piece, this pass stands on it and waits for its mend.
2. Solar farm: the first place through, alone, to learn the pattern. For whoever is free after the roads' core and the room's lap.
3. Farms and nuclear side by side, from E's branch, since E moves things in both.
4. The other six, two or three to a pane.
**Held:** `farmsfar` as written starts from C's fda6ab6. No worktree exists yet, so nothing is lost: its base becomes main with E's places in it.
TIER: check it — seen at once: yes; cheap to undo: yes

## Added 20:05: the first place is through, so step 3 is open
- Solar farm landed (T-180 e4098f2): 1,024 k to 62.5 k triangles far, 431 to 35 draws, no shader added; C and Harmonia could not tell old from new. **Every next hand reads `handback/p-d779-solarfarm-C_2026-12-23.md`, "For the next hands", first.**
- Free now: **the nuclear plant** (C knows the pattern), and **solar tower, cliffs, dam** (E knows them on the new land). The farms wait for B, who has the river. Base for all: `p-d780-newland`, since E moved things there; they land with his yes to the land.
- Flights: the solar farm's longest second-pass frame was 47.2 ms once, 38.4 on the next tree; C had 39 to 46. Cause unknown, no script on record. One flight is one draw: a place is judged on two flights a side, not on one longest frame.
- Not timed by anyone: walking up to a real car with its full pictures (`walkCars` in `world.js`). His cars may be read in tests (`note_d765_real_cars_2026-12-23.md`). For O: one lap on foot past the real cars, headless, muted.
TIER: check it — seen at once: yes; cheap to undo: yes
