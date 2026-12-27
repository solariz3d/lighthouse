# Packet D958, node startagain: pane B: the tests that no longer start measure again

LAP: D765 — startagain (graph D958)
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: Oscar the second thread for the desert in the built app (D957); Bravo the tests that no longer start (D958); Charlie the idle shots and the stops when Build opens (D956); Echo one place read back whole (D955); Harmonia the next hub build and its timing; Alpha the colour of the bushes, at his word; Papa the next Assetto world, after his drive

## His words
26 December, 14:09: "having the idle shots be perfectly smooth, and all movement in the hub is perfectly smooth". What stands here is Harmonia's finding, not his word.

## Where it stands
A bug that was found (Harmonia's finding 1): since 7b6ab9fe (your `app/home/world/outside/grounds_ask.js`) `world-idleclear-land.test.js` ("no camera out on the land…") and two rows of `hub-lists.test.js` stop with `Worker is not defined`: they run in node, where there is none. So nothing watches the cameras out on the land, while Charlie is moving idle shots.

## What must come out
1. The bug is mended: the three rows start and measure again what they were written for; none is made softer to pass.
2. What they then say. A red that is a real camera inside something goes by name on the board for Charlie (D956); you do not move the shot.
3. The hub opens its grounds as before.
**Wrong if** a row is green because it skips; or the page starts the worker another way than today and nobody looked.

READ FIRST: exo_memory/research/webgpu_loading_without_stops_2026-12-23.md, then C:/consonance-scratch/r-d927-land/exo_memory/handback/p-d945-landing-R_2026-12-26.md

## How to work
- Code: `C:/consonance-scratch/b-d812-begin`: `git switch -c b-d958-startagain f9e87b91`.
- Yours: `outside/grounds_ask.js` and the two test files the bug stopped. `made_worker.js` is Oscar's (D957), the shots are Charlie's. Your D936 does not ride the next hub build: it clashes with the builder's join in `hub/roads_yards.js` and `world.js`. Joining it is your next order, after this one.
- Runs hidden, muted, BelowNormal, through heavy-run, `--on C:/consonance-scratch/one-hidden-hub`: one hidden hub at a time. While acs.exe is open: no hidden hub, browser or Blender, nothing over 3 GB; code goes on. No helpers, no new worktree. Push nothing, put nothing on his machine.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d958-startagain-B_2026-12-26.md` in `C:/consonance-scratch/b-d799-hall-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`, alone on its line; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/b-d812-begin f9e87b916def4b9dc01a10dbbf1fa7cafdfbf601

BASE: C:/consonance-scratch/b-d812-begin f9e87b916def4b9dc01a10dbbf1fa7cafdfbf601
SOURCES: C:/consonance-scratch/r-d927-land/exo_memory/handback/p-d945-landing-R_2026-12-26.md
NEXT: B hand_on exo_memory/handback/p-d958-startagain-B_2026-12-26.md when the three rows measure again and what they say is written down
