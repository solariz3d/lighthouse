# Packet L365 part 7: the Showroom's outside, looks first (librarian, L, 2026-12-14 01:1x)

LAP: L365
TIER: check it — seen at once: yes (renders and an artifact he looks at); cheap to undo: yes (no install, no merge to main)
A mini lap of L365 (one lap open at a time, LAP.md). This part is LOOKS ONLY. Nothing goes into the product until he picks a look from the artifact; the build comes after his pick and does not hold L365's landing.

## His words (brief `briefs/t180_home_launcher.md`, 01:06)

"but also, I would like a fleshed out outside environment, not crazy detail since no one will rlly explore out there, but from the windows it should look INSANE. GO ALL IN FROM THE PERSPECTIVES OF THE IDLE CAMERAS SINCE THOSE YOU WILL SEE OUTSIDE MORE! maybe make different looks and send it in an artifact before building."

## What exists

- Today's outside (C's d713d85, `app/home/world/themes/solar_carpark.js` header :21 and the sky block near :555): "a sky with the sun low in it, and a city of three hazy bands of blocks on the horizon, the land below".
- The four idle shots that look out (B's `b-l365-idlecam` da2da0d, `app/home/world/idleshots.js`):
  - :34 "out through the planting to the city", 50 mm;
  - :38 "out between the columns", 50 mm;
  - :44 "out: shafts toward the sun", 28 mm;
  - :50 "out: the fins, compressed", 135 mm. A long lens compresses the far distance, so the horizon is large here.
- The room's look is solarpunk brutalism (`research/showroom_solarpunk_brutalism_2026-12-13.md`).
- Exposure for outward shots: `research/showroom_idle_cameras_2026-12-13.md:22` gives the sky and city in HDR, outward shots 1-2 stops darker, and the car and columns as rim-lit silhouettes.
- Day and night by his clock is O's part 6 (`o-l365-daynight`). The city lit at night is already in that plan (`loop/plan_showroom_carpark_build_2026-12-13.md` "Amended on L", part 6).

## Pane C: the looks

1. **A short research pass, with sources.** Find how games and film make a view seen only through windows look rich for little cost. Examples:
   - layered parallax cards or impostors;
   - an instanced far city of boxes with shader windows;
   - fog and haze bands;
   - a cloud dome;
   - night window lights, traffic light-trails, beacons;
   - matte-painting practice.
   Say where it agrees or disagrees with each look. File it at `research/showroom_outside_2026-12-14.md`.
2. **3 or 4 distinct looks as prototypes**, each a world the solarpunk-brutalist car park could plausibly stand in. Put them on a scratch branch `c-l365-outside` on d713d85, with B's da2da0d merged locally for the shots. Push it; do not merge it to main.
   - The looks should differ in kind, not only in colour. Candidates, which C may replace:
     - a solarpunk city of terraced green towers, turbines and heliostats;
     - a bay with a city across the water;
     - a dense vertical megacity that becomes a sea of lit windows at night;
     - a high desert or canyon with a solar field and mountains.
   - Cheap by design, since no one walks out there. Detail goes where the four outward shots look.
3. **Render** each look from the four outward shots at noon, dusk and night (4 × 4 × 3), plus one hub view per look from the chosen bay.
   - Use O's clock if `o-l365-daynight` is pushed by then. Otherwise set the sun by hand, and say which you used.
   - Note each look's frame ms on the bench and the open ms it adds. These are a scale, not a budget row.
4. **The artifact.** One page with the looks side by side by shot and by time. Give each look a one-line name and what makes it different, so he can pick or mix ("the sky of 2 with the city of 3").
   - Publish it as an artifact if your tools have Artifact.
   - If not, write it as one self-contained HTML file in `C:\consonance-scratch\c-l365-outside\looks\` and say so; the librarian publishes it.
   - Renders stay in scratch, never in git.
5. Hand back at `handback/p-l365-outside-C_2026-12-14.md`, with the artifact URL or the page's path.

Done when: the artifact shows every look at all four outward shots and all three times, the research file is written, and the branch is pushed.
Falsifier: wrong if any look needs an install or a change on main to be seen, or if a look's bench frame cost is over 1 ms without the hand-back saying so.

## Pane B: left-drag orbits the camera (his same message)

"right click spins the car, left click the car and it moves the camera around too in a circle!"

- **The design:** right-drag still turns the car (world.js :319 on f20467359). Left-drag on the canvas orbits the hub camera round the chosen car, about the car's vertical axis; the car stays where it is. On release, the camera eases back to the glide's pose, the same blend the idle director uses (O's read §3).
- **The input side:** this answers the left-drag call held since 12-12. Left-drag turned nothing then (`handback/p-l361-install-P_2026-12-12.md:41-42`). Input also ends the idle loop, as B's idle timer already hears it.
- **Where:** on B's `b-l365-idlecam`, in the same `place()` override, after B's camera hand-back. It rides L365's landing.
- **Check:**
  - that a left click with no drag still does whatever it did before;
  - that `leftcolumn.js`'s capture `eat` does not swallow the drag on the canvas;
  - one still mid-orbit.
- Hand back as an addendum to B's L365 hand-back.

## Amended 01:1x: his 01:10, the racing city (librarian)

His words, verbatim, are in the brief at 01:10. In short: the outside is "a solarpunk-brutalism racing city" of track ribbons made with the builder, for show. One of them is a real track "AROUND THE HUB", built first with the builder, and drivable in AC as an easter egg.

**The seam that makes this honest:**
- The builder's geometry core is pure JS: `src/geom/mesh.js` `buildMesh(path, segments)` turns a track document into a scene, the same triangles the kn5 export writes. The preview already draws that mesh as batches: `app/preview/batches.js:1`, "a src/geom mesh ... as draw batches for the renderer".
- So the hub can draw a track from its document with the builder's own code, and the AC export of the same document is the same road. There is one source and two outputs. It must not be a second, hand-made copy of the road.

**Part 7a (C, the looks), changed:**
- The lead look is the racing city, in 2 or 3 variants that differ in kind. For example:
  - ribbons high over the city on piers;
  - ribbons weaving between towers at many heights;
  - ribbons over water and through a cut.
- Keep one non-track look from the first list for contrast.
- Make the ribbons with `src/geom` from simple track documents, never with hand-made geometry, so what he picks is what the build can make.
- The rest stands: research, renders from the four outward shots at noon, dusk and night, the artifact, and nothing into the product before his pick.
- Research adds how games show tracks beyond the play space for spectacle. The Acceleracers rule holds: mood only.

**Part 7b (O, after its day-and-night hand-back): the real track round the hub, built first, as he ordered.**
1. **Design:**
   - A closed circuit, at real scale, whose route runs round the Showroom. The car park sits in its infield, and the track passes the open sides and climbs past the upper floors, so the four outward shots see it.
   - Use the room's measures from `W.solar.info()` on d713d85 (half 39.75 m; the slab and its floors) and the hub's world coordinates, so the track's place is fixed relative to the car park.
2. **Build it with the builder** as a document: the vocabulary and pieces a user would use (`src/doc`), on the track maths of `research/t180_track_mathematics_2026-09-28.md`. It must pass the builder's own checks: `src/geom/bvh.js` selfCheck and the validate panel.
3. **Export it to AC** with the builder's export, into scratch only.
   - Do NOT install it into AC, and do NOT open AC, without announcing it to him first (standing rule).
   - Name the track with a label only. Its files stay out of git.
4. **Draw it in the hub, a sketch only:** the hub builds the same document's mesh through `src/geom` and draws it outside the car park. Report the open-time cost and the frame cost.
   - If the build is too slow at open, say by how much. Doing it off the main thread or caching it is A's kind of question, for the build stage.
5. **Hand back** at `handback/p-l365-track-O_2026-12-14.md`, with:
   - stills from the four outward shots and one aerial;
   - the track's length and its checks;
   - where the export sits in scratch.

**Open, his calls:**
- How the egg is found: a hidden Drive entry, a key, or something else.
- Whether the decorative ribbons may ever be drivable.

**Falsifier:**
- If the hub's drawn road and the AC export of the same document differ by more than float error at any station, there are two roads, and the seam above failed.
- If the track fails the builder's own checks, it is not a "real track".
