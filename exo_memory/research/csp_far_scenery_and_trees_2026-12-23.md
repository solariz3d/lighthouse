# What CSP's own pages say about far scenery, trees and grass, for exporting the hub's world (librarian, L, 2026-12-23)

Read by one helper on 2026-12-23 from the CSP wiki (https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki). I have not opened the pages myself: open the one you build on.

## Found
- **Far versions:** `LOD_IN` and `LOD_OUT`, in metres, can be set on a mesh (page "Shader replacements").
- **Things past the normal view distance:** `[Material_DistantGeometry]` in `materials_track.ini` keeps a mesh in view at any distance. Only for the shaders ksPerPixel, ksPerPixelAT, ksPerPixelNM, ksMultilayer and ksMultilayer_fresnel_nm. It may flicker where surfaces are close, and has trouble with very big ground meshes; a `[SUBDIVIDE_MESHES_...]` section exists.
- **Trees:** `[TREES]` with `LIST_0 = trees/trees.txt`, one line a tree (`tree: my_tree.bin; x, y, z`). A custom tree goes from FBX to BIN in Content Manager. The page suggests 10K, 6K and 3K triangles for its three versions, and says it "should be able to handle hundreds of thousands of trees with no problem" (its author's claim). Needs CSP 0.1.79 or newer.
- **Grass:** needs a green-ish ground colour, and one shared picture.
- **Splitting meshes** "would increase number of draw calls": the same cost as our own 12-10-06 case (`loop/plan_t180_export_drawcalls_2026-10-06.md`).

## Not found
- What a player without CSP sees of any of this.
- Whether the plain game reads LOD IN and LOD OUT, and from what point the distance is measured.
- A mesh or triangle budget from Kunos; the 65,535 point limit in writing; the view distance setting; ordinary copies of one mesh; a switch for a mesh with no physics; precision far from the origin.

## Use
Open the "Shader replacements" and "Trees" pages before writing the export. The desert's plants are not green: read the Grass page before planning on it.
