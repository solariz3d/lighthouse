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

## 04:13 (L), his, the world around the hub and its scale

"nice, i just wonder, cant you make the designs of the buildings and windows look more solarpunk and realistic? I know they are early models, but I want to get the surrounding world right before we make the experimental track builder where the environment is also a world. And then i can build the track, the center point should be the HUB, then maybe within like 1-2square kms around the hub, is densely packed environmental set pieces/buildings, for me to have fun building a track around. But see, the real thing we have to get right, is the scaling of the environment and the props relative to the size and speed of the track. One of the main problems in the community right now for hand made tracks, even the rlly good ones, the environment is way too big and it takes away from the actual speed cars are going, example, grass being way too big, trees being wayy to massive, the props need to have awareness of how it would look going by it at over 400-900kmh."

State: filed; no pane yet (burst may continue; usage rationed). Leads to check before planning, unread: perceived self-motion speed and edge rate / global optic flow rate (eye-height scaled), the driving-simulation literature on it. Figures: 900 km/h = 250 m/s, so 2 km passes in 8 s.

## 04:15 (L), his, the track texture too

"this also goes for the track texture, sometimes people make the designs of the track, and the texture itself, scaled too large when in reality the size and speed you traverse the track it would look like a more dense and detailed design, more texture for the eye to see depth"

State: added to O's research and B's measurement (road texture tiling period and texel density). The counterweight to check: at 900 km/h and 60 fps the road moves about 4.2 m a frame, so detail finer than that may strobe or shimmer; mip-mapping and motion blur decide how dense reads as dense.

## 04:23 (L), his, speed differs by track and by section

"but see, not every track reached 900+kmh, thunderhead you get barely past 570kmh on the first spiral turn"

Read as: the world is scaled to the speed at each section, not to one top speed. True sizes do not change with speed; the spacing and strobe limits do (calc: 570 km/h at 60 fps = 2.64 m a frame, strobe limit about 5.3 m; at 900 km/h 8.3 m). The test strip adds 570 km/h. The builder can read each section's speed from the AI line.

## 04:39, his, on buildings

His words, verbatim: "i lol to they were undecided, i guess use the cars as the real life reference to size, and then research what objects should be compared to the cars and the track".

State: the car is the ruler. O researches which objects a driver sizes against the car and the track. B checks that the cars on disk are true size, since a ruler that is off makes every comparison off. Packet rung 04:4x.
