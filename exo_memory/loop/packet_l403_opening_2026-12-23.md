# Packet L403, node opening: pane P: the cost sheet, the opening second by second

LAP: L403 — opening: the cost sheet, the opening second by second
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B the hub's own garden; A the green everywhere else; E the frames half of the cost sheet; P the opening half; O the picker and making the next shot ready; C the shots. Then P looks at the green, E joins the sheet, B makes the page of shots. Harmonia lands once, at the end.

## His words
- HIS, 01:41: "so after it works, whats the plan, the world was good, i thought before making it more detailed beyond what it already is, we need to optimize it to be as smooth as butter. We should research and implement the best industry standards and even our own unique intuition to optimize the render to be super fast load and high frames, especially preparing it to already run good for the assetto corsa export" (`loop/plan_world_fast_first_2026-12-23-L.md`)

## What must come out
1. The opening, second by second: for each second, what the program was doing (reading, unpacking, building in script, making shaders, sending to the card, waiting) and for which file or area. The first opening and the second, apart.
2. **The falsifier:** plant a delay of a size you state beforehand in one named step of the opening; the sheet must show it in the right second, by its name, within 20 %.
3. **Three openings to chase,** each with its cause, or with what you ruled out and what would catch it next time:
   - the longest frame while the areas load, 78 and 57 ms (the bar is 50);
   - once 127 s to open;
   - once no camera ready in 90 s.
4. A line for each big file in the program: its size, when it is read, how long it takes to be ready. The program went from 28.9 to 79.4 MB; the lines add up to that growth, or say what is missing.
5. Which of that work gives the same answer every time and could be stored. The plan knows three: the farm's leaf picture, the solar rows, the tower's stones. Name the others you see, with their seconds.
6. Its arithmetic stands in `opening.test.js` and runs with no browser.

You find and measure. You mend nothing in T-180: the loading is a later lap's.

## What was read in the code (T-180 at d34b89c, the room at 0a5d91b1f; check it yourself)
- The bench gives one figure for the opening (`window.__openMs`) and the longest frames after it; nothing says where the seconds go.
- `openHub` (`consonance/benches/lib/hubworld.js:107`) has no way in before the page opens. E adds one first thing and puts the sha on the board; take that commit.
- The headless page is served by the bench, not by the installed program, which carries its files packed inside it: say which figures would differ there.

## READ FIRST (paths under `exo_memory/`)
1. His words: `loop/plan_world_fast_first_2026-12-23-L.md` (01:41, 01:48, 01:51), `loop/map_greens_mist_heat_2026-12-23-L.md` (01:58), `loop/map_idle_shots_2026-12-23-L.md` (01:56).
2. `research/fast_worlds_hub_and_game_2026-12-23.md`, whole. `research/INDEX.md` lists the rest by subject.
3. `handback/p-d760-landing-R_2026-12-23.md`, sections 5 and 6: what the landing left.
4. `loop/plan_world_fast_first_2026-12-23-L.md`, pieces 1 and 3, F2.
5. `handback/p-d760-water3-P_2026-12-22.md`, "The loading freeze": your own find.
6. `loop/look3_d760_2026-12-22.md`: the openings E timed, and the 127 s one.
The hand-back names which of these you opened.

## Yours
`consonance/benches/world/frame-times/opening.js` and `opening.test.js`. E owns the rest of that folder and joins yours to it. Nothing in T-180.

## How to work
- **The room's side** (the bench, the hand-back, your line in `exo_memory/map/P.md`): worktree `C:/consonance-scratch/p-l403-rec`, branch `p-l403-rec`, from `C:/Consonance/lighthouse` at 0a5d91b.
- Commit or remove everything before you hand on: a file git was never told about turns the gate red. Pictures, films and browser profiles go to `C:/consonance-scratch/p-l403-out/`, never into a worktree, except the few small .jpg the hand-back shows.
- **New files:** their MAP.md lines go in the hand-back under "## MAP.md lines for Harmonia", one line a file. The changelog line goes in the hand-back too; whoever joins the parts writes it.
- **Helpers:** up to 3 at a time, each with its own files. You judge what comes back.
- **Benches before scripts:** `node consonance/benches/bench.js show frame-times` and `show map-stills`. On this machine both need `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core`. Read there, write nothing there.
- **Heavy work** (browsers, films, more than three test files) goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. Browsers muted, titled `zz-headless-test`, no window on his screen.
- **Timings:** only under the exclusive hold (`quiet yes` takes it), about a minute a run, and say on the board when you start and when you let go: E and P share it. The librarian runs Blender here until about 03:30. This machine only compares one thing against another; the figure that counts is D's 144 Hz.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture. His tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.
- Another part's file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.
- This machine goes off at 08:00. Hand on by 07:15 with what stands, and say what does not.

## Hand-back
`exo_memory/handback/p-l403-opening-P_2026-12-23.md`: first line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then where the seconds go, in five lines; the planted delay's result; the three openings; the big files; what E must call to run it. At most 6000 bytes.
It carries this line, and no other BASE line:
    BASE: C:/consonance-scratch/p-l403-rec 0a5d91b1fa5409c8c05dfdbae05ff2144b88fdc5

BASE: C:/consonance-scratch/p-l403-rec 0a5d91b1fa5409c8c05dfdbae05ff2144b88fdc5
SOURCES: exo_memory/loop/start_smooth_1_2026-12-23-L.md; exo_memory/loop/plan_world_fast_first_2026-12-23-L.md
NEXT: P hand_on exo_memory/handback/p-l403-opening-P_2026-12-23.md when the planted delay shows; the app sends sheet (E) when the frames are in. Then stay for greenlook, which is yours
