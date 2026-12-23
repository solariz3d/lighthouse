# Packet D765, node opening: pane O: the hub opens in half the time

LAP: D765 — opening: the hub opens in half the time. same lap; it comes beside your step: start now, and take the step's figures when the machine is quiet
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: none: one pane, one cause at a time. The others keep their pieces.

## His words
- 12-23 13:27, on the hub installed today, its first opening on D: "right away it takes way too long to loead"
- 12-23 04:14, on an earlier lap: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.
His own opening gives no figure: our runs had every processor thread busy.

## What must come out
1. **Shown whole in at most half of today's time on the same machine,** the first opening and the second, before and after from the same command (bar F2, `loop/plan_world_fast_first_2026-12-23-L.md:26`).
2. **The picture is the same when it shows:** never bare, never in the wrong colours. `map-stills --same` against the base once it stands.
3. **No frame over 50 ms from the moment the hub shows** because of what you moved to later.
4. How many shaders are made before it shows, before and after, and how long the slowest takes.
5. One test that fails on today's code and passes on yours.

**The first landing does not wait for the whole bar.** Take the biggest cause first. When it is out and measured, hand on, GREEN if it can be merged as it stands, with the bar beside the figure you reached. What is left is named by size for the next pass.

**Wrong if** the hub shows sooner but the wait has only moved: a stop at the first turn of the ring, or places that come in much later than today.

## What was looked at (check it yourself)
- Your `store-plain.log` and `store-big.log`, 200fe70f9: opened in 16.8, 21.7, 30.7 and 15.4 s, 185 pipelines in `compile` at the first and at the second opening alike.
- `longest` in those logs (4.3 to 5.0 s) is the slowest pipeline of `compile` (`store.js`: `dur.at(-1)`), not a frame. The start note's "Added 13:28" calls it a frame; that is a misreading, and nobody has yet measured a frame of that length in this build.
- P's sheet, on L at d34b89c: whole after 15.7 s and 10.6 s; shaders hold 11.5 and 6.7 s of it; `compile` ends when its slowest shader does, `hub-roof`, 4.4 to 5.2 s; then `hub-shell/lower ring`, `gate`, `hub-floor`. Why the same shaders are made again at the second opening is not known; a full store and a changed address were ruled out.
- The roof's surface is made in `app/home/world/hub/roof.js`.

## READ FIRST (paths under `exo_memory/`)
1. `handback/p-l403-opening-P_2026-12-23.md`, whole: where the seconds go, and what was ruled out.
2. `loop/start_hub_pack_1_2026-12-23-D.md`, "Added 13:28", with the correction above.
3. `loop/plan_world_fast_first_2026-12-23-L.md`, pieces 1 and 3, F2.
4. `research/frame_rate_standards_and_beyond_2026-12-23.md`, sections 1, 2 and 5.
The hand-back names which of these you opened. The bench is there: `opening()` in `consonance/benches/world/frame-times/opening.js`, second by second; it is read, not edited (B is in that folder).

**Research on this piece, read before building (added 14:35):** `exo_memory/research/webgpu_loading_without_stops_2026-12-23.md`. The hand-back says what you took from it.

## Yours
- `app/home/world/world.js`, `entry.js`, `hub/*.js`, `themes/og.js`, `app/test/hub-opening.test.js` (new), `app/test/hub-roof.test.js` and `hub-shell.test.js` if a surface changes there.
- `world.js` is in your step too. If the two do not meet, branch from the base; if they do, build on `o-d765-step` and say so (its files are in this node's list for that).
- Not yours: `outside/desert.js` (P), `areas/index.js` (E and C), `areas/*`, `kit/*` (C). If the biggest cause lies there, say so on the board and ask me: do not work around it.

## How to work
- **The game's code:** a new worktree `C:/consonance-scratch/o-d765-opening`, branch `o-d765-opening`, from `C:/Users/nname/Downloads/t180-fresh` at 200fe70f9. That checkout itself stands at an old commit: never build in it or change it.
- **The room's side** (the hand-back, your line in `exo_memory/map/O.md`): worktree `C:/consonance-scratch/o-d765-opening-rec`, branch `o-d765-opening-rec`, from `C:/Users/nname/Desktop/lighthouse` at a48f2ac51.
- Commit by named path. Everything is committed or removed before you hand on. Records and browser profiles go to `C:/consonance-scratch/o-d765-out/`, never into a worktree, except a few small .jpg.
- On D set `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command itself.
- **Heavy runs** (a browser, a build, more than three test files) go through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. No run without an end of its own at 6 minutes.
- **He has the hub open now.** Counting shaders and naming causes needs no quiet machine: start there. Seconds are taken with the exclusive hold and no hub open, before and after in turn, for the runs only, with a board line when it is off. His programs are called `t180-track-builder.exe` and `T-180 hub preview.exe`: look for both, close neither, nor `acs.exe`.
- Browsers are headless, muted, titled `zz-headless-test`. No window on his screen. His cars, tracks, saves and AC folder are not opened: use `cars:30`.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, car or picture. Push nothing, install nothing.
- A new file gets its line in a `## MAP.md lines for Harmonia` section of the hand-back, and the changelog line goes in the hand-back too: neither file is edited on your branch.
- You may refuse or change this brief: say why, with what you saw.
- What misses its must is taken out of the branch and named. GREEN means: this can be merged as it stands.

## Hand-back
`exo_memory/handback/p-d765-opening-O_2026-12-23.md`, written in your `-rec` worktree. First line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the seconds before and after for both openings beside the bar, the shaders before it shows, what comes later now and when, what is left by size, what is weakest. The first block at most 15 lines, the whole at most 5000 bytes. It carries this line and no other BASE line:
    BASE: C:/consonance-scratch/o-d765-opening 200fe70f9b453df1319e4433bb0708c7b2e143dc

BASE: C:/consonance-scratch/o-d765-opening 200fe70f9b453df1319e4433bb0708c7b2e143dc
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-l403-opening-P_2026-12-23.md; C:/consonance-scratch/o-d765-out/store-plain.log; C:/consonance-scratch/o-d765-out/store.js
NEXT: O hand_on exo_memory/handback/p-d765-opening-O_2026-12-23.md when the biggest cause is out and measured; the app rings Harmonia when the pass is in
