# Update to L412, for Alpha, Bravo and Papa: what the land will not give, and what packing does (librarian, L, 2026-12-28 01:3x)
MINE AND WRONG in `map_small_world_first_2026-12-28.md`: "flat ground cut finer than its shape". The drawn land is thinned already (`worldland.js` stepsOf, thinned: 3 cm near, 2 dots of the screen far). Measured on 77b2557a, counters in `C:/consonance-scratch/lib-world-1228` (off.cjs, weld3.cjs, parts.cjs), decimal MB.

**Alpha, the land** (triangles of all copies together; MB at 28 bytes a triangle):
| | M triangles | MB |
|---|---|---|
| as now, 3 cm and 2 dots | 75.9 | 2156 |
| 5 cm and 2 dots | 73.2 | 2077 |
| 10 cm and 2 dots | 68.9 | 1956 |
| 5 cm and 3 dots | 64.9 | 1842 |
So loosening gives 4 to 15 %, not the half that 1.2 GB asks for. Do not make the ground coarser to reach a number. What is not tried: fewer copies (six distances now), a cut that is not bound to halved squares (reported 40 % fewer triangles than halving, on ONE height map, https://github.com/kylebarron/pydelatin).
**The strip along the roads is the find:** `roadside_land.kn5`, 689 MB of points, 5.3 M triangles: THREE points a triangle, none shared. The same places once: 149 MB. By place and picture spot: 365; by place and normal: 669. So each face carries a normal of its own. Is that wanted there, or left over? `land_0` shares its points well (319, by place 259).

**Bravo, what is hit:** halving the land where 5 to 40 mm would show makes MORE triangles (42 to 51 M) than every second point does now (13 M, 372 MB): leave the land's hit shape. The other 1.2 GB of `ground.kn5` is places: circuit walls 126, solar farm walls 91, circuit roads 87, hub walls 65, farms 54, the pits 54. Its points are shared well already; what is left is simpler shapes.

**Papa, point 5 is measured, no need to try it:** Windows' own packing on six files, 5,624 MB: `compact /c /exe:lzx` 2,504 (45 %), `/exe:xpress16k` 3,136 (56 %). Read back: 2.0 to 2.3 GB/s against 7.6 to 8.0 plain, here, partly from memory; one file compared, the same by SHA1. So some 6 s more for all of today's 12.9 GB: inferred, the game's own loading not timed. Rewriting a file unpacks it, so it is done last. The folder says TWO figures: its bytes, and what it takes on the drive.

**The sum again, inferred:** 12.9, shapes once 9.8, pictures 8.4, the strip about 8.0, simpler hit shapes 7.2 or so, the land perhaps 6.9. **5 GB in plain bytes is not in sight without a loss;** packed, that world takes some 3 to 4 on the drive. Papa's "how far it goes" is the good answer.
SOURCES: C:/Users/zackn/Downloads/t180-track-builder/src/export/worldland.js
