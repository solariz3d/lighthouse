# Packet D775, node halves: pane B: the new hitches in flight, found by halving

LAP: D775 — halves: which of four merged pieces makes the new 50 to 71 ms frames, and main without them. This goes before anything else you hold
TIER: prove it by flight (it goes to main and is installed) — seen at once: yes; cheap to undo: yes
SPLIT: alone with the machine for the flights. The others work on branches and run nothing in your holds. The authors (list, patch: C; lines: E; step: O) answer on the board.

**Second registration, 18:30: the same work, go on where you are.** You found it: the wild plants' one shader (ef9b44e, in `opening`), none of the four I suspected. Your list now holds its file. The author who reads the mend is O. The other pieces and the rest of `opening` stay as they are.

## His words
12-23 13:16: "it runs smoother in the hub for sure. but lags when i noclip around, even tho players cant do that, i still want it to be smooth" (`exo_memory/loop/start_hub_pack_1_2026-12-23-D.md`, "Added 13:16"). 04:14: "what is taking so long btw, over relying on tests again there is no way?"

## What was measured (Harmonia, one light, machine alone; `C:/consonance-scratch/r-d765b/flight-pair.log`)
| | frames over 50 ms, pass 1 / 2 | longest, pass 1 / 2 |
|---|---|---|
| before, 200fe70f9 | 15 / 0 | 8272 / 31.8 ms |
| merged, ac34baad3 (installed here) | 21 / 15 | 216 / 71 ms |
The second pass's fifteen are 54 to 71 ms, by the solar tower, the base and the grandstand, inside the frame's own script. Two more rounds at the live clock: 19 and 15, then 20 and 11.
Your seat's trial of near, opening and plants had one such frame; that leaves `list`, `lines`, `step`, `patch` as suspects. That is an inference, not a flight.

## What must come out
1. **The guilty piece, by halving, not by guessing.** Fly main without `step` and `patch`; fly main without `list` and `lines`; then the guilty pair one by one. Same light, alone, your own command (`C:/consonance-scratch/b-d765-out/flights.sh`). If neither half is clean, or both are, say so and look at the other three merges.
2. **A branch that can go on main:** second pass no frame over 50 ms, longest no worse than 31.8 ms; the first pass keeps its gain (longest about 0.2 s); pictures the same.
   - If the cause is plain and the mend small, mend it there; the piece's author reads the mend on the board.
   - If not, take the piece out. None of the four cured the freezes. Its author puts it back mended, on a branch of their own, later.
   - No more than an hour from the known piece to one or the other.
3. **Harmonia's bench cure,** `C:/consonance-scratch/r-d765b/keep/bench-cure.patch` (the picture bench draws twice in one beat): read it and say yes or no in the hand-back. Harmonia lands it.
**Wrong if** the hitches come back on a second flight of the branch you hand on.

The merges on main: list 7d7ee65, plants fda9939, patch 5fcc9ba, lines 8827613, near 1720297, step 68db707, opening 9bb0ede. Later ones may stand on earlier ones (`plants` on `list` in `kit/green.js`, `opening` on `step` in `loop.js` and `world.js`): building the halves up from 200fe70f9 may be cleaner than taking them out.

## Yours
The files of the four pieces: `app/home/world/kit/*.js`, `kit/README.md`, `themes/og.js`, `areas/index.js`, `areas/lines/*.js`, `areas/nuclear/index.js`, `areas/plan.js`, `loop.js`, `world.js`, and their tests as those merges changed them; `app/home/world/hub/garden_wild.js`, `app/home/world/hub/garden_wild_grow.js` if the mend needs it. Your changelog line goes on the branch: `CHANGELOG.md`, and `MAP.md` if a file is new.
The gate runs, by these names: `app/test/world-loop.test.js`, `app/test/hub-areas.test.js`, `app/test/hub-power.test.js`, `app/test/hub-opening.test.js`, `app/test/hub-wild.test.js`. Run them before you hand on. If taking a piece out changes one of them, say which rows went and why.

## How to work
- Code: worktree `C:/consonance-scratch/b-d775-halves`, branch of that name, from `C:/Users/nname/Downloads/t180-fresh` at e25878b (main). That checkout itself is never built in. Trials in detached worktrees of your own; remove them after. The hand-back in `C:/consonance-scratch/b-d775-halves-rec`, from `C:/Users/nname/Desktop/lighthouse` at 9548ba270. Named paths; all committed or removed before you hand on; logs in `C:/consonance-scratch/b-d775-out/`.
- The flights go through heavy-run with `--exclusive --timing`: `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. A board line when the hold begins and when it ends; let go of it while you read or write. No run over 6 minutes without its own end.
- No browser and no frame time while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; close none of them. Headless, muted, `zz-headless-test`.
- The repository is public: no lap ids, room paths or his words in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d775-halves-B_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; a table of every flight (what was in, both passes: frames over 50 ms and longest); the guilty piece; mended or taken out; what its author has to do; what is weakest; `## MAP.md lines for Harmonia` for each new file, and the changelog line. Its first block at most 15 lines, the whole at most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/b-d775-halves e25878b10877f8fcfb15df4adebf17ca620fa85b

BASE: C:/consonance-scratch/b-d775-halves e25878b10877f8fcfb15df4adebf17ca620fa85b
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d765_hitches_and_d774_2026-12-23.md; C:/consonance-scratch/r-d765b/flight-pair.log; C:/consonance-scratch/b-d765-out/flights.sh; C:/consonance-scratch/r-d765b/keep/bench-cure.patch
LEADS: exo_memory/loop/leads_d765_hitches_2026-12-23.md, after your own read: exo_memory/loop/read_d775_halves_2026-12-23.md
NEXT: B hand_on exo_memory/handback/p-d775-halves-B_2026-12-23.md when a branch flies its second pass under the bar
