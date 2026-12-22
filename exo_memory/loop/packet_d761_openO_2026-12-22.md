# Packet D761, node openO: pane O: what is still open: the page, the launcher and the tools

LAP: D761 — openO: what is still open: the page, the launcher and the tools
(Lighthouse lap 3 of three. The hub, D760, is paused until this lap is landed; your saved work there waits.)
TIER: just do it — seen at once: yes; cheap to undo: yes
WHO HAS WHAT: A, B, C and O the audit's open findings, by file. E the second audit. P three lists. All six only read; the fixes are a second round, once D759 is on main.

## The job
Your share of the audit's findings: every row that `where_now_D_2026-12-22.md` (in the audit folder) lists under these files:
**ui/term.js, ui/app.js, ui/chain-indicator.js, ui/close-small.js, launch.ps1, restore-main.ps1, dev/rebuild-on-close.ps1, dev/shell/install.ps1, dev/shell/lib/ready.js, dev/shell/lib/fresh-guard.js, tools/landing-train.js, tools/state-sync.js, tools/janitor.js, tools/scratch.js, tools/swell-head.test.js, tools/open-items-build.test.js, ui/chain-indicator.test.js**
C and P wrote the D759 fixes here; you did not, which is why it is yours. The last three are tests said to be unable to fail: for each, change the code it guards and see whether it goes red.

1. Read the code of each file before you open the finding. The row's line number was matched by text on an older commit, so find the place again.
2. Give each finding one verdict: **fixed** (the commit or line that fixed it, and the test that holds it), **still there** (the line), or **wrong** (what the code does instead). Open the line every time. A hand-back saying it was fixed is a pointer, not proof.
3. For each one still there: what a person would lose or see, and the smallest failing test that would show it. If it cannot be shown by a test, drop it and say so. Mess with no effect goes in a short list by itself.
4. **Write the failing test for your three worst**, in your own worktree, and run only those. Commit them there marked wip: they start the fixes. Do not fix anything yet. A Rust test runs with a name filter, under heavy-run, `CARGO_BUILD_JOBS=6`, `CARGO_TARGET_DIR=G:/consonance-temp/<your letter>-lap3-target`; two cargo runs at once on this machine, no more.
5. Last, order what is still there by what it could cost him, worst first, and say which files each fix would touch, so I can split the fixes without two builders in one file.

The score: how many of your first three could be shown by a failing test. The four readers together have twelve; fewer than 8 in 10 stops the work from this list.

## His words (13:22)
"when i started explaining the hub shit i wanted you to work on it after doing all of the lighthouse stuff"

## READ FIRST (copy into every packet and the landing packet)
1. `loop/plan_after_restart_2026-12-22-L.md`: "Lap 3" and "How these laps run".
2. `loop/map_code_integrity_2026-12-22-L.md`: the audit, its method and what it left out.
3. D759's hand-backs, on their branches: what each says it left open.
4. `loop/handoff_lighthouse_2026-12-22-L.md`, "D must apply".
5. Kept off the repo, never committed or quoted: `C:\Consonance\instances\librarian\notes\audit_code_2026-12-22\`. A security detail stays out of commits, hand-backs and branch names until it is fixed.
All of these paths are under `exo_memory/` unless they begin with a drive.

## Must do
Every P list names its command, so it can be run again. Suite once, at the landing. Two review rounds, then land with the rest listed as open.

## Wrong if
- P1 finds fewer than 8 of its first 10 open faults can be shown by a failing test: stop working from the audit.
- The critic misses most of the planted false findings again: its verdicts are not used.

## How to work
- **Read this commit:** 647bf58eeb4fc1e9d7b262d84889465f7c84c1cc (branch `r-d759-land`, the merged D759 code; its landing is still being checked). Make your own worktree `C:/consonance-scratch/o-d761`, branch `o-d761`, at that commit. Harmonia's own worktree is hers: never open a file there for writing.
- **What may be written where.** The audit folder `C:\Consonance\instances\librarian\notes\audit_code_2026-12-22\` is never committed or quoted. In your hand-back a finding goes by its id, its file and line, its verdict and a few plain words. If it is a real way into his machines, or concerns a credential, give the id and "detail kept off the repo", and put the rest in that folder as `lap3_openO.md`. The repository is public, branch names and commit messages included.
- Commit your hand-back, its evidence and your line in `exo_memory/map/O.md` on your branch, by path. Push nothing.
- Every list names the command that made it.
- Helpers: 2 at most, read only.
- D759's landing keeps priority for the machine: run nothing heavy while a lock says it is installing or timing. If C: has under 30 GB free, stop and say so.
- Raise your hand at MAIN, never at another builder. You may refuse or change the brief: say why, with what you saw.

## Amended
TOUCHES: install, push, a hook or gate — seen at once: yes, this piece only reads those files and its product is a list; cheap to undo: yes, nothing outside your own worktree changes

## Hand-back
`exo_memory/handback/p-d761-openO-O_2026-12-22.md`, first line `VERDICT: GREEN` when the list is complete, HOLD or RED if not. Then the counts, then the list, then what you did not read. At most 16,000 bytes; the rest goes in `exo_memory/handback/p-d761-openO-O_2026-12-22_evidence/`.

SOURCES: exo_memory/loop/map_lap3_2026-12-22-D.md; exo_memory/loop/plan_after_restart_2026-12-22-L.md; exo_memory/loop/map_code_audit_2026-12-22-L.md; C:\Consonance\instances\librarian\notes\audit_code_2026-12-22\where_now_D_2026-12-22.md
NEXT: O hand_on exo_memory/handback/p-d761-openO-O_2026-12-22.md when the list is complete; the app rings Harmonia once all six are in
