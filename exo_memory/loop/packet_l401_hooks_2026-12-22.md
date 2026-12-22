# Packet L401, hooks (P): one shared file for the hooks, and an installer that wires everything that runs here

LAP: L401 (the LAP.md row, open the code up) … LEDGER ID: L401.
TIER: prove it (install, gate) — seen at once: no; cheap to undo: yes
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
The data folder, the settings and the machine's name are worked out in one file that every hook uses, and a fresh machine gets every hook that runs here.

## Must do, each as a test
1. **One file** answers three questions: where the data folder is, what the settings say, which machine this is. The hooks use it in place of their own copies, and the installer carries it.
2. **It arrives with the hooks.** Hooks install themselves at launch now (`consonance/tools/launch-selfinstall.js`), one machine at a time, so no hook may be live on a machine where the shared file is not. A hook that cannot load it lets the call through, as each does today with an error of its own; a gate that refuses on error today still refuses.
3. **Same answers.** For each hook you move, the old copy and the shared file give the same folder over the settings that exist: with a config, without one, with a byte-order mark. Where two old copies disagree, say which answer you kept and why.
4. **No new copies.** A test lists the hooks that still have their own, and goes red when another appears. It starts with four: tier-gate.js and dispatch-gate.js (E has them), delete-gate.js and push-gate.js (O has them).
5. **The five hooks that run here and that a fresh install does not wire** are wired: transcript-watch.js, sessionstart-ambient.js, dream-watch.js, ferry-watch.js, board-digest.js. On a made-up fresh home, all five are registered, and `install.ps1 -Check` exits 0. On this machine nothing is registered twice.
6. **What the other hooks miss.** Read the rest of the hooks and `dev/shell` for a hook that tells a seat something untrue, or does not see what it is there to catch. Fix the ones you can show with a row. Leave the ones you cannot.

## Checked
- 24 hooks hold their own data-folder code (`grep -lE "function dataDir|const dataDir|dataDir *=" consonance/hooks/*.js`, tests left out). 24 tools do too; the tools are not in this lap.
- The librarian ran the copies on 12-22: with a config file every one that could run alone agreed; with none, 6 answered "none" and 20 used the default folder.
- The five are from `exo_memory/handback/p-l398-land-R_2026-12-22_evidence/check-install.log:97-101`, "installed and running; no $register entry".
- The installer carries a library by a row with `Lib = $true` (`dev/shell/install.ps1:95`, :175, :270), and `install-holds.test.js` counts those rows.
- The excluded hooks (check-install.log:103-109) are his rulings. They stay excluded.

## Files
- Yours: `consonance/hooks/*.js` and `dev/shell/**`, except the files named next; and launch-selfinstall.js and landed-live.js with their tests, if the pair cannot arrive together without them.
- **Not yours:** tier-gate and dispatch-gate (E), delete-gate and push-gate (O), and the tests A changes because they open main.rs: graph-write-gate.test.js, jev-flags.js and its test, reply-slot.test.js, send-gate.test.js. A row of yours about one of those hooks goes in a test file of its own.
- A line for GATES.md goes in your hand-back, under `## GATES.md lines for Harmonia`. E has that file.
- **Made-up homes only.** No run reads or writes his live `~/.claude` as a target, nor `~/.consonance.json`. Harmonia installs, at the landing. Under `## For the landing`, write the command, what it changes on this machine, and how to put it back.

## Your own read, first
Look at the files yourself, then write a few lines to `exo_memory/loop/read_l401_hooks_2026-12-22.md` in your worktree and commit it: what is there, what you would do, what could break. Our findings about your piece exist, and they are claims. The lap's map and the librarian's notes hold them too, so leave those shut until your read is committed. Your helpers are under the same rule.

LEADS: exo_memory/loop/leads_l401_hooks_2026-12-22.md, after your own read: exo_memory/loop/read_l401_hooks_2026-12-22.md

## How this lap runs
- **The method is yours.** The outcome and the "must do" list are fixed. What stands under "Checked" is fact, with its path; if a file says otherwise, the file wins, and you say so.
- **A fix starts with a test that shows the fault.** If it cannot be shown, drop it and say so. The hand-back has a table: each fault you tried, shown by a failing test or not, fixed or not.
- **Your swarm, where it helps.** Parts with separate files or questions, each to a `swarm-worker`: the goal, the score, your worktree's path, its files, what is out of scope. You merge, open the evidence yourself and decide. Helpers never ring, commit, push or install. Do it yourself where that is quicker.
- **Two read rounds at most.** One fresh helper on the model you are not running on reads the result against this packet's rows, without your reasoning. A second round reads only what the first one fixed. Only a run case that fails a row reopens work; anything else goes in the hand-back as open.
- **Where several helpers answer the same question:** each has a different way in, and none sees another's answer until its own is written. Pick on evidence; never vote or blend. One line in the hand-back: which findings came from one helper only, and which held up.
- **Tests:** each item has one, seen red first where the behaviour is new; then the test files that read what you changed, once. No full suite and no Rust.
- **No measuring run this packet does not ask for.**
- If the librarian sends you a change to this packet, it is his word and wins over this text. Name it in the hand-back.
- Another seat or helper can be wrong. Weigh what it says against the file.
- Work you notice outside your piece: one line each at the end of the hand-back, and leave it.
- Worktree `C:/consonance-scratch/p-l401-hooks`, branch `p-l401-hooks`, cut from 6f6b5edc9232520d7138359f9ad65b266b77fdec (local main; it is ahead of origin). Never edit C:/Consonance/lighthouse itself. The repository is public: no credential, nothing from his private files, and nothing that reads like a security hole spelled out, in a commit. Such a finding goes to me by `raise_pull`.
- New code and comments carry no lap ids, no room paths and none of his words.
- His game never pauses a run, and is never closed. Long runs go under `heavy-run.js` at BelowNormal, in the background.
- **You may refuse,** in whole or in part: `VERDICT: HOLD`, with the reason.

## Hand-back
- `exo_memory/handback/p-l401-hooks-P_2026-12-22.md`, under 16,000 bytes. First line `VERDICT: GREEN|RED|HOLD`; second, `READ FIRST opened:` and which; then `BRIEF: held` or `BRIEF: wrong: <what in this packet, path>`; then the table of faults, each figure beside its command, the helpers used, and what you could not check.
- One line on what the leads file changed in your plan after you opened it: nothing, or what.
- A source file you add or delete: one line naming it under `## MAP.md lines for Harmonia`. No node writes MAP.md. Your own map line is `exo_memory/map/P.md`.
- Its BASE line: `BASE: C:/consonance-scratch/p-l401-hooks 6f6b5edc9232520d7138359f9ad65b266b77fdec`
- Commit it on your branch, `git push origin p-l401-hooks`, then `hand_on`.

BASE: C:/Consonance/lighthouse 6f6b5edc9232520d7138359f9ad65b266b77fdec (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\plan_after_restart_2026-12-22-L.md · C:\Consonance\lighthouse\exo_memory\research\review_convergence_2026-12-06.md · `git rev-parse HEAD`
NEXT: P hand_on exo_memory/handback/p-l401-hooks-P_2026-12-22.md when the branch is pushed with the hand-back committed on it
