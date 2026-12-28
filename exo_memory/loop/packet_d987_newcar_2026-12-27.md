# Packet D987, our driver on the car he drives now: pane B: ASSETTO

LAP: D765 — our driver behind the new car's own door (graph D987)
INQUIRY: our own driver, steps 1 and 2 of its plan; small finds go on the one-inquiry list, nobody is rung for them
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Echo alone opens the game and runs everybody's orders; Bravo the driver on the new car; Oscar the old car against the new, measured; Papa the other three tracks and the field; Harmonia the landing

## His words
- 27 December, 19:01: "feel free to keep going on the ai driver till like 10:30pm. You can open and use assetto, and any t-180 track. But rememebr, use Thunderhead, centrifuge has no jumps but is a long track and if they can do that consistently at a fast pace they will be good af, hazen loop is long af too and has many jumps to get right, sakura speedway another track with a jump but would be good to test it on."
- 18:39: "i think we need to plan to just figure out the differences between the ai driver on the old version of the t-180s vs now"
- 18:30: "we still havent tested multiple at once, we should do like up to 10 at once to see"

READ FIRST: `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_our_driver_2026-12-27.md`, whole: its table, its failed attempts and its last section bind you. Then `C:/Users/nname/Desktop/lighthouse/exo_memory/research/t180_v013_against_the_builder_2026-12-25/05_our_ai_driver.md` sections 2 to 4, `C:/Users/nname/Desktop/lighthouse/exo_memory/research/t180_v013_against_the_builder_2026-12-25/04_opponent_upstream.md` section 1, `C:/Users/nname/Desktop/lighthouse/exo_memory/research/t180_v013_against_the_builder_2026-12-25/01_physics_code.md` section 4. Name in the hand-back what you opened.

## Known
- The new car's `script.lua` asks an opponent module for gas, brake, steer, throttle and afterburner, and then lets it push the car. The old patch cannot be carried over; a module behind that door can be written.
- For a car the game drives, the jump jacks no longer run and the roll in the air follows the game's steering, not ours. Both have to be given back to it in our copy.
- car11's physics is the nearest to the new car's: the shared files differ in five. car21's know-how goes on top. Read, not driven.
- The engine's peak is 432 Nm, it was 820; the jack's push grows with the charge.
- The car he drives is `G:/SteamLibrary/steamapps/common/assettocorsa/content/cars/ohyeah2389_t180_mach6`: read only. Classic is the setup ours is made after, the stabilizer at -5.

## What must come out
1. **A car folder of our own** from the 0.13.0 car, built by a script, with our driver as a module behind the door. As few of the author's lines changed as will do, each one named.
2. **It laps Thunderhead.** First at a pace it can hold; the jump met with the driver as it is. Your first order goes in the queue as soon as the car leaves the pits, not when it is good.
3. **What the driver leaned on and no longer has,** seen in the run: each thing in a row with what it did to the lap.
4. **Then the same car on the other three tracks,** with Papa's lines, unchanged.
Do not tune the jump: the jump that works itself out is the next piece, and it waits for Oscar's table.
**Wrong if** a number was set by feel, or a night went by without the new car on the track.

## The game, for all four
- Open from now until **22:30 tonight**. The last run is started so that it is over by 22:20; by 22:30 the game is closed and his settings are as they were. One acs.exe at a time, and only Echo starts it.
- **A run is ordered by a folder in `Z:/consonance/e-d987/queue`,** named `<letter>-<number>-<what>`: the car folder or folders, the track and its layout, laps, a limit of at most 8 minutes, what is to be recorded, and the one thing the run is to show. `order.json` is written last, under another name first and then renamed. The answer lies under the same name in `Z:/consonance/e-d987/runs`, with `done.json` last. Wait for it with a watcher that ends by itself at 22:40, and work on meanwhile.
- **Nothing of his is written:** no car, track, tune, save or setting of his, and never a folder with `_d1` in its name. Ours lie in folders with names of our own, and Echo takes them out again at the end.
- No number set by hand for one track. What helps one track is run on the others.
- The four tracks' names stay out of the driver's repository and its commits: labels there. The car author's files are never committed: a build script with its edits is, as before.

## How to work
- **Yours:** `driver/new13/` and its rows in `driver/README.md` and `driver/CARS.md`.
- Code: a new checkout, `git -C C:/Consonance/t180-ai-driver worktree add C:/consonance-scratch/b-d987 -b b-d987-newcar 754fbe661` (small). Records: `C:/consonance-scratch/b-d808-learn-rec`, clean: `git switch -c b-d987-rec 764335f22`; your older branches stay as they are.
- Cars built, recordings, films and evidence: `Z:/consonance/b-d987`. C: has 49 GB left.
- Look once, at what he would see or at the number the run was for. No test is ordered.
- No `rm` or `Remove-Item` by a variable, a glob or a loop's path: a full literal path only.
- Heavy runs go through `C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js`, BelowNormal. Charlie joins D985 and Alpha writes D984's world beside you: leave their checkouts alone. In a timing hold no shell runs.
- Install nothing, push nothing: Harmonia does. You may refuse or change this brief: say why, with what you saw.
- Aim: the first order in the queue within 50 minutes; done when it laps, or by 22:30 with what it does.

## Hand-back
`exo_memory/handback/p-d987-newcar-B_2026-12-27.md` in `C:/consonance-scratch/b-d808-learn-rec`, headed ASSETTO, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED` first, alone on its line; then `BRIEF: held`, or `BRIEF: wrong: <what, and the path that shows it>`; what it does on each track (laps, times, jumps met and landed); the lines of the author's that had to change; what it leaned on; branch and commit; what is weakest; the MAP.md line for any source file added or removed.

BASE: C:/consonance-scratch/b-d987 754fbe6619d54c45b8934b7cdb64f02a59dcf4c8
BASE: C:/consonance-scratch/b-d808-learn-rec 764335f22d1cfbeafab0642285edebc85c7f3d53
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_our_driver_2026-12-27.md · C:/Users/nname/Desktop/lighthouse/exo_memory/research/t180_v013_against_the_builder_2026-12-25/05_our_ai_driver.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-l311-gears-B_2026-12-09.md
NEXT: B hand_on exo_memory/handback/p-d987-newcar-B_2026-12-27.md when the new car has driven with our driver, however far, and the rows are written
