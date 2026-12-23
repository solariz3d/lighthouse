# L403 greenfar: every green found, and the triangles of one plant (A, 2026-12-23)

Game code: branch `a-l403-greenfar`, on B's `c7a0b88` (`kit/thin.js`). The rule, B's: every leaf to 160 m, then a share of (160 / d)², never under 1/16, and those left grown so that together they cover as much.

## 1. Every green that changed in one step, by file (read at d34b89c)

| green | where | before | now |
|---|---|---|---|
| grandstand tufts, 285 | `areas/grandstand/index.js:27` | full tuft to a plain one in one frame at 45 m, a 40 m tile at a time | one shape; thins by the rule |
| tower: heaps of weed at the fence, 397 | `areas/solartower/block.js:50` | one frame at 170 m, a 160 m tile at a time | thins by the rule |
| tower: grass at the mirrors' feet, 24,187 in the field | `areas/solartower/field.js:14, 118-120` | full to plain in one step at 90 m, and gone in one step at 260 m, both as the eye moved 5 m | every blade to 160 m, thinning from there, shrinking away from 215 to 250 m |
| farms: palm crowns 108, fruit trees' leaves 724 | `areas/farms/index.js:82` | one frame at 170 m, a 150 m tile at a time | thin by the rule |
| farms: the same trees' wood | the same line; `areas/farms/plants.js` | near trunk to far trunk in one frame at 170 m. The fruit tree's far trunk has no limbs | the trunk itself whole at every distance; limbs and a palm's stubs thin by the rule |
| reactor: palms 136, trees 73, reeds 304, scrub 1,745 | `areas/nuclear/index.js:85` | one frame at 170, 110, 70 and 70 m | leaf, frond, reed and twig thin by the rule; the bark of palm and tree is its near shape at every distance |
| solar farm: grass and shrubs in the planters, bushes and grass on the slope | `areas/solarfarm/things.js:98` | one frame at 30 m (the slope's bushes 34 m); put away in one frame at 300 to 360 m | thin by the rule; shrink away over the last 14 % before they are put away |
| solar farm: tufts on the roofs, agaves, tumbleweed, scrub between the rows (one shape each) | the same line | put away in one frame at 480, 480, 320 and 300 m | thin past 160 m; shrink away before they are put away |
| desert: creosote, bursage, grass, Joshua trees | `hub/garden_wild.js` | a full bush and one of a few cuttings fading through each other from 153 to 175 m | one shape; every leaf to 160 m, then the rule. Its own mesh hands over to the far tile at 300 m, where both draw the same leaves at the same size. A small plant's shade fades from 160 to 300 m; it went from 153 to 175 |

## 2. Found and left, each with its reason

- **The farms' crops.** Within 88 m (straw 50 m) each plant is its own; over the last 12 m it shrinks into the ground and the row's strip stands in its place (`areas/farms/near.js:13, 28`). Two versions and a short change, like the desert's was. Not converted: a row is not a set of leaves the rule can take a share of.
- **Each area's own near and far** (`areas/index.js`, 640 to 1,750 m): the whole area changes there, its green with it. That is the loader's switch for buildings and all.
- **No switch at all:** the cliffs' planters and reeds (`areas/cliffs/index.js:92, 100`), the tower's terrace bushes and the hall's plants (`areas/solartower/index.js:34`, `block.js:20`), the dam's hanging strands (`areas/dam/hanging.js`).
- **Stone:** the desert's stones and pebbles keep their near and far and their 22 m fade; the tower's stones still end at 75 m.
- **Far shapes no longer drawn, still built:** the farms' `palm_leaf_far`, `tree_leaf_far`, `palm_trunk_far`, `tree_trunk_far` (`areas/farms/plants.js`), the reactor's four `_far` plants (`areas/nuclear/green.js`; `hub-power.test.js:48` asks that each has one), the tower's and the grandstand's `tuft_far` in their `.glb`. Taking them out is a second change, to files and a test this one did not need.

## 3. Triangles of one plant

`node C:/consonance-scratch/a-l403-out/count.mjs <base checkout> <my worktree>` (a scratch script; it builds each shape with the game's own code; its output is `count.txt` beside it). "now" is what the rule leaves a plant at that distance.

| green | plants | old switch | before: near / far | now at the old switch | now at 300 m | now at 640 m |
|---|---|---|---|---|---|---|
| grandstand tuft | 285 | 45 m | 320 / 56 | 320 | 110 | 24 |
| tower fence heap | 397 | 170 m | 102 / 18 | 102 | 35 | 8 |
| tower field grass | 24,187 | 90 m | 102 / 18 | 102 | ends at 250 m | none |
| farms palm crown | 108 | 170 m | 3,464 / 240 | 3,464 | 1,183 | 260 |
| farms palm trunk (144 of it whole) | 108 | 170 m | 800 / 30 | 800 | 368 | 194 |
| farms fruit tree, leaves | 724 | 170 m | 1,812 / 92 | 1,812 | 619 | 136 |
| farms fruit tree, wood (54 of it whole) | 724 | 170 m | 630 / 8 | 630 | 251 | 98 |
| reactor palm, leaves | 136 | 170 m | 1,020 / 280 | 1,020 | 349 | 77 |
| reactor palm, bark | 136 | 170 m | 468 / 24 | 468 | 468 | 468 |
| reactor tree, leaves | 73 | 110 m | 1,150 / 130 | 1,150 | 393 | 87 |
| reactor tree, bark | 73 | 110 m | 126 / 54 | 126 | 126 | 126 |
| reactor reed | 304 | 70 m | 90 / 34 | 90 | 31 | 7 |
| reactor scrub | 1,745 | 70 m | 120 / 48 | 120 | 41 | 9 |
| solar farm tuft | | 30 m | 192 / 60 | 192 | 66 | none |
| solar farm bush | | 30 m | 968 / 242 | 968 | 331 | none |
| desert creosote | 6,114 | 175 m | 104 / 40 | 104 | 36 | 8 |
| desert bursage | 13,647 | 175 m | 120 / 20 | 120 | 41 | 9 |
| desert grass | 7,708 | 175 m | 32 / 12 | 32 | 11 | 3 |
| desert Joshua tree (239 of it wood, whole) | 383 | 175 m | 1,007 / 144 | 1,007 | 471 | 254 |

The desert's counts are every site the scatter gives when no land is passed in, so a little over what stands.

**What the table does not show.** A tile draws as many triangles as its NEAREST plant has left, and the shader folds away the rest plant by plant. So a tile whose far end is at 300 m sends more through the vertex stage than this table says, by as much as the tile is deep (150 m for the farms' trees). The tower's field grass is one draw for all tufts in reach, so all 102 triangles of each go through the vertex stage out to 260 m.

**Where it costs more than before, a whole stand at 300 m** (the table's figures multiplied out, by hand): the farms' fruit trees, 724 x (619 + 251) = 630,000 triangles against 724 x (92 + 8) = 72,000; the farms' palms 108 x (1,183 + 368) = 168,000 against 29,000; the reactor's 136 palms and 73 trees 149,000 against 55,000. Past about 640 m the leaves are fewer than the far shapes were. The lever, should the frame times ask for it: a smaller `full` for one kind, which starts its thinning nearer. `thinLeaves(full)`, `leavesAt` and `makeMany`'s `thin.full` take it already; `kit.many` passes the rule's own 160 m and would need one more option.

**Desert far tiles** (each one mesh): creosote 16 to 48, bursage 16 to 48, grass 16 to 32, Joshua trees 63 as before: 111 to 191. Each bush shape now has its own tiles, since the far tile must be the same shape as the plant's own mesh.
