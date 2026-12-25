# Packet L406, node starts: pane B: each car its own start

LAP: L406 — starts: each car its own start (graph L411)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B each car its own start, after the west rim; P what every frame costs, after the flat roads. His road network (graph L410) and the speed work (graph L406) run beside them; nobody else touches the sound folder.

## His words
- **12-24 23:19:** "the sounds sound rlly goodf, but see, it shouldnt just be random sounds, evvery t-180 sounds sort of different, we take the synethesized sound that already exists for each car, then infer their startup noise from it, these sound rlly good already, but i want each car to sound like itself"
- 23:20: "it sounds sick put it in not the music tho, leave the music for me to do"
- 12-24 01:13, to every builder: "simply build it with confidence, thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
**The start of a Mach 6 is a Mach 6 before the idle has come up.** The engines, the idle and the revs stay exactly as they are: those he likes.
1. **No lots.** Today `planOf` in `voice.js` draws the crank, the coughs, the flare, the hold, the second catch, the turbine and the ticks from a hash of the bank, and `SALT` means nothing on v0.13. Each number now comes from the car: its own samples and curves first, then its engine file (inertia, idle, limiter, turbos), then its own words. What cannot be told is one fixed fair value, written down as a guess.
2. **The kind of engine picks the kind of start.** A piston engine turns over, catches, settles. The radial turns slowly and heavily and catches bank by bank. The V12 spins up light and quick. The Fumée and the Talon do not crank at all: a turbine winds up, lights and climbs. The pulse engine catches in single beats that run together.
3. Two cars with one bank still differ where their files do; two with the same engine and files start alike.
4. **For his ear, a page:** `C:/consonance-scratch/b-l406-out/starts/index.html`, his cars by name, each start beside its idle, the old start beside the new. One line on the board when it plays, first words "STARTS L406:".

**Wrong if** two cars with the same engine and the same files start differently, or he cannot tell the Corsair from the Lightning with his eyes shut.

## Known
- The map holds the table of what each car says of its engine, and the six engines among the 14. For Augury, GRX, Gigerbon, Type F and Lightning nothing plain was found: read those five whole.
- The engine file is read from the car at run time, as the player has it installed. The kind of engine is told from what the car's files say, never from a list of car names in the code: a car he adds next month gets its own start too, and no author's name goes in.
- The new banks have no names for their samples, so `recipe.js` `partsOf` finds no starter and no pump. Tell them by what they are (length, pitch, where the curves use them), or let them go.
- His cars are other people's work: `C:/Program Files (x86)/Steam/steamapps/common/assettocorsa/content/cars`, read only, never copied into a repository. His two `_d1` cars are not opened. The page holds the cars' sounds: this machine only.
- Music, speakers and the desert's sound are not yours; P may add a wind later, in a file of its own beside yours.

**READ FIRST,** and name in the hand-back what you opened:
1. C:/Consonance/lighthouse/exo_memory/loop/map_each_car_its_own_start_2026-12-24-D.md, whole.
2. `exo_memory/research/hub_soundscape_2026-12-23.md` and `exo_memory/research/hub_faults_2026-12-24/engines.mjs`.
3. Your own hand-back of `heard`, for what the banks really hold.
4. For how a radial, a turbine and a pulse engine really start: search, open what you use, name it in the hand-back.

## Yours
`app/home/world/sound/` (not `music.js`, `speakers.js`), and what reads the car's engine file.
**Helpers:** one reads the five unknown cars and the engine files into a table; one listens by numbers, start beside idle; you the starts.
Aim: 75 minutes, and handed on by 05:00 at the latest: he installs one build for the whole night, and yours rides in it. At the end of the time hand on what stands whole, with the rest named.

## How
- Code: new worktree `C:/consonance-scratch/b-l406-starts`, branch `b-l406-starts`, from your own `b-l406-heard` (it stands on 29eb311e, tonight's base). Each mend its own commit.
- Record: `C:/consonance-scratch/b-l405-rec`, branch `b-l406-rec`, where your last hand-back lies: go on with it. Commit before you hand on. Pictures and raw things: `C:/consonance-scratch/b-l406-out/`.
- One look at what he will see and hear: the page itself, by its figures. No test is ordered; Harmonia runs the suite once.
- **The machine:** look for `C:/Consonance/data/heavy-run.hold` with Glob before a batch of commands. While it stands E is timing: start no process, only Read, Edit and Write. Anything heavy, and every browser, goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, from your own checkout, ending by itself within 6 minutes. One browser of ours at a time; none while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core`.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-l406-starts-B_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; a table: each car, the kind of start, what each number rests on, and which are guesses; ms to make a start; the page's path; what is weakest; the changelog line, and one `MAP.md` line for each new file under `## MAP.md lines for Harmonia`; your line for `exo_memory/map/B.md` goes in that file. GREEN means the branch can be merged. This BASE line only:
    BASE: C:/consonance-scratch/b-l406-starts 29eb311e78e932896adb75129501f3371a749ef2

BASE: C:/consonance-scratch/b-l406-starts 29eb311e78e932896adb75129501f3371a749ef2
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_each_car_its_own_start_2026-12-24-D.md, C:/Consonance/lighthouse/exo_memory/loop/packet_l406_heard_2026-12-25.md
NEXT: B hand_on exo_memory/handback/p-l406-starts-B_2026-12-25.md when every car starts from its own engine and the page plays
