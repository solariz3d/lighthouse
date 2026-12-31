# The override: longer, and planned for (librarian, L, 2026-12-31 01:28). Goes with `change_l418_flat_or_full_brake_2026-12-31.md`

HIS, 01:26: "maybe the new mach6 is too slow without the turbine ooverride being used more, ohyeah said the cars engines were giga nerfed, but the turbine is more powerful"

## Seen (foot flat, nose under 12 degrees, kilometres an hour gained in a second; middle of the moments)
| km/h | he, gas alone | he, with override | ours on Thunderhead | ours on Sakura |
|---|---|---|---|---|
| 250 to 350 | 41 | 72 | 30, 69 | 44, 73 |
| 350 to 450 | 31 | 54 | 27, 49 | 15, 60 |
Ours are few moments each (6 to 39). So the override is worth nearly as much again as the engine, or more.
- **The heat has room:** core 470 K on Thunderhead and 594 on Sakura at the hottest, let go at 1740; frame 307 and 342 of 960.
- He holds it 14 times, middle 1.24 s, longest 7.0. Ours 47 times, middle 0.61, longest 2.0. The time on is alike (0.26 and 0.23): ours is chopped up.
- **The table already counts on it always** for a thrown car (`speeds.js`:264, `car.holds ? 1`). The foot presses only where the gas alone falls short of the table by `WORTH` within `ROOM_S` (`t180_feet.lua`:366, "the gas is enough"). So the two do not agree.

## Wanted
1. **With the two-state foot: flat and the nose near its way means the override is on,** until the brake or the throw. Not "is the gas enough".
2. His rule stands: nose as straight as can be (his 12:28 and 12:31 of 12-30, `loop/turbine_override_his_way_2026-12-30.md`). Fewer, longer holds; heat limits as they are.
3. The brake point moves back with the higher speed: the table has it, if the foot really presses.
**Wrong if** held longer it runs hot within three laps, pushes the nose wide in the bends, or the stretch takes no less time.
Not checked: what the car's author changed in the engine; that is his report of the author's word.
