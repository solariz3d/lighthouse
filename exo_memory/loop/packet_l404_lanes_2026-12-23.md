# Packet L404, node lanes: pane E: the measuring run: the new green's cost, then the three lanes read apart

LAP: L404 — lanes: the measuring run: the new green's cost, then the three lanes read apart
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: O still things and the mirror; B send only what changed; A the land, the beams and the cliffs; E the measuring run; C the palms as one list, which does not land; P the check that the pictures are the same, then O's, B's and A's work joined and looked at. Harmonia lands once, at the end.

## His words
- 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 05:25: "keep in mind, this is for ultra PCs like ours. Most users will be in the range of 144-240hz monitors. but it doesnt mean we cant push beyond that and make it for ourselves first."
- 12-22 22:53: "...optimized while remianing good looking while also getting even better as its optimized"
- 04:14, on the lap before: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.
All in `loop/start_smooth_2_2026-12-23-L.md` and `loop/cut_l403_later_2026-12-23.md`.

## What must come out
1. **First, the new green:** `FULL` at 160 beside 110 (`kit/thin.js`), in pairs, two rounds, the turn of the ring and one place outside, with pictures of the same views. The last lap had one round: 9.1 to 10.4 ms typical, 14.2 to 19.7 slow. He was told that; now it gets a real figure. No choice from you: the figures and the pictures, and he decides.
2. **Then the lanes:** at the hub, outside and over the map, frames **running** and not one at a time, with script, the browser's own process and the card read apart. The question: **do the three run side by side?** Then each has to be under 2.8 ms; if not, their sum has. The research page assumes the first from two different runs. "They do not" is as good an answer.
3. **Cars that cost what cars cost:** the grey boxes get as many draws as a real car has, by the way `app/home/world/kn5car.js:91` merges a car to one draw a material. His own cars are not opened, so `--cars-from` stays off: take the count from what is already written down, or say it is a guess. One pair: boxes as today beside boxes like cars.
4. **The page:** `exo_memory/loop/sheet_world_cost_2_2026-12-23.md`, at most 5000 bytes: the three answers first, each with the sheet's error beside it; then the table; then what is still not known; then the one command for D.

**The must:** two rounds agree within the sheet's error, or the page says they do not. No whole switch-by-switch sheet tonight: it takes about 10 minutes of the machine alone, and the next step does not need it.

## What was read in the code (T-180 at 935f8ec; check it yourself)
- A frame's parts one at a time add to 17.3 ms at the hub; running it was 9.1, about its script alone.
- The card's clock came out at 74 % of a planted 4 ms.
- The grey box: `consonance/benches/lib/hubworld.js:37`, one mesh, one material.

## READ FIRST (paths under `exo_memory/`)
1. His words above.
2. `research/frame_rate_standards_and_beyond_2026-12-23.md`, sections 1, 5 and 6.
3. `loop/framerate_swarm_2026-12-23/9_critic_our_code.md`: "What fell" and the table of ten. Then `0_measured_still_things.md` beside it.
4. The report your piece comes from, same folder: `9_critic_our_code.md`: "What has to be true for 2.8 ms", and `4_pixels_and_passes.md`: "A fault in our card clock".
5. `loop/sheet_world_cost_2026-12-23.md`: your own first sheet.
The hand-back names which of these you opened.

## Yours
`consonance/benches/world/frame-times/**`, `consonance/benches/lib/hubworld.js`, and the page. `consonance/benches/world/map-stills/**` is P's.

## How to work
- **The game's code is only read:** a detached worktree `C:/consonance-scratch/e-l404-t180` at 935f8ec. The other number for `FULL` is a change made as the file is served (`patches` in `hubworld.js`), so nothing in T-180 is edited.
- **The room's side** (the bench, the hand-back, your line in `exo_memory/map/E.md`): worktree `C:/consonance-scratch/e-l404-lanes`, branch `e-l404-lanes`, from `C:/Consonance/lighthouse` at f1ecf32.
- Commit or remove everything before you hand on; a file git was never told about turns the gate red. Pictures, records and browser profiles go to `C:/consonance-scratch/e-l404-out/`, never into a worktree, except a few small .jpg.
- **New files:** a `## MAP.md lines for Harmonia` section in the hand-back, one line a file. The changelog line goes in the hand-back too.
- **Benches before scripts:** `node consonance/benches/bench.js show map-stills`, `show frame-times`. Both need `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core`. Read there, write nothing there.
- **Browsers and more than three test files** go through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`: two slots for six of you, so keep runs short. Muted, titled `zz-headless-test`, no window on his screen. No run without an end of its own at 6 minutes.
- **You hold the machine alone,** for about a minute a run, never two runs on end without a gap: five others wait for a slot. Say on the board when it begins and when you let go. A needs one turn of two minutes for the land's card time: give it after your first run. P needs one at about 06:55. This machine only compares one thing with another; the figures that count are D's.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture. His own cars are not opened; his tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.
- Up to 3 helpers, each with its own files. Another part's file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.
- **Hand on by 06:55.** The green first, then the hub's lanes, then the rest: hand on what stands and name what does not. The machine goes off at 08:00.

## Hand-back
`exo_memory/handback/p-l404-lanes-E_2026-12-23.md`: first line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the page's three answers; how far two rounds were apart; what stayed unmeasured. The first block at most 15 lines, the whole at most 6000 bytes.
It carries this line, and no other BASE line:
    BASE: C:/consonance-scratch/e-l404-lanes f1ecf329cd04511f8050dfe95a32b853c101157b

BASE: C:/consonance-scratch/e-l404-lanes f1ecf329cd04511f8050dfe95a32b853c101157b
SOURCES: exo_memory/loop/start_smooth_2_2026-12-23-L.md; exo_memory/loop/framerate_swarm_2026-12-23/9_critic_our_code.md
NEXT: E hand_on exo_memory/handback/p-l404-lanes-E_2026-12-23.md when the three answers stand or are named as open; the app rings Harmonia when the pass is in
