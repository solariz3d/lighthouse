# Livery maker: the web pipeline, one level past plan §3.3 (research agent 3 of 3, run by the librarian on L, 2026-12-09)

Ask: his 01:46 (briefs/t180_home_launcher.md). Base: loop/plan_t180_launcher_2026-12-05.md §3.3, §3.5, P6. A research agent's report, filed as returned; sources are as it gave them, and "(sec)" marks secondary ones. Nothing here is measured on our code or cars; agent 1 measures the cars.

## Findings
1. **Editable layers, re-baked on change.**
   - Substance 3D Painter keeps a decal as a fill layer with a planar or warp projection, with depth and backface culling (experienceleague.adobe.com, planar-projection).
   - Schmidt, Grimm and Wyvill (SIGGRAPH 2006) keep each decal as a parameterised layer composited "over" (cindygr.github.io/files/sig2006tm.pdf).
   - Design (inferred): one render target per stack, one draw per layer. During a drag, cache everything below the dragged layer. Preview at 2048, bake at full size on release. 4096² RGBA8 is 64 MB; check MAX_TEXTURE_SIZE.
2. **Wrapping across panels.**
   - Planar projection skews on sharp curves (polycount, sec).
   - Tri-planar suits patterns, not logos.
   - Warp projection is Painter's default for dropped decals since 7.3.
   - Geodesic decals (exponential map, Schmidt 2006) give the least stretch and stop at panel gaps.
   - Recommendation: planar along the clicked normal as the default; a "wrap" toggle uses the exponential map.
3. **Mirrored and overlapping UVs.**
   - Overlap mask: draw triangles additively in UV space; a texel above 1 is shared.
   - Mirror test: the sign of the UV area against the 3D winding (Blender "Select Overlap" and "Select by Winding", docs.blender.org 5.2).
   - Show it: tint shared areas at load. Warn by default; offer a symmetric mode across X=0; refuse text on mirrored triangles, since it would read backwards.
4. **Seams.**
   - Padding stops colour bleeding at lower mips (Adobe).
   - About 16 px at 4096 (sec).
   - Dilate only into uncovered texels, never across into another island.
5. **AC output.**
   - BC1, BC3 and BC7 block sizes (learn.microsoft.com, block compression).
   - Community reports, all secondary: DXT5 is the usual skin format, non-sRGB; BC7 works with CSP but has bugs; keep the original alpha (it may be a spec mask); match the original's mip count, since a mismatch is reported to crash.
   - Our DDS code (inferred from an October copy): it decodes DXT1 and DXT5 and writes uncompressed only, so a BC3 encoder is needed.
6. **Picking.**
   - three.js Raycaster gives point, face, uv and normal. Place by point and normal, never by UV.
   - Pick the top layer by its projection box, or by a layer-ID buffer drawn with the bake.

## Recommended pipeline
1. Load the mesh and texture; build the overlap and mirror masks; tint the problem areas.
2. The original texture, alpha included, is the base layer and is never edited.
3. A layer is {image, position, normal, up, scale, planar|wrap, depth, backface angle, symmetric}.
4. Place by raycast; pick by the ID buffer.
5. Bake in UV space with occlusion and culling, premultiplied "over"; cache the layers below during a drag.
6. Preview at 2048; full bake on release.
7. Dilate about 16 px at 4096, stopping at the overlap mask.
8. Build mips in linear space.
9. Encode DXT5, non-sRGB, matching the original's mip count.
10. Save the layer stack as JSON beside the skin, so it can be edited again.

## Top risks
1. Mirrored UVs paint both sides and turn text backwards.
2. AC/CSP format behaviour rests on forum reports: test one exported skin in the game first.
3. GPU memory at 4096 and the wrap's cost on dense meshes are unmeasured.
