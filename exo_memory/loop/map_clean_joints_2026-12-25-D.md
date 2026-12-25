# Clean, finished lines on every object (librarian, D, 2026-12-25 09:25)

**HIS, 09:18,** with a picture he named "this does not look sturdy": "also some of the other bridges geometry clips into each other, i think you are gettting sloppy with blender, need nice clean finished lines on every object"

**What he will see:** no part runs through another. Every part ends where the next begins, with the thing that joins them (a plate, a shoe, a bearing, a seat cut in the rock), and nothing hangs, floats or ends in a ragged edge.

## READ FIRST
- His words above.
- `exo_memory/research/how_real_bridges_cross_2026-12-25.md` (the three real bridges; photographs in `C:/consonance-scratch/lib-l406/bridges/real/`).
- `exo_memory/handback/p-l406-bridges-C_2026-12-25.md` (what stands, what was left to do).
- `exo_memory/loop/map_blender_world_2026-12-21-L.md` (the road from Blender to the hub).

## Checked
- His picture is `br_n_side.jpg`, OUR FIRST TRY at bridge 6, refused at 06:03 and still at the foot of my page. **Mine, wrong: a dropped thing was still shown.** Off the page now.
- **He is right about the newer ones as well** (5633c3fc, pictures opened, `C:/consonance-scratch/lib-l406/rimpage/`):
  - `n9_foot.jpg`: the three blocks under the arch end in teeth where the cliff cuts through them; the arch's foot only touches its block. `shape.js`, "the feet": plain boxes sunk to the lowest ground, no seat in the rock.
  - `n6_foot.jpg`: the end block hangs down the wall in one long spike; the leg is pushed into its block, no shoe.
  - `n6_photo.jpg`: the footing on the left breaks off in points; the end block there stands behind the tower as a slab.
  - **HIS OWN MARKS, 09:21** (his file: "this is what i meant by unclean geometry"; `C:/Users/nname/Pictures/Screenshots/this is what i meant by unclean geometry.png`, over `n6_photo.jpg`): **both knees of bridge 6, where the legs meet the deck.** The head of each leg stands about 2.5 m up into the steel box and 0.65 m out past its side, cut off square to the leg, so its corner shows as a pale tooth on the dark side (`shape.js` notch: `head` at `under + 0.6`, 5.8 m deep, plates 3.1 wide at 2.1 off the middle, box half 3). My sum of it, not a cut through the model. In the photograph (`real_sfalassa.jpg`) the leg is cut level and ends flat under the deck, no wider than it. **This joint first, on every bridge.**
  - Bars in the lattice pass through one another at each knot; there are no plates (`shape.js`, `beam`, `bar` with `ends: false`).
- **These bridges were not made in Blender.** They are boxes and bars placed by code (`areas/rim_bridges/shape.js`, `way.js`), and so are `loop_bridge`, `circuit_bridge` and `roadside/bridge.js`. That is where it comes from: a bar is drawn from middle to middle and nothing trims it.
- Blender is on D: `C:/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe`, run without a window.

## The build
1. **Both rim bridges made as real models in Blender,** from their photographs: legs in shoes, plates at the knots, bearings under the deck, edges with a small bevel so they catch light. Same place, same span.
2. **The rock is cut to take them:** a level seat with clean walls under each foot and each end, in the land's own dig. Then no block has to reach down a cliff.
3. **Then every other built object,** with the same eye: the bridges on the roads, the race circuit's, the house, the towers, the town. List what clips with a picture of each; mend the worst first.
4. **A bench for it,** `world/clean-joints`: give it an area, it lists the pairs of parts that run through each other and the open or hanging edges, each with a close picture. A part let into a socket or into the ground is named as meant. It serves every object after.

**Every first picture shown has the real one beside it, and one close look at each kind of joint.**
**Wrong if** he finds one part running through another in the next pictures, or a foot that hangs, or says again that it does not look sturdy.

## Not known
- Whether the house, towers and town clip: nobody has looked for it.
- What a Blender-made bridge costs to draw against ours (19,060 triangles near at 6).
- Not in today's one build: the bridges are not in the hub. His yes to the south rim is not asked again until the new ones are to be seen.
