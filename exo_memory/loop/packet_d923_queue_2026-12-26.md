# Packet D923, node queue: pane A: the queue that made everybody wait

LAP: D765 — queue (graph D923)
TIER: prove it (concurrency) — seen at once: no; cheap to undo: yes
SPLIT: Alpha the queue that made everybody wait (D923); Oscar the hub kept through a drive (D914); Charlie the fountains that blink (D922); Bravo the hub sooner still (D921); Papa one finished world for the visit to Assetto (D920); Echo his own protos on their plates (D918); Harmonia the next build

## His words
26 December, 11:28: "stop taking so long, like we have tried to fix this three times, why do we test so much, taking hours, what could take at mos 15 mins". 11:31: "you dont need to stop anything, only except when it would comprimise performance metrics". 25 December: "waiting on tasks, holding up the room and overly testing stops us from working fast and efficient".

## Where it stands
Read today in `consonance/tools/heavy-run.js` and in the seats' logs:
- **A timing shuts the machine before it can run.** The hold file is written first, then it waits until every slot is free. A 4-minute timing (D911) stood in everybody's way from 12:03 to about 12:25, his build among them.
- **No order.** Whoever polls first gets the free slot: Harmonia's finished build lost its two films four times, from 11:32 to 11:51.
- **One run per folder it is started in.** Echo's ten-second pictures waited 50 minutes behind Oscar's 20-minute count, a slot free part of the time (`C:/consonance-scratch/e-d918-out/v2.log`). Yours the same.
- **It gives up after 30 minutes and nobody is told.** Bravo's and Echo's runs were dropped that way.

## What must come out
1. **A timing takes the hold only when it can start at once;** until then it waits in line like the rest and stops nobody. In line it must get its turn in the end.
2. **First come, first served,** and a build or a landing for him goes before all. One word on the command line, Harmonia's only.
3. **Two runs that cannot disturb each other do not wait for each other** because of the folder they were started from. The reason for that rule stays: no two runs in one checkout that one of them writes to. A run says which checkout it works on; the starting folder is only the fallback.
4. **A run under a minute** need not stand behind one of twenty. My lean: a third, small lane for runs that end themselves after 90 s. Yours to judge, by what the card and the memory bear.
5. **Giving up is heard:** a line on the board with whose run it was, or it does not give up at all.
**Wrong if** two runs ever work in one checkout while one writes there; or a timing's figure is taken with another run beside it; or a run waits for ever; or a seat running the older file beside the newer one breaks either.

READ FIRST: exo_memory/research/mutation_testing_at_scale_2026-12-03.md, then exo_memory/loop/change_lift_the_hold_2026-12-26.md, and the header of `heavy-run.js`.

## How to work
- Code: `C:/consonance-scratch/a-d809-shade-rec` (clean): `git switch -c a-d923-queue ad2f307cd3b7ab58f62c062293960f7f2791f395`. Files: `consonance/tools/heavy-run.js`, its test, `consonance/GATES.md`.
- Six seats use the file from their own worktrees while you change it: the lock files' names and fields stay readable for the old one. Say on the board how a seat gets the new one.
- Test first for 1 to 3, with several real processes at once; the existing tests of the file stay green. No test run of the whole suite.
- Start your own runs from your own worktree, not from lighthouse.

- Runs hidden, muted, BelowNormal, through heavy-run. **His builder or his game open stops nothing: runs go on hidden and at low priority; only a frame-time figure and an install wait for it. First thing to see within 15 minutes.** Look for a timing's hold before a run; reading, writing and small tests never wait. No helpers, no new worktree. Push nothing, put nothing on his machine.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d923-queue-A_2026-12-26.md` in `C:/consonance-scratch/a-d805-join-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/a-d809-shade-rec ad2f307cd3b7ab58f62c062293960f7f2791f395

BASE: C:/consonance-scratch/a-d809-shade-rec ad2f307cd3b7ab58f62c062293960f7f2791f395
SOURCES: exo_memory/loop/change_lift_the_hold_2026-12-26.md, C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js
NEXT: A hand_on exo_memory/handback/p-d923-queue-A_2026-12-26.md when the three waits of today cannot happen again and the tests show it
