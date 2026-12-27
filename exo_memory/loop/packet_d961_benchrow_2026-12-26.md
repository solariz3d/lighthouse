# Packet D961, node benchrow: pane A: the there-and-back bench, its one red row

LAP: D765 — benchrow (graph D961)
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: Bravo only what is seen is loaded, joined onto the build after this one (D960); Alpha the one red bench row (D961); Echo what the slow frames along the palms are (D962); Harmonia the checks of what is installed; Charlie and Oscar free for what comes of these; Papa the next Assetto world, after his drive

## His words
None: this is Harmonia's finding at the landing of your D959.

## Where it stands
A bug found at the landing. Your two bench changes, 86c026395, are not on main: `there-and-back/check.test.js`, row "race-then-builder", is red, "the builder drew nothing of the hub's world in 60 s". By Harmonia the bench is right and the stand-in page is not: it makes the world's `W` at the click, and `over()` wraps `W.lend` before the click. Tried in scratch, one line in the page's `world()` beside `e._loop`: `e.W = { lend: () => ({ draw() {} }) };` gave 5 of 5.

## What must come out
1. The row green for the right reason: it still goes red when the builder draws nothing of the hub's world.
2. Your two bench changes ready to land.
**Wrong if** the bench itself was made softer.

READ FIRST: exo_memory/research/running_only_the_tests_a_change_needs_2026-11-25.md, then C:/consonance-scratch/r-d927-land/exo_memory/handback/p-d959-landing-R_2026-12-26.md

## How to work
- Code: `C:/consonance-scratch/a-d805-join-rec`: `git switch a-d862-outside-rec`.
- Do not merge main into your branch: Harmonia joins it, and the mended film bench is there already.
- Runs hidden, muted, BelowNormal, through heavy-run, `--on C:/consonance-scratch/one-hidden-hub`: one hidden hub at a time, and Harmonia's checks run tonight, so expect to wait in line. While acs.exe is open: no hidden hub, browser or Blender, nothing over 3 GB; code goes on. No helpers, no new worktree. Push nothing, put nothing on his machine.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d961-benchrow-A_2026-12-26.md` in `C:/consonance-scratch/a-d805-join-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`, alone on its line; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/a-d805-join-rec 749c10ad92cd478c6232751e17ae0de5482bf52e

BASE: C:/consonance-scratch/a-d805-join-rec 749c10ad92cd478c6232751e17ae0de5482bf52e
SOURCES: C:/consonance-scratch/r-d927-land/exo_memory/handback/p-d959-landing-R_2026-12-26.md
NEXT: A hand_on exo_memory/handback/p-d961-benchrow-A_2026-12-26.md when the row is green and goes red when it should
