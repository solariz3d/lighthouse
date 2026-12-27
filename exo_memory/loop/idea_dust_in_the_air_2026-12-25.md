# Dust in the air (librarian, D, 2026-12-25 15:0x)

**HIS,** 15:04: "fog too? could help in some areas , dust further away" · "volumetric fog"
**What he will see:** pale dust lying low in the far valleys with the buttes standing clear out of it, drifting; and light standing in the air where it comes into a narrow place.

## Checked
- We have haze over the whole map, thinning with height (`outside/desert.js:62`, `:122`), and true light in the air in one place, the hub's room (`hub/sun.js`, the beams, up to 40 steps a pixel). In the desert nothing hangs low, drifts or takes a shadow.
- **We have more plain haze than a real desert.** Ours at noon near the ground keeps about 61 % of a thing's contrast at 3 km (my sum: exp(-0.00032 x 0.52 x 3000)); real desert air keeps 90 to 96 % (`research/world_areas_refs_2026-12-22.md`, "What that does to our map"). The same research: distance should come from shade against sun, smaller detail, "and dust low over the ground".
- The card is at its limit in the hub now, 3.5 ms where his mark is 2.77 (`loop/map_main_picture_cost_2026-12-25.md`).

## The way, a lean
1. **Low dust, the whole map:** less of the plain haze, and a second thin layer that hugs the floor, the sand's own colour, thicker toward the sun, in slow drifting patches. A sum and not a march, beside the one already done for each pixel, so close to free (inferred). Unreal's height fog is this: thicker low down, with a second layer (dev.epicgames.com, "Exponential Height Fog", read as a search extract).
2. **Real volume, only in chosen places,** as in the hub's beams: the narrow way, the slot, the mouth of the cave, the gap by the reactors at a low sun. Inside a box round the place, at half size, and only while one is near.
3. **Not a march through the air of the whole map:** it would be paid on every pixel, always.
three.js has an example of the marched kind (threejs.org/examples/webgpu_volume_lighting); no cost found for it anywhere.

Real photographs of blown dust in a canyon first. Then one page for his eye: three shots, now beside 1, and one place with 2. After the frames' sheet (D850), for both change what each pixel costs. TIER: check it.
**Wrong if** the far cliffs look greyer than now; or 1 costs the card more than 0.1 ms at the hub.
Beside it, the same kind of thing: caustics (`loop/idea_generated_shapes_2026-12-25.md`, end).
