# Packet D762, node janfix: pane A: the janitor keeps what only a worktree remembers

LAP: D762 — janfix: the janitor keeps what only a worktree remembers
TIER: prove it (deletes) — seen at once: no; cheap to undo: no
WHO HAS WHAT: A the janitor, then E reads it. O the bench, then C runs it. Harmonia then lands everything in this lap once; the green pieces wait for this.

## The job
E read your fix and found two faults, both also in the old code. E's hand-back: `C:/consonance-scratch/e-d762-janread/exo_memory/handback/p-d762-janread-E_2026-12-22.md`; its tried patch: `C:/consonance-scratch/e-d762-janread/exo_memory/handback/p-d762-janread-E_2026-12-22_evidence/suggested.patch`. Take it or do better.
1. **A commit only the worktree's own history names.** Removing the worktree deletes that history, so the commit loses its last pointer. Keep such a worktree, asked at the plan and again at the act.
2. **A note saved in a worktree's `target/`** goes unasked. Ask the same question there as for a loose build folder.
3. **One unreadable folder keeps that folder only.** It must not stop the whole plan.
4. **Write the ledger line before the act,** and what came of it after. Today a removal that fails half-way leaves no line, so no undo.
A failing test first for each, and mutation rows for 1 to 4. E's `attack.js` shows both faults: run it before and after, and explain each row still not as wanted.
Then the plan on the real disk again, with the setting given by environment only, never `--apply`: count and GB, against E's 22 and 0.87.

## His words this serves (12-22)
14:40: "makes all builders work benches they make, have a specialized purpose that can then be reused again and again". 14:47: "can be used universally anywhere to replicate the intended purpose more broadly".

## READ FIRST
1. `exo_memory/handback/p-d762-hold-R_2026-12-22.md`: why the landing is held, and what each fix must do.
2. The hand-back named in the job.

## How to work
- Go on in your own worktree `C:/consonance-scratch/a-d762-janitor`, same branch, on top of what is there. Commit by named path, with your line in `exo_memory/map/A.md`.
- `~/.consonance.json` is not touched, and nothing of the room's or his is deleted: made-up folders only. The app is not restarted. `board.jsonl` and the pane logs are left alone.
- The repository is public: no key, email or private project name. Push nothing, install nothing. Raise your hand at MAIN. You may refuse or change this brief: say why.

## Hand-back
A new file, `exo_memory/handback/p-d762-janfix-A_2026-12-22.md`, on your branch, first line `VERDICT: GREEN`, HOLD or RED. At most 6000 bytes; the rest in `exo_memory/handback/p-d762-janfix-A_2026-12-22_evidence/`. The old hand-back stays as it is.

BASE: C:/consonance-scratch/a-d762-janitor 420e8304967a048b78f617a172bb425fbad9e1f1
SOURCES: exo_memory/handback/p-d762-hold-R_2026-12-22.md; C:/consonance-scratch/e-d762-janread/exo_memory/handback/p-d762-janread-E_2026-12-22.md; C:/consonance-scratch/c-d762-try/exo_memory/handback/p-d762-try-C_2026-12-22.md
NEXT: A hand_on exo_memory/handback/p-d762-janfix-A_2026-12-22.md when the tests, the mutation rows and the new plan are done
