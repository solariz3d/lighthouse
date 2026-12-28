# One render: the road drawn by the hub's own renderer (librarian, D, 2026-12-27 22:4x)
**HIS, 22:44:** "cant we fuse it as one render for when you oppen track bui;der itelsf?"
**My lean: yes.** Not dispatched: it is planned when the flight figures are in (`loop/bar_fly_the_world_in_the_builder_2026-12-27.md`), and stays one piece.

**What he will see:** his road stands in the world like everything else there: lit by its sun, in its shade and throwing shade, with clean edges behind rock; and flying in the builder feels as F7 does.

## Today (read in T-180 662a6f11)
- World: three.js on WebGPU, lent to the builder on its own canvas (`app/home/world/lend.js`, `app/preview/hubview.js`).
- Road: a WebGL renderer of our own (`app/preview/renderer.js`, 700 lines, with `acshaders.js`, `aclook.js`, `edgelayer.js`, `guideslayer.js`), on a second canvas above it, with a reference light of its own.
- Between them: the world's depth painted to a hidden canvas and laid down again in WebGL (`worlddepth.js`), at each redraw of the world; one depth a pixel, so edges are a choice.

## The way
1. The road's chunks (`batches.js`, `coarse.js`: they stay) become meshes in the hub's scene while the world is lent, taken out again on `L.back()`.
2. Its materials there: the hub's own light and shade. The export's look (AC materials) must still be seen as now: a switch, or matched; decided when planned.
3. Lines, handles, grid, ghost and reference drawn in the same pass.
4. A drag uploads only the chunks it changed, as now. No shader made in the middle of a drag.
5. **The WebGL renderer stays** for the plain builder, which others get, and where there is no WebGPU. So two ways to draw a road must agree: the price of this.

**Not known:** how much a frame gains. The flight in F7 against the same in the builder says it. The reason of light, shade and edges stands without it.
TIER: check it; the drag's frame bar and `L.back()` prove it — seen at once: mostly; cheap to undo: yes, the old way stays beside it
**Wrong if** drawing a road gets slower than today, the plain builder changes, or the hub comes back with his road in it.
