# Packet D798, node hitches: pane O: the last hitches

LAP: D765 — hitches (graph D798)
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: E the timing run, then the dearest mends, then the run again; O the last hitches, then the three on one branch; A the memory. Yours here: hitches.

## His words
12:13 today: "the idea is to make it run like butter, spooky black magic type shit in the hub first, then once its good there, then we start learning the process to implement our maps into assetto". 12:27: "even if its timed properly on our pc, doesnt that mean everyone elses pc will be different? [...] at least 60frames on lower end pcs". (research/hub_like_butter_2026-12-24.md:3, :43)

## What must come out
The four that still hold a frame, by your own hand-back of this morning: a place being made (20 to 57 ms on the first lap), the sun's 10 s step (5.4), the land's tiles chosen (5.7), and slices of 4 to 5 ms where a frame at 360 is 2.8. **Aim: about 1 ms a frame while he moves; more while he stands still is fine.** Places may then come in later: say how much. The picture stays the same: `world/map-stills` with `--same` against main. 
**Wrong if** a place pops in close to him that did not before, or the first lap is no smoother than now.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/research/hub_like_butter_2026-12-24.md, whole; C:/Users/nname/Desktop/lighthouse/exo_memory/research/frame_rate_standards_and_beyond_2026-12-23.md, sections 3, 5 and 6. For this piece: C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-l405-hitches-O_2026-12-24.md, whole. The day's plan, for the order and its rules: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_day_2026-12-24-D.md.

## Yours
`app/home/world/hub/sun.js`, `app/home/world/outside/desert.js`, `app/home/world/outside/landdraw.js`, `app/home/world/areas/index.js`, `app/home/world/kit/*.js`.
Aim: 40 minutes. Half an hour over it: hand on what stands, with the rest named, and it is split.

## How to work
- Code: worktree `C:/consonance-scratch/o-d798-hitches`, branch of that name, from T-180 main be35658f89aabbc8dd0a6d965a7652d130d65d70, in the repository of `C:/Users/nname/Downloads/t180-fresh`, which itself is never built in. Hand-back: worktree `C:/consonance-scratch/o-d798-hitches-rec` from `C:/Users/nname/Desktop/lighthouse/` at cb15c9bb4.
- Read and write first; time it after `timing` has let the machine go.
- He is away for the day: no window on his screen, no sound, no drive in the game, no question to him. His game or hub open: no timing, and nothing of his is closed.
- E's timing run gets this machine alone. While an exclusive hold stands (`node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --status`), read and write code and run nothing. Heavy work goes through `heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, started in your own checkout, with an end of its own at 6 minutes.
- One look for what can be seen, with `world/map-stills`; `node C:/Users/nname/Desktop/lighthouse/consonance/benches/bench.js find "<what for>"` before any script. No new tests: Harmonia runs the test files once at the landing.
- Headless browsers muted, titled `zz-headless-test`, none while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core`.
- T-180's repository is public: no lap ids, room paths, his words or other makers' names in code or commits. Push nothing. Delete nothing but your own scratch; under 60 GB free on C:, no new worktree.
- Helpers: up to two swarm-workers, for parts of your own piece with files of their own.
- **His PC while he is away** (his word, 13:30; whole in `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_the_world_between_2026-12-24.md`, the part of that name): before each heavy run, and every 10 minutes in a long one, `node C:/consonance-scratch/main-day/pcwatch.cjs --once`. Stop the run, let it cool and say so on the board at 80 C on the card for a minute, under 12 GB of memory free, or under 60 GB free on C:. Two heavy slots however many helpers; never two open hubs beside a build; frames capped at 60 outside a timing run; no change to fans, clocks, drivers or power; no restart; nothing installed but the T-180 builds. Close your own browsers after each run, by their process ids. Nothing of ours runs at 23:00.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` before you hand on.

## Hand-back
`exo_memory/handback/p-d798-hitches-O_2026-12-24.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row above with what you saw; what you opened of READ FIRST; the changelog line and one `MAP.md` line for each new file, under `## MAP.md lines for Harmonia`; what is weakest. GREEN means the branch can be merged; what missed its mark is taken out and named. This BASE line only:
    BASE: C:/consonance-scratch/o-d798-hitches be35658f89aabbc8dd0a6d965a7652d130d65d70

BASE: C:/consonance-scratch/o-d798-hitches be35658f89aabbc8dd0a6d965a7652d130d65d70
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_day_2026-12-24-D.md, C:/Users/nname/Desktop/lighthouse/exo_memory/research/hub_like_butter_2026-12-24.md
NEXT: O hand_on exo_memory/handback/p-d798-hitches-O_2026-12-24.md when the rows above stand, so O (one) can go on
