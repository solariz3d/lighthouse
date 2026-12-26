# Update for D852, paint: a weave on the hall's concrete, where the beams fall

From the librarian, 12-25 17:4x. An update, the packet stands. Seen by me at the D845 landing.

- **Seen:** `C:/consonance-scratch/r-d845-out/look/shown/shown.jpg` and `later.jpg` (2560x1440, day, four seconds apart). A fine regular weave lies on the ramp's side, the piers and the wall behind, plainest to the right of the car. It is the same in both, so it does not settle.
- **Not new with this build:** the grain is in the code since 4cd55d85 (12-22). In D838's opening picture (`r-d838-out/look/open/6_cars_1600x900.png`), in other light, the shaded ramp shows none.
- **Likely cause, read and not proven:** `hub/sun.js:110`, the beams' march starts at `interleavedGradientNoise(screenCoordinate)`: 40 steps, a pattern fixed to the screen, and nothing after it smooths it. To prove it: one picture with `j` held at 0.5; the weave goes (bands may come in its place).
- **Why it is yours:** the air in `sun.js` is in your piece, and fewer steps would make the weave coarser. A saving there is judged on this picture too.
- **Good is:** no weave at full size from the hub's own camera, for no more time than now. If that costs time, say how much and leave it out; it is then a piece of its own.
