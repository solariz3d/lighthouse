# Revving is a show: backfires, the turbine at full, the car's lights on (librarian, D, 2026-12-25 10:3x)

**HIS, 10:16, in the hub on today's build:** "and back fires, and when revving to max, the turbine kicks in with turbine effects, we have those from the reflection point, and the lights turn on, headlights and tail lights, might need to scan cars to get that right, but wait, we might have doen some work from blackbox already"

**HIS, 10:17, on the Black Box ones:** "but you could rebuild them better, older model made them"

**What he will see:** he starts the car and its headlights and tail lights come up. He blips and lifts, and it bangs orange out of the exhausts. He holds it to the limit and the turbine lights behind it in that car's own colour, builds, and dies away when he lets go. All of it on the picked car, and in its reflection on the disc.

## READ FIRST
- His words above; `loop/map_rev_rocks_the_car_2026-12-25-D.md` and `loop/map_talon_jet_fumee_electric_2026-12-25-D.md`: one foot drives all three.
- **He is right, Black Box has it** (`C:/Users/nname/Desktop/blackbox`, 8bdc243, his own work):
  - backfires: `ui/lightfx.js` 215 (WHEN: a lift from over 0.8 to under 0.25 at high revs; the limiter; 0.09 s apart at least), 235 (dies over 0.16 s), 250-300 (the look: white core, orange body that spreads, a blue flash first);
  - headlights and tail lights: `ui/lightfx.js` 590-665 (a crisp bulb, a soft halo, wider when you look into the beam);
  - WHERE a car's lamps are: `ui/loaders.js` 884-903, found in the car's own model by its material names, gathered into single lamps.
- The turbine: T-180 main 4f5fa73a, `app/home/world/themes/turbine.js`, `turbinePiece`. It reads each car's own nozzles, colour and heat. Only `themes/reflection.js` uses it today, and it lights by a draw on the straights: here the foot must drive it.
- The sound's short knocks are there already: `sound/engine.js:99`, `sound/voice.js:79` (`pops`: as the foot goes down, as it lifts, as a turbine lights). Whether a real bang is among them: not listened to.

## Checked on his cars (read only)
- All 14 installed T-180s carry two headlight blocks and one glowing part in `extension/ext_config.ini`. In the seven whose names were read, the part is `HeadlightReflector`. The config seen names NO tail light.
- The hub may not read that file: `src-tauri/src/world.rs:88` lets through the model, the skins, the coordinates, the sound bank and `ui_car.json`, and a test holds it so. **Not needed:** the model itself, which the hub reads already, has the parts. No door is widened.

- **The scan, begun: names read out of the 14 models, no picture looked at.**
  - Head and tail lamps both named: 11 (Fumée, Gladiator, Mach 6, Type A, and the seven by another author, whose names are `front_light` and `rear_light`).
  - Demo: headlamps named, no tail lamp found.
  - Corsair and Talon: neither named by the words tried. Look at the model itself.
  - So the names differ by author: Black Box's four words (`headlightbulb`, `brakelightbulb`, `ledwhite`, `turbineglow`) fit few of them. A name may also be a material of the whole housing: the pictures settle it.
  - Exhausts named on the Mach 6, the Gladiator and one other; the rest by `car_coordinates.lua`, which the hub reads already.

## The build
1. **The scan,** once over the 14: for each, its headlamps, tail lamps and exhaust ends out of the model, as Black Box finds them, with a picture of each car lit front and back. Black Box was made on the Mach 6: its exhaust places (0.30 m either side of the nozzle) are that car's alone. A car where nothing is found is named, never guessed.
2. **Lights:** on with the engine, off with it, coming up warm over about half a second as the car's own config has it (`LAG`, `SIMULATE_HEATING`). A little brighter at the tail as he lifts, if it looks right. They show by day too, less.
3. **Backfires:** on the lift from high revs and at the limiter, flame and bang at the same moment, a flash of light on the disc behind. Not every time and not twice alike. A blip at low revs gives none.
4. **The turbine at full:** by the foot held near the limit, a moment late, as a turbine is; its sound rises with it.
5. **The two that are not like the rest:** the Talon's flame is its engine, growing all the way with the foot, no backfires. The Fumée has no backfires; its turbine shows as its file says.
6. The reflection carries all of it: the disc's mirror draws the cars only (`themes/og.js` `makeMirror`), so flame and lamps must be put in it.

## Mind
- One car at a time has any of it: no cost while nothing runs. Frame time on the hub before and after, once his hub is closed.
- The flame must not burn through a car or wall behind it; the fire is behind the car, and the camera stands in front in the car select: he should see it from there, by its light, or by turning the car.
- **Built new, not carried over** (his, 10:17). Black Box says what happens when, and where the lamps are found; the flame, the glow and the light they throw are made again for this renderer, better. Films of a real car banging on the lift, and of real lamps coming up, are opened first; the old one stands beside the new in the first film for him.

First to him: moving, one car, start to limiter to lift, with the sound.
TIER: check it.
**Wrong if** a lamp glows where the car has none, or fire comes out of the brake light (his catch of 12-13); or flame and bang part ways; or he has to hunt for the turbine at full revs.
