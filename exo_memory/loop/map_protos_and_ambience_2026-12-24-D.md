# The proto cars' place, and the desert's own sound (librarian, D, 2026-12-24 23:1x)

After the speed night (`loop/map_speed_night_2026-12-24-D.md`), which has first call. Neither may cost the hub a frame.

## 1. The proto cars
**HIS, 23:08:** "I forgot to add, we have proto t-180s as their own car with half regular steering, i wonder if we could some how find a place for them in the hub without making it bigger"
- checked: three, all v0.13.0: `ohyeah2389_proto_mach4`, `ma_proto_uniron`, `ma_proto_typer`. Front-wheel steering by their own words, "not a T-180". Also new: `ohyeah2389_s125`, a slower T-180 for beginners.
- checked: the hub does not see any car without t180 in its id, its tags or its name (`src-tauri/src/home.rs` `read_car`), and `world.js:244` wants one place in the hall for each car. The `_active` copies never had places of their own, so their going frees none.
- **My pick, his to say:** the drift track's paddock. Three parked cars of nobody's make stand there (`areas/drift_paddock/index.js:39`, `:52`); the three protos take those places. Nothing gets bigger, and cars that steer with the front wheels belong at the drift track. Read from his own folders, never shipped; loaded only when he is near; the nobody's cars stay for whoever has none installed.
- The S-125: not asked. Its question is whether it counts as a T-180 for the hall.
- OPEN: his yes on the paddock.

## 2. The desert's own sound
**HIS, 23:10:** "also, there is no ambient background sound, like the wind, or desert ambiance, should be a night track, then a day track for the ambience"
- READ FIRST: `loop/map_soundscape_2026-12-23-D.md` whole (wind stands there as "later"; `:16`, his ear: recorded sound for anything physical), `research/hub_soundscape_2026-12-23.md`, `handback/p-d804-music-B_2026-12-24.md`.
- What he will hear: wind over open sand by day; a different, stiller track by night; one easing into the other with the hub's sun. Under the engines and the music, with its own volume beside them in Settings ▸ The hub.
- Recordings must be free to ship in a public app (CC0 first), with source and licence written down. No loop he can hear: long takes, or two of unlike length. Whoever picks them cannot hear: a page for his ear, two or three of each, he picks.
- The wind outside the hall and in it differ: the hall's echo and walls are built already (`app/home/world/sound/places.js`).
