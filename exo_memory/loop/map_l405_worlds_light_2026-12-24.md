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
