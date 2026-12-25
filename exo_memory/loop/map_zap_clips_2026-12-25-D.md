# Zap every clipping part on the map (librarian, D, 2026-12-25 10:2x)

**HIS, 10:13:** "but remember that pic of the bridge with the scuffed geometry. there are tons of that same shit everywhere on the map, we need an algo to bug zap all of em"

**What he will see:** the whole map with no part poking through another, mended by a program and not one object at a time by hand; before and after pictures of the worst ones.

## READ FIRST
- His words above, and `loop/map_clean_joints_2026-12-25-D.md` whole (his red rings, and where it comes from).
- `loop/packet_d825_bench_2026-12-25.md` and `loop/change_d825_whole_map_2026-12-25.md`: the finder, Echo's, in work.
- Blender's Boolean manual: https://docs.blender.org/manual/en/dev/modeling/modifiers/generate/booleans.html (read as a search summary, not the page).

## Checked
- By Echo's words on the board (not a hand-back yet) the finder names both knees of bridge 6, 2.41 m deep and 0.65 m past the side.
- There is no one shared bar to mend. T-180 main 4f5fa73a has a `beam` in `areas/mine/line.js:11` and a `bar` in `areas/town_streets/street.js:14`, each its own, both drawn as a plain box from point to point with no trim. More makers were not listed one by one.
- Blender's Exact solver can clear the inside of overlapping parts by itself. That does not take off a corner that sticks OUT the far side, and that corner is what he ringed. So merging alone is not the mend.

## The build
1. **The finder over the whole map** (D825, widened).
2. **The zapper**, driven by the finder's list, one mend per kind:
   - an end that runs into or out through another part: cut at the face it meets;
   - bars crossing at a knot: cut back to a plate;
   - two faces in the same plane (they flicker): one moved or dropped;
   - a foot that hangs or ends in teeth: down to a level seat. The rock itself is the land's own dig, a separate piece.
3. **Mend where it is made**, in the maker or its shared part, so one mend clears every copy and the next build does not bring it back. Finished models: at their Blender maker.
4. **Found again after**: the finder must come back empty but for what is named as meant. It then stands as the check for every new object.

**Wrong if** he finds a clip in a place the finder called clean, or a mend changes the look of a thing that was right.

## Not known
- How many there are, and of which kind: the finder's list says. The split is best made on that list.
- What the mends cost in triangles.
