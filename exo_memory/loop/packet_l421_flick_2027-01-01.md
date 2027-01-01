# Packet L421, the flick: into the zone, back straight, and again: pane E: ASSETTO

LAP: L421 — his nose comes back nearly twice as quickly as ours (graph L421, added 06:40)
INQUIRY: a driver for the real T-180, on any track, that is one thing and gets better by practising; small finds go on its list
TIER: prove it (stored data) — seen at once: no; cheap to undo: no
SPLIT: Echo this; Alpha finds why practice brings home fast cars the game loses; Charlie ends his practice runs, then practises with what you and Alpha find; Bravo reads the game's seat against practice's; Harmonia lands once at the end; Oscar and Papa rest

The stored data is his: his game's folders, his recordings and tunes are read only and the same after every drive.

## His words
- 1 January, 06:33, to you, watching: "keeps falling at its fav spot, but the RPMs are def doing better, a lot of the 90 degree turns can be taken hella faster, but the angle needs to flick into the zone, and then flick back straightened out and repeat."
- 05:46: "it needs to correct the angle differntly the higher the speed, but the powering down fully is what gives more grip to stay on the track, not reving high enough or letting off is what kills it lots"

READ FIRST:
- your own line of 06:33 on the board and `C:/consonance-scratch/e-l421-out/wheels/flick.cjs`: top 41 / 37 degrees, out 59 / 39 degrees a second, near the top 0.42 / 0.55 s, back 48 / 27, least speed 290 / 234 km/h
- the seat: `driver/brain/seat/`, `driver/real/t180_hands.lua`, `driver/real/t180_feet.lua`; the practice side: `driver/brain/place/src/`
- research: `exo_memory/research/t180_one_brain_2026-12-31/9.md` and `exo_memory/research/practice_itself_2027-01-01/9.md`

## Why
56 km/h at the slowest point of a bend, 21 to 24 bends: that is the better part of the 12 seconds between his lap and ours, and it is on every road and not at one place. He has told us how it is done.

## What must come out
1. **His hands and feet through a flick beside ours, second by second:** steering (how far, how quickly, and the counter-steer that brings it back), gas, button, brake, jacks. When does he begin the way back, seen from the bend's middle and from the nose?
2. **What makes ours slow, each ruled in or out with a number:**
   - the seat: a limit, a smoothing or a delay on the steering, on either side of the seam;
   - the car: with his own presses, does practice's car throw its nose out and back as quickly as his did? If not, by how much;
   - the network: does it ask for less, or later? A copy of many of his passes at once gives their middle, and a middle is slow;
   - the speed: is it slow because it arrives slowly?
3. **The mend or the lesson.** If it is the seat, mend it on branch `e-l421` and show the figures again. If it is the car, one line to Alpha on the board. If it is the network, say what Charlie's practice has to do differently so that it learns it, on every road alike. No rule for a place, no flick written into the seat by hand: the driver has to do it itself.
4. **One ruler for all:** a small program that gives these five figures for any drive, in the game or in practice, with the command on your page. Charlie judges by it.
5. **"FLICK L421:" on the board by about 07:15,** the cause first.

**Wrong if** at the same speed and the same bends ours flicks as quickly as he does: then the quickness comes from arriving fast, and arriving fast is the lesson.
**Stop** if his folders do not come back the same: board and `raise_pull`.

## How to work
In `C:/consonance-scratch/e-l420`, branch `e-l421`, and `C:/consonance-scratch/e-l405-rec`, branch `e-l421-rec`; all else in `C:/consonance-scratch/e-l421-out`. Yours to write: `driver/brain/seat/`, `driver/real/`.
It is reading, for the most part: keep the game shut unless the seat was mended, for Charlie's and Alpha's runs stand still while it is open and the machine runs short of memory. If you drive: one drive of two timed laps, told in one line, never while an `acs.exe` of his is open. 4 threads, low priority, memory never under 8 GB free. `log.txt` masked; no picture of a real track and no built car in any repository. Commit by named paths, push nothing. In the driver's repository: no lap id, no room path, no word of his.
You may refuse or change any of this: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-l421-flick-E_2027-01-01.md`, headed ASSETTO, first block at most 15 lines: `VERDICT:` first (GREEN: the branch can be merged; what missed is taken out and named), the cause, the figures, what practice has to change, the ruler's command; both BASE lines; `## MAP.md lines for Harmonia`, only for files new since 9ad37f6.

BASE: C:/consonance-scratch/e-l420 9ad37f6ec61b8518056d91929e20d5e18e518228
BASE: C:/consonance-scratch/e-l405-rec ae42ac069376eaca6a6e3a22523662c00e614874
SOURCES: C:/Consonance/data/board.jsonl · `node $S/scratchpad/new.js 3` · C:/Consonance/lighthouse/exo_memory/loop/packet_l421_learn_2027-01-01.md
NEXT: E hand_on exo_memory/handback/p-l421-flick-E_2027-01-01.md when the cause of the slow way back is known and the ruler stands
