# Each car sounds like itself, its start too (librarian, D, 2026-12-24 23:2x)

One piece with the Vorbis mend (`loop/handoff_lighthouse_2026-12-24-D.md`): the new banks have to be read first.

## HIS, 23:19, after hearing the page
"the sounds sound rlly goodf, but see, it shouldnt just be random sounds, evvery t-180 sounds sort of different, we take the synethesized sound that already exists for each car, then infer their startup noise from it, these sound rlly good already, but i want each car to sound like itself"
Then: "wait u just didnt label them". The page said "car 1" to "car N"; his names are on it now (scratch only).

**What he will hear when it is done:** the start of a Mach 6 is a Mach 6 before the idle has come up; and two cars with one engine start alike, as they should. Keep what he likes: the engines, the idle and the revs stay as they are.

**HIS YES, 23:20:** "it sounds sick put it in not the music tho, leave the music for me to do". Order: the decoder first, so that every car sounds again as he heard it; that may land alone. The starts after it.

## Checked
- **Idle and revs are each car's own** samples, as the game plays them. Right already.
- **The start is only half inferred.** `app/home/world/sound/voice.js` `planOf`: from the engine come the idle's revs, how often it fires, and that it has a spool. **Everything else is drawn by lot** from a hash of the bank: how long it turns, coughs, flare, hold, the second catch, the turbine's light-up and rise, the ticks' pitch. That is the random he hears.
- `SALT` was picked to set v0.12's eight banks apart. On v0.13 every hash is new, so it means nothing, and the same car would start otherwise than on v0.12.
- v0.13, by samples and tuning (`research/hub_faults_2026-12-24/engines.mjs`), 14 T-180s, **6 engines:** Mach 6 + Augury + GRX + Matryoshka + Talon · Type E + Gigerbon · Hangul · Lightning + Type F + Demo · Corsair · Type A + Fumée. The protos: Mach 4 is with the Mach 6, the Uniron with the Type E, the Type R is its own; the S-125 too.
- The new banks have no names for their samples, so whatever told a pump, a knock or an off by its NAME (`recipe.js` `partsOf`) finds none. Look there after the decoder.

## What each car says of its engine (`ui/ui_car.json`; public source at v0.13.0: `data/engine.addon.ini`, `car_config.lua`)
| car | its own words | top of its torque curve |
|---|---|---|
| Mach 6, Mach 4 | V8, with a turbine | 9,200 |
| Type E, Uniron | V10 | 10,000 / 12,000 |
| Demo | V12, "extremely high revving", with a turbine | 20,000 |
| Corsair | four-row aircraft radial, torque for revs | 6,000 |
| Type A | 26-chamber pulse-detonation engine, two underchargers | 12,000 |
| Fumée | twin gas turbines, no piston engine | 20,000 |
| Talon | two huge jet turbines, no piston engine | 10,000 |
| Matryoshka | twin turbojets at the back | 8,500 |
| Hangul | "hotblock", 420 psi | 10,000 |
| Augury, GRX, Gigerbon, Type F, Lightning | nothing plain found by my search; read them whole | 8,500 / 12,000 / 10,000 / 20,000 / 20,000 |

## The idea, ours to build
1. No lots. Each number of the start comes from the car: the bank's own samples and curves first, then its engine file (inertia, idle, limiter, turbos), then its words. What cannot be told is one fixed fair value, not a draw, and is written down as a guess.
2. **The kind of engine picks the kind of start.** A piston engine turns over, catches, settles. The radial turns slowly and heavily and catches bank by bank. The V12 spins up light and quick. **The Fumée and the Talon do not crank at all: a turbine winds up, lights, and climbs.** The pulse engine catches in single beats that run together.
3. Two cars with one bank still differ where their engine files do: the Mach 6 and the Talon have one bank and nothing else in common.
4. For his ear: the page with real names, each start beside its idle, old and new. It holds the cars' sounds: his machine only, never in a commit or a release that is not private.
Wrong if: two cars with the same engine and the same files start differently, or he cannot tell the Corsair from the Lightning with his eyes shut.
