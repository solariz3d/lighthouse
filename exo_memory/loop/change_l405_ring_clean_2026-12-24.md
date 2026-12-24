# Change: the Ring's drive is clean and kept (librarian, L, 2026-12-24 02:36)
**HIS, 02:31, on the page of the Ring by day:** "it looks unmaintained or dirty". And 12-23 02:02, what it is for: "a grand fountain driveway leading up to the hub".

He is right. In `day_seat.jpg` and `day_gate.jpg` the drive has potholes with bare gravel, long cracks, patches cut out and laid again, oil and tongues of sand; the marble has brown dust up its foot and a few dark, thick veins that read as cracks. Nobody asked for worn. The cause: `hub/roads_surface.js` gives every road out here "one kind of wear", the drive too, and `roadside/ring/marble.js` lays `dust` at the feet.

REPLACES: `packet_l405_ring_2026-12-24.md`, "Make" 4 (the pictures): taken again after this, by day, and the gate with them.
FILES: app/home/world/roadside/ring/pools.js · app/home/world/outside/desert.js · app/home/world/hub/roads_surface.js · app/home/world/hub/roads.js · app/home/world/hub/roads_shape.js

**Must do.** *Test of it: his eye, the same six views and the gate and the seat, before and after.* It looks like the entrance of a grand hotel the morning it opens.
- **The road:** from the bridge's near end, through the loop, to the hub's gate, and the circle round the pools. Even dark tar, freshly laid: no pothole, no gravel, no crack, no patch, no oil, no sand lying on it, a straight whole edge, sharp pale lines at both sides. The tar keeps its fine grain, so it is not a flat colour.
- **How, my lean:** `look()` takes one more number, `kept`, 0 to 1, which fades the wear out; left out, every other road is as it is now to the pixel. Past the bridge it fades back to the desert's road over some 30 m, so there is no line across the tar.
- **The kerbs along it:** straight, pale, whole stones, all one height. Now they are rough brown blocks. The kerb's code is P's tonight (`roadside/kerb.js`, `skins.js`, on `p-l405-loading`): do it from your side, or merge P first; say which.
- **The marble is A's, not B's (mended 02:35):** `marble.js` and `loop.js` are with A for the cars, and A gets it by `loop/change_l405_marble_2026-12-24.md`. B leaves both alone. What it asks: no dust at its feet. More veins, finer and softer grey, so that it does not look cracked close by, and still reads as marble from across the river. In `day_far.jpg` it is white plastic now.
- **The pools' rims:** they wear the same marble, so they come clean with it.
- The sand beside the drive stays sand. The green stays.

**Leave as they are:** the roads out in the desert, the bridge's own stone, the hub's concrete. I ask him about those.
