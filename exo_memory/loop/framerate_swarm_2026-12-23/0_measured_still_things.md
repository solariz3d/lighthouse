# Measured: the world is worked out twice a frame, and nearly none of it moves (librarian, L, 2026-12-23 05:2x)

T-180 d34b89c, 14 grey boxes, noon, 1600x900, headless, uncapped. **Tests ran beside it, so read the shares, not the ms**: E, with the machine alone, had 9.2, 11.6 and 19.1 ms where I had 12.5, 15.7 and 22.2.

## What was found
- The scene holds **9,046 objects; 8,558 of them are the desert and its places.** All but 8 have their place worked out again every frame (`matrixAutoUpdate`).
- three does this at the head of every drawing of the scene (`three.webgpu.js:24387`). The mirror under the cars draws the scene too, so it happens **twice a frame**.
- Over 240 frames, **4 of the 9,046 moved. Corrected 05:2x by the critic: the camera stood still.** At least the solar farm's ground and one group follow the eye, and the cave's mirror follows the sun. The list of movers has to be made in flight, with the clock running.
- V8's profiler at the hub's own camera: 6.65 of 16.2 ms in that walk, 2.98 in the walk that asks what is in view, the drawing itself the smaller part. The mirror took 3.8 ms to draw 6 things.
- With everything hidden and 8 draws left, 3.9 ms stayed, nearly all of it this walk. That is most of the "6.4 ms with no draws" in the brief.

## What comes back (page only, no file changed; 60 rounds, the four ways in chance order)
| script in the drawing, ms | now | still things left alone | the mirror walks only the cars | both |
|---|---|---|---|---|
| the hub's own camera, 342 draws | 12.5 | 7.4 | 9.6 | **6.8 (46 % less)** |
| outside, 647 draws | 15.7 | 10.3 | 11.9 | **9.4 (40 % less)** |
| over the map, 1,565 draws | 22.2 | 17.5 | 18.6 | **17.0 (23 % less)** |

Whole frame: 20.6 to 14.8, 23.7 to 18.0, 34.0 to 29.1. Same draws. Every object's place came out the same to the last digit, both ways.

## What it does not show
- Not the picture: places were compared, not pixels.
- Not his 5080, real cars, night, a near version coming in, or a place added later. Whoever builds it has to work a thing out once when it is added or moved (`areas/index.js:60,70,84` already does on adding).
- It leaves the walk that asks what is in view (4,554 objects looked at to draw 335), and the cost of each draw. Those are what fewer, bigger pieces take away.

## Run again
`node frame_profile.js`, `node frame_profile_read.js`, `node still_trial.js`, through heavy-run, with CONSONANCE_PUPPETEER set. They read scratch paths named at their heads.
