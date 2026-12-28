# The bar: he flies the whole world in the track builder, with no lag (librarian, D, 2026-12-27 22:4x)
**NEWEST, HIS, 2026-12-28 06:38, it comes before all below:** "it doesnt need to look perfect or good, just an exact approximation of the world and how it looks so i can place the track where it will actually go"
- So a **stand-in** of the world in the builder. EXACT: where everything is, how high the ground lies, how large and wide each thing is, where the roads run, what a car would hit. ROUGH: surfaces, small things, light. Plain colours like the real ones, so he knows where he is.
- Mine: one light file of the whole map, all of it in at once, so nothing has to come in while he flies. Made by the same writer as the game's map, from the land and the far shapes, so the two cannot drift apart; made again when the map is.
- It no longer needs the hub's world, so the hub can drop what it does not show without the builder waiting on it (`idea_hub_holds_only_the_hub_2026-12-28.md`, its seam with `lend.js`).
- The far shapes are cut for the eye from afar. Where a track passes close under or beside something, the hit shape is the true one: use that there, or for all. To be tried.
- **HIS, 06:39:** "what if we made a miniturized version of the map lol, like quantizing it in some way to save room, but in reality its the same scaling to work in the same way." It is a standard way (search results read, not the pages: glTF's KHR_mesh_quantization, meshoptimizer; gltf-transform's page says up to half a file). Each square of the map keeps its points as whole numbers of 16 bits and one scale; the card draws them at full size. Counted by me: the map is 15,360 m wide; one square for all of it could be 117 mm off, squares of 640 m under 5 mm. A point with its normal goes from 24 bytes to 12. The hub's land file holds its heights in 16 bits already (`outside/land.js`:63) and opens them to full numbers in memory. For the builder's stand-in and the hub; not looked up whether the game's own model file can hold it. Neighbouring squares must share the same steps at their edge, or a hair's crack shows.
- **HIS, 06:40, what the small map is FOR:** "but i should have said thats whats drawn of the world when we open the environment in track builder previewer". So the stand-in, kept small, IS the desert environment in the previewer: the only world drawn there, not a second one beside the full one.
- **HIS, 06:41, how much it must show:** "it should be still the map, showing me the main setpieces and locations so i can see and reference where i want to put the flow of the track around." So the set pieces keep their real shape and colours and are known at a glance, from above and from the road's height; what is made simple is what lies between them (bushes, stones, small things, fine surfaces). This takes back "plain colours" above for the set pieces.
- **HIS, 06:42:** "we dont even need to add the small elements at all". So left out, not made simple: bushes, stones, clutter, signs, small props. Mine, his to veto: what is thin but tall and would stand in a track's way stays (power lines and their masts, large trees). When the track is exported, whatever small thing stands where the road goes has to be found then: the builder will not show it.
**Wrong if** a track laid clear of a thing in the builder touches it in the game; or he cannot tell where he is.
**HIS, 22:40:** "because rememeber the whole point we are making the hub world as detailed in our app is because we can also build within the world within the track builder, the camera should be able to traverse the loaded in world without lag"

**What he will see:** Build in the desert, the world in, he flies from the hub to the dam, the town, the stores and back at his speed, low and high, turns sharply, lays a point: no hitch, nothing arriving in front of him.

READ FIRST: `loop/change_builder_flies_and_needs_all_2026-12-26.md` (the same wish, 12-26 16:12) · `loop/map_draw_in_the_world_2026-12-24.md` · T-180 CHANGELOG, "The track builder opens on the hub's own world" · bench `world/frame-times` (`bench.json`).

## Checked
- The builder draws the hub's own world since 12-26 (T-180 1e22c01f, 9ba0ab47). So the map's weight in the hub is its weight in the builder.
- D985's timing (`Z:/consonance/c-d985/time.log`) ran `--phases turn,idle` with no flight: it says nothing about flying.
- `frame-times` can fly the whole map on the hub's page (`flight-path`, `flight-speed`, `flight-bar`). With `--page builder` it measures a dragged handle, no flight.
- By a search of the 12-24 to 12-27 hand-backs: no figure for a flight in the builder on the finished map (D983) with the stores (D984). Absent, as far as I looked.

## What is asked
1. **Before the next hub build goes into his app:** one flight over the whole map on D985's join, first pass and second, with 7d24c9b1 (the stores' paving) in it, beside his app's code 5c7e0c68. Every frame over 25 ms named by place.
2. **The same flight in the builder,** a track open, a point laid on the way: a setting of `frame-times`, not a new script.
3. What is slow is mended at its place without losing anything he sees. If it is a large mend, it is the FIRST piece of inquiry 6 (`loop/map_lighter_world_2026-12-27.md`), ahead of the size on the disk.
**Bar:** the bench's own flight bar (6.9 ms at the 95th) and no frame over 25 ms once the world is in; the goal of 12-23 stays above 360 a second.

TIER: check it — seen at once: yes; cheap to undo: yes
**Wrong if** the figures are green and he still feels a hitch when he flies.

- **HIS, 2026-12-28 06:37:** "yes for the hub itself, but see when we put the world into track builder, that is when it needs to crank into over time to work good and be optimized on the grand scale of the map". So three jobs, three ways to be light: the hub keeps only what is seen from it; the game gets the packed map; **the builder carries all of it, and is where L412's savings are owed next** (the land's lighter cut, faces nobody can see, pictures packed on the card). (Mine, "near him whole, far off light, brought before he gets there": struck by his next word.)
