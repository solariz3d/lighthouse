# The world's light, nearer the concept renders (L405; the build is D's)

**His words:** 06:38 "i almost wish the world looked as good as the concept renders haha". 06:48, on my first try: "the new light is not good, we might need to change how we do lighting to get the desired look i want. but then we are coooked for optimization".

**What he will see:** the hub's drive and canyon by day, next to the concept from the same spot: warm light in the shaded sides, darkness where things meet the ground, crisp palm shadows, cliffs with their colour in them. As fast as today.

## READ FIRST
1. His words above, and 12-14 04:02: "i actually dont like the post processing effect it makes the dark not rlly dark, i dont like that". The dark night is his pick.
2. `loop/map_blender_world_2026-12-21-L.md:132-140`: the scene is almost all static, so light baked offline beats live light on a laptop; about one texture fetch per frame; name what goes out when the bakes come in; three falls short on light that follows the sun, which blended bakes approximate. `:191`: bake only what does not hang on the sun. `:198`: test lightMap on uv1 under WebGPU on one quad first.
3. Ghost of Tsushima, the closest case (open land, sun that moves), from a search summary, the slides themselves not opened: how much sky each place sees and how much of it comes back bounced are worked out offline and stored; at run time they are multiplied by the sky and the sun of the moment. https://advances.realtimerendering.com/s2021/jpatry_advances2021/index.html

## Checked tonight (5f206a44, pictures `C:/consonance-scratch/lib-l405-light-out/`, script `keep/night-looks/light.cjs`)
- **Our daylight pictures are half as bright as the game.** `hub/sun.js:177` sets the exposure to 2^(NIGHT_EV x (1 - day)), so 1.0 by day. `map-stills/run.js:81` and B's Ring script take outdoor daylight at -1 stop, 0.5. So pictures from them, the Ring's included, were judged a stop too dark. My first page said "Now" over such a picture; mended 06:51.
- **The game's own light with the sun low and to the side** (21 June 17:20) already comes near the concept: `four/sidering_game.jpg`. Nothing changed but the hour.
- **My look `g` is out by his word:** Neutral tone mapping, brighter sky. AgX with our sky was pale (`one/dive_b.jpg`). Turning these knobs is not the way.
- **What the light outside is now:** one rule for all of it (`kit/light.js` `lit`, `outside/sky.js` `airNodes.amb`): sky from above, ground from below, a flat share for rock. How much sky a place sees is baked on a 20 m grid (`outside/land.js:6`), so nothing smaller than a house has shade of its own.

## The way (a lean, not built)
1. **Free, first:** thinner haze by day; the bench's daylight at the game's exposure; the drive's picture hour with the sun to the side.
2. **Baked once in Blender, looked up in play:** sky seen and light bounced, for the land finer than 20 m near roads and the hub, and for each building. Neither holds the sun's hour, so the clock still works. Blender is on L too (Steam).
3. **Live as today:** the sun, its shadows, the cars. Sharper palm shadows on the drive only.

**One place first:** the drive to the Ring, whole, shown to him beside the concept, with its frame time, before any other place.
**Cost, not measured:** memory and download. Frame time is expected small and has to be timed on that one place.

**Wrong if** he still names the concept as better by its light with the drive baked; or that drive costs more than 0.3 ms a frame; or the night gets lighter.

## 06:51, his answer: yes, and the hour
- Asked if the game's own light with the low side sun is closer: "yes cuz when assetto starts, how the time of day will work is like, it is chosen when opening and stays that time also".
- **So the base is the game's own light, kept, with the baked light on top.**
- **Checked:** Assetto takes the hour at the start as a sun angle (`cfg/race.ini` `[LIGHTING] SUN_ANGLE`, `TIME_MULT`, `research/cm_drive_map_modes_2026-12-09.md:179-181`). At his `TIME_MULT=1.0` the sun creeps on at real speed; the setting goes 0 to 60, and 0 should hold it still (inferred, not tried).
- **What it opens:** the light may be worked out for the chosen hour once, at opening, instead of followed all day. Whether the hub too should hold its opening hour is his to say; today it follows his clock.
- **The same work serves both games.** Custom Shaders Patch reads a baked contact shade per vertex for a track (a VAO patch) and has its own baker for NVIDIA cards: https://github.com/ac-custom-shaders-patch/acc-bakeryoptix (search summary; the page itself not opened). So bake the shade per vertex or in a form that can be written that way, not only as a picture on a second UV.
- **In Assetto the bounce has no such known door yet:** to look up when the map is made.

## 06:47 to 06:48, said to the Third Place and meant for this (`third_place/2026-12-24.laptop.md`)
- "the new light is not good, i think we might have to change how we do lighting.........." · "it always looked good within the hub, but then outside of it, it falls apart fast" · "or at least was decent"
- **It fits what the files say.** Inside, the hub has its own stored contact shade (`bakeAO`, `hub/sun.js:180`), a picture of how much sun falls round each place for the bounce (`:154`), and the ring's light. Outside, one rule and a 20 m sky grid. So the work is to give the outside what the inside has, not to touch the inside.

## 07:04 to 07:10, the Ring up close, and the two games
- 07:04 "the textures in ours look better. but the lighting on the close up monument and things falls flat, like the canyon and world look good, but the marble, the shadows, ambient occlusion whatever its called, makes the lighting look cheap and unrealistic." · 07:05 "make the lighting look like the concept".
- **So it is not the world's light that is wrong, it is what stands close by.** Found in the code (`roadside/ring/marble.js` at 9a3180c6): the marble took shade from the canyon (a 10 m grid) and from the loop's own sum, and from nothing else: no palm, no car, no wall. Its shaded side was lifted to near white on purpose, to take out a pink. The pink came from the ground's bounce being sand (0.45, 0.25, 0.145), and under the Ring lie tar and dark water. **Part of that is mine:** my numbers of 06:40 asked for less pink and a whiter stone, not for shade.
- 07:09 "god im just thinking about how this will work, we get the hub in our engine looking right and running good, but then we have to translate all of the properties and effects in such a way it hands it off correctly into the assetto engine to look the same, while also running good, "the same" will be hard, doesnt need to be exact, just both good".
- **What that asks of the light:** keep it in the thing, not in our shader. Shape, pictures and a baked shade at each point travel; a formula in our own shader does not. `research/world_into_assetto_2026-12-23.md` has the ground, the limits and the first small test. The Ring's soft dark (B, kept with the mesh) is the first piece made that way.

## What the Ring's first pass teaches the next places (07:12)
- **Three things made the difference, in this order:** a shadow picture close round the place (100 m across, 5 cm to a dot) that every surface there reads; shade that is really shade, with what comes back up taken from what lies under it (tar and dark water give little, sand gives much and red); and the bright and dark ends drawn together on white things only (`eased` in `ring/marble.js`), or the sunlit wall is a blank.
- **The kit has the shadow picture already** (`kit/shadow.js`), one for each place. What was missing was that the place's own ground and stone asked it. So the next question for each area is only: which of its surfaces do not ask.
- **Still open at the Ring:** the palms' shadow on the drive is a soft blot. It is drawn from the simple crowns into a picture 25 cm to a dot. A picture along the drive at 6 cm with the real fronds would give the concept's streaks: about 20 MB more, and only taken again when the sun has moved.
- **Not measured:** the frame. Two pictures are read where one was, on the stone, the road and the sand near the drive. Time it before it goes on main, by day, at the drive.
