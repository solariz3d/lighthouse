# Packet D792, node press: pane O: E at a car he walks up to

LAP: D765 — press (graph D792): E at a car he walks up to
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: C has the recorder and the picture sends (smooth), A has the ramp's top (ramp). `world.js` is shared with C by place: you have `flyOn`, `flyOff`, `flyKey` and the choice (`go`, `goNow`, the subscriber); C has `holdCar` and its neighbours, the frame loop and `walkCars`. The two join by a merge.

## His words
12-23 22:40, walking in the installed hub: "im walking around inside the hub, it is considerably smoother, but now there are still frame hitches like small ones, its not completely smooth, and this is walking around right in the hub, also an idea, when walking around,looking at a car and pressing E takes you back to regular menu and can swap cars by walking up to them and pressing E"

## What must come out
1. On foot, near a car and looking at it, a short line says E takes it. Not near, or not looking: no line, and E does nothing.
2. E ends the walk, the menu is back, and that car is the chosen one, in the picture and in the panels. At the car already chosen, E just brings the menu back.
3. **He arrives at the car he stands by:** no flight of the camera round the ring from the old car.
4. The car never drops to its small pictures on the way, and the same set is not read twice.
5. Held down, E acts once. Esc as now, with the car as it was.
**Wrong if** he presses E at a car and has to look for it afterwards.

## What is known
- You wrote the walk. `walk.js` `down()` swallows E and has no use for it. `selectCar(id)` (`app/home/controller.js:269`) is what the arrows end in; the subscriber in `world.js` follows it with `go(i)`. The id is the version the slot shows, `sl.car.id`.
- `theme.cut(i)` exists beside `theme.go(i)`; reduced motion uses it.
- `flyOff` lets the near car's full set go as the choice asks for the same set.
- The line of keys: `app/home/drive/layer.js`, `dm-keys`; it shows for 8 seconds.
- Near and looking are yours to pick; the librarian would start at 4 m from the body, with the middle of the view on it.

**READ FIRST,** and name in the hand-back what you opened: his words in `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/start_walk_hitches_2026-12-23-D.md`; the map, `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d792_walk_hitches_2026-12-23.md`, whole; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d782-walk-O_2026-12-23.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/research/fast_worlds_hub_and_game_2026-12-23.md`.

## Yours
`app/home/world/world.js`, `app/home/world/walk/walk.js`, `app/home/drive/layer.js`, `app/home/drive/drive.css`, `app/test/world-walk.test.js`, `CHANGELOG.md`, `MAP.md`, `exo_memory/pinned/O.md`.
The gate runs, by these names: `app/test/world-walk.test.js`, `app/test/home-drive-page.test.js`. Run them once before you hand on. 

**D789 `stand` stays yours and open:** it waits its turn on the machine; do this in the meantime, and go back to it as its runs come in. Before you hand either one on, write in `exo_memory/pinned/O.md` which of the two is still open, with its packet's path: you may start fresh after a hand-on.

## How to work
- Code: worktree `C:/consonance-scratch/o-d792-press`, branch of that name, from T-180 `origin/main` 1374700, in the repository of `C:/Users/nname/Downloads/t180-fresh`, which itself is never built in. Hand-back: worktree `C:/consonance-scratch/o-d792-press-rec`, branch of that name, from `C:/Users/nname/Desktop/lighthouse/` at 47703f5e9. Named paths; all committed or removed before you hand on; pictures and logs in `C:/consonance-scratch/o-d792-press-out/`, a few small .jpg with the hand-back.
- **His hub was open until about 22:46 and he may open it again.** No browser while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; close none of them. Code, reading and the plain node tests go on. One look in the page once his hub is closed: walk to a car across the hub, press E, a picture before and after. If his hub is open again and still so at 00:30, hand on with the tests alone and say so.
- A browser goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes. Look at the lock before every command that works the machine; in a timing hold, only read, write and commit. Headless, muted, `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command.
- The repository is public: no lap ids, room paths or his words in code or commits; no maker's or car's name. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw. Two runs in a row that say an idea is wrong end that idea.

## Hand-back
`exo_memory/handback/p-d792-press-O_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row above with what you saw; what you opened of READ FIRST; what is weakest. At most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/o-d792-press 13747007967e1c4f33a6567bb8e298b2e244c963

BASE: C:/consonance-scratch/o-d792-press 13747007967e1c4f33a6567bb8e298b2e244c963
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d792_walk_hitches_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/start_walk_hitches_2026-12-23-D.md
NEXT: O hand_on exo_memory/handback/p-d792-press-O_2026-12-23.md when E at a car across the hub brings the menu back with that car chosen
