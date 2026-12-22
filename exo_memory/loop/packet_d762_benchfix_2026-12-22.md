# Packet D762, node benchfix: pane O: the bench never touches the checkout it is called from

LAP: D762 — benchfix: the bench never touches the checkout it is called from
TIER: prove it (deletes) — seen at once: no; cheap to undo: no
WHO HAS WHAT: A the janitor, then E reads it. O the bench, then C runs it. Harmonia then lands everything in this lap once; the green pieces wait for this.

## The job
C ran two past jobs on your benches from the card alone, with nothing edited: that test passed. C also found one fault. C's hand-back, sections 1 to 3: `C:/consonance-scratch/c-d762-try/exo_memory/handback/p-d762-try-C_2026-12-22.md`; its proof: `C:/consonance-scratch/c-d762-try/exo_memory/handback/p-d762-try-C_2026-12-22_evidence/reach.cjs.txt`.
1. **Git's own variables.** Started from inside a git hook, `use` works on the caller's checkout, and an uncommitted edit was lost while the bench said green. Drop the names `git rev-parse --local-env-vars` lists before every git call and every test run the benches start: in `lib/tree.js` and in `bench.js`. Look for any other call yourself.
2. **Refuse a tree folder that is a link,** in `openTree`.
3. A test from C's `reach.cjs` for both, red first.
4. **The cards:** `--out` and `--seat` on both and in the usage line. "Only read" becomes what is true: a first use adds an entry to the project's `.git`.
5. If they are as small: one example row with `also` for break-code, and `new` refusing a past job that names no file in `exo_memory/handback`. If not small, leave them, by name.
Nothing beyond these five.

## His words this serves (12-22)
14:40: "makes all builders work benches they make, have a specialized purpose that can then be reused again and again". 14:47: "can be used universally anywhere to replicate the intended purpose more broadly".

## READ FIRST
1. `exo_memory/handback/p-d762-hold-R_2026-12-22.md`: why the landing is held, and what each fix must do.
2. The hand-back named in the job.

## How to work
- Go on in your own worktree `C:/consonance-scratch/o-d762-bench`, same branch, on top of what is there. Commit by named path, with your line in `exo_memory/map/O.md`.
- `~/.consonance.json` is not touched, and nothing of the room's or his is deleted: made-up folders only. The app is not restarted. `board.jsonl` and the pane logs are left alone.
- The repository is public: no key, email or private project name. Push nothing, install nothing. Raise your hand at MAIN. You may refuse or change this brief: say why.

## Hand-back
A new file, `exo_memory/handback/p-d762-benchfix-O_2026-12-22.md`, on your branch, first line `VERDICT: GREEN`, HOLD or RED. At most 6000 bytes; the rest in `exo_memory/handback/p-d762-benchfix-O_2026-12-22_evidence/`. The old hand-back stays as it is.

BASE: C:/consonance-scratch/o-d762-bench 420e8304967a048b78f617a172bb425fbad9e1f1
SOURCES: exo_memory/handback/p-d762-hold-R_2026-12-22.md; C:/consonance-scratch/e-d762-janread/exo_memory/handback/p-d762-janread-E_2026-12-22.md; C:/consonance-scratch/c-d762-try/exo_memory/handback/p-d762-try-C_2026-12-22.md
NEXT: O hand_on exo_memory/handback/p-d762-benchfix-O_2026-12-22.md when the red test is green and both benches still pass their own checks
