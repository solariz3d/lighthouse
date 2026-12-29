# The frame rates we build for (standing; the newest word stands at the top)

| machine | in Assetto, the graphics profile on, the full map | a frame may take | the hub |
|---|---|---|---|
| his PC (D, RTX 5080, 360 Hz) | **360 or close to it, never under 300, everywhere** | 2.8 ms aimed at, 3.3 at the most | above 360 (12-23) |
| his laptop (L, 2560x1600) | **200 to 240, stable** | 4.2 ms aimed at, 5.0 at the most | 240 (12-23) |
| most other people | 144 to 240, steady (12-23) | 6.9 ms at the most | the same |

**HIS, 2026-12-28 03:12, of the graphics profiles:** "on my pc, i should still get 360 frames or close, solid above 300+ fps everywhere, then on my laptop, aiming 200-240 fps stable for the CSP profile is still needed, document this so we never lose it"

## Two figures, always both
**HIS, 2026-12-28 03:14:** "so to reiterate, there is the performance of our map in assetto with how it is now, with my own CSP settings i have, which is minimal, so there is the base performance, than the enhanced csp performance, we need the enhanced csp performance to be the end goal metric, we could get the base map performance, how the map is now with greater csp features to run good, but then if we add the csp features and then it tanks, we need to figure that out"

1. **Base:** the full map with his own settings, which are few. It says what the map costs.
2. **Enhanced:** the same places and car with the profile's effects on. **This one is the goal in the table above.** Only it says done.

- Told together, for the same places on the same machine; the difference is what the effects cost, in ms. A good base alone is never told as reached.
- The base must be well under the frame time in the table, for the effects need room: on his PC 2.8 ms holds both. How much room is measured, effect by effect, on the finished light map.
- **If the effects bring it down,** the cause is found first: which effect, at which place, and what of our map makes it dear (each redraws or reads the whole picture, so many small pieces, see-through leaves and lights may cost twice). Then the map is mended for it, then the effect set lower, and only last left out.
- **NEWEST, his PC, 2026-12-28 22:53 to 23:08, the mended map (`Z:/consonance/e-d989/visit3`, 2560x1440, one run each). THE GOAL IS NOT MET.** Frames a second, his settings / Full:
  hub noon 262 / 201 · farms 245 / 207 · between places 325 / 253 · light place 367 / 289 · gate in 196 / 176 · monument near 213 / 165, far 212 / 158 · by night: hub 187 / 200, light 385 / 292, monument - / **140, the worst**.
  With Full one stop of 25 reaches 300: the grandstand beside a tyre, 301 (not in the list above). The card is the limit nearly everywhere (98 to 100 of 100), so 3.3 ms asks for 2.4 ms less at the gate, 2.7 (near) to 3.0 (far) at the monument by day, and 3.8 there by night. What the map costs at the hub, his settings: leaves 0.73 ms, land 0.71, mirrors 0.64, the hub 0.43, roads 0.25. Which effect of Full costs what is NOT timed yet (the sweep is owed). The game was the front window at every stop.
- **Where the base stood before:** last timed on his PC 12-27 06:22, noon, driver's seat: hub about 175, farms 171, between places 329, light places 456. **After that the world was made lighter** (D980: a fifth to a half less to draw where it is slow) and the frames were only reckoned, 220 to 230 at the hub (`handback/p-d980-frames-A_2026-12-27.md:9-11`); L412 makes it lighter again. So the base of today is not known: time it first, on the finished L412 world.
- **A figure at the screen's own rate says nothing of the room left:** L's screen is 240 Hz, and tonight's trial read 238 at nearly every stop. Read the ms of processor and card, or take the cap off.

- **With the effects on.** The figure counts with the patch's profile worn, not with the effects off.
- **"Everywhere" and "stable":** the heaviest place on the map decides, not the average; so a measuring names its worst place and its slowest frames (the 95th and 99th of a hundred), never the mean alone.
- **Neither side is paid with the other:** an effect that is hardly seen and costs frames goes; what he sees is not made worse for frames either (12-15: "the absolute best perfomance possible while also retaining max quality"; 12-28 03:11: "finding the middle between the best possible graphics, and the fastest possible frames").

## Earlier words
- 2026-12-23 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 2026-12-23 05:25: "keep in mind, this is for ultra PCs like ours. Most users will be in the range of 144-240hz monitors. but it doesnt mean we cant push beyond that and make it for ourselves first."
- 2026-12-23 06:46: "on laptop it should hit 240". The newer 200 to 240 stands for Assetto with the profile on.

**Wrong if** a build is called done on an average, or with the effects off, or on one of the two machines alone.
