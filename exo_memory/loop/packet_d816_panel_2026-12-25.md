# Packet D816, node panel: pane B: start, rev and a true rev gauge in the car select

LAP: D816 — panel (graph D816)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B alone, on the panel. E has the hub's opening (D814) and may be in `world.js` too: there, change only the lines about the hand and what it tells Drive. C has the town.

## His words
08:44 today, flying the new build: "I like the walk around mode, but when its just the regular car select, there should be little UI somewhere, top left where it shows start vehicle, then rev, a little rpm guage that measures each car right lke in game." (C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_engine_panel_2026-12-25-D.md:3)

## What must come out
**In the ordinary car select, small and top left: Start vehicle.** He clicks it and the car on show starts as itself; the button becomes **Rev** (held: longer is more) with a way to switch off beside it, and a small gauge follows the engine: up as it cranks, falling to idle, up with the foot, bouncing at that car's own limit.
- **The gauge is each car's own,** and the needle shows what is heard, not what is written ahead. The map's part "The gauge is each car's own" holds; a car without a piston engine reads its own revs as a turbine.
- Another car chosen, a race, another mode or a hidden window: the running one goes off. A click on the panel never moves the camera or picks a car.
- Small, in the look's own colours, gone where a menu covers it. Still when nothing runs, and it costs no layout.
- A car whose sound cannot be read: the button says so, once, quietly.
**Wrong if** the needle and the sound part ways; or two cars with different limits show the same gauge; or he revs and the camera moves.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_engine_panel_2026-12-25-D.md, whole: it names the files and lines where the hand, the revs and the walk's words already are. Use that one hand for the chosen car; no second one. Before drawing the gauge, look at a photograph or two of real rev counters and the dash the map names; nothing copied from it.

## Yours
`app/home/world/sound/`, the panel's own new file, the few lines in `world.js` and in Drive's page that carry it, its style, `test/` beside them.
Aim: the code in about 30 minutes.

## How to work
- Code: your own worktree `C:/consonance-scratch/b-d812-begin`, clean and landed: `git switch -c b-d816-panel f295b6dd` (T-180 main, installed). Commit each step that stands.
- Hand-back: your own worktree `C:/consonance-scratch/b-d808-learn-rec`, clean and landed: `git switch -c b-d816-panel-rec 847cda951b37be771fed925be7510bde664c05b0`.
- **He is flying the new build now. Until the chair rings you that the machine is yours: read and write code only.** No browser, picture, timing, build or test file; a syntax check of a file you changed is fine. When the code stands, commit it, post one row on the board and end your turn. Do not wait in a loop and do not hand on yet.
- **When the chair rings:** the test files that read what you touched, then one picture sheet over the real car select, three states: off, idle, at the limit. `C:/consonance-scratch/b-d816-out/panel.jpg`. Bench: `pictures/app-page`; what it lacks becomes a setting. Heavy work through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, ending by itself within 6 minutes; look for `C:/Consonance/data/heavy-run.hold` with Glob first. Browsers muted, titled `zz-headless-test`, `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core`; none while `t180-track-builder.exe` or `acs.exe` is open, and never close those.
- **No helpers, and spare the reading:** the week's budget is nearly used. If the chair rings a stop, commit at the next whole step and say where you are.
- His Assetto folder is read-only. A car's idle and limit are figures and may stand in the code; no line of the cars' own files may.
- T-180 is public: no lap ids, room paths or his words in code or commits. No new worktree. Push nothing, install nothing, delete nothing but your own scratch.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` first.

## Hand-back, after the picture
`exo_memory/handback/p-d816-panel-B_2026-12-25.md`, about ten lines: `VERDICT: GREEN` (the picture is ready for him and the branch can be merged), `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; the picture; the 14 cars' idle, limit and sound's top in one table, with where each was read; which lines of `world.js` changed; what is weakest; the changelog line; one `MAP.md` line for each new file under `## MAP.md lines for Harmonia`. **It is installed after his yes to the picture.** This BASE line only:
    BASE: C:/consonance-scratch/b-d812-begin f295b6dd4bb3cfb827bd4d9c116408eb23dfd3e6

BASE: C:/consonance-scratch/b-d812-begin f295b6dd4bb3cfb827bd4d9c116408eb23dfd3e6
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_engine_panel_2026-12-25-D.md
NEXT: B post_board "D816 CODE STANDS" with the sha when the code is committed; B hand_on exo_memory/handback/p-d816-panel-B_2026-12-25.md when the picture sheet is made
