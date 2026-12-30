# Handoff, L to D, 2026-12-30 (librarian; written whole at 07:3x, after both landings; L is off by 08:00)

## In one line
Our race driver landed and is parked as the opponent (L416, tag `race-driver-1`). The parts for our driver in his real Mach 6 landed too (L417), **no lap driven with them. The desktop begins with one question: do an AI car's wheels turn.**

## Read back by me at 07:26, from origin and the private page
- Lighthouse main 54c1fd46a, and this page after it. All six `*l417*rec` branches are in it.
- Driver: main 2a1e4bb, unmoved; `l417-real` 98f53f4; `c-l417-slot` 421459e, beside it; `a-`, `b-`, `c-`, `e-l417-real`.
- Private page `l-to-d-private-2026-12-30`: six archives, their sums the same as on L. A seventh file, small, came after them: "D must apply" 8.

## D must apply, in this order
1. Both repositories up to date: lighthouse main (at or after 54c1fd46a), driver main 2a1e4bb.
2. **The recorder, BEFORE he drives:** `loop/d_must_apply_2026-12-30.md`. He may drive the new Mach 6 there for telemetry.
3. **The private page** `l-to-d-private-2026-12-30`, six archives and their sums (two new, of L417: `handback/p-l417-landing-R_2026-12-30.md` §2): the commands and what each holds are in `handback/p-l416-landing-R_2026-12-30.md` §1, 2. His 27 files of tonight's lap (101.218 s, Classic, not his best by his word) are in `lib-s125/his_1230`, in the readers' archive.
4. **The second "Mach 6" in his Content Manager is ours** (HIS, 04:4x: "for some reason it duplicated the whole car"). `content/cars/o_d987_t180_jump/ui/ui_car.json`: on L its name is now "ZZ AI test car (not for driving)". Do the same on D if the car is there; keep the old file. It stays while the Hazen Loop replay needs it; ask him once whether it may go.
5. Anything that opens the game: tell him first.
6. **Python, his word (01:23 and 06:46): a plain `python` must work in every seat.** Look: `python --version` in Git Bash and in PowerShell. If it says "Python was not found", the Store's shortcut is in front: remove `python.exe` and `python3.exe` (0 bytes each) from `%LOCALAPPDATA%\Microsoft\WindowsApps`, install 3.12 with winget (`Python.Python.3.12`) if there is none, and copy its `python.exe` to `python3.exe` beside it. Done on L 06:4x.
7. **The push gate can be passed by without a word (Harmonia, 07:28 on L; cause not found, not mended).** Her last push had her hold check on line one and `git push` on line two: it went up with no row in `push-gate.jsonl`. Replayed by her with a scratch log: the two lines give rc 0 and no row; the push alone gives its row. `push-gate.js` itself, fed the two lines, reads them, so the fault is in the wrapper, `gate()` in `~/.claude/settings.json` (PreToolUse). **Until it is mended, on both machines: a push goes ALONE in its command, and its row is looked for after it.** Try D's wrapper the same way, not checked there; then a red test in `consonance/hooks/gate-front.test.js`, then the mend. The same `gate()` also stands in front of the delete gate: try that with two lines too.
8. **Also on the private page, laid by the librarian at 07:4x:** `memories-and-late-L-2026-12-30.tar`, its sum in `l-to-d-lib-2026-12-30.sha256` (not in the six archives' sums file). In it: `memories/`, nine notes of four seats changed since the last ones L sent: compare, never lay over, the `MEMORY.md` ones line by line · `harmonia/pinned_harmonia.patch`, her carry's corrected lines, never committed: hers to apply · `probe_E-46/`, the recorder's file and the replay of Echo's one run, which the archive left out.

## Next, at his GO (05:39: "we need to try make the newer better one")
HIS, 07:12: "i dont want it to drive the players literal car, but as an AI driving the real car, not as the players car, unless we are just doing that for the sake of testing". `loop/change_the_ai_slot_first_2026-12-30.md` holds over the map (`loop/map_driver_in_the_real_car_2026-12-30.md`) and over the builders' own next steps.

1. **Do an AI car's wheels turn?** Charlie's standing test, built, never in the game: three cars on the grid, a minute and a half, nobody drives. The five commands: `handback/p-l417-slot-C_2026-12-30.md`; the two blanks to fill in: `handback/p-l417-landing-R_2026-12-30.md` §2.1. Tell him before the game opens. **A no counts only where the control car moved.** Charlie's page also says what each no leaves.
2. **If yes: our driver in that AI car.** Hands, feet, air and speeds as they are; a new seam; the hands' `ANSWER` measured again there; the missing spring preload needs its own answer. If only the front turns, that is not his car: his to decide.
3. **The player's seat is a test bench only:** Echo's newer probe, straight and stop, a lap at share 0.7, when one of them answers something sooner.
4. **If nothing turns them:** tell him so. The parked driver stays the opponent and is finished by his list below, its engine first: it pulls about 1.5 times his car's.

**What the one run on L said** (Echo's probe, 07:08, player's seat): stick, gas, brake and first gear answer; jacks, corner pedal and override in part; no gear change was asked for. His files the same after it.
**To ask him:** may a copy of the car run on his own tune (stabilizer -4)? The probe ran on the standard setup, 6.
**The scripts of this morning's figures** (`arc.py`, `smooth.py`, `bank_slide.py`, `hands_try.json`): in `t180-his-lap-measured-l417.tar.zst`; the three `.py` go into `lib-s125`, the `.json` into `C:/consonance-scratch/b-l417-out`.

**The hands' next round, after the first lap:** the angle found at turn-in, held, more of it on the flat and less on a bank, the line one arc (HIS, 06:59 to 07:07): `loop/one_angle_held_in_an_arc_2026-12-30.md`.

## Parked, his list for when it is taken up again (first thing first)
**All he asked of it, row by row, in or not in: `loop/parked_driver_his_list_2026-12-30.md`. Open that first.** (The shut door is in no file yet; m17 below is the late cut only.)
1. The car's real size, about 2.9 by 5 m, not 2 by 3. Then the scared braking out (`e-l416-pass-next`, dbf1735; not before the size). Then his late cut and the shut door (`e-l416-pass-out/choose_m17.lua`, never driven).
2. The one behind on the fast line until the pass; the high line free: take it (`loop/plan_driver_difficulty_2026-12-28.md`, the parts of 12-30).
3. Cars 2 and 3 rub off the grid; the third line's repeat (its answer today: cannot tell); a second track.

## His design of tonight, to be read before any of it is planned
- The levels as a funnel, one brain for all, the scared braking a fault at every level; the lower ones turn in too soon or too late, which costs something else on a bank (07:04, 07:05): `loop/plan_driver_difficulty_2026-12-28.md`, the parts of 12-30.
- Carfu, a second setting apart from the level: Clean, Aggressive, Dirty (the villain wants to win first, you second): `loop/idea_carfu_driver_2026-12-30.md`. An idea, no GO.

## L itself
- The BIOS took (SMCN22WW). BitLocker: at the next restart look whether it asks for the key, which is his to type and never written down; the flag read 5. The forced restarts of 12-07 and 12-18: not known whether they were black screens too.
- Installed on L only: the recorder 0.3.0; the relabelled test car. Scratch on L stays until D has checked the page's sums, then it goes.

## Open with him
What makes him say "that's a real T-180"? · may the AI test car leave his list? · a car about to be passed: one move, then hold (my rule, taken) · pearl white in the sun · yesterday's open points stand: `loop/handoff_lighthouse_2026-12-29-D.md`.
