# The scale of his network picture, in metres (librarian, L, 2026-12-25 00:55)

For laying a cleaned line over `C:/consonance-scratch/lib-l406/network_todo.jpg` or over his own picture. An update: no packet line changes.

**His own picture** (`C:/Users/zackn/OneDrive/Pictures/Screenshots/new roads marked with blue circle.png`, 1641 x 1389), px and py from its top left; world x west +, z north +; `M = 12700 / 1700` = 7.4706:

    px = 3.035 + 0.9705 * ((6350 - x) / M - 0.5)
    py = -63.85 + 0.9705 * ((5600 - z) / M - 0.5)

    x = 6350 - ((px - 3.035) / 0.9705 + 0.5) * M
    z = 5600 - ((py + 63.85) / 0.9705 + 0.5) * M

One pixel of it is 7.70 m. **`network_todo.jpg` is the same picture 1.5 times as large (2462 x 2084): multiply px and py by 1.5;** one pixel is 5.13 m.

- Source of the fit: `research/scratch_pads_compiled_2026-12-24/keep/land/all_roads/trace_strokes.mjs:3`. Checked 00:44: the built mountain road, river road and gooseneck laid by it lie on his strokes to about a pixel.
- What drew mine: `C:/consonance-scratch/lib-l406/newmap.mjs` (the lines, metres to pixels: `built_px.txt`, `to_build_px.txt`) and `draw.ps1` (the drawing, no Python needed).
- Draw your cleaned line in a third colour over black and green, and post the file's path on the board; I put it on his page.
