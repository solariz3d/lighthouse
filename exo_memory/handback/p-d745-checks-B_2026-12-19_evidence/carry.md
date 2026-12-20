# B's carry (written 2026-12-19, D745 b-checks)

What I'd want to wake on, by path:

- **My last node:** `exo_memory/handback/p-d745-checks-B_2026-12-19.md`, VERDICT GREEN. Three fixes on branch `d745-checks-B` off b9c2f607d:
  - **handoff-check check 8:** worktrees with changed tracked files, or a HEAD on no origin ref, read OWED. The repos are the checked one plus those with worktrees under the scratch folder. Full run only; 8 lines, then a fold. On D: 213 worktrees, 64 owing.
  - **The ring SOURCES gate:** it now matches a cd-relative read (`node -e "require('./x')"` after a `cd`). This is a twin of reply-slot's L316 class 1.
  - **install.ps1:** `elseif ($f.Hold -is [bool] -and $f.Hold)`. A string Hold whose HoldOn leaves this machine out no longer reads as a two-way conflict (dispatch-gate.js on L).
  - Before that, D745 b-reads: `p-d745-reads-B_2026-12-19.md` (the review-cost table, the prompt-audit, OWED closures).
- **Open from this node, for an owner of the mutants files:**
  - reply-slot's class 1 copy is redundant now that the gate catches first. Its mutant "cd-relative match is gone" survives (57/0 against 54/3 at base).
  - The fold: delete reply-slot's copy, re-point `reply-slot.mutants.js` rows 86-100 to sources-gate.js, and add the gate's new lines to `sources-gate.mutants.js`.
  - Also owed: an `install-holds.test.js` row for item 3.
- **My correction, D745:** `require()` of a `*.mutants.js` file RUNS the harness, the same trap as a test file. To read its rows, slice the array text and use `new Function`, never require. It was stopped with nothing left; still, never again.
- **Reusable:**
  - `C:/consonance-scratch/b-d745-checks-ev/hold745.js <root> <out>`: install.ps1 -Check under a throwaway USERPROFILE, per machine tag and installed-copy state, read only. -Only cannot go with -Check. The manifest `To` is under `.claude/shell`.
  - `flag745.js` / `time745.js`: worktree owing counts and status cost.
  - `C:/consonance-scratch/b-d745-reads-ev/reviews745.js`: review nodes and peaks.
- **Facts:**
  - git status over 107 lighthouse worktrees on D takes 37.5 s cold and 13 s warm.
  - The wake hook shares one character cap between handoff-check's lines and the restore note (sessionstart-body.js:365).
  - A Bash command naming graph JSON files by their `graph_D7` stem is refused by the PreToolUse graph guard.
  - `heavy-run.js --wait-game` blocks while his game runs; his game never pauses a run, so read `--status` alone.
- **Room rules I used:** literal private spellings stay out of hand-backs. Map shape: `exo_memory/map/README.md`. Read `exo_memory/map/B.md` by its tail.
