# The Showroom's outside: a rich view through windows for little cost (L365 part 7a, pane C, L, 2026-12-14)

For his 01:06 ("from the windows it should look INSANE. GO ALL IN FROM THE PERSPECTIVES OF THE IDLE CAMERAS") and his 01:10 (a solarpunk-brutalist racing city of track ribbons). This is a short research pass. A research agent read the sources; I opened none of them myself. Where a claim has no source I opened, it says "inferred". No ms figure below was measured in WebGPU. The looks' own figures are in the hand-back.

## What the sources say

1. **Layered distance: cards, stand-ins and 3D skyboxes.**
   - Distant vistas are built as stacked layers: a sky, matte cards, low-detail mesh stand-ins, and a strip joining the near ground to the far.
   - Half-Life: Alyx's city is a 1/16-scale "3D skybox". The Valve wiki refused the fetch, so this rests on a search excerpt.
   - Forza Horizon merges far groups into baked stand-ins that keep "skyline, lighting composition, and perception of scale".
   - **Lesson:** a flat backdrop has no parallax. That is fine past about 1 km, but a slowly moving camera needs real depth nearer than that.
   - Sources: https://80.lv/articles/working-on-game-vistas-for-disintegration-in-ue4/ · https://simplygon.com/blog/f2a10dde-4ca7-44e1-9ee3-eaa8286f4d4e · https://simplygon.com/posts/324fd07d-4706-4599-8e49-0521d739afe2
2. **An instanced city of boxes with shader windows.**
   - Interior mapping (van Dongen 2008) fakes rooms behind a flat facade.
   - Forza Horizon 4 bakes room atlases with a night-light layer, and each building has its own on and off times.
   - **Lesson:** at 100 m and beyond, a hash per window with an on/off share is enough. Keep true interiors for the nearest facades only.
   - Sources: https://joostdevblog.blogspot.com/2018/09/interior-mapping-real-rooms-without.html · https://www.gamedeveloper.com/design/game-tech-deep-dive-a-window-into-playground-games-latest-shader-development
3. **Fog, height fog and aerial perspective.**
   - Unreal's exponential height fog thins with height and takes a different colour toward the sun.
   - Epic puts its cost at about two constant-density fog layers.
   - **Lesson:** fog is the main depth cue. Each farther layer is paler and nearer the sky's colour, and the fog should be re-tuned for each time of day.
   - Sources: https://dev.epicgames.com/documentation/unreal-engine/exponential-height-fog-in-unreal-engine · https://blog.selfshadow.com/publications/s2020-shading-course/hillaire/s2020_pbs_hillaire_slides.pdf
4. **Cloud dome against volumetric clouds.**
   - Horizon Zero Dawn's volumetric clouds were built to a budget of about 2 ms on PS4, twice the 1 ms this part may add.
   - A 2D noise dome costs well under 0.1 ms (inferred).
   - **Lesson:** use a dome, re-tinted for each time of day.
   - Sources: https://www.guerrilla-games.com/read/the-real-time-volumetric-cloudscapes-of-horizon-zero-dawn · https://dev.epicgames.com/documentation/unreal-engine/volumetric-cloud-component-in-unreal-engine
5. **Night.**
   - In GTA V every small light is an instanced quad, and a far car is only its lamps.
   - City glow is painted onto the clouds and the low fog.
   - **Lesson:** at night a thing is its lights: windows by hash, traffic as red and white points, red beacons on the tallest roofs, warm glow under the clouds.
   - Source: https://www.adriancourreges.com/blog/2015/11/02/gta-v-graphics-study-part-2/
6. **Matte-painting practice.**
   - Three planes: foreground, middle ground, background. Group values into a few masses, and put detail only where the eye lands.
   - **Lesson:** the car park's own concrete, fins and planting are the dark, detailed foreground frame.
   - Source: https://www.creativebloq.com/art/digital-art/how-to-structure-a-matte-painting-to-create-a-cinematic-environment-game-concept-or-personal-illustration (only its summary was readable)
7. **Long-lens compression.**
   - Perspective comes from distance, not the lens. A 135 mm lens crops the far view, so the horizon fills the frame and its layers stack.
   - **Lesson:** the 135 mm shot needs the most horizon silhouette and the least fog between layers.
   - Source: https://www.fujifilm-x.com/en-gb/learning-centre/understanding-lens-compression/
8. **Tracks beyond the play space (added at the 01:1x amendment).**
   - Hot Wheels Unleashed 2 anchors each track section to an object you can see, so it reads as built: https://www.gamedeveloper.com/design/a-closer-look-at-hot-wheels-unleashed-2---turbocharged-track-builder
   - Redout's artists reshaped the land round the track and added landmarks where it crosses: https://34bigthings.com/a-word-on-racetrack-design/
   - The "vista moment" is a crest that opens the view of the circuit, and a silhouette against the sky is the strongest read: https://www.gamedeveloper.com/design/a-rational-approach-to-racing-game-track-design
   - Mario Kart 8 used its over-unders only where they pay off: https://www.nintendolife.com/news/2014/05/interview_mario_kart_8_director_kosuke_yabuki_on_key_features_of_the_wii_us_blockbuster_release
   - Nothing official was found on how Trackmania, F-Zero, Wipeout or Ridge Racer draw their far track.
   - The Acceleracers rule holds: mood only, nothing taken from it.

## Where it agrees and disagrees with each look

**All four looks share these choices**, which the sources back:
- one sky shader with a 2D cloud dome;
- height-thinned fog toward the sky's own horizon colour;
- instanced boxes with a hash per window;
- lights as emission, with no light objects;
- a painted far skyline past the meshes;
- the room as the dark foreground.

**They disagree with the sources in two ways:**
- There is no interior mapping. Even the nearest towers stand 260 m or more away, so it was left out.
- There is no bloom pass, so a light reads by its value alone.

**Skyways** (ribbons high over a low green city on piers):
- **Agrees:**
  - every ribbon is tied to visible structure, its piers and girders (Hot Wheels' hook);
  - a ribbon is a silhouette against the sky;
  - three planes: room, low city, ribbons and far towers.
- **Disagrees:**
  - seen from below, a deck is edge-on. Its top, where the racing reads, is hidden, so the girders' sides carry the racing marks (kerb blocks and a lit edge).

**The weave** (ribbons between towers at many heights, one spiral):
- **Agrees:**
  - crossings at many heights are the Mario Kart over-under, used here as the payoff;
  - the spiral round a drum is a landmark the track wraps (Redout).
- **Disagrees:**
  - the densest look, it is the most at risk of clutter. Matte practice says group the masses, and the towers are not grouped by value.

**Water and the cut** (a causeway, an arching bridge, a cut through a headland, the city across the bay):
- **Agrees:**
  - closest to matte practice: a low, calm middle ground, one landmark (the arch), the far city as one hazy mass;
  - water doubles the night lights for nothing.
- **Disagrees:**
  - the water's reflection is the sky only, with no city in it except by night (lights drawn down the water). A real bay would mirror the skyline by day.

**High desert** (no track; the contrast):
- **Agrees:**
  - the fewest silhouettes, the strongest aerial perspective in the ranges, and the clearest night sky;
  - the heliostats mirror the sky cheaply.
- **Disagrees:**
  - nothing ties it to racing, by design; it is the control.
