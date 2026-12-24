# Packet D792, node smooth: pane E (moved from C at 23:05, C stands down): the walk timed inside the app, and a near car's picture sent in pieces

LAP: D765 — smooth (graph D792): the walk timed inside the app, and a near car's picture sent in pieces
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: O has E at a car (press), A has the ramp's top (ramp). `world.js` is shared with O by place: you have `holdCar` and its neighbours, the frame loop and `walkCars`; O has `flyOn`, `flyOff`, `flyKey` and the choice (`go`, `goNow`, the subscriber). The two join by a merge.

## His words
12-23 22:40, walking in the installed hub: "im walking around inside the hub, it is considerably smoother, but now there are still frame hitches like small ones, its not completely smooth, and this is walking around right in the hub, also an idea, when walking around,looking at a car and pressing E takes you back to regular menu and can swap cars by walking up to them and pressing E"

## What must come out
1. **A recorder in the app,** as the map's section 2 says, whole. It runs only while he walks and writes once, when he leaves. Learn that he left from the `world-walk` event, not inside `flyOff`, which is O's. A 20 ms wait planted in one frame comes out as the longest, with its cause; the recorder costs under 0.05 ms a frame.
2. **A near car's big picture goes to the card over several frames.** On the on-foot laps no single send over 2 ms, and the car looks the same once dressed.
3. **The laps again, read with your recorder:** the bar is the map's section 1, (a) late time under 5 ms a second in every 10 s, (b) no frame over 13.9 ms. Say what passes and what does not. The bench's browser had its own cap of about 7.2 ms a frame, so give the count by steps for what it is.
**Wrong if** his next walk leaves a file that cannot say what a long frame was.

## Added 22:48, and it replaces what row 1 says about when
His words, 22:46: "when i tab out and its on my monitor it like stutters while moving, i dont think its as good as u say, def progress but not there yet for optimization"
- **The recorder runs whenever the hub is drawn, on foot or not.** It writes a line when the walk ends, when the window loses or gains the focus, and at most every 60 s. Each line says: window in front or not, on foot or not, idle shot or not, and the step of the screen it is on. Take the focus from listeners of your own; the walk's own are O's.
- **He has two screens:** 360 Hz, and 60 Hz to its left. The bar is counted in the steps of the screen the hub is on: (a) late is what a frame takes over two steps, (b) no frame over five. Hold it apart for each of those states.
- The map's "Added 22:47" has the whole of it. A figure from the bench does not speak for the background.

## What is known
- The heaviest step known: one 4096 x 4096 uncompressed picture, sent whole, up to 15.1 ms (`C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d785-feet-O_2026-12-23.md`). Nobody has shown that it is what he felt.
- A sender that cuts pictures in bands exists with its test, never drawn with a car: `C:/consonance-scratch/a-d765-out/pieces/app/home/world/upload.js` and `pieces/app/test/world-upload.test.js`. Its header says what it leans on in three, and that nothing may be compiled while it wears a picture not yet begun; `holdCar` compiles right after its sends.
- `append_input_log` (`src-tauri/src/lib.rs`) already writes capped lines off the main thread; the map says reuse it, no Rust.
- The laps: `C:/consonance-scratch/o-d785-feet-out/feet.sh` and `feet.js`. Copy them; no car names in a log.

**READ FIRST,** and name in the hand-back what you opened: his words in `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/start_walk_hitches_2026-12-23-D.md`; the map, `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d792_walk_hitches_2026-12-23.md`, whole; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d782-walk-O_2026-12-23.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/research/webgpu_loading_without_stops_2026-12-23.md`, sections 2 and 5; `C:/Users/nname/Desktop/lighthouse/exo_memory/research/frame_rate_standards_and_beyond_2026-12-23.md`.
LEADS: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/leads_d792_walk_hitches_2026-12-23.md and C:/Users/nname/Desktop/lighthouse/exo_memory/loop/leads_walk_hitches_2026-12-23.md, after your own read: exo_memory/loop/read_d792_smooth_2026-12-23.md

## Yours
`app/home/world/world.js`, `app/home/world/upload.js`, `app/home/world/walk/record.js`, `app/test/world-upload.test.js`, `app/test/world-walk-record.test.js`, `CHANGELOG.md`, `MAP.md`, `exo_memory/pinned/E.md`.
The gate runs, by these names: `app/test/world-upload.test.js`, `app/test/world-walk-record.test.js`. Run them once before you hand on. Run `app/test/world-walk.test.js` too.

**D790 `pacing` stays yours and open:** it waits for the machine, this does not. Do this now and go back to it as its runs come in. Before you hand either one on, write in `exo_memory/pinned/E.md` which of the two is still open, with its packet's path: you may start fresh after a hand-on.

## How to work
- Code: worktree `C:/consonance-scratch/e-d792-smooth`, branch of that name, from T-180 `origin/main` 1374700, in the repository of `C:/Users/nname/Downloads/t180-fresh`, which itself is never built in. Hand-back: worktree `C:/consonance-scratch/e-d792-smooth-rec`, branch of that name, from `C:/Users/nname/Desktop/lighthouse/` at 47703f5e9. Named paths; all committed or removed before you hand on; pictures and logs in `C:/consonance-scratch/e-d792-smooth-out/`, a few small .jpg with the hand-back.
- **His hub was open until about 22:46 and he may open it again.** No browser while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; close none of them. Code, reading and the plain node tests go on. Your timed laps go in one hold, about 3 minutes, ahead of the flights of D786, D789 and D790: say so on the board before you take it. If his hub is open and still so at 00:30, hand on with the tests alone and name the laps as not flown.
- A browser goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes. Look at the lock before every command that works the machine; in a timing hold, only read, write and commit. Headless, muted, `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command.
- Two helpers fit: one the recorder and its test, one the sender and its test; you join them in `world.js`. None of them commits.
- The repository is public: no lap ids, room paths or his words in code or commits; no maker's or car's name. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw. Two runs in a row that say an idea is wrong end that idea.

## Hand-back
`exo_memory/handback/p-d792-smooth-E_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row above with what you saw; what you opened of READ FIRST; what is weakest. At most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/e-d792-smooth 13747007967e1c4f33a6567bb8e298b2e244c963

BASE: C:/consonance-scratch/e-d792-smooth 13747007967e1c4f33a6567bb8e298b2e244c963
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d792_walk_hitches_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/start_walk_hitches_2026-12-23-D.md
NEXT: E hand_on exo_memory/handback/p-d792-smooth-E_2026-12-23.md when the recorder names a planted wait and no picture send passes 2 ms
