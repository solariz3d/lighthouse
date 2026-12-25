# Packet L406, node steady: pane O: the slow pulse gone, and the car on its table turning evenly

LAP: L406 — steady: the slow pulse gone, and the car on its table turning evenly (graph L406)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: tonight, all at once. Speed (graph L406): E the trace, alone on the machine; O the even step; then P and E a mend each on what the trace names; E joins and times the whole. Early train (graph L407): B the cars heard again, C the lamps in the sky. A the builder's checks (graph L408). P the desert's own sound first. After the early train: B each car its own start, C the road joints. Harmonia lands each graph.

## His words
- **12-24 23:08:** "also, when not even moving, the car spinnining was lagging right in the beginning as shit loaded. It needs even more speed passes on the laptop during work tonight. like a shit ton"
- **12-24 23:09:** "but once it loads, the camera angles in the hub are slightly smooth, but there is like a hitch, like it almost goes back and forth pulsing SLOWLY, like most people wouldnt even notice, but i have hppd and cranked senses'"
- 12-24 01:13, to every builder: "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
**He watches the idle camera for a minute and nothing in it goes back and forth;** from the first second the car on its table turns evenly, whatever is loading.
1. **Find the pulse first, from his record and the code:** its period, and which cause has that period. Frames of 2 steps and 3 by turns, the sun's step each 10 s, the land's shadow in the ten frames after it, and the idle shot's own path are the four to tell apart.
2. **Then the mend.** Your even step (`exo_memory/handback/p-d765-step-O_2026-12-23_evidence/even_step_dropped.patch`) was dropped on grey boxes, where most frames made one step; with his real cars 12 % did at best, so that reason is gone. Take it up, or do better: the world may move by the time a frame is SHOWN and not by the time it was asked for; a step may be held only while frames do not fit. Write the new must yourself, for real cars, before you try it.
3. A stop of 100 ms cannot be hidden by a clock: E finds those. Yours is that the car and the camera never jump or crawl after one.

**Wrong if** the pulse is there and our figures say it is gone; or a frame rate that was over the screen's own step is halved for it.

## Known
- `app/home/world/loop.js` draws at every callback and moves the world by the last gap. `idleplace.js` and `idlecam.js` make the shot's path; `hub/sun.js` the sun's step; `outside/landdraw.js` the shadow's slices.
- His D screen: 360 Hz, 2.77 ms a step; this laptop 240 Hz, 4.17 ms. It must hold on both, and on a 60 or 144 Hz screen.
- E has the machine alone in blocks until about 01:20: read, reckon and write meanwhile; `node` over his record needs no quiet. Run in the page after E's last hold.

**READ FIRST,** and name in the hand-back what you opened:
1. C:/Consonance/lighthouse/exo_memory/loop/map_speed_night_2026-12-24-D.md, whole: his words, his own record, where to look.
2. C:/Consonance/lighthouse/exo_memory/loop/handoff_lighthouse_2026-12-24-D.md, "Work for L tonight", and C:/Consonance/lighthouse/exo_memory/loop/handoff_chair_2026-12-24-D.md, "What today cost".
3. your own `exo_memory/handback/p-d765-step-O_2026-12-23.md` whole, with its patch; `exo_memory/research/webgpu_loading_without_stops_2026-12-23.md`, 5 and 6; `exo_memory/research/hub_like_butter_2026-12-24.md`; `exo_memory/research/scratch_pads_compiled_2026-12-24/keep/timing/hitches_draft_for_O.md`.

LEADS: exo_memory/loop/leads_l406_speed_2026-12-25.md, after your own read: exo_memory/loop/read_l406_steady_2026-12-25.md (five lines: what you think it is, from the record and the code, before you open ours)

## Yours
`app/home/world/loop.js`, `idleplace.js`, `idlecam.js`, `hub/sun.js`, `outside/landdraw.js`, and the lines of `world.js` that call them.
**Helpers:** one works the period out of his record, one reads the idle path and the sun for anything that swings.
Aim: 75 minutes. Half an hour over it: hand on what stands, with the rest named.

## How
- Code: new worktree `C:/consonance-scratch/o-l406-steady`, branch `o-l406-steady`, from `C:/Users/zackn/Downloads/t180-track-builder` at 29eb311e (main, installed here). Each mend its own commit, so that a bad one comes out alone.
- Record: your worktree `C:/consonance-scratch/o-l405-rec` again: see that nothing uncommitted lies in it, then `git switch -c o-l406-rec 26a6ad4beb398a52c2b51b0809f2fcf17b4e7ee5` (all your pieces of tonight go on that one branch; commit before you hand on). Pictures, raw records and downloads: `C:/consonance-scratch/o-l406-out/`.
- One look at what he will see; no test is ordered (Harmonia runs the suite once at the landing). Bench: `world/frame-times`, `--rate paced`, real cars (`cars-from`), the idle loop: how far the camera and the car are from where an even clock would have them, frame by frame, before beside after. That figure is a setting of the bench if it lacks it.
- **The machine:** look for `C:/Consonance/data/heavy-run.hold` with Glob before a batch of commands. While it stands E is timing: start no process, only Read, Edit and Write. Anything heavy, and every browser, goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, started in your own checkout, with an end of its own within 6 minutes. One browser of ours at a time; none while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core`.
- His cars are other people's work: read from `C:/Program Files (x86)/Steam/steamapps/common/assettocorsa/content/cars` at run time, read only, never copied into a repository. His two `_d1` cars are not opened. Pictures and sounds of his cars stay in scratch.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-l406-steady-O_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what the pulse was and how you know; the camera's and the car's unevenness before and after, real cars; what a 60, 144, 240 and 360 Hz screen gets; what is weakest; the changelog line, and one `MAP.md` line for each new file under `## MAP.md lines for Harmonia`; your line for `exo_memory/map/O.md` goes in that file. What missed its mark is taken out and named; GREEN means the branch can be merged. This BASE line only:
    BASE: C:/consonance-scratch/o-l406-steady 29eb311e78e932896adb75129501f3371a749ef2

BASE: C:/consonance-scratch/o-l406-steady 29eb311e78e932896adb75129501f3371a749ef2
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_l406_night_2026-12-25-L.md, C:/Consonance/lighthouse/exo_memory/loop/map_speed_night_2026-12-24-D.md
NEXT: O hand_on exo_memory/handback/p-l406-steady-O_2026-12-25.md when the camera and the car move evenly with real cars
