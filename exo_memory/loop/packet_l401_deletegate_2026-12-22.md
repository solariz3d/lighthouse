# Packet L401, deletegate (O): the delete gate sees nested deletes, by the smaller design

LAP: L401 (the LAP.md row, open the code up) … LEDGER ID: L401.
TIER: prove it (gate, deletes) — seen at once: no; cheap to undo: yes
SPLIT: six roots, each a sink, nothing between them (`exo_memory/loop/graph_L401.json`): A the small fixes and then the split of main.rs, E the lap gates, C the launcher and the buttons, B the tools that delete or replace, P the hooks' shared file and the installer, O the delete gate and the push gate. Then one landing by Harmonia. Every builder has a piece.

## READ FIRST
1. His words, whole:
- 12-22 01:44 and 01:47: "what about cleaning up the codebase project what was it called"; "check how the integrity of the code is".
- 12-22 02:17: "yes but also, shouldnt we wait for the fast efficiency update and restart before starting this massive job? Its still taking way too long, not the swarms".
- 12-22 02:21: "so besides whats in motion, maybe we should make a comprehensive plan for after restart". 02:24, his go to that plan: "Go".
- 12-21 23:01: "i had an even better idea, FUCK the test suites, until WE find our own bugs to fix then we test how to fix it, not always testing everything assuming every single thing we make is going to be broken". 12-02, standing beside it: "we cant let it erode our build quality over time".
2. `exo_memory/research/review_convergence_2026-12-06.md:40-54`: when a review stops.
3. `exo_memory/research/running_only_the_tests_a_change_needs_2026-11-25.md:74-114`: which tests are worth keeping and running.
4. `exo_memory/research/mutation_testing_at_scale_2026-12-03.md:29-34` and `:44-60`: mutants only on changed code, few of them.
5. `exo_memory/research/authority_between_agents_2026-12-22.md:8-36`: a builder that hears the leader first looks less for itself.
Your hand-back says, by number, which you opened.

## Outcome
The delete gate sees a delete inside a subshell, a block or `bash -c`, loses nothing it catches today, and refuses nothing harmless that it allows today. The push gate gets the same look.

## Part 1: the delete gate, from your own smaller design
Start from the **installed** gate, not from last lap's branch. The design is yours: `exo_memory/handback/p-l398-deletegate-O_2026-12-22.md:62-94`. The eight cases are at `:21-43`, and on the OWED row (`exo_memory/loop/OWED.md:75`).
1. Each of the eight gives the installed gate's answer or a better one.
2. Your three properties hold, as you wrote them: (a) a command with nothing nested gets the installed decision exactly, measured on real Bash and PowerShell lines from the session logs, with no harmless command newly refused; (b) a nested delete is named as it would be alone; (c) the installed targets are always among the new ones. E's three attack sets are the acceptance rows.
3. **The stop is yours too:** if (a) or (b) needs a list of exceptions to pass, stop. The gate stays as installed, nested deletes are a named gap, and no third design is tried this lap.
4. A critic reads the design before the code is finished. You wrote last time that this is where the time went.

## Part 2: the push gate
`consonance/hooks/push-gate.js` reads command lines too, and it is what stands between a credential and GitHub. After your own read of it: find pushes it does not see, and harmless commands it refuses, and fix the ones you can show with a row. What it refuses today when it cannot tell, it still refuses.
If it needs the same reader as part 1, it requires it from delete-gate.js. No third file: a new library needs a row in install.ps1, and P has that.

**The parts are separate commits.** If one fails, leave it off the branch and say so. The verdict is about what is on the branch: one part done and the other left off is GREEN.

## Checked
- The installed delete gate is the one on main; L398 landed your record and none of the code (`exo_memory/handback/p-l398-land-R_2026-12-22.md`).
- delete-gate.js uses scratch.js as a library for its holds (`dev/shell/install.ps1:270`). B is changing scratch.js this lap and keeps what it exports.
- `exo_memory/research/review_convergence_2026-12-06.md:54`: a blocking gate's budget for refusing a harmless command is zero, measured on real traffic.

