# The frame rate swarm: brief (librarian, L, 2026-12-23 05:1x)

**HIS, 05:05:** "but there has to be so much we arent implementing, especially all the known industry standards and beyond that for optimizing the framerate. lets do another spawm research for this"
**HIS, 01:41:** "...optimize it to be as smooth as butter. We should research and implement the best industry standards and even our own unique intuition to optimize the render to be super fast load and high frames, especially preparing it to already run good for the assetto corsa export"
**HIS, 12-22 22:53:** "...optimized while remianing good looking while also getting even better as its optimized"

The question: **what do the best renderers do for frame rate that ours does not, and which of it would help OUR frame, as measured?**

## What we run
A 3D world in a desktop app's web view (WebView2 on Windows, Chrome's engine, WebGPU over D3D12), three.js r187 with its WebGPU renderer and TSL. A round show building with up to 24 cars, inside a desert about 12 km across with nine built places. One sun, day and night by the clock. A camera that turns round the cars, 63 idle shots on known paths, and free flight. Later the same world is exported to a racing game (Assetto Corsa with its Custom Shaders Patch).
Screens: 144 Hz on a desktop RTX 5080 (6.9 ms a frame), 240 Hz on a laptop RTX 5070 Ti (120 is the floor there, 8.3 ms).

## What is measured (laptop, 14 grey boxes for cars, noon, 1600x900)
| place | script ms | card ms | whole ms | draws | triangles |
|---|---|---|---|---|---|
| the hub's own camera | 9.2 | 4.8 | 17.3 | 342 | 3.04 M |
| outside, looking at the hub | 11.6 | 3.7 | 20.0 | 647 | 3.25 M |
| over the map | 19.1 | 4.2 | 31.0 | 1,565 | 4.70 M |

- Frames in this table are taken one at a time, each to the card's end, so "whole" is longer than a running frame. Running, the camera's turn has a typical frame of 9.1 ms and slow ones (p95) of 14.2. With tonight's new plants 10.4 and 19.7 (one round).
- **Script follows the draws.** My own sum from the three rows: about 6.4 ms a frame that is there with no draws at all, and about 8 microseconds more for each draw. The 6.4 has no name yet. The card's clock reads about a quarter low for pixel-heavy work.
- Whole less script less card is 3.3, 4.7 and 7.7 ms: not explained. Inferred: the browser's own process turning our commands into D3D12's.
- Heaviest over the map: the nuclear plant, 514 draws, 6.7 ms. Farms, 275 draws, 3.1 ms. At the hub: the land 2.0, desert plants 1.6, the mirror under the cars 1.6 (most of it script).
- A frame sends 1.1 MB to the card, 2.1 once all places stand.
- Opening: 15.7 s the first time, 10.6 the second; shaders hold 11.5 and 6.7 of it. The nine places take 43 s more; 551 shaders in all. Longest frame while they load 83 to 96 ms.

Sources, all readable: `C:/consonance-scratch/e-l403-sheet/exo_memory/loop/sheet_world_cost_2026-12-23.md` and `.../handback/p-l403-{frames-E,sheet-E,opening-P}_2026-12-23.md`.

## What the hub does and does not do today (counted by grep on the landing branch, not read closely)
Has: copies by instancing (27 files), near and far versions of the places, off-screen skipping in pieces, pipelines built off the frame (`compileAsync`), block-compressed pictures (.dds), merged shapes in the building, a worker for reading car files.
No use at all of: `BundleGroup`, `BatchedMesh`, indirect draws, compute, `matrixWorldAutoUpdate`, occlusion queries, temporal smoothing or upscaling, packed geometry (meshopt), dynamic resolution, a depth pass first.

## The code (read only, never edit, never run a browser: another seat is timing and landing)
- The hub: `C:/consonance-scratch/e-l403-t180/app/home/world/` (`world.js` is the renderer, the passes and the loop; `hub/`, `areas/`, `outside/`, `kit/`, `themes/`).
- three.js r187: `C:/consonance-scratch/e-l403-t180/app/vendor/three/build/three.webgpu.js` and `three.tsl.js`.

## Already read: do not hand these back as news
`C:/Consonance/lighthouse/exo_memory/research/fast_worlds_hub_and_game_2026-12-23.md` (whole), `C:/Consonance/lighthouse/exo_memory/loop/plan_world_fast_first_2026-12-23-L.md`, `C:/Consonance/lighthouse/exo_memory/loop/leads_world_fast_2026-12-23.md` (guesses).

## Rules
- **Open what you cite.** Every figure carries its link, who measured it, on what machine, and the year. A page not opened is not cited. A search result's snippet is not a source.
- Say which are **measured by somebody**, which are **method only**, and which are **your inference**.
- **Tie each to our numbers.** The card is idle more than half the frame. A trick that saves pixels does not help a frame that waits on script: say so plainly when a famous standard would do little here.
- Say what it does to the look. He does not trade looks for speed: hidden work goes, what he sees stays or gets better.
- Check that it works in WebGPU in Chrome on Windows, and in three r187 or by hand beside it. Name what is not possible there.
- Never put a person's name, an email, or our project's name into a search or a request.
- No new dependency is assumed: say if one would be needed, its licence and size.

## The shape of a report (at most about 1,500 words, plain English)
1. **The five that matter most for our frame**, best first. Each: what it is, in one sentence; who does it; the gain somebody measured, with the link; whether we have it (file:line); which of our numbers it goes at and by about how much (say how you got that); the look; the size of the work; the first small test, and what result would show it is wrong for us.
2. **Known standards that would do little here**, one line each, with why.
3. **We already do this**, one line each, with file:line.
4. **Not found.**
5. **Links opened.**

## Added 05:09: the goal, his. It changes what matters
**HIS, 05:09:** "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"

- **360 frames a second is 2.8 ms a frame**, all of it: script, the browser's own work, and the card. In the hub, and in the game with the full track.
- So the card is no longer idle in our sums. Its 4 to 5 ms on the laptop at 1600x900 is over the goal by itself, and larger windows cost more. **Script and card both have to come down.** The rule above, "a trick that saves pixels does not help a frame that waits on script", now reads: say which side it helps, and count both against 2.8.
- The web view draws at the screen's rate (144 or 240 Hz here). There the goal means a frame whose work fits in 2.8 ms, measured with the cap off.
- In the game nothing caps it. Our own record: 965 meshes ran at 400 to 500 frames a second, 15,271 at 70 to 150, on his machine (`loop/plan_t180_export_drawcalls_2026-10-06.md`).
- **Critics:** say plainly what has to be true for 2.8 ms, side by side for script and card, and whether the merged ten get there. If they do not, say by how much.

## Added 05:2x: measured by the librarian while the readers read
`0_measured_still_things.md`, whole. In short: most of the "6.4 ms with no draws" is three working out the place of 9,046 objects twice a frame, of which 4 moved. Left alone, and with the mirror walking only the cars, the script of a frame falls 46, 40 and 23 % at the three places. **Critics: count this first, and do not count it again under another name.**
