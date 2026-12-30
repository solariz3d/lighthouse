# Change, D994: stabilizer -3 on every track; the jacks make the height, the override brings the nose down (librarian, D, 2026-12-30 12:4x)

HIS, 12:36: "do like -3 stabilizer universally, then all jumps can be landed by modulating the power and timing of the release of the jump jacks, then the pitch is caught on the other side by the turbine override guiding the nose back downward into the lip or landing of said jumps"

REPLACES: in `packet_d994_jump_2026-12-30.md`, "0.49 s is the shortest hold that was seen to carry him clean" as the least hold ours may take; and point 3, "at the lip speeds 380 to 415 km/h: hold, burner, foot": the same, now at stabilizer -3. Also point 3 of "Where the two part" in `update_d994_jumps_his_way_C_2026-12-30.md`: answered, it is -3 everywhere.
FILES: driver/real/t180_air.lua · driver/real/air_try.js

## The sum, by me (`air_try.js` of ca32833, his six recorded jumps, the angle as its last argument)
| stabilizer | ours at 411 to 415 km/h: held | override in the air | down past the edge | nose against the slope |
|---|---|---|---|---|
| -5 | 0.55 s | 0.02 to 0.04 s | 23 to 25 m | -4.6 to -4.8 |
| -4, today | 0.47 | 0.04 to 0.05 | 27 to 29 | -3.3 to -3.6 |
| **-3** | 0.47 | 0.14 | **26 to 29** | **-0.5 to -0.7** |
| -2 | 0.46 to 0.47 | 0.18 to 0.19 | 50 to 55 | -0.1 to -0.2 |
- So -3 comes down where -4 does, and the override does the nose, as he says. At -2 it flies on.
- **The least hold is in the way of his rule:** from 360 km/h up, -3 always takes the 0.49 floor, so the jacks' power cannot go lower. Before the override is counted, the table has it 71 m past at 410, 100 m at 450. The floor came from his jumps at -4 and says nothing of -3.

## What must come out
1. **The jacks as the free hand:** hold and moment of release chosen for this lip's speed, gap and landing, down to no jack at all where the speed alone does it. The floor goes as soon as shorter holds are known in the game: take a short one, about 0.25 s, into your jacks run, if that changes nothing else in it. Until then the floor stays for the drive.
2. **The aim is the landing's lip,** its top, with the step to spare the old jump kept (a step of hold less must still clear). Not 27 m down the slope.
3. **The override brings the nose down onto the slope** in the air, as it is, now with more to do.
4. The same at a short, a long and a dropping jump from `driver/jump/`'s made-up roads, -3 in all.
The jacks run already laid at -4 is not laid anew for this: it asks about the jacks.
**The car itself** (the wing pinned at -3 when it is built, `tune.js`) is Echo's: asked of the chair.
**Not known:** what one step less downforce costs in the bends: the speeds were read from a lap at -4. At 0.7 there is room; read it before 0.85.
**Wrong if** at -3 it goes long on a jump where a shorter hold would have been enough; or the nose is more than 3 degrees off the slope at the touch.
SOURCES: C:/Consonance/t180-ai-driver ca32833 driver/real/air_try.js · exo_memory/loop/packet_d994_jump_2026-12-30.md
