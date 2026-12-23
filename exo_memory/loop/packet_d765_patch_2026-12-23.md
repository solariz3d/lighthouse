# Packet D765, node patch: pane C: no black patch on the paint

LAP: D765 — patch: no black patch on the chosen car's paint. same lap; a small piece, before `near`
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: none: one pane, one file. A looks for why the hub runs badly, O at the opening.

## His words
- 12-23 13:36, with a screenshot, in the hub installed today: "when its spinning or moving around with camera, this black mass will come"
- 12-23 04:14, on an earlier lap: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.
The picture: `C:/Users/nname/Pictures/Screenshots/shadow bug on reflection.png`. Look at it first. It shows another maker's car: never copied, never committed.

## What must come out
1. **The cause, settled by one run and not by reading:** the same car, the same view, several turns, with the suspected part on and off. His patch has to be there first: a run that never shows it settles nothing.
2. **No black patch on any car over a full turn,** at three camera heights, by day and by night.
3. The paint still shines beside the picture before, and the turntable's own mirror under the car is untouched.
4. What it does to the time of a frame, if anything, said in one line. It is not the aim.

**Wrong if** the paint looks dead beside before: he would notice that sooner than the patch.

## What was looked at (T-180 at 200fe70f9, read and not run)
The surfaces that carry the screen's own reflections are chosen in `app/home/world/themes/og.js` near :362, and laid over the paint at :364.

## READ FIRST (paths under `exo_memory/`)
1. `loop/note_d765_real_cars_2026-12-23.md`, "For A": how the bench reads his real cars, read only, and what never goes into a commit. The same yes and the same limits hold for you.
2. `consonance/benches/bench.js show map-stills` (in the room's checkout) before you write a camera of your own.
The hand-back names which of these you opened.

LEADS: exo_memory/loop/note_d765_black_mass_2026-12-23.md, after your own read: exo_memory/loop/read_D765_patch_2026-12-23.md

## Yours
`app/home/world/themes/og.js`, yours alone this pass, and `app/test/hub-paint.test.js` (new) if there is something a test can hold without a browser. If the cause is in the car's own shape (`kn5car.js`), say so on the board and ask me before you edit there.

## How to work
- **The game's code:** a new worktree `C:/consonance-scratch/c-d765-patch`, branch `c-d765-patch`, from `C:/Users/nname/Downloads/t180-fresh` at 200fe70f9. That checkout itself stands at an old commit: never build in it or change it.
- **The room's side** (the hand-back, your read, your line in `exo_memory/map/C.md`): worktree `C:/consonance-scratch/c-d765-patch-rec`, branch `c-d765-patch-rec`, from `C:/Users/nname/Desktop/lighthouse` at a48f2ac51.
- Commit by named path. Everything is committed or removed before you hand on. Pictures and browser profiles go to `C:/consonance-scratch/c-d765-out/` and stay there: they show real cars.
- On D set `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command itself.
- **Heavy runs** (a browser, a build, more than three test files) go through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. No run without an end of its own at 6 minutes.
- **While a hub of his is open, no browser of ours runs.** It is open now, and the pause holds every run until he closes it. Until then: read, build, write the run. Look for `t180-track-builder.exe` and `T-180 hub preview.exe` before each run. Close neither, nor `acs.exe`.
- Browsers are headless, muted, titled `zz-headless-test`. No window on his screen.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, car or picture. Push nothing, install nothing.
- A new file gets its line in a `## MAP.md lines for Harmonia` section of the hand-back, and the changelog line goes there too.
- You may refuse or change this brief: say why, with what you saw. GREEN means: this can be merged as it stands.

## Hand-back
`exo_memory/handback/p-d765-patch-C_2026-12-23.md`, written in your `-rec` worktree. First line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the cause and the run that settled it, what changed, where the before and after pictures are, what is weakest. The whole at most 4000 bytes. It carries this line and no other BASE line:
    BASE: C:/consonance-scratch/c-d765-patch 200fe70f9b453df1319e4433bb0708c7b2e143dc

BASE: C:/consonance-scratch/c-d765-patch 200fe70f9b453df1319e4433bb0708c7b2e143dc
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/note_d765_black_mass_2026-12-23.md
NEXT: C hand_on exo_memory/handback/p-d765-patch-C_2026-12-23.md when the patch is gone over a full turn; the app rings Harmonia when the pass is in
