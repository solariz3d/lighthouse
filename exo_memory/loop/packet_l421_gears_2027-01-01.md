# Packet L421, the keeper's find: it coasts out of its power: pane E: ASSETTO

LAP: L421 — gears and foot as he uses them, in the game and in practice alike (graph L421, added 05:13)
INQUIRY: a driver for the real T-180, on any track, that is one thing and gets better by practising; small finds go on its list
TIER: prove it (stored data) — seen at once: no; cheap to undo: no
SPLIT: Echo this; Alpha is at the swing at 7,360; Charlie climbs two chains; Bravo builds the chain for the desktop; Harmonia lands once at the end; Oscar and Papa rest

The stored data is his: his game's folders are the same after every drive.

## His words
- 1 January, 05:07, to you, watching your drives: "hey keeper here, its like the car is upshifting and coasting above its power band at all times"
- and about 05:08: "crashed at the same spot too"
- **05:28, to you, after the first drive with his way of changing down:** "it is a lot better for reving higher, but still needs to like, just about hit redline before upshifting, and then properly rev matching to downshift fast in hard braking, could look up revmatching" (this widens the piece: both belong to it, one more drive in the game is yours for them)
- 31 December, 21:38: "it still seems like not reving of turbining overriding enough in the straights"

READ FIRST:
- your own figures, as you put them right at 05:11 (`the_gears.txt` beside your page): changes UP as often as he, 16 or 17 for his 15, at 9,145 revs for his 9,114 (the 34 was each one counted twice); changes DOWN 0.38 to 0.47 s late, at 5,764 to 6,183 revs, he 0.02 s and 6,917; under 7,000 revs 22 to 28 % of the time, he 6; part gas without brake 30 to 35 %, he 7
- the cause as you read it, not tried: `driver/real/t180_feet.lua`:324 waits 0.25 s of firm stand before a change down, practice (`place/src/lib.rs`:106) does not
- Charlie's "BRINK L421, for ALPHA" of 05:12: where the game's car and practice's part before the fall
- research: `exo_memory/research/t180_one_brain_2026-12-31/8.md`, line 64, and `9.md`, lines 47 to 49: the gears are an old rule, a crutch with an end date; `3.md`, line 71: each change takes the push away for 0.2 s, and he brakes to make room for the lower gear
- the code: `driver/brain/place/src/gears.rs` and where `place/src/lib.rs` asks it; `shift` in `driver/brain/seat/`

## Why
He saw it in one look and your figures bear him out. He said the same of the straights the night before. Two things are in it, and they have different owners: the GEARS are our rule, in the game and in practice, and no practice can mend them; the PART GAS is the network's own foot. Every second in the wrong gear or on half gas is pace left lying, on every straight of every track.

## What must come out
1. **Where the engine makes its power, and where he and ours are in it:** revs at each change up and down by gear, gas and speed; how many changes; how long below the band, how long over it. His laps of all three tracks, ours of tonight. Does ours go up and down again within a second or two, and what makes it?
2. **What it costs:** metres and seconds on the straights beside him, gears and foot apart.
3. **His way of changing as the rule,** read from his laps, the same in the seat and in practice, no place and no track in it. Check in practice that our drivers lose no more cars with it, and whether they are quicker.
4. **One drive in the game with the new rule and nothing else new,** `n_big1-2`, Thunderhead, hotlap spawn, beside tonight's drive of the same version: revs, changes, rows 1,500 to 5,190. He is told in one line, not asked; never while an `acs.exe` of his is open.
5. **The foot, one paragraph, no mend:** where it holds part gas and he does not, and is it in the lessons, the copy or the practice?
6. **"GEARS L421:" on the board by about 06:05,** with the commit, or that there is none and why. Later than 06:15 the parcel goes with the old rule.

**Wrong if** the new rule loses more cars in practice, or rows 1,500 to 5,190 are slower in the game.
**Stop** if his folders do not come back the same: board and `raise_pull`.

## How to work
In `C:/consonance-scratch/e-l420`, branch `e-l421`, and `C:/consonance-scratch/e-l405-rec`, branch `e-l421-rec`; all else in `C:/consonance-scratch/e-l421-out`. Yours to write: `driver/brain/seat/`, `driver/real/`, and in `driver/brain/place/` only `src/gears.rs` and the lines of `src/lib.rs` that ask it; the rest of `place/` is Alpha's tonight, so bring in a-l421 (29bfaca) first and say on the board which lines you touch. Bravo is in `driver/brain/net/` and `driver/brain/exam/`.
4 of 32 threads, low priority, memory never under 8 GB free, small runs, under `C:/Consonance/lighthouse/consonance/tools/heavy-run.js`. Charlie's chains stand still while the game is open, so open it once, for the one drive, and say GAME OPEN and GAME CLOSED. `log.txt` masked before it goes into any record; no picture of a real track and no built car in any repository. Commit by named paths, push nothing. In the driver's repository: no lap id, no room path, no word of his.
You may refuse or change any of this: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-l421-gears-E_2027-01-01.md`, headed ASSETTO, first block at most 15 lines: `VERDICT:` first (GREEN: the branch can be merged; what missed is taken out and named), his band and ours, before and after; README and CHANGELOG lines if anything went in; both BASE lines; `## MAP.md lines for Harmonia`, only for files new since 9ad37f6.

BASE: C:/consonance-scratch/e-l420 9ad37f6ec61b8518056d91929e20d5e18e518228
BASE: C:/consonance-scratch/e-l405-rec ae42ac069376eaca6a6e3a22523662c00e614874
SOURCES: C:/Consonance/lighthouse/exo_memory/research/t180_one_brain_2026-12-31/8.md · C:/Consonance/lighthouse/exo_memory/research/t180_one_brain_2026-12-31/9.md · `git grep gear a-l421` in C:/consonance-scratch/a-l420
NEXT: E hand_on exo_memory/handback/p-l421-gears-E_2027-01-01.md when the rule has driven once in the game, or it is known why it should not
