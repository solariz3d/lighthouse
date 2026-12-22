# Packet D761, node names: pane O: one branch out of six, then the last clean-up

LAP: D761 — names: one branch out of six, then the last clean-up
(same lap: round 2 of lighthouse lap 3, the fixes from round 1's lists.)
TIER: prove it (concurrency, stored data, gate) — seen at once: no; cheap to undo: no
WHO HAS WHAT: A delivery, seats, mcp. B graph, graph_register, pane_exit, premise, warm. C base, capture, record, main. E intake, graph_gates, lap_holders, cut_at_handback, lap-row. O the launcher, the page, the set-up scripts, js-suite. P the hooks, the state files, chain-status. Then O merges all six.

## The job
You get this once all six fix pieces are in. It is the last work before Harmonia.
0. The graph was registered afresh at 14:3x without E's piece, because it was already green. Its branch `e-d761-fix` (3d199773b) belongs in the merge all the same.
1. **Merge** the six fix branches (`a-d761-fix` … `p-d761-fix`) into a new branch `o-d761-names`, one at a time, `--no-ff`, and stop on a conflict you cannot settle by reading both sides. Rebuild `portable-paths.baseline.json` with its tool once, at the end.
   Right after the merges, two seams:
   - **F3, the graph.rs half:** apply `C:/consonance-scratch/e-d761-fix/exo_memory/handback/p-d761-fixE-E_2026-12-22_evidence/graph_rs_for_the_merge.patch` (E wrote it, I read it). It needs both B and E in. If B has changed `finish`, place it by hand: no row is written, the claim is given up, and any real red beside it still counts. Run its test.
   - **p3#5, your page with C's record.rs:** a question queued in the middle of a job is seen as taken, and words about the old job are not its answer. If C lists its half as open, your time limit stands.
2. **Read the five you did not write,** as a second reader: does each fix do what its finding needs, and does anything get worse? Only something that breaks or loses work goes back, to me. The rest is listed as open. Say that nobody has yet read yours; Harmonia will.
3. **C5: take "retire" out of the code's own names** (58 .rs and .js files said it). Pick one plain word for each meaning and say which. Saved files, ledgers and logs keep their old words and are still read: a test holds that. Do it by script, in its own commit, so it can be undone alone.
4. **C4:** compiler warnings to zero. Remove dead code only after looking for its callers; never just silence a warning.
5. **C2:** a test that fails when a file over 3,000 lines grows, with the sizes taken at the end of this branch. Raising a number is allowed, by hand, with its reason beside it.
6. **C6:** the small words at MAP.md:111 and in SEED.md.
7. Run the Rust tests of the app once, and the JS tests that read what you changed (`touched-tests.js`). Not the full suite: that is Harmonia's.
If the renaming would take the rest down with it, leave it out and hand on the merge: the fixes matter more.

## Where the findings are, with the steps and the test each needs
Ids that begin with p are in the round 1 hand-backs; ids that begin with F are in E's.
- A: `C:/consonance-scratch/a-d761/exo_memory/handback/p-d761-openA-A_2026-12-22.md`
- B: `C:/consonance-scratch/b-d761/exo_memory/handback/p-d761-openB-B_2026-12-22.md`
- C: `C:/consonance-scratch/c-d761/exo_memory/handback/p-d761-openC-C_2026-12-22.md`
- O: `C:/consonance-scratch/o-d761/exo_memory/handback/p-d761-openO-O_2026-12-22.md`
- E: `C:/consonance-scratch/e-d761/exo_memory/handback/p-d761-audit2-E_2026-12-22.md` and `C:/consonance-scratch/e-d761/exo_memory/handback/p-d761-audit2-E_2026-12-22_evidence/findings.md`
- Kept off the repo, never committed or quoted: `C:\Consonance\instances\librarian\notes\audit_code_2026-12-22\`

## His words
13:22: "when i started explaining the hub shit i wanted you to work on it after doing all of the lighthouse stuff". The hub waits for this lap.
12-21 23:01: "FUCK the test suites, until WE find our own bugs to fix then we test how to fix it, not always testing everything assuming every single thing we make is going to be broken".

## READ FIRST (copy into every packet and the landing packet)
1. `loop/plan_after_restart_2026-12-22-L.md`: "Lap 3" and "How these laps run".
2. `loop/map_code_integrity_2026-12-22-L.md`: the audit, its method and what it left out.
3. D759's hand-backs, on their branches: what each says it left open.
4. `loop/handoff_lighthouse_2026-12-22-L.md`, "D must apply".
5. Kept off the repo, never committed or quoted: `C:\Consonance\instances\librarian\notes\audit_code_2026-12-22\`. A security detail stays out of commits, hand-backs and branch names until it is fixed.
All of these paths are under `exo_memory/` unless they begin with a drive.

## How to work
- **Your own worktree `C:/consonance-scratch/o-d761-names`, branch `o-d761-names`, made at d6c873a61.** Not at a newer main: the check compares with that commit. D759 is in it.
- Failing tests to start from: none. Take them with `git cherry-pick` or by hand.
- **Test first:** the failing test, then the fix, then the test green. A finding you cannot show by a failing test is dropped, by name.
- The order above is the order of worth. Small and right beats complete: what is not done is listed as open and holds nothing.
- Security detail stays out of commits, hand-backs and branch names: the repository is public.
- **The machine:** cargo under heavy-run, `CARGO_BUILD_JOBS=6`, `CARGO_TARGET_DIR=G:/consonance-temp/o-lap3-target`. Its two slots are the limit, so read and write while you wait. Nothing else on G:. If C: has under 30 GB free, start no build and say so.
- Helpers: 3 at most. Commit by named path. Push nothing, install nothing.

## Hand-back
`exo_memory/handback/p-d761-names-O_2026-12-22.md`, on your branch, first line `VERDICT: GREEN`, HOLD or RED. Then: each id, fixed (commit, test) or open (why); the red and the green run, each with its command; what Harmonia must do (MAP lines, installs); what he should look at after the restart. At most 12,000 bytes.

BASE: C:/consonance-scratch/o-d761-names d6c873a61314d33249148435907a68422c084d42
SOURCES: C:/consonance-scratch/a-d761/exo_memory/handback/p-d761-openA-A_2026-12-22.md; C:/consonance-scratch/b-d761/exo_memory/handback/p-d761-openB-B_2026-12-22.md; C:/consonance-scratch/c-d761/exo_memory/handback/p-d761-openC-C_2026-12-22.md; C:/consonance-scratch/o-d761/exo_memory/handback/p-d761-openO-O_2026-12-22.md; C:/consonance-scratch/e-d761/exo_memory/handback/p-d761-audit2-E_2026-12-22.md; C:/consonance-scratch/e-d761/exo_memory/handback/p-d761-audit2-E_2026-12-22_evidence/findings.md; exo_memory/loop/map_lap3_2026-12-22-D.md
NEXT: O hand_on exo_memory/handback/p-d761-names-O_2026-12-22.md when the pieces you finished are green; the app rings Harmonia, who lands the lap
