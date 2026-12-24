# A's carry (written 2026-12-24, L405 mirror; the older threads below are from 12-19 to 12-23)

Open the file before trusting a line here.

## Live threads
- **L405 `mirror`, handed on 12-24:** the turntables' mirror leaves out the cars of far decks (`themes/og.js` `MIRROR.FAR`; `W.mirror.far(yes)` switches it for a measuring tool). Hand-back `exo_memory/handback/p-l405-mirror-A_2026-12-24.md` (branch `a-l405-rec`, worktree `C:/consonance-scratch/a-l405-rec`, until the land); builder `a-l405-mirror` in `C:/consonance-scratch/a-l405-mirror`. The time it saves is O's to measure; under 0.5 ms it stays out. Scripts in `C:/consonance-scratch/a-l405-mirror-out/`: `edits.cjs` (the change as pieces, served over the file for a look, then written by `apply.cjs`), `look.cjs` (the cut off and on in one opening), `diff.cjs`.
- **L405 `cars`, handed on 12-24, green:** his three cars in marble in the Ring's loop. Hand-back `exo_memory/handback/p-l405-cars-A_2026-12-24.md` (same branch); builder `a-l405-cars`, its head in the hand-back; `marble.js` and the loop's water are B's from there. Scripts in `C:/consonance-scratch/a-l405-cars-out/`. Not mine and left: a long frame in `kit/pack.js` just after the Ring is built.
- **L405 `stones`, handed back green 12-24:** `exo_memory/handback/p-l405-stones-A_2026-12-24.md`, builder `a-l405-stones` at 668fe29.
- **D789 `base`, handed back green 12-23:** `exo_memory/handback/p-d789-base-A_2026-12-23.md`, builder dcb218d on `a-d789-base`.
- **D792 `ramp`, handed on:** `exo_memory/handback/p-d792-ramp-A_2026-12-23.md`, builder branch `a-d792-ramp`.
- **L393 drivetest, handed back green:** `exo_memory/handback/p-l393-drivetest-A_2026-12-21.md`, builder `a-l393-drivetest` at 8e1a198, worktree `C:/consonance-scratch/a-l393-drivetest/`. The testpiece laid by `buildPath`/`buildMesh`. For any drive surface: `buildMesh(…, { chordErr: 0.001, maxAcross: 0.9 })`, stations every 0.25 m, the lane 1 mm over the rule; the defaults fail the rule on a 9 m helix (§4). A scratch track folder exists (`a-l393-drivetest-evidence/t180b_drivetest/`) with no markers. Open call: a held half-grade stretch, or one 8 m curve (29 mm under the box against 53; §5).
- **L393 testpiece (Blender), green:** `exo_memory/handback/p-l393-testpiece-A_2026-12-21.md`, `a-l393-testpiece` at 111c3a8. Before he drives: a belly seen in the ramp is not a scrape (§5).
- **Guard 3, third form (D742):** `exo_memory/handback/p-d742-guard-A_2026-12-19.md`, branch `d742-guard-A`. Open gaps: 8.3 short names, `%2e`, double encoding.

## How this seat works best
- **The gate is its own command, read before the work:** `heavy-run.js --wait-game`, then `--status`, and only then the run in a NEW command. Twice on 12-21 I chained the work behind `--status` in one line. Stop on a hold or `"timing":true`; read it again after a push or a commit.
- **Never start a process in the same breath as the gate.** Read the gate's answer, then run. Under a queue of holds, write each edit whole and let one queued job test, picture and commit.
- **A long frame at the moment my work starts is not thereby mine:** one opening with the work emptied out and one profiled opening name it.
- **Scan `exo_memory/research/INDEX.md` before the web**, and before calling anything "not known".
- The verdict line is the bare machine form, `VERDICT: GREEN`, nothing after the word.
- No `python` here: edit with the Edit tool, never chain a run behind an edit that may not have applied. A file copied from the builder's worktree has CRLF; a node edit script must read both endings.
- A grade read off triangles is the row's whose long edge the triangle has: read it on a vertex row or over a chord.
- Sparse worktree from Git Bash: `MSYS_NO_PATHCONV=1 git sparse-checkout set --no-cone /path`; after `worktree add --no-checkout`, `git read-tree -mu HEAD`.
- Read a decisive line two ways before you act on it. Write logs to scratch and copy figures from the output.

## Where to look first
- The core: `consonance/src-tauri/brief/core/shared.md`, `builder.md`.
- My map's last lines: `exo_memory/map/A.md`.
- The latest packet in `exo_memory/loop/` naming A.
