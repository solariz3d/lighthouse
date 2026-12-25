# The start and the rev, thunderous through the whole hub (librarian, D, 2026-12-25 09:0x)

> **09:14, HIS: "i didnt literally mean thunder, its just louder description for how loud the cars should be".** The build is now `change_d817_loud_not_thunder_2026-12-25.md`; parts 2, 3 (added weight) and the three versions below are OUT.

**HIS, 09:03, on f295b6dd:** "the sound of the startup and rev needs to be thunderous throughout the hub, it sounds so flat even with the stereo move". On 12-24 he liked the voices themselves ("these sound rlly good already", "i want each car to sound like itself"). So the voices stay; what is flat is the room, the weight and the reach.

## Checked, `app/home/world/sound/`
1. **The hall hardly answers. By the files' own definitions it is about 20 dB too quiet for a car.** `places.js` gives the echo "against the same sound heard straight from 1 m away" (0.21 at the cars). `sources.js` holds a car at full level out to its `reach`, 5 m (`hand.js`), so that level IS the sound at 5 m, five times (14 dB) less than at 1 m, and nothing puts the 14 dB back; then `share` 0.5 takes 6 more. Echo now: 0.5 x 0.21 = 0.11 of the straight sound at 5 m. By the rays' own figure: 5 x 0.21 = 1.06, as loud as the car. **My sum from the code, not a measurement; a builder proves it before leaning on it** (one steady tone, measured straight and in the echo).
2. **It dies with the way:** 0 dB at 5 m, -6 at 10, -12 at 20, -18 at 40 (run of `reachOf`). The echo is what should carry it to the far side, and see 1.
3. **It is one point in one channel** (`into.channelCount = 1`), with two bounces. The echo is two channels, but too quiet to surround anyone.
4. **No layer for weight:** the bank's samples alone. Nothing under them, nothing pushed.
5. The last guard (`top`: -4 dB, 16:1, 3 ms) will squash whatever is simply turned up. **Louder alone will come out flatter.**

## Looked up, 09:05
- BeamNG's engine sound page: engine and exhaust are separate layers, the exhaust carries most of the loudness outside, and raising everything together sounds flat and noisy (documentation.beamng.com, engine_audio; from a search's summary, open it before use).
- At home levels the ear loses the low end, so a real car's level cannot be had by volume; Gran Turismo's head says so and is wary of false bass (gtplanet.net ?p=143662; the same).
- Not found: figures for saturation or slap echoes in games. To be done by ear.

## The build, my lean, in this order
1. **The hall answers at its true level** for cars. The tail rolls round him after he lets go.
2. **Big slow slaps:** a few single returns from the real far things, the far side of the room and the canyon walls outside, each from its own way, dull and low. A rev goes out and comes back. Walls over 100 m off return after 0.6 s.
3. **Weight:** each car's OWN low end lifted (about 40 to 120 Hz) and a soft push that adds overtones, so small speakers and headphones feel it too; tied to its own firing rate, never one rumble for all. **The catch is the biggest moment:** a thump, then the hall.
4. **Room above:** the idle sits lower, so the start and a full rev have somewhere to jump to. Contrast is the thunder.
5. **Wide:** the tail and the slaps all round, the car itself still a place one can point to.
6. **Heard everywhere:** from the walk, the ordinary car select, the free camera, and faintly out on the drive. Music dips under it.
The world may answer a little: water rings, lamps tremble (one line, his to like or not; not in the first round).

## First
**He hears it before it is built in:** one page through `world/car-voices` with the hall put in (the bench plays it straight, with no hall today: a new setting for it): three cars unlike each other (Mach 6, a big radial, a turbine), each As now, Hall right, Thunder; standing beside it and across the hub. He picks. Then the build.
Bravo, with the engine panel, for it is the same files. TIER: check it. One test on the echo's level, since that is a bug.
Mind: no crackle, nothing over full scale; a hard limit on the low end; the Sound slider still rules all of it; sound sums cost the page no frame.
**Wrong if** he calls it flat again from across the hub; or two cars grow alike under the bass; or it is a blur and the revs cannot be followed.
