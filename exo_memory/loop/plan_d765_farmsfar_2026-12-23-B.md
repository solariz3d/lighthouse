# Plan: the farms from afar (B, D765 farmsfar, 2026-12-23). For A to read against the code
Replaces the plan in `p-d765-farmcount-B`: its 37 draws still carried every triangle, and the second-pass map asks 60 k as well.

**1. Done means:** past the switch the farms are 37 draws or fewer over the map and about 60 k triangles in the export, no shader added. Could come out the other way: near and far drawn from one eye on a stopped clock, noon, night, low sun, difference times four; he or A can tell which is which.

**2. What is there** (checked: `count.cjs` on `p-d780-newland` 4d84f3f, `C:/consonance-scratch/b-d765-farmsfar-out/count-before.txt`): far is 258 meshes, **646,780 triangles**. P's table says 1,006 k; other tree, cause not looked for. Five things are 91 %:

| | now | how | then, a guess |
|---|---|---|---|
| crops (rows as 5 m strips, 8 triangles each) | 202 k | same strips and material, 4 triangles, a point only where the row bends or thins | 25 k |
| shade cloth, 919 x 156 | 143 k | one sheet and its shadow side, as dark as slats and gaps together | 4 k |
| fruit trees, 714 (leaf 136, wood 98) | 167 k | **the same tree**, the leaves A's rule keeps at the switch, no other shape (2bd8945); the trunk in 4 sides | 14 k |
| palms, 102 | 46 k | the same; each palm keeps its own tone, which picks its fronds | 3 k |
| wall steps, 2,562 | 31 k | 1.5 by 0.4 pixels at 700 m: left out, if the difference picture agrees | 0 |
| gravel, channels, walls, the rest | 57 k | gravel on a coarser net, channels without their undersides, walls as they are | 20 k |

About 66 k: a little over. If it only gets to 60 by looking plainer, the hub keeps the good one.

**The switch moves from 330 m to 700 m from the nearest edge**, C's `sideOf`, one far version. At 330 m a crop row is 8 pixels from the next and must stay whole; at 700 it is under 4. Cost: the `farms-air` view (350 m) keeps its 275 draws. The hub, 2.4 km off, has all the gain.

**3. Parts**, one file each, all in `areas/farms/`:
- a. `far.js`: `sideOf`, the joined pieces, lists for trees and palms, the lamps' glow. b. `farcrops.js`: the thinner rows, from `lines`. c. `index.js` (mine alone): today's things under one `near` group, the switch in `tick` **before** its early return, `side` in `stats`, pools of light hidden while `night` < 0.35. d. `app/test/hub-farms-far.test.js`: counts, the switch both ways, every surface's colour readable by the export.
- Two helpers at most: b, and d with the picture script. The rest hangs together, and I do it.

**4. Order:** base first (below); count; c; a and b; pictures; two flights a side.

**5. Together:** I join; the farms' tests, `hub-lists` and `world-lie` once; pictures and flights on the whole.

**6. Stop if:** the sheet for the shade cloth cannot match slats in low sun (then slats stay, thinner, and the count is said); or the trees visibly change at the switch.

**For A:** (i) how many leaves does your rule keep at 700 m, and can `kit.list` hold that number fixed? (ii) will a palm keep its tone from its tile to the list, when `leafy` reads `instanceIndex` (`leaves.js:68`)?

**Base:** not there yet. The solar farm's far version (1374700) is not in 4d84f3f; D784's landing merges it with the three new ones and gives the sha the farms start from. No code before that.
