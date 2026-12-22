# Packet L401, tools (B): a tool that deletes or replaces looks first

LAP: L401 (the LAP.md row, open the code up) … LEDGER ID: L401.
TIER: prove it (deletes, stored data) — seen at once: no; cheap to undo: no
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
Six tools that delete, reset or overwrite look at what is there at that moment, and refuse when it is newer than the list they made. Nothing that appeared after the list was made is lost.

## Must do, each as a test
1. `landing-train.js`, `scratch.js`, `janitor.js` and `state-sync.js`: for each place that removes, resets or replaces something, a test where the thing changed after the tool looked. The tool leaves it alone and says so. List the places you found, one line each, with what each does now.
2. `handoff-check.js` reads the second section of `exo_memory/loop/OWED.md` too, or refuses a list that has one.
3. `ledger-union.js`: when another program makes the file again between its two renames, it tries again instead of stopping.
4. No tool says it finished when a step failed.

A refusal says what it found and the one command that goes on from there. A tool that now refuses in ordinary daily use is a new fault: run each over a made-up copy of an ordinary day.

## Checked
- 3 was seen once, 12-22, with 32 cores loaded: it stopped with EEXIST, lost nothing and said so. Alone it was 0 of 10 (the librarian's runs, as the plan gives them; I did not repeat them).
- OWED.md has a table from line 14, rows as bullets from line 81, and table rows again from line 94. handoff-check's header (:30) describes one table.
- `dev/shell/install.ps1:270` installs scratch.js as a library of delete-gate.js, so a live gate uses it. Keep what it exports, and its answers for a hold.
- heavy-run.js is out: fixed 12-19 (4c079a7be).

## Standard ways (from search results of 12-22; the pages were not opened, so open one before leaning on it)
- **Writing a file:** write it beside, then rename over it. On Windows Rust's rename replaces the old file (https://doc.rust-lang.org/std/fs/fn.rename.html); it can fail while another program holds the file, so try again a few times. The app has one already: `write_json_atomic`, `consonance/src-tauri/src/sync_launch.rs:526`.

## Files
- Yours, in `consonance/tools/`: landing-train, scratch, janitor, state-sync, state-manifest, handoff-check and ledger-union, with their tests and mutant files.
- **Not yours:** delete-gate.js (O), install.ps1 (P).
- **Made-up folders only.** Nothing you or a helper runs points at `C:/Consonance/data`, his state repository, the real worktrees or the landing train's own folder. Check the target in the test, not only in your head.

## Your own read, first
Look at the files yourself, then write a few lines to `exo_memory/loop/read_l401_tools_2026-12-22.md` in your worktree and commit it: what is there, what you would do, what could break. Our findings about your piece exist, and they are claims. The lap's map and the librarian's notes hold them too, so leave those shut until your read is committed. Your helpers are under the same rule.

LEADS: exo_memory/loop/leads_l401_tools_2026-12-22.md, after your own read: exo_memory/loop/read_l401_tools_2026-12-22.md

## How this lap runs
- **The method is yours.** The outcome and the "must do" list are fixed. What stands under "Checked" is fact, with its path; if a file says otherwise, the file wins, and you say so.
- **A fix starts with a test that shows the fault.** If it cannot be shown, drop it and say so. The hand-back has a table: each fault you tried, shown by a failing test or not, fixed or not.
- **Your swarm, where it helps.** Parts with separate files or questions, each to a `swarm-worker`: the goal, the score, your worktree's path, its files, what is out of scope. You merge, open the evidence yourself and decide. Helpers never ring, commit, push or install. Do it yourself where that is quicker.
- **Two read rounds at most.** One fresh helper on the model you are not running on reads the result against this packet's rows, without your reasoning. A second round reads only what the first one fixed. Only a run case that fails a row reopens work; anything else goes in the hand-back as open.
- **Where several helpers answer the same question:** each has a different way in, and none sees another's answer until its own is written. Pick on evidence; never vote or blend. One line in the hand-back: which findings came from one helper only, and which held up.
- **Tests:** each place has one, seen red first; then the test files of the tools you changed, once. No full suite and no Rust.
- **No measuring run this packet does not ask for.**
- If the librarian sends you a change to this packet, it is his word and wins over this text. Name it in the hand-back.
- Another seat or helper can be wrong. Weigh what it says against the file.
- Work you notice outside your piece: one line each at the end of the hand-back, and leave it.
- Worktree `C:/consonance-scratch/b-l401-tools`, branch `b-l401-tools`, cut from 6f6b5edc9232520d7138359f9ad65b266b77fdec (local main; it is ahead of origin). Never edit C:/Consonance/lighthouse itself. The repository is public: no credential, nothing from his private files, and nothing that reads like a security hole spelled out, in a commit. Such a finding goes to me by `raise_pull`.
- New code and comments carry no lap ids, no room paths and none of his words.
- His game never pauses a run, and is never closed. Long runs go under `heavy-run.js` at BelowNormal, in the background.
- **You may refuse,** in whole or in part: `VERDICT: HOLD`, with the reason.

## Hand-back
- `exo_memory/handback/p-l401-tools-B_2026-12-22.md`, under 16,000 bytes. First line `VERDICT: GREEN|RED|HOLD`; second, `READ FIRST opened:` and which; then `BRIEF: held` or `BRIEF: wrong: <what in this packet, path>`; then the table of faults, each figure beside its command, the helpers used, and what you could not check.
- One line on what the leads file changed in your plan after you opened it: nothing, or what.
- A source file you add or delete: one line naming it under `## MAP.md lines for Harmonia`. No node writes MAP.md. Your own map line is `exo_memory/map/B.md`.
- Its BASE line: `BASE: C:/consonance-scratch/b-l401-tools 6f6b5edc9232520d7138359f9ad65b266b77fdec`
- Commit it on your branch, `git push origin b-l401-tools`, then `hand_on`.

BASE: C:/Consonance/lighthouse 6f6b5edc9232520d7138359f9ad65b266b77fdec (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\plan_after_restart_2026-12-22-L.md · C:\Consonance\lighthouse\exo_memory\research\review_convergence_2026-12-06.md · `git rev-parse HEAD`
NEXT: B hand_on exo_memory/handback/p-l401-tools-B_2026-12-22.md when the branch is pushed with the hand-back committed on it
