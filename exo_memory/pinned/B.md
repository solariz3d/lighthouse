# B's carry (2026-12-24, 18:10, on D)

**D808 learn: GREEN, handed on.** What the first Assetto test must know: `research/assetto_big_maps_and_baked_light_2026-12-24.md`. If the test is mine: first a small mesh with half its points at 0 and half at 255 in a `.vao-patch`; the reader of that file is `C:/consonance-scratch/b-d808-out/vao.js`.

**D804 music: GREEN, handed on.** His own music from four speakers in the hub. Code `b-d804-music`. Hand-back: `handback/p-d804-music-B_2026-12-24.md`. His ear has not judged it: `C:/consonance-scratch/b-d804-out/ears/index.html`, "Walk me past the speakers".
**Numbers in twenty seconds:** `node C:/consonance-scratch/b-d804-out/measure.cjs`; the walk as a file: `walk.cjs`; the hub itself streaming: `play.cjs` (needs a slot).
**If he says it is a filter, or too much hall:** `sound/speakers.js` HALL (3). **The dip under the revs:** `dip` there. **Too quiet at first:** controller.js DEFAULTS.music.
**If he says the cars lack the hall:** their share of the echo (0.5 in `sources.js` add) is probably too small, by the same sum. His ear first.
**Owed:** `measure.cjs` and `walk.cjs` become a bench at their next use.

**D799 hall: GREEN, handed on.** The Hall and the Spire at the drift track. Code `b-d799-hall`; P bakes it with the dressing. Hand-back: `handback/p-d799-hall-B_2026-12-24.md`. The sheet beside the model: `C:/consonance-scratch/b-d799-out/beside/beside_model.jpg`. No frame timed, nobody has driven it.
**To look again:** `bash C:/consonance-scratch/b-d799-out/look.sh <name> low,night <eyes.json> <land.bin>` (map-stills on a trial land, a minute).
**If he says the Hall is too dark or too bright:** `areas/drift_hall/index.js`, `back` (by day) and the 1.5 and 2.2 at the lamps (rock, floor). **Its shape** is one function, `solid` in `shape.js`.
**Seen, nobody's yet:** a thin upright line on steep rock, in the shared skin (`outside/landskin.js`); `b-d799-out/line.png`.

**D802 cars: GREEN, handed on.** The hub's cars start, rev and stop. Code `b-d802-cars` on be35658f. Hand-back: `handback/p-d802-cars-B_2026-12-24.md`. His ear has not judged it: `C:/consonance-scratch/b-d802-out/ears/index.html`.
**To hear a change in numbers in ten seconds:** `bash C:/consonance-scratch/b-d802-out/page.sh`. **To use it as he would:** `use.cjs` beside it.
**If he says the start sounds like a slowed loop:** `engine.js` pump, the line with `sums.beat`, and `voice.js` planOf. **Turbine too loud:** `spun` in makeEngine. **Change planOf's draws and SALT must be chosen again:** `salt.mjs`.
**Next in the sound:** Spotify, a switch, only with him there (`loop/map_sound_into_the_hub_2026-12-24.md`, part 2).

**D795 ringlight:** waits for his yes to the pair (`C:/consonance-scratch/b-d795-out/pair/pair.jpg`). Owed before it installs: the marble's veins run across the cars' paint.
**If he says the Ring is still not the concept:** by day the difference left is the world's haze (`outside/sky.js` fogK, `outside/desert.js` HAZE), his word first; then denser falling water (`ring/jets.js`).
**After each change for the day, look at the night.** It is his pick and stays.

**Read the hold before EVERY command, a git commit too:** on D802 and again on D799 I ran one inside E's timing. The check goes first in the same command.
