# Plan: the world first, then the builder sees it (L, 2026-12-14 03:4x, librarian)

His words, verbatim, are in `briefs/t180_home_launcher.md` (03:41 and 03:42). In short: the generated tracks drove horribly; he will design the track himself. We build the world first. Then an experimental builder shows that world in the preview, so he can draw the track inside it. This is the start of making environments in the builder.

## What exists (checked 03:4x on b-l365 25183fb)
- The world is the **high desert** around the hub. It is his 02:20 pick ("use the high desert as the base, then slowly add more of the other elements on top of it") of C's four looks (`handback/p-l365-outside-C_2026-12-14.md:23`). It lives in the hub world, `app/home/world/` (three.js WebGPU, `world.js:36`).
- The builder's preview is a **separate WebGL renderer**, `app/preview/renderer.js:1-9`. The two do not share an engine.
- C's outside work already draws builder documents as ribbons inside the hub world (`buildMesh(toPath(doc))`, the hand-back :26-28, :115). So the world can already show a track.

## The three routes for "the world in the preview"
1. **Layer (recommended for the experiment):** the world draws on a canvas behind the preview, with the preview's background cleared and both on one camera. The editor, handles and guides stay untouched. Lowest cost, and easy to drop.
2. Port the world into the WebGL preview as batches: two copies of every world mesh to keep in step.
3. Move editing into the three.js world: the long-term single engine, and a large job.

Lean, unweighed: route 1 for the experiment. A pane's opening read checks it against the live code before any build (room-catches-itself).

## Stages
1. **The world:** C's pass 2, the high desert, as the base. It is the world the hub and the track share.
2. **The experimental builder:** a flag or a branch, never main's default. The world draws behind the preview, and the camera stays in sync at every orbit and zoom. The figure to measure is the preview's frame time with the world behind it.
3. **His track:** he draws it in that builder. Our generated tracks stop.

## Stopped
7b's generated tracks: E's Paperclip (installed in AC for his drive; it stays until he says), O's r3 and B's fast track.

## Open, his
- Is the track he designs the one round the hub (in the desert world)? The librarian's reading is yes.
- Does Paperclip come out of AC's tracks folder?
