# Packet D987, the old car against the new, in numbers: pane O: ASSETTO

LAP: D765 — the table of the old car against the new (graph D987)
INQUIRY: our own driver, steps 1 and 2 of its plan; small finds go on the one-inquiry list, nobody is rung for them
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: Echo alone opens the game and runs everybody's orders; Bravo the driver on the new car; Oscar the old car against the new, measured; Papa the other three tracks and the field; Harmonia the landing

## His words
- 27 December, 19:01: "feel free to keep going on the ai driver till like 10:30pm. You can open and use assetto, and any t-180 track. But rememebr, use Thunderhead, centrifuge has no jumps but is a long track and if they can do that consistently at a fast pace they will be good af, hazen loop is long af too and has many jumps to get right, sakura speedway another track with a jump but would be good to test it on."
- 18:39: "i think we need to plan to just figure out the differences between the ai driver on the old version of the t-180s vs now"
- 18:30: "we still havent tested multiple at once, we should do like up to 10 at once to see"

READ FIRST: `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_our_driver_2026-12-27.md`, whole: its table, its failed attempts and its last section bind you. Then `C:/Users/nname/Desktop/lighthouse/exo_memory/research/t180_v013_against_the_builder_2026-12-25/01_physics_code.md` section 4, `C:/Users/nname/Desktop/lighthouse/exo_memory/research/t180_v013_against_the_builder_2026-12-25/02_car_numbers.md` section 2, and `C:/Users/nname/Desktop/lighthouse/exo_memory/research/fable_jumpsys_2026-12-07.md`. Name in the hand-back what you opened.

## Known
- The plan's step 1 has the table: speed at the lip, lift for each length of charge, flight with no jack at five speeds, nose for each second of override, bounce at the landing. Already known from reading: the 42 rows in `C:/Users/nname/Desktop/lighthouse/exo_memory/research/t180_v013_against_the_builder_2026-12-25/05_our_ai_driver.md`. They are not read again.
- The builder exports a track for the game by itself; its oval and jump pieces are finished.
- The sum for the nose in the air held on one jump and missed on 46 flights without a jack: 5.7 degrees out, 1.6 m at the landing.

## What must come out
1. **The sums first:** jack and downforce worked out from the two sources, each number written down with its time before the run that checks it.
2. **A plain road** made in our builder: a long run-up, a ramp, a landing, nothing else, in a folder `t180b_` of our own.
3. **A car that only does as it is told,** old and new: up to a set speed, a set charge, a set override, the same again. The old one from car19f's tree, the new one from the 0.13.0 car.
4. **The table,** old and new side by side, each figure from a run in the game; and the three relations the jump needs: **charge to lift, speed to distance at -5, override to nose.** Each with how far it is out, and what range it was seen in.
5. **How slow each jump can still be made** at full jack: the first number the jump asks for.
If the old car does not run any more, its own recordings stand for the old side, and only the new one is driven.
**Wrong if** a figure in the table comes from the source and not from a run without saying so.

## The game, for all four
- Open from now until **22:30 tonight**. The last run is started so that it is over by 22:20; by 22:30 the game is closed and his settings are as they were. One acs.exe at a time, and only Echo starts it.
- **A run is ordered by a folder in `Z:/consonance/e-d987/queue`,** named `<letter>-<number>-<what>`: the car folder or folders, the track and its layout, laps, a limit of at most 8 minutes, what is to be recorded, and the one thing the run is to show. `order.json` is written last, under another name first and then renamed. The answer lies under the same name in `Z:/consonance/e-d987/runs`, with `done.json` last. Wait for it with a watcher that ends by itself at 22:40, and work on meanwhile.
- **Nothing of his is written:** no car, track, tune, save or setting of his, and never a folder with `_d1` in its name. Ours lie in folders with names of our own, and Echo takes them out again at the end.
- No number set by hand for one track. What helps one track is run on the others.
- The four tracks' names stay out of the driver's repository and its commits: labels there. The car author's files are never committed: a build script with its edits is, as before.

## How to work
- **Yours:** `driver/measure/`, and the plain road.
- Code: a new checkout, `git -C C:/Consonance/t180-ai-driver worktree add C:/consonance-scratch/o-d987 -b o-d987-measure 754fbe661` (small). Records: `C:/consonance-scratch/o-d807-stand-rec`, clean: `git switch -c o-d987-rec 764335f22`; your older branches stay as they are.
- Cars built, recordings, films and evidence: `Z:/consonance/o-d987`. C: has 49 GB left.
- Look once, at what he would see or at the number the run was for. No test is ordered.
- No `rm` or `Remove-Item` by a variable, a glob or a loop's path: a full literal path only.
- Heavy runs go through `C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js`, BelowNormal. Charlie joins D985 and Alpha writes D984's world beside you: leave their checkouts alone. In a timing hold no shell runs.
- Install nothing, push nothing: Harmonia does. You may refuse or change this brief: say why, with what you saw.
- Aim: the sums and the road within 40 minutes; the table by 22:00.

## Hand-back
`exo_memory/handback/p-d987-measure-O_2026-12-27.md` in `C:/consonance-scratch/o-d807-stand-rec`, headed ASSETTO, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED` first, alone on its line; then `BRIEF: held`, or `BRIEF: wrong: <what, and the path that shows it>`; the table (up to twelve rows more than the ten lines); the three relations; where a sum was wrong; branch and commit; what is weakest; the MAP.md line for any source file added or removed.

BASE: C:/consonance-scratch/o-d987 754fbe6619d54c45b8934b7cdb64f02a59dcf4c8
BASE: C:/consonance-scratch/o-d807-stand-rec 764335f22d1cfbeafab0642285edebc85c7f3d53
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_our_driver_2026-12-27.md · C:/Users/nname/Desktop/lighthouse/exo_memory/research/t180_v013_against_the_builder_2026-12-25/02_car_numbers.md · C:/Users/nname/Desktop/lighthouse/exo_memory/research/fable_jumpsys_2026-12-07.md
NEXT: O hand_on exo_memory/handback/p-d987-measure-O_2026-12-27.md when the table is filled from runs, or each empty row says why
