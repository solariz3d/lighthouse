# Map: inquiry 6, the world's weight on the disk, with nothing lost to the eye (librarian, D, 2026-12-27 18:1x)

**HIS, 18:02:** "whattt the build for the map is 30 gb???????? that is quite a bit more than id like tbh" / "people wont like that the more maps we make" / "myself included" / "we must find way to optimize the weight of the map too without making quality less"
(The 30 GB was free memory in a command of mine; the world was 14.4 GB. The wish stands.)

**What he will see:** the same world, a download and a folder a good deal smaller. Nothing drawn changes; what changes is told and shown beside today's.
READ FIRST: `research/world_into_assetto_2026-12-23.md` section 3; `research/assetto_whole_world_and_deeper_mod_2026-12-26.md` 1; `research/csp_far_scenery_and_trees_2026-12-23.md`; benches `world/kn5-weight` (its `--same` says whether the same triangles are drawn), `world/kn5-picture`.

## Measured today, D983's world (`Z:/consonance/a-d983`, kn5-weight, run 2026-12-28T00-05-06Z)
| part | GB |
|---|---|
| spare copies, `*.still`, nine files the game never reads | 2.55 |
| shapes drawn near | 6.04 |
| shapes drawn from afar | 2.89 |
| shapes only hit, never seen (37.8 M triangles) | 1.57 |
| pictures in the files, 304 different ones | 2.09, of it 1.02 the same ones again |
A point takes 44 bytes. 1.32 GB of the pictures is unpacked (raw 32 bit), 0.75 is packed.
Sharing it: 60 MB pieces out of five files pack (gzip 5) to 42 to 77 % of their size, so a zip of the world is far smaller than the folder.

## Pieces, surest first
1. **Spares out of the world.** `src/export/fxlay.js` `KEPT`: keep them beside the world, not in it. DONE by this seat in his copy, 18:05: 14.4 to 12.0 GB; Z: holds them still. The writer has to follow.
2. **Pictures packed** (raw to BC7, normals to a kind that keeps them), judged beside the raw ones close up; the same picture not carried by 56 files, if the game or its patch has a way. That way is NOT known: look it up, do not assume.
3. **What a car hits:** the same surface with far fewer triangles where it is flat, a bound in millimetres named and held on roads. PROVE IT: `world/car-way`, the stops, no step a wheel feels.
4. **The same plant or prop many times over** is written out each time. The patch's `[TREES]` is the only sharing we found; plants first. Measure how much of the near 6.04 GB is repeats BEFORE choosing this. Whether a car goes through them as now, and their look, needs the game.
5. **Points and triangles that say nothing:** doubled points, flat ground cut finer than its shape. `--same` and pictures decide.
6. **For whoever downloads it:** the folder packed by Windows itself, losslessly (Content Manager offers it, a forum report says some 70 % saved; not tried by us; loading time to be measured), and the size of the zip.

**Seams:** 2 and 4 change draws and memory too: count both, for frames. 3 touches feel: his drive.
**Absent:** no way found for tracks to share a mesh but `[TREES]`; no figure for other makers' big maps that I would trust.
**Also his:** two worlds kept as ways back stand in his game's content folder, 13.6 and 11.4 GB; they go only at his word.
**Wrong if** he sees a difference, a wheel feels one, or it loads slower and nobody says so.
