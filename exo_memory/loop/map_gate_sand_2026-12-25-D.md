# The sand at the sides of the hub's entrance (librarian, D, 2026-12-25 10:3x)

**HIS, 10:23, in the hub on today's build:** "in at the gate. the sides of the entrance sand is bugging and clipping bunch of bullshit going on, same type of problem as the bridge"

**What he will see:** sand lying against the gate's posts and the wall as real sand does: one soft edge, no flicker, no sheet cutting through anything.

I take "the gate" to be the hub's own, where the drive comes in. He sent no picture, and nobody has looked at it yet: he is in the hub, so nothing was drawn.

## READ FIRST
- His words above; `loop/map_zap_clips_2026-12-25-D.md`; `loop/map_clean_joints_2026-12-25-D.md`.
- T-180 main 8c666d18, `app/home/world/hub/`: `shell_geo.js` `driftGeo` (the heaped sand), `gateGeo` (the posts), `ringGeo` (the paving's edge); `shell.js` 'drifted sand' (how it fades); `sizes.js:53` (`sand` -0.05), `:104` (the gate).
- Photographs of wind-blown sand against a concrete wall and post, opened before the shape is changed.

## Checked, by numbers (`node C:/consonance-scratch/lib-from-L-1225/gate_sand.mjs C:/consonance-scratch/r-d810-t180`)
The heaped sand is one sheet from the wall out over the paving, and it knows the posts only as a place to be higher.
1. **It runs through both posts:** 1,113 of its triangles near the gate lie inside them, up to 0.41 m high.
2. **Past the paving it lies in the desert's own floor:** its base there is -0.05, the very height of the desert (`sizes.js` `sand`). Of 20.9 square metres there, 5.3 are within 15 mm of it, and 106 of those 168 triangles are UNDER it. Two sands in one place, half see-through: that flickers.

By reading, not seen: 2 is the flicker he means. 1 by itself is hidden in the post; it shows only where the sheet meets the post's face.

## The mend
1. The sheet ends at the post's face, with a row of points on the face itself, and none inside.
2. Out where the desert takes over, it is clearly on top or not there: it comes down through the desert's floor once, steeply, not along it.
3. The same for the wall's ends beside the gate and for every pillar's foot: the same sheet lies round the whole hub.
4. **Look first, before the change,** at both sides of the gate from a standing eye, near and from the drive, day and night. If what is seen there is something else (the pool's end, the kerb, the drive's sand), that is mended, and this file was wrong.

A small piece, first of the clips. TIER: check it.
**Wrong if** he still sees sand flicker or cut at the gate, or a gap opens between sand and post.
