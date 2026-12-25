# The far things flicker, and the canyon has needles (librarian, D, 2026-12-25 10:4x)

**HIS, 10:24, in the hub on today's build:** "the top of the grand stands in the back in out of the gate, to the ring are glitching out, and you can see parts of the canyon that look like frequency sharp spikes rather than natural formation"

**What he will see:** looking out of the gate, the grandstand's roof stands still, and so does every other far thing; and the canyon's tops are rock: broad shoulders, worn edges, towers with some body, no rows of thin teeth.

Two pieces, nothing in common but the view.

## READ FIRST
- His words above.
- `research/canyon_skylines_2026-12-23.md` (what real tops look like), `loop/leads_d780_teeth_2026-12-23.md` (guesses of the 23rd at the same teeth beside roads).
- The view, drawn from the land alone: `C:/consonance-scratch/lib-from-L-1225/spikes/gate_view.png`. Right of the middle, beside the stand's rock: a row of thin teeth, evenly spaced.
- T-180 main 8c666d18: the files and lines below.

## 1. The flicker: depth is far too coarse out there
**Checked.** The hub's camera sees from 0.1 m to 12,000 m (`themes/og.js:192`, `themes/solar_carpark.js:38`), depth kept the ordinary way (`world.js:210` asks for nothing else). So what the picture can tell apart, my sum:

| how far | 300 m | 1,000 m | 1,300 m | 2,000 m | 3,500 m |
|---|---|---|---|---|---|
| least gap | 0.05 m | 0.6 m | 1.0 m | 2.4 m | **7.3 m** |

The grandstand is 3,600 m from the hub (`areas/plan.js`), and its solar cells stand 0.2 to 1.3 m over the roof (`tools/blender/grandstand/stand.py`, `ROOF_Y + .75`, tipped 24 degrees). So roof and cells fight for the same place. Inferred to be what he sees; not seen running.
**It is every far thing's trouble, not this roof's:** five places at least carry a mend of their own for it (`grandstand/far.js` `LIFT`, `base/far.js:19`, `cliffs/far.js:14`, `solarfarm/far.js:52`, `farms/night.js:37`).

**The mend at the root:** depth kept the other way round, in 32 bits (`reversedDepthBuffer`). By my sum it tells half a millimetre apart at 3,500 m. Our three.js (r187, in `app/vendor`) has it in the WebGPU renderer's own code: `three.webgpu.js` 22415, 35812, 41396, 48077. The web's pages do not say plainly that WebGPU has it; the code does. It is set when the renderer is made, not after.
**What it touches:** whatever reads or compares depth itself: some 30 files name it, `hub/depth_first.js`, `hub/sun_shadow.js`, `kit/shadow.js`, the floor's reflection and the cars' mirror (`themes/og.js`) first, and the builder's preview, which draws this land with its own depth (`preview/renderer.js` `drawLandDepth`).
**If it breaks too much:** the nearest distance from 0.1 to 1 m wherever nothing stands closer: ten times finer, but still 0.7 m at the grandstand. Not enough by itself for that roof.
**First step:** the switch alone, one still from the gate toward the stand, before and after. Then the list of what broke.
TIER: check it. Frame time before and after, once his hub is closed.
**Wrong if** the roof still flickers from the gate; or a shadow, the mirror or the reflection is lost.

## 2. The needles
**Checked, over the baked land at 10 m** (`node C:/consonance-scratch/lib-from-L-1225/spikes/spikes.cjs <checkout>`): 1,006 lone points stand more than 4 m over everything 10 m round them, 482 of them within 4.5 km of the hub, in every direction. The worst fall 40 to 66 m on every side: needles, not rock. Of the high ground, 8.7 % zigzags by over 4 m from point to point.
**Where from, by reading:** `tools/hub-land.cjs` cuts the walls with fine noise and cracks (`flutes`, `crack`, :93-100). Where two cuts nearly meet, a blade one or two points wide is left, and the grid turns it into a row of teeth.
**The mend exists and is held to one road:** :249-262, "Rock under some 20 m across is taken off", used only within 60 m of the mountain road's walls.
**The build:** the same for all the high rock, with its edges kept:
- thin blades and lone points go; what is left of a tower gets a body (some 15 to 25 m at least) and a worn top;
- tall real spires stay where they were meant: the Spire, the Needle, the named buttes;
- roads, places and their pads stay to the centimetre: the land under them is not touched. The bake is run by its tool, never by hand.
- The land pictures the far view uses come with it.
**First to him:** the view out of the gate, before and after, beside a photograph of a real canyon's tops. The land is baked in only after he has said yes: it changes the shape of his canyon.
TIER: prove it for the roads' heights (nobody would see a road moved by a hand's breadth); check it for the look.
**Wrong if** he sees a row of teeth from the gate or the ring; or the canyon looks melted; or a road's height moved.

## Together with
Bridge 6 needs rock built out (`loop/map_d824_red_and_the_rock_2026-12-25.md`). One bake should carry both, once he has said tunnel or cut.

**Put right, 10:3x, by the librarian:** the depth table in piece 1 is the hub's own camera (from 0.1 m). An idle shot begins at 0.7 m: 1.6 m at the grandstand, not 7. See `change_d830_the_reactor_shot_2026-12-25.md`.
