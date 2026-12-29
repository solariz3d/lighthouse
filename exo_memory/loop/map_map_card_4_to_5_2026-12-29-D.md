# Map: the whole game at 4 to 5 GB of the card, nothing missing in the picture (librarian, D, 2026-12-29 09:15)
TIER: prove it — seen at once: no (memory; holes only from some places); cheap to undo: yes (his map is not touched)
HIS GO: 09:03 "no i dont need shit do it, ur time is now". It answered: the three pieces to the builders, and his PC free for the openings.

**What he will see:** the same desert, whole to the horizon, as fast as now, the game at 4 to 5 GB of the card. And the hub dragged to his other screen goes on, never white.
**HIS, 09:02:** "shouldnt the vram usage be 4-5, then the map size i meant could go to 5-6 gb" · **09:00:** "the lower the better, but it cant fuck with our vram usage, before we make it bigger again tho, we could keep brute forcing this shit to use less vram" · **09:10:** "do you think opening up more space for the map could save us considerable vram usage, even moving it from like 3. whatever to 5-6gb?"

## READ FIRST
1. `loop/map_game_memory_2026-12-29.md`: his words, the ladder, the bar (last section).
2. `handback/p-l415-stream-E_2026-12-29.md` and `p-l415-rule-C_2026-12-29.md`: what streaming does and where it leaves gaps.
3. `handback/p-l414-near-E_2026-12-29.md`: our own script that makes and lets go, its table and its trap (buffers are never freed).
4. `handback/p-l414-weigh-E_2026-12-29_evidence/needs.txt`: by sight, what is near and what is far copy.
5. `loop/bug_hub_white_between_monitors_2026-12-28.md` (the second piece).

## Checked on D this morning (whole map, near-only script in, noon, 2560x1440, his settings, one opening each; GB of the card, the game's own)
| place | all loaded | land's near pieces go (1,250 m) | all files' near pieces go (800 m) |
|---|---|---|---|
| seat | 10.19 | 9.08 | 7.33 |
| hub | 10.24 | 9.14 | 7.38 |
| nuclear | 10.08 | 9.05 | 7.15 |
| canyon-a | 9.79 | 8.78 | 6.70 |
| far-off | 9.79 | 8.77 | 6.69 |
Frame times in the middle are the same within 0.25 ms; the slowest at the seat went from 6.7 to 17.6 and 19.4 ms (p99), the first stop after loading: not explained.
- **What barred the land:** the section `DISABLE_FAR_PLANE_CLIPPING = 1` by material, `ext_config.ini`:611-613. With it: "No meshes are suitable for streaming". Without it all eight land files stream, whole: hub 8.45, one opening.
- **The picture is NOT right in any of them.** Holes in the cliffs and a road in the air, from the hub, the nuclear place and `far-off`; the canyon near by is whole. Also with that line kept for the `land_?_far` materials alone (both columns above). Pictures `Z:/consonance/lib-land-1229/sheet_c.jpg`, `sheet_d.jpg` (full at the left), configs and logs beside.
- His hub, his map, his game: as before; every file put back. The trial worlds lie in `G:/t180-land-trial` (second names of his files).
- Today's map: 3.44 GB to download, 3.9 packed on the drive. So some 2 GB may be spent.

## Pieces that hang together (the split is the chair's)
- **The holes:** what stands between the near piece going and the far one coming. Inferred by Echo: the game stretches the written distances with the field of view, the streaming does not. Not proven here. First thing to settle, for it decides the next line.
- **Which way carries the files' pieces:** the patch's streaming with the gap closed, or our own script as `shapes.lua` does (Echo, "Not done", 5), which keeps its own distances. Mine, a lean and not weighed: our own script, since it already held the picture for 3 GB of shapes.
- **What stays loaded:** 2,563 MB of points at 800 m, much of it far copies (1,667 MB by `needs.txt`). 4 to 5 is not reached while they all stay. Here size on the drive can buy memory: a middle and a far version cut into pieces that come and go too.
- **The stones beside the roads** (372 of the 520 MB, `p-l415-walls-B`): lists of repeated shapes, if they are.
- **The hub white between two screens:** apart from all this, its own page. D has the two screens.
**The seam:** the rule, the script and the writer all meet in `ext_config.ini` and `shapes.lua`.

## Bounds
- Nothing goes into his map until pictures from the hub, nuclear and far-off are whole beside today's, and he has seen them.
- One opening at a time, told to him first; never while he plays or his hub is open. Out to `Z:`.
**Wrong if** the card stands over 5 GB at any of the five places, anything is missing beside today's picture, or a stop is slower than today.
