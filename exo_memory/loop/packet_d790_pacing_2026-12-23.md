# Packet D790, node pacing: pane E: the flight bench paced at his screen's rate

LAP: D765 — pacing (graph D790): the flight bench, paced at 2.78 ms a frame
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: you alone; you wrote the working one. B has the farms' far trees (D791), P, A and C are on D786, O and A on D789. No file in common.

## His words
12-23 13:16, of the hub: smoother, "but lags when i noclip around". This bench is there to answer that. 12-23 04:14: "over relying on tests again there is no way?"

## What must come out
1. A flight can be paced at 2.78 ms a frame (his 360 Hz), the rest before each pass too, and that is the flight's default. Turn and idle stay as they are.
2. Two paced flights of T-180 1374700, the installed one: no 38 ms burst at the start of the second pass in either.
3. It still finds what it should: the planted 400 ms stall is found in the second pass as now (`check.test.js:38-40`), and a page made slower on every frame, past 8 ms, reads slower.
4. The output says which rate it ran at, so a paced flight is never laid beside an uncapped one.
5. The card says what a paced flight cannot tell: its median cannot go under 2.78, so it is no measure of what a frame costs. That stays with uncapped runs and `cost.js`.
**Wrong if** the burst is in either paced flight, or the slower page does not read slower.

## What is known
- Your own finding, D788: uncapped, some 310 ms of frames pile up while the camera rests and clear in 38 ms stalls. Your working pacing: `C:/consonance-scratch/e-d788-frames-out/probe3.cjs:18` (`__pace`, `__due`).
- `rate` already has a value `paced` (`bench.json:10`): the browser's own cap, 7.2 ms here. The new thing needs another name.
- Three waits in `flight.js` count: `start`'s 30 frames, its 1.5 s of rest (a bare timer, so nothing of the flight's paces the frames in it), and `pass`.
- Your wait burns the page's own thread. The librarian did not look up how others pace a WebGPU bench. The method is yours.

**READ FIRST,** and name in the hand-back what you opened: his 12-23 13:16 in `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/start_hub_pack_1_2026-12-23-D.md`, "Added 13:16"; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d788-frames-E_2026-12-23.md`, whole; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d788-landing-R_2026-12-23.md`, "Needs an owner"; `C:/Users/nname/Desktop/lighthouse/exo_memory/research/webgpu_loading_without_stops_2026-12-23.md`. The map: `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_flight_pacing_2026-12-23.md`.

## Yours
`consonance/benches/world/frame-times/flight.js`, `run.js`, `bench.json`, `check.test.js`, in lighthouse. No new source file.
The gate runs, by this name: `consonance/benches/world/frame-times/check.test.js`. It opens a headless browser on the small stand-in hub. Run it once before you hand on.

## How to work
- One worktree for code and hand-back: `C:/consonance-scratch/e-d790-pacing`, branch of that name, from `C:/Users/nname/Desktop/lighthouse/` at 09f6f900e. The flights run from it, on your checkout of 1374700, `C:/consonance-scratch/e-d788-frames`, unchanged. Named paths; all committed or removed before you hand on; logs in `C:/consonance-scratch/e-d790-pacing-out/`.
- **Leave `C:/consonance-scratch/b-d765-flight` as it is.** P, A and O fly from it, uncapped, and do not wait for you.
- A browser goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes. **Look at the lock before every command that works the machine.** In a timing hold, only read, write and commit.
- No browser while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; close none of them. Headless, muted, `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command.
- Flights at 2560 by 1440 and `--car-draws 30`, each in the bench's own hold; `C:/consonance-scratch/b-d775-out/fly.sh` shows the command. Flights for D786 and D789 go before yours.
- No lap ids, room paths or his words in the bench's code. Push nothing.
- You may refuse or change this brief: say why, with what you saw. Two runs in a row that say an idea is wrong end that idea.

## Hand-back
`exo_memory/handback/p-d790-pacing-E_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; the two flights; the planted stall and the slower page; the command that flies paced; what you opened of READ FIRST; what is weakest. At most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/e-d790-pacing 09f6f900e3372a7228aae629e5418cf828c504c6

BASE: C:/consonance-scratch/e-d790-pacing 09f6f900e3372a7228aae629e5418cf828c504c6
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_flight_pacing_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d788-frames-E_2026-12-23.md
NEXT: E hand_on exo_memory/handback/p-d790-pacing-E_2026-12-23.md when two paced flights are clean and a slower page still reads slower
