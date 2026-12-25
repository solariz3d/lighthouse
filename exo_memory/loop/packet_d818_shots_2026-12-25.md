# Packet D818, node shots: pane A: the idle shots, clean, and the chosen car always turning

LAP: D818 — shots (graph D818)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: A alone, on the idle cameras. B has the sound (D817) and changed one word in the line of `world.js` about what counts as input; C has the decks and the water (D819), E the opening (D814).

## His words, today, flying the installed build
- 08:46: "also some of the shots, i tried to screen shot it but moving my mouse disengaged the idle screen, but in the long far shots, there are glitching objects and weird pop in"
- 08:49: "also wtf in one of the idle shots, the mach 6 was equipped, but it wasnt spinning when it came to the car, like it was treating the mach 6 as a random car shot, when it was the one still selected, bc the shot was made for the static car not selected, creating a noticble inconsistency if you are cracked like me"
- 08:50: "need to rework the static shots"

## What must come out
**First, for the next build, on `a-d818-shots`:**
1. **The chosen car turns, always,** at its own pace and the same way, into, through and out of every shot; the other cars stand. A shot that cannot hold a turning car is for the other cars only. One test, since he found it: its angle runs on evenly through a cut in and out.
2. **The far shots clean:** nothing flickers, appears or changes shape while a shot runs. A shot that cannot be made clean comes out, and is named.
3. Print Screen, and the Windows key with it, do not end an idle run. Every other input does, as today.
**Then, on a second branch off the first, `a-d818-set`, not merged before his yes:** the chosen car's own set, about eight shots made for a car that turns. The camera is nearly still and well placed, the car brings its nose, flank, wheel and tail through the light, and the best angle falls in the middle of the shot (the car's angle at the cut is known: `cars.at(slot, ahead)`). The still shots stay for the other cars. Look first at how car films and motor shows frame a car on a turntable.
**Wrong if** he sees one thing appear or shimmer in ten minutes of idle shots; or the chosen car is ever seen standing, or jumps at a cut.

## Known, read in the code at f295b6dd
- `world.js:446`: in a shot of family `car` the car turns only by the shot's own `spin`, else not at all, the chosen one too. `turn.js:22`: it turns 0.36 rad a second, so some 165 degrees in a shot of 8 s.
- The shots and the clearances they are held to: `idleshots.js`, `app/test/world-idle*.test.js`. A place's far and near version: `areas/index.js`.
- His record of that session has three stops of 97 to 123 ms, at 134.8, 137.8 and 138.4 s, "not the page"; it does not name the shot.

**READ FIRST,** and name in the hand-back what you opened: the files under Known. Read them for the flicker and the pop-in yourself, and write what you take the causes for in `exo_memory/loop/read_d818_shots_2026-12-25.md` (in your hand-back worktree), a few lines.
LEADS: exo_memory/loop/leads_d818_shots_2026-12-25.md, after your own read: exo_memory/loop/read_d818_shots_2026-12-25.md

## Yours
`app/home/world/idle*.js`, `turn.js`, `areas/index.js`, the lines of `world.js` about the idle camera, the far and near steps of plants and roads if the cause lies there, `app/test/world-idle*.js`, the bench `world/film`, where what it lacks (a run of the idle shots by name) becomes a setting.
Aim: the code of 1 to 3 in about 15 minutes, the set in about 15 more.

## How to work
- Code: your own worktree `C:/consonance-scratch/a-d809-shade`, clean and landed: `git switch -c a-d818-shots f295b6dd` (T-180 main, installed). Commit each step that stands.
- Hand-back: your own worktree `C:/consonance-scratch/a-d809-shade-rec`, clean and landed: `git switch -c a-d818-shots-rec 1049901a5b553632f3014479de2dd9a952c127d4`.
- **He is in the hub and the builder now. Until the chair rings you that the machine is yours: read and write code only.** No browser, film, picture, sound run, timing, build or test file; a syntax check of a file you changed is fine. Looking things up on the web is fine. When the code stands, commit it, post one row on the board and end your turn. Do not wait in a loop and do not hand on yet.
- **When the chair rings:** heavy work through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, ending by itself within 6 minutes; look for `C:/Consonance/data/heavy-run.hold` with Glob first. Browsers muted, titled `zz-headless-test`, `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core`; none while his `t180-track-builder.exe` or `acs.exe` is open, and never close those.
- **No helpers, and spare the reading:** the week's budget is nearly used. If the chair rings a stop, commit at the next whole step and say where you are.
- C: has 66 GB free and the limit is 60: no new worktree. Delete nothing but your own scratch.
- T-180 is public: no lap ids, room paths or his words in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` first.

## When the chair rings
Film the shots of families `world`, `hub` and `car` on your branch, day and night, and look at them picture by picture: we look, not he. Mend what you see. Then the new set as one film, day and night: `C:/consonance-scratch/a-d818-out/set.mp4`. The tests that read what you touched.

## Hand-back, after that
`exo_memory/handback/p-d818-shots-A_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; the film of the set; what flickered or came in, its cause, and what mended it; shots taken out or given to the other cars, by name; what is weakest. GREEN means `a-d818-shots` can be merged; `a-d818-set` waits for his yes and is named with its sha; the changelog line; one `MAP.md` line for each new file under `## MAP.md lines for Harmonia`. This BASE line only:
    BASE: C:/consonance-scratch/a-d809-shade f295b6dd4bb3cfb827bd4d9c116408eb23dfd3e6

BASE: C:/consonance-scratch/a-d809-shade f295b6dd4bb3cfb827bd4d9c116408eb23dfd3e6
SOURCES: C:/Users/nname/Downloads/t180-fresh/app/home/world/world.js, C:/Users/nname/Downloads/t180-fresh/app/home/world/idleshots.js, C:/Users/nname/Downloads/t180-fresh/app/home/world/areas/index.js
NEXT: A post_board "D818 CODE STANDS" with the sha when 1 to 3 are committed, and again when the set is; A hand_on exo_memory/handback/p-d818-shots-A_2026-12-25.md when the chair has rung and the work of that part is done
