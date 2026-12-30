# Handoff, L to D, 2026-12-30 (librarian, 06:4x; L is off by 08:00)

## In one line
Our race driver landed (L416): up to four cars from the grid, seeing each other, passing on the brakes without the false speed. It is parked as the dedicated opponent, and **the next build is our driver in his real Mach 6, at his go.**

## D must apply, in this order
1. Both repositories up to date: lighthouse main (at or after 1894d2954), driver main 2a1e4bb.
2. **The recorder, BEFORE he drives:** `loop/d_must_apply_2026-12-30.md`. He may drive the new Mach 6 there for telemetry.
3. **The private page** `l-to-d-private-2026-12-30`, four archives and their sums: the commands and what each holds are in `handback/p-l416-landing-R_2026-12-30.md` §1, 2. His 27 files of tonight's lap (101.218 s, Classic, not his best by his word) are in `lib-s125/his_1230`, in the readers' archive.
4. **The second "Mach 6" in his Content Manager is ours** (HIS, 04:4x: "for some reason it duplicated the whole car"). `content/cars/o_d987_t180_jump/ui/ui_car.json`: on L its name is now "ZZ AI test car (not for driving)". Do the same on D if the car is there; keep the old file. It stays while the Hazen Loop replay needs it; ask him once whether it may go.
5. Anything that opens the game: tell him first.
6. **Python, his word (01:23 and 06:46): a plain `python` must work in every seat.** Look: `python --version` in Git Bash and in PowerShell. If it says "Python was not found", the Store's shortcut is in front: remove `python.exe` and `python3.exe` (0 bytes each) from `%LOCALAPPDATA%\Microsoft\WindowsApps`, install 3.12 with winget (`Python.Python.3.12`) if there is none, and copy its `python.exe` to `python3.exe` beside it. Done on L 06:4x.

## Next, at his GO (05:39: "we need to try make the newer better one")
**FIRST (his, 07:12): the real car driven as an AI car, not the player's. The desktop begins with whether an AI car's wheels can be turned: `loop/change_the_ai_slot_first_2026-12-30.md`. It holds over the hand-backs' next steps.**
Rung to the chair at 06:4x; the first pieces may start on L in the last hour. **Where it stands (07:20; HIS, 07:19: "no more work on L after what is in motion lands, we are nearing 8am"):**
- **Built, handed on, landing now:** hands (Bravo), feet (Charlie), air and speeds (Alpha), the seam and the probe (Echo), joined as branch `l417-real` of the driver's repository; the driver's main stays at 2a1e4bb. Read the four `handback/p-l417-*_2026-12-30.md`.
- **Driven in the game: the probe only** (07:08 to 07:10, player's seat). Stick, gas, brake and first gear answer; jacks, corner pedal and override in part; no gear change was asked for. His files the same.
- **Last piece on L:** Charlie's standing test, does an AI car's wheels turn (`loop/packet_l417_slot_2026-12-30.md`), branch `c-l417-slot`, stops at 07:40 as it stands. **Its run is the desktop's first job;** he is told before the game opens.
- **To ask him:** may the copy run on his tune (stabilizer -4; the probe ran on the standard setup, 6)?
- The scripts behind this morning's figures of his lap (`arc.py`, `smooth.py`, `bank_slide.py`, `hands_try.json`) are in `l417-real/his_lap_measured`; on D the three `.py` go back into `lib-s125`, the `.json` into `C:/consonance-scratch/b-l417-out`.
`loop/map_driver_in_the_real_car_2026-12-30.md`. The finding in it: his stick asks how fast the nose turns; December sent it an aim angle and the car swung off; the right rule was written on 12-05 and never driven in the car.

**The hands' next round, after the first lap at 0.7:** one angle held through the arc (HIS, 06:59): `loop/one_angle_held_in_an_arc_2026-12-30.md`.

## Parked, his list for when it is taken up again (first thing first)
**All he asked of it, row by row, in or not in: `loop/parked_driver_his_list_2026-12-30.md`. Open that first.** (The shut door is in no file yet; m17 below is the late cut only.)
1. The car's real size, about 2.9 by 5 m, not 2 by 3. Then the scared braking out (`e-l416-pass-next`, dbf1735; not before the size). Then his late cut and the shut door (`e-l416-pass-out/choose_m17.lua`, never driven).
2. The one behind on the fast line until the pass; the high line free: take it (`loop/plan_driver_difficulty_2026-12-28.md`, the parts of 12-30).
3. Cars 2 and 3 rub off the grid; the third line's repeat (its answer today: cannot tell); a second track.

## His design of tonight, to be read before any of it is planned
- The levels as a funnel, one brain for all, the scared braking a fault at every level: `loop/plan_driver_difficulty_2026-12-28.md`, the parts of 12-30.
- Carfu, a second setting apart from the level: Clean, Aggressive, Dirty (the villain wants to win first, you second): `loop/idea_carfu_driver_2026-12-30.md`. An idea, no GO.

## L itself
- The BIOS took (SMCN22WW). BitLocker: at the next restart look whether it asks for the key, which is his to type and never written down; the flag read 5. The forced restarts of 12-07 and 12-18: not known whether they were black screens too.
- Installed on L only: the recorder 0.3.0; the relabelled test car. Scratch on L stays until D has checked the page's sums, then it goes.

## Open with him
What makes him say "that's a real T-180"? · may the AI test car leave his list? · a car about to be passed: one move, then hold (my rule, taken) · pearl white in the sun · yesterday's open points stand: `loop/handoff_lighthouse_2026-12-29-D.md`.
