# Asks from the light (O) to the other parts, D760

The light now gives every part one call that is right anywhere (room, roof, under a ring, outside), with real shadows of the whole building:
`mats.lightOf(albedo, P, N)`; the sun's share alone is `mats.sunAt(P, N)`. `onelight.cjs <world folder>` makes the first three changes by exact text.

1. **C, `hub/shell.js`:** in `light`, return `mats.lightOf(alb, P, N).add(alb.mul(lamp))`; `sky`, `sand`, `shut` and `sunAt` can go. Gains: the upper ring's and the trees'
   shadows on the lower ring. Also `CAST` [1.16, 1.02, 0.88] reads as a second, orange material from inside the room; about half as warm would sit better.
2. **B, `hub/roof_light.js`:** in `light`, return `mats.lightOf(alb, P, N).add(alb.mul(lamp))`; `sunTest` can go, and `sunOn` can be `(P) => mats.sunAt(P, N)`.
3. **A, `hub/roads.js`:** `lit` can be `haze(lightOf(a, P, N), P).add(air(P))`; `outside`, `above` and `open` can go.
4. **B, `hub/garden.js`:** set `im.userData.shadowCut = () => node` on the leaves (above 0 where the leaf is solid), or each card throws a whole square. The sun no longer needs the leaf list.
   When the garden plants the circle itself, delete `themes/solar_green.js` and its three lines in `solar_carpark.js`, and pass the garden's group to `sun.cast(group, footprints)` before `sun.start()`.
5. **P, `outside/desert.js`:** `buildDesert` is given `hubSun(P, N)`: multiply the sun's share by it within about 200 m of the hub, return `takesHubSun: true`, and drop the
   `{ r: 52, top: 13 }` disc from `makeShade`, or the hub's shadow falls twice. `setSun(v, moon)` now gets a second argument after dark: null, or { dir: [x, y, z], col: [r, g, b] },
   the moonlight on a face square to it. Without it the land is unlit by the moon while the hub is lit. The stars are 2 to 3 pixels square; smaller and more would be truer.
6. **E, `idlecam.js`:** `info()` now says `round: true`, `edge` (the open side on every bearing), `gate`, `bays`, `openR`, and `ramp` with `a0`, `a1` and `rise`. `distOf` still divides
   'edge' for a square, so shots 2, 4, 6, 7 and 10 stand in the wrong place until it does not.
