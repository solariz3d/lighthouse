# Packet L421, why our wheels spin where his do not: pane E: ASSETTO

LAP: L421 — our driven wheels run ahead of the road with the foot flat, his less so (graph L421, added 06:15)
INQUIRY: a driver for the real T-180, on any track, that is one thing and gets better by practising; small finds go on its list
TIER: prove it (stored data) — seen at once: no; cheap to undo: no
SPLIT: Echo this; Charlie practises the driver in the new car; Alpha mends the light foot in a fast slide; Bravo reads the game's seat against practice's; Harmonia lands once at the end; Oscar and Papa rest

The stored data is his: his game's folders, his cars, tunes and settings are read only and the same after every drive.

## His words
- 1 January, 05:07, to you: "hey keeper here, its like the car is upshifting and coasting above its power band at all times"
- 06:04, as you posted it: "still shifts up way too soon in the one im watching like it hasnt improve"
- 06:07: "still is upshifting too soon bro"
- 31 December, 21:38: "it still seems like not reving of turbining overriding enough in the straights"

READ FIRST:
- your own CORRECTION of 06:09 on the board: 1st some 5 to 6 %, 2nd 2 to 3 % ahead of the road; he leaves 1st at 212 to 221 km/h, 2nd at 298 to 312, 3rd at 362 to 369; ours 202, 296, 359
- Alpha's "REVS L421: ready", 06:10: at 200 to 205 km/h in 1st his car pushes 15.9 at 8,731 revs, ours 11.7 at 9,107; the next gear is the stronger one from about 210, 303, 362 in his car and from about 203, 295, 358 in ours, so holding ours to his speeds costs push for as long as our wheels run ahead
- `driver/real/tune.js` and `tune_check.js`: what of his tune our car carries
- research: `exo_memory/research/t180_one_brain_2026-12-31/9.md`

## Why
He has heard it five times tonight, and each answer went one layer deeper: the revs at the change, the hold, the road speed, and now the wheels. 4 m/s2 of push are lost in first gear. A gear rule can hide that, it cannot give it back.

## What must come out
1. **How far the driven wheels run ahead of the road, his and ours, by gear, speed, foot, button, nose and weight on the wheels.** Like with like: same nose, same speed. Front and rear apart, if all four are driven.
2. **What makes the difference.** Each of these ruled in or out with a number: the tune (wings, pressures, tyre kind, differential, height), the game's own helps (traction help on or off in his drives and in ours), weight of fuel, tyre warmth, the jacks' load, the nose standing further out, the foot going down at once where his comes on by degrees.
3. **The mend, where it belongs:** the car made as his is, or the foot held to what the wheels will carry. No number for a place.
4. **With the wheels mended, does the upshift come at his road speeds by itself, by the revs alone?** Then the rule by road speed can go again.
5. **One drive of two timed laps of n_big1-2 in the game with it,** as a hotlap, nothing else new: revs, road speeds at each change, rows 1,500 to 5,190, round or not. He is told in one line, not asked; never while an `acs.exe` of his is open.
6. **"WHEELS L421:" on the board by about 07:10,** and a line for Charlie and Alpha if practice's wheels need the same.

**Wrong if** at the same speed, gear, nose and foot his wheels run ahead as far as ours: then it is how he drives and not the car, and the foot is the lesson.
**Stop** if his folders do not come back the same: board and `raise_pull`.

## How to work
In `C:/consonance-scratch/e-l420`, branch `e-l421`, and `C:/consonance-scratch/e-l405-rec`, branch `e-l421-rec`; all else in `C:/consonance-scratch/e-l421-out`. Yours to write: `driver/brain/seat/`, `driver/real/`.
Most of this is reading records: keep the game shut until there is a mend to drive, because Charlie's practice and Alpha's checks stand still while it is open. Say GAME OPEN and GAME CLOSED. Memory: the machine ran low at 06:09, so never under 8 GB free before the game is opened. `log.txt` masked before it goes into any record; no picture of a real track and no built car in any repository. Commit by named paths, push nothing. In the driver's repository: no lap id, no room path, no word of his.
You may refuse or change any of this: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-l421-wheels-E_2027-01-01.md`, headed ASSETTO, first block at most 15 lines: `VERDICT:` first (GREEN: the branch can be merged; what missed is taken out and named), his wheels and ours, the cause, before and after; both BASE lines; `## MAP.md lines for Harmonia`, only for files new since 9ad37f6.

BASE: C:/consonance-scratch/e-l420 9ad37f6ec61b8518056d91929e20d5e18e518228
BASE: C:/consonance-scratch/e-l405-rec ae42ac069376eaca6a6e3a22523662c00e614874
SOURCES: C:/Consonance/data/board.jsonl · `node $S/scratchpad/new.js 2` · `ls driver/real harness/tools` in C:/consonance-scratch/e-l420
NEXT: E hand_on exo_memory/handback/p-l421-wheels-E_2027-01-01.md when the cause is found and has driven once, or it is known that it is his foot