## Files
- Yours: `consonance/hooks/delete-gate.js`, `consonance/hooks/push-gate.js`, their tests, and mutant files named after them in `consonance/tools/`.
- **Not yours:** every other hook and the installer (P), scratch.js (B). Both of your hooks keep their own data-folder code this lap.
- A line for GATES.md goes in your hand-back, under `## GATES.md lines for Harmonia`. E has that file.
- Test folders are made up. Never send his real home, a real worktree or a real push through a live command; the gate's answer is enough.

## Your own read, first
Look at the files yourself, then write a few lines to `exo_memory/loop/read_l401_deletegate_2026-12-22.md` in your worktree and commit it: what is there, what you would do, what could break. Our findings about your piece exist, and they are claims. The lap's map and the librarian's notes hold them too, so leave those shut until your read is committed. Your helpers are under the same rule.

LEADS: exo_memory/loop/leads_l401_deletegate_2026-12-22.md, after your own read: exo_memory/loop/read_l401_deletegate_2026-12-22.md

## How this lap runs
- **The method is yours.** The outcome and the "must do" list are fixed. What stands under "Checked" is fact, with its path; if a file says otherwise, the file wins, and you say so.
- **A fix starts with a test that shows the fault.** If it cannot be shown, drop it and say so. The hand-back has a table: each fault you tried, shown by a failing test or not, fixed or not.
- **Your swarm, where it helps.** Parts with separate files or questions, each to a `swarm-worker`: the goal, the score, your worktree's path, its files, what is out of scope. You merge, open the evidence yourself and decide. Helpers never ring, commit, push or install. Do it yourself where that is quicker.
- **Two read rounds at most.** One fresh helper on the model you are not running on reads the result against this packet's rows, without your reasoning. A second round reads only what the first one fixed. Only a run case that fails a row reopens work; anything else goes in the hand-back as open.
- **Where several helpers answer the same question:** each has a different way in, and none sees another's answer until its own is written. Pick on evidence; never vote or blend. One line in the hand-back: which findings came from one helper only, and which held up.
- **Tests:** your rows, seen red first; the two gates' test files once at the end; the real-lines count once. No full suite and no Rust.
- **No measuring run this packet does not ask for.**
- If the librarian sends you a change to this packet, it is his word and wins over this text. Name it in the hand-back.
- Another seat or helper can be wrong. Weigh what it says against the file.
- Work you notice outside your piece: one line each at the end of the hand-back, and leave it.
- Worktree `C:/consonance-scratch/o-l401-deletegate`, branch `o-l401-deletegate`, cut from 6f6b5edc9232520d7138359f9ad65b266b77fdec (local main; it is ahead of origin). Never edit C:/Consonance/lighthouse itself. The repository is public: no credential, nothing from his private files, and nothing that reads like a security hole spelled out, in a commit. Such a finding goes to me by `raise_pull`.
- New code and comments carry no lap ids, no room paths and none of his words.
- His game never pauses a run, and is never closed. Long runs go under `heavy-run.js` at BelowNormal, in the background.
- **You may refuse,** in whole or in part: `VERDICT: HOLD`, with the reason.

## Hand-back
- `exo_memory/handback/p-l401-deletegate-O_2026-12-22.md`, under 16,000 bytes. First line `VERDICT: GREEN|RED|HOLD`; second, `READ FIRST opened:` and which; then `BRIEF: held` or `BRIEF: wrong: <what in this packet, path>`; then the table of faults, each figure beside its command, the helpers used, and what you could not check.
- One line on what the leads file changed in your plan after you opened it: nothing, or what.
- A source file you add or delete: one line naming it under `## MAP.md lines for Harmonia`. No node writes MAP.md. Your own map line is `exo_memory/map/O.md`.
- Its BASE line: `BASE: C:/consonance-scratch/o-l401-deletegate 6f6b5edc9232520d7138359f9ad65b266b77fdec`
- Commit it on your branch, `git push origin o-l401-deletegate`, then `hand_on`.

BASE: C:/Consonance/lighthouse 6f6b5edc9232520d7138359f9ad65b266b77fdec (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\plan_after_restart_2026-12-22-L.md · C:\Consonance\lighthouse\exo_memory\research\review_convergence_2026-12-06.md · `git rev-parse HEAD`
NEXT: O hand_on exo_memory/handback/p-l401-deletegate-O_2026-12-22.md when the branch is pushed with the hand-back committed on it
