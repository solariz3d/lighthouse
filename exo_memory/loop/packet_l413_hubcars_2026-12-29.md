# Packet L413, the hub's cars wear what Paint wrote, and the chrome that is lost: pane E: HUB

LAP: L413 — the hub's cars wear what Paint wrote, and the chrome that is lost (graph L413)
INQUIRY: Paint's parts make sense on every car, in the hub, in the skin's file and in the game; small finds go on its list, nobody is rung for them
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Charlie the one list of parts and the sheet of all cars; Bravo Paint's worker and the skin's file, old skins included; Alpha Paint's panel and the painted car, piece by piece; Echo the hub's cars wearing what Paint wrote, and the chrome that is lost; Oscar and Papa rest; Harmonia the one join

## His words
- 28 December, 07:43, the names of his two pictures: "car in hub after exiting paint" and "black and chrome in paint the chrome now loads also good job on the paint it works so good first pass just might need a tweak for more cars and their parts"
- 29 December, 02:05: "THE steering wheel, and the wheels are the same part on the demo chasis, whyyyy, the paint is so close to being amazing, but we need to do a pass on the cars and all of their parts to make sure they make sense, it is so close to being perfect"
- 29 December, 02:22: "LETS attack this and fix this right"

READ FIRST: `C:/Consonance/lighthouse/exo_memory/loop/map_paint_car_parts_2026-12-29.md` whole, from "HIS GO" down it is the order; `C:/Consonance/lighthouse/exo_memory/loop/seams_l413_paint_parts_2026-12-29.md` whole; `C:/Consonance/lighthouse/exo_memory/loop/bug_chrome_lost_after_paint_2026-12-28.md` whole; `C:/Consonance/lighthouse/exo_memory/loop/bug_proto_has_no_paint_2026-12-27.md`; `C:/Consonance/lighthouse/exo_memory/handback/p-d985-paint-O_2026-12-27.md`; `C:/Consonance/lighthouse/exo_memory/handback/p-d985-skin-B_2026-12-27.md`; `C:/Consonance/lighthouse/exo_memory/research/car_paint_layout_v013_2026-12-27.md`; in your checkout `app/home/paint/job.js`, `app/home/paint/mode.js`, `app/home/world/painting.js`, `app/home/world/kn5car.js`:98-200, `app/home/world/skinfinish.js`, `src/paint/skin/finish.js`, `src/paint/skin/index.js`. Name in the hand-back what you opened.

## Known
- He saw the chrome fault in the hub of 28 December, 07:4x: right in Paint, flat pale grey in the hub after leaving. Whether that hub had today's reading of the finish (`skinfinish.js`, `world.js`:388-391) was not looked at. Whether today's main still does it is the first thing to find out.
- The skin he saved then lies in his own game, among the car's skins; read only.
- The hub draws a car merged by material, one draw each; a skin's finish goes by material. A skin that colours single pieces will need a car cut further, and only such a skin.

## What must come out
1. **The chrome, first:** the bug is shown by a test that is red, or by its red picture where no test can see it, then mended, then seen: Paint left, the wheels are chrome and mirror as in Paint. And after the hub is opened anew.
2. **The hub's cars wear Paint's sections** (seam 4) in the chosen bay and in every other: the colour, the small picture, the finish, on those pieces and no others. The same numbers as Paint has, so that nothing changes when he leaves it.
3. **A car is cut no further than its skin asks:** one without our sections draws as today, to the draw. Say how many draws one with them has.
4. The things that take a car's shape from the bay still get it: the statues in the Ring, the turbine's glow, the wheels that turn, the small skins far off, the intro's pictures.
**Wrong if** a car looks otherwise in the hub than it did in Paint a moment before, or a car without our sections costs one draw more.

## How to work
- **Yours:** `app/home/world/skinfinish.js`, `app/home/world/world.js` but for the lines of `this.paint` (Alpha's), `app/home/world/kn5car.js`, `app/home/world/parse-worker.js`, their tests. A line you need in another's file is named in the hand-back.
- `carcut.js` is Alpha's and `readSections` is Bravo's, each the first commit of its branch: take them in by a merge when they stand. The chrome needs neither.
- Code: `C:/consonance-scratch/e-l413`, branch `e-l413-paint`, made for you, at d1de2dff. Records: `C:/consonance-scratch/e-l405-rec`, branch `e-l413-rec`. Pictures: `C:/consonance-scratch/e-l413-out/`.
- Pictures and clicks: the bench `pictures/app-page` with `--game`, `--cars` and `--skins` (a stand-in game: a copy of a car or two, with a copy of the skin in it). The cars themselves, `C:/Program Files (x86)/Steam/steamapps/common/assettocorsa/content/cars`, are read only. No car's or maker's name in T-180. T-180 is public: no lap ids, room paths or his words in code or commits.
- His hub is open and he is painting in it: nobody closes it, nobody installs over it. Nothing opens on his screen. One hidden hub of ours at a time: each such run goes through `heavy-run.js` with `--on C:/consonance-scratch/one-hidden-hub`, BelowNormal, nothing over 3 GB; none at all while the game runs. No frame times are taken: draws are counted.
- You may refuse or change this brief: say why, with what you saw. Push nothing. Aim: the chrome in about half an hour, all of it in about an hour and a half.

## Hand-back
`exo_memory/handback/p-l413-hubcars-E_2026-12-29.md` in your records checkout, headed HUB, ten lines at most: `VERDICT:` first (GREEN means the branch can be joined; what missed is taken out and named); why the chrome was lost; the pictures, Paint beside hub; draws with and without our sections; branch and commit; what is weakest. Changelog and MAP.md lines are in the branch. `BASE: C:/consonance-scratch/e-l413 d1de2dff1d7bacf8fe620dcc62debf5347af86dc`.

BASE: C:/consonance-scratch/e-l413 d1de2dff1d7bacf8fe620dcc62debf5347af86dc
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/bug_chrome_lost_after_paint_2026-12-28.md
NEXT: E hand_on exo_memory/handback/p-l413-hubcars-E_2026-12-29.md when the chrome stays after Paint is left, and a skin with our sections is worn in the hub as in Paint
