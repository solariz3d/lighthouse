# Packet D762, node janitor: pane A: the janitor frees what is really unused

LAP: D762 — janitor: the janitor frees what is really unused
TIER: prove it (deletes, stored data) — seen at once: no; cheap to undo: no
WHO HAS WHAT: B, C, E the folder list. P the deleting, after the list. A the janitor, read by E. O the bench system, tried by C. Harmonia lands once.

## The job
It frees 0 GB a day while C: grows about 23 GB. P found why (`exo_memory/handback/p-d761-lists-P_2026-12-22.md`, the janitor part):
1. `worktrees_dirs` in `~/.consonance.json` does not name `C:/consonance-scratch`, where the worktrees are.
2. `recentPaneText` counts a path as in use when it was only printed: 125 of 143 clean worktrees, 77 GB. In use has to mean that somebody works there: their folder, or a file they wrote or a command they ran in it.
3. The build-folder rule skips a build folder that is not inside a worktree: 94 GB.

Fix 2 and 3 in the code, a failing test first for each. For 1, do not edit his settings: give Harmonia the exact line.
**What must stay safe, each with a test:** a worktree with a change or an untracked file; a commit that is only on this machine; a hold; a link anywhere inside; a folder a live builder works in, also one who has been quiet for some hours; `.build/<letter>`; and the whole of `C:/consonance-scratch/benches/`, which O's bench system looks after itself. A build folder is known by what cargo writes in it, never by its name; one without cargo's marker file is kept.
**Then the real disk, plan only, never `--apply`:** run it with the new setting given by `CONSONANCE_WORKTREES_DIRS`. Do this early: P will be deleting. None of the 30 worktrees P names as "not on the list" may be in the plan (he has not said yes to those); if one is, say which and why, and what holds it back.
The scheduled run at 05:40 uses `--apply` from the main checkout, so once this lands it deletes with nobody watching. Read your change with that in mind.
**Also, two lines of words:** `brief/BUILDING.md:412` ("It comes once: … rings no one") and `brief/core/main.md:91` say Harmonia cannot be rung twice in a lap. B's D761 change lets the app ring her again when a red is cleared after the first ring. Read `graph.rs` and make both say what it does. main.md may not grow.
**The score:** GB the plan would free on the real disk, before and after; each safe case red when its guard is taken out.

## His words (12-22, through the librarian's note)
- 14:40: "bruh i think we should just delete them and then moving forward, design a DESIGN lul that makes all builders work benches they make, have a specialized purpose that can then be reused again and again, but then it also continues to make more benches when it needs to, uses the ones it has when it needs it, etc, you get what I mean? The only problem i imagine now is retrieval once its like fucking massive"
- 14:47: "wait its not designing the benches directly, its making a system that when making a new bench, isnt just made purely for the one built it is required for, but rather can be used universally anywhere to replicate the intended purpose more broadly, you get what I mean"
- 14:49: "and then with this, they wouldnt need to spam make so many benches for similar work, but slightly different remixes or versions of a table. The first time the bench is made, it is all of those remixes of the purpose of the bench in one. But anyway if this is done right, there wont be a spam or flood of new benches every day if we are smart and make efficient benches that can be used effectively for a broader array of activities or builds."
- 14:51: "new benches arent rare at first, but once we accumulate them over weeks of working, they should stop being made almost completely"

## READ FIRST
1. `exo_memory/librarian/2026-12-22.md`, the sections 14:31, 14:40, 14:47, 14:49 (with its 14:51 line). A struck line there is overruled.
2. `exo_memory/handback/p-d761-lists-P_2026-12-22.md`, the part "What could go", and its evidence folder.
3. `exo_memory/third_place/plan_sealed_scratch_2026-12-13.md`: the older plan for old scratch: keep results, drop build output.
4. `exo_memory/research/INDEX.md`: open what bears on your piece, and name in the hand-back what you opened.

## How to work
- **Your own worktree `C:/consonance-scratch/a-d762-janitor`, branch `a-d762-janitor`, made at 420e83049.** Commit there by named path, with your line in `exo_memory/map/A.md`.
- **Delete nothing**. Write only your own files. Needed in another builder's file: put the lines in the hand-back, or raise your hand at MAIN if it stops you.
- The app is not restarted, no AC run, and `board.jsonl` and the pane logs are left alone. The repository is public: no key, token, email or private project name in anything you commit. G: is not touched except `G:/consonance-temp`.
- If C: has under 30 GB free, start no build and say so. Helpers: 3 at most. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d762-janitor-A_2026-12-22.md`, on your branch, first line `VERDICT: GREEN`, HOLD or RED. At most 12000 bytes; the rest goes in `exo_memory/handback/p-d762-janitor-A_2026-12-22_evidence/`. Every figure with the command that made it.

BASE: C:/consonance-scratch/a-d762-janitor 420e8304967a048b78f617a172bb425fbad9e1f1
SOURCES: exo_memory/librarian/2026-12-22.md; exo_memory/handback/p-d761-lists-P_2026-12-22.md; exo_memory/handback/p-d761-landing-R_2026-12-22.md
NEXT: A hand_on exo_memory/handback/p-d762-janitor-A_2026-12-22.md when the tests and the plan on the real disk are done
