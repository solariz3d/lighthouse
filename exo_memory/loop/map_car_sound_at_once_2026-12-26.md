# Map: a car's engine starts at the click (librarian, D, 2026-12-26 14:0x)

**HIS, 13:55:** "also why does fetching sound take so long, it should be almost instant when clicking startup for the cars."

READ FIRST: his words; `research/webgpu_loading_without_stops_2026-12-23.md`.

What he will see: Start vehicle, and it cranks. "Fetching its sound" is not seen for the car on show.

**Checked, in the code at 7ed27776 and one run of `voice.js` in node, the unpacking left out:**
- Reading and sorting one car's bank is 17 to 56 ms of work. The files are 5 to 8 MB. So it is not the size.
- `sound/voice.js` asks for the bank in 10 to 33 pieces, each after the one before has come (`readVoice`, the loop over samples). Every piece goes worker, page, program, page, worker (`hand.js` `worker.onmessage`, `world.js:751` `bankPiece`). While the hub loads the page is late for each.
- Then 10 to 34 samples are unpacked one after another, a new decoder for each (`vorbis.js` `unpack`).
- Nothing at all is begun before the click (`cars.js` `begin`), the room for sound included. Two voices are kept (`KEPT = 2`), so going back to a third car fetches again.

**Not measured:** the seconds in his hub. The bench `world/car-voices --at-once 1` reads them alone; in a loading hub it is longer.

**What must come out**
1. The bank in one ask, or at most a few side by side.
2. Samples unpacked several at once; the start's own first, the rest while it cranks, if that is still needed.
3. **Begun before he asks:** the chosen car's voice made ready once the car stands and the hub is calm, by the rule of D926 (what the frame leaves). The room for sound with it, asleep.
4. More than two voices kept, by their size (21 to 29 MB each unpacked).

TIER: check it. seen at once: yes; cheap to undo: yes
FILES: app/home/world/sound/{voice,hand,vorbis,cars,bank-worker}.js · app/home/world/world.js (bankPiece)
**Wrong if** he clicks Start on the car on show and waits, once; or the turning car stops while a voice is made ready; or a car sounds another way than before.

---
# The Fumee, apart from the above: less vacuum cleaner

**HIS, 13:57:** "also i like the fumee attempt for the sound, but it sounds too much like a vacuum lolll". So the idea stands (electric, his of 12-25 10:15: "the fummeee is like electric"); the character does not.

**Checked, `sound/made.js` `electricVoice`:** four layers: a hum, a whine, a rush of air (`rush(250, 2600)`) that climbs to full at the top, and a thin steady tone at 5,200 Hz. One motor with broad air noise that grows with the revs is what a vacuum cleaner is. The start is one smooth climb of 1.1 s, as a vacuum's.
**Checked, its own words:** "twin KaraSugoi gas turbines", torque only, no thrust, through variable-vane torque converters to the front and the rear wheels.

- **The real thing first:** listen to and measure recordings of electric race cars from outside (Formula E, the VW ID.R, a Rimac) before a number is set. How loud each part stands to the others is a guess in the file today.
- My lean, from the code and not by ear: the rush nearly out, and only under load; two shafts a little apart, front and rear, so it has a beat and a body; the gears' whine that dives and climbs with the foot, sharp at the front; a low push one feels as the foot goes down; a falling tone as it lifts.
- To him: the bench `world/car-voices`, one page, today's beside two new ones, start, rev, lift. He picks by ear.
- FILES: app/home/world/sound/made.js · start.js (its climb only)
- TIER: just do it. seen at once: yes; cheap to undo: yes
- **Wrong if** he says vacuum again; or it now sounds like a jet or like a piston car.
