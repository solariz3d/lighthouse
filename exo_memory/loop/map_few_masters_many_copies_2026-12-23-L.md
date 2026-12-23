# Map: a few masters, many copies (librarian, L, 2026-12-23 05:3x)

**HIS, 05:27:** "like say all duplicates for solar panels, all the same duped peace, same for street lights, anything that would be the same object"
**HIS, 05:28:** "but couldnt that also help us in our own hub render?"
**HIS, 05:29:** "we could make all the terrain rocks, a few like 3-4 different rocks, but they are oriented and turned or reversed to seem different if we make them intelligently?"
**HIS, 05:29:** "and then take that same principle with everything that applies"

Belongs to the pack: piece 2 in section 5 of `research/frame_rate_standards_and_beyond_2026-12-23.md`. Not before that landing's plan.

## The rule
A thing that can repeat is **one master with one material**, made to be used from more than one side, and **one list for the whole world** of where it stands: spot, turn, size, tone. The hub and the export read the same list. What is one of a kind stays one of a kind: the hub, the Ring, the dam, the reactor, the craft, the towers.

## Checked: the rocks today
- Near the eye there are 4 rock shapes and 2 pebbles, far off 1 (`hub/garden_wild.js:56-57`). They are made by sums (`garden_wild_grow.js:132`), not modelled.
- About 3,600 boulders are asked for, and the fallen rock beside them (`outside/scatter.js:28-29, 80`). Each has its own height, width, depth and turn. **All lie on the same side:** a fifth of the shape is always the part under the sand.
- Their skin comes from where they stand (the wall's own rock on the sides, sandstone on top, `:39`), so one shape does not wear one pattern. That is the half that is usually hard, and it is there.
- **So his idea adds:** modelled masters with a good face on every side, laid on 3 sides, and mirrored. 4 masters x 3 ways to lie x 2 = **24 looks**, before turn, size and tone.

## Checked: what each place models again for itself
29 shape files, 239 surfaces between them, counted per file. By name, in more than one file: gantry (5), lamp (3), fence, transformer, breaker, barrier, bench, tuft, pickup or pylon kin. Not compared by eye: some are different on purpose.
Every surface is a draw and a shader. The nine places take 43 s and 551 shaders to come in (`p-l403-opening-P`), so shared surfaces help the loading as well.

## Where it applies
| kind | masters (my start, his to change) |
|---|---|
| Rocks: boulders, fallen blocks, ledges by the roads and the river | 4 |
| Bushes, Joshua trees, palms, grass | 3 or 4 each, as now |
| Street lights, power poles, fences, rails, barriers, signs | 1 or 2 each |
| Substation gear: gantry, transformer, breaker | 1 each, for all places |
| Yard things: crates, drums, cones, pallets, pickups | 1 each, tones by copy |
| Bridge spans, kerbs, hairpin walls | 1 piece, repeated |
| The town, the motel, the stations: walls, windows, doors, awnings, roofs | one kit of parts; each front its own mix. The three stations and the motel stay designed one by one |

## Made cleverly: what hides the repeat
1. Every master has no "best side": each face it can show is worth seeing.
2. Neighbours are never the same master on the same side: the list is made with that rule, and a test counts the breaks.
3. Sizes come in families, a big one with small ones at its foot, not one even spread.
4. Sand and dust lie on top as it stands in the world, not as it was modelled.
5. A copy keeps to about half to twice its master's size, or its cracks look wrong. (Mine; no page read gives a figure.)

## Traps
- **Mirrored copies turn inside out** if they are only flipped in the list: a mirrored master is its own model and its own list. Cheap.
- **The game's tree list only turns a thing round its upright and sizes it** (its page, read whole). Tipped and mirrored rocks are separate models there: up to 24 small ones. Or they are joined by place.
- **A tone by copy number** changes when copies are skipped. It has to be in the list.
- Things a car can hit need their own simple shape in the game.

## Prior art, thin
Studios build cliffs and dungeons from kits. A stylised cliff scene was made from one rock (https://80.lv/articles/stylized-asian-cliff-scene-created-with-a-single-rock-asset, 2026). A Gameloft artist lays top textures by the world's up, not the rock's (https://80.lv/articles/how-to-build-and-use-rocks-in-games, 2018). Both opened by a helper. **Not found:** a count, a size limit, or how each side is made. A Naughty Dog rock talk exists and was not read.

## What it gives, honestly
- Rocks: **looks, mostly.** They are 4 shapes already, so few frames come back. The gain is that far more rock can stand by the roads for nearly nothing.
- Everything else: fewer draws, fewer shaders, less loading, and one export.

## Must do
- **M1** In ten fixed pictures of a rocky slope, he cannot point at two of the same rock. *Wrong if he can in one.*
- **M2** The same list gives the same spots in the hub and in the exported track. *A test.*
- **M3** Replacing a place's own model by a shared one changes that place only where he has seen both side by side.
- **M4 (his word, 06:46: "on laptop it should hit 240")** On L, in the hub, at his window's own size (the screen is 2560x1600) with cars in: script, the browser's drawing and the card each under **4.2 ms** a running frame. Today, at 1600x900 with 14 grey boxes: script 9.0, the drawing process 6.1 of processor over all its threads, the card 6.4 (E's `loop/sheet_world_cost_2_2026-12-23.md`), before L404's cuts. *Wrong if any one is over.* The lap says what is left after the pack, by lane.
- **Before any figure on L:** write down the power mode and the card's limit (`nvidia-smi --query-gpu=enforced.power.limit,clocks.gr --format=csv`). At 06:47 it was held to 80 W of 140 with Windows on Balanced; every earlier sheet left it out. Measure once in each mode.
- **Before the pack lands: an ultra review of its joined branch** (his idea, 06:48; he starts it). The joined branch in one clean worktree, then he types `/code-review ultra` there. Each finding is checked against the code before a fix. It looks for bugs; the speed is E's to measure.
