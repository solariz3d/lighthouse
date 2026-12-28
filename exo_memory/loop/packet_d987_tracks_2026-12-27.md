# Packet D987, the other three tracks, and ten that do not drive like one: pane P: ASSETTO

LAP: D765 — lines for the other tracks, and the field (graph D987)
INQUIRY: our own driver, steps 1 and 2 of its plan; small finds go on the one-inquiry list, nobody is rung for them
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Echo alone opens the game and runs everybody's orders; Bravo the driver on the new car; Oscar the old car against the new, measured; Papa the other three tracks and the field; Harmonia the landing

## His words
- 27 December, 19:01: "feel free to keep going on the ai driver till like 10:30pm. You can open and use assetto, and any t-180 track. But rememebr, use Thunderhead, centrifuge has no jumps but is a long track and if they can do that consistently at a fast pace they will be good af, hazen loop is long af too and has many jumps to get right, sakura speedway another track with a jump but would be good to test it on."
- 18:39: "i think we need to plan to just figure out the differences between the ai driver on the old version of the t-180s vs now"
- 18:30: "we still havent tested multiple at once, we should do like up to 10 at once to see"

READ FIRST: `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_our_driver_2026-12-27.md`, whole: its table, its failed attempts and its last section bind you. Then `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d706-field-C_2026-12-07.md` whole, and in the driver's checkout how car21's `data/t180_profile.lua` was made (`driver/README.md`, `driver/CARS.md`). Name in the hand-back what you opened.

## Known
- The three tracks lie in the game: `G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/` `centrifuge`, `hazenloop`, `sakura_speedway`. Read only.
- car21 drives by a line and speed table made for Thunderhead. His order of 6 December: a car that sees the road by itself, no training for a track.
- A line of its own for each car is built and tested and was never merged: branch `c-d697-drift`, 30fd82a59. The rule for a car ahead is written in the field paper and not built.
- The pace file lies in the car's folder and so sets every car of that folder.

## What must come out
1. **A line and speeds for each of the three,** made by one tool from the road itself, the same settings for all, and for Thunderhead too, to hold against the one that is known to work. Your first order in the queue is car21 on Centrifuge: lap after lap, the same and fast.
2. **Then the other two,** with car21 as it is: how far it comes, and which jump stops it. Each jump with its number, its gap and the speed it was met at.
3. **Ten cars, each its own:** the seeded line on car21, pace by the level each car is given, no file for one car. Echo first runs ten of the plain car21; yours goes after it, so that the two can be held side by side.
4. **How many pit places each track has.**
The rule for a car ahead is not built tonight, unless the ten show that nothing else can be seen without it: then say so.
**Wrong if** one of the tracks has a setting the others do not.

## The game, for all four
- Open from now until **22:30 tonight**. The last run is started so that it is over by 22:20; by 22:30 the game is closed and his settings are as they were. One acs.exe at a time, and only Echo starts it.
- **A run is ordered by a folder in `Z:/consonance/e-d987/queue`,** named `<letter>-<number>-<what>`: the car folder or folders, the track and its layout, laps, a limit of at most 8 minutes, what is to be recorded, and the one thing the run is to show. `order.json` is written last, under another name first and then renamed. The answer lies under the same name in `Z:/consonance/e-d987/runs`, with `done.json` last. Wait for it with a watcher that ends by itself at 22:40, and work on meanwhile.
- **Nothing of his is written:** no car, track, tune, save or setting of his, and never a folder with `_d1` in its name. Ours lie in folders with names of our own, and Echo takes them out again at the end.
- No number set by hand for one track. What helps one track is run on the others.
- The four tracks' names stay out of the driver's repository and its commits: labels there. The car author's files are never committed: a build script with its edits is, as before.

## How to work
- **Yours:** `driver/lines/` and `driver/field/`.
- Code: a new checkout, `git -C C:/Consonance/t180-ai-driver worktree add C:/consonance-scratch/p-d987 -b p-d987-tracks 754fbe661` (small). Records: `C:/consonance-scratch/p-d769-small-rec`, clean: `git switch -c p-d987-rec 764335f22`; your older branches stay as they are.
- Cars built, recordings, films and evidence: `Z:/consonance/p-d987`. C: has 49 GB left.
- Look once, at what he would see or at the number the run was for. No test is ordered.
- No `rm` or `Remove-Item` by a variable, a glob or a loop's path: a full literal path only.
- Heavy runs go through `C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js`, BelowNormal. Charlie joins D985 and Alpha writes D984's world beside you: leave their checkouts alone. In a timing hold no shell runs.
- Install nothing, push nothing: Harmonia does. You may refuse or change this brief: say why, with what you saw.
- Aim: Centrifuge in the queue within 40 minutes; all three met and the ten driven by 22:15.

## Hand-back
`exo_memory/handback/p-d987-tracks-P_2026-12-27.md` in `C:/consonance-scratch/p-d769-small-rec`, headed ASSETTO, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED` first, alone on its line; then `BRIEF: held`, or `BRIEF: wrong: <what, and the path that shows it>`; each track in a row (laps, times and how far apart they are, jumps met and landed); the ten beside the plain ten; the pit places; branch and commit; what is weakest; the MAP.md line for any source file added or removed.

BASE: C:/consonance-scratch/p-d987 754fbe6619d54c45b8934b7cdb64f02a59dcf4c8
BASE: C:/consonance-scratch/p-d769-small-rec 764335f22d1cfbeafab0642285edebc85c7f3d53
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_our_driver_2026-12-27.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d706-field-C_2026-12-07.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-l311-gears-B_2026-12-09.md
NEXT: P hand_on exo_memory/handback/p-d987-tracks-P_2026-12-27.md when the three tracks were driven and the ten had their run
