# Packet L401, opening (C): the app always opens, and four buttons do what they say

LAP: L401 (the LAP.md row, open the code up) … LEDGER ID: L401.
TIER: check it — seen at once: yes; cheap to undo: yes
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
A click on the icon always ends with the app open or with a sentence saying why not. Four buttons do what they say.

## Must do, each as a test
**Opening**
1. A changed map file (`src/MAP.md`), or any other file cargo does not compile, never blocks opening.
2. An exe that is damaged, or that Windows will not start, says so on screen.
3. `consonance/restore-main.ps1` and `dev/rebuild-on-close.ps1` are in this piece. Read them for the same two faults, and for saying "done" when it was not. Fix what you can show.

**Buttons**
4. The role chip leaves the fixed seats alone: Main, the librarian, the Third Place, Harmonia.
5. ✕ on a fixed seat, then its wake button, opens it again without restarting the app.
6. Convene sends only to builders.
7. F5 brings the panes back, with the seats still running behind them.

## Checked
- The seats' roles, as the app gives them now (`chair_status`): main, librarian, third_place, harmonia, and committee for the six builders.
- `consonance/launch.fuse.test.js` and `consonance/launch.park.test.js` read launch.ps1. You changed launch.ps1 last, for the hook check.
- `consonance/ui/index.html` says why term.js loads before app.js.

## Files
- Yours: `consonance/launch.ps1`, `consonance/restore-main.ps1`, `dev/rebuild-on-close.ps1`, the tests that read them, `consonance/ui/term.js`, `consonance/ui/app.js`, and new test files beside them.
- **Not yours:** main.rs and `consonance/ui/index.html` (A), and the four ui tests that open main.rs: chain-indicator, gate-card-routing, third-place-wiring, wake-at-launch (A). Run those four if you touch what they read, and name a red one in the hand-back.
- If F5 needs something from the app that no command gives today, `raise_pull` to me with the command's name, what goes in and what comes out, and go on with the rest.
- The two halves share no file. If one is stuck, leave it off the branch, say so, and hand on the other.
- Never run the launcher against his live app, and never close or restart it. Made-up folders and a made-up exe only.

## Your own read, first
Look at the files yourself, then write a few lines to `exo_memory/loop/read_l401_opening_2026-12-22.md` in your worktree and commit it: what is there, what you would do, what could break. Our findings about your piece exist, and they are claims. The lap's map and the librarian's notes hold them too, so leave those shut until your read is committed. Your helpers are under the same rule.

LEADS: exo_memory/loop/leads_l401_opening_2026-12-22.md, after your own read: exo_memory/loop/read_l401_opening_2026-12-22.md

## How this lap runs
- **The method is yours.** The outcome and the "must do" list are fixed. What stands under "Checked" is fact, with its path; if a file says otherwise, the file wins, and you say so.
- **A fix starts with a test that shows the fault.** If it cannot be shown, drop it and say so. The hand-back has a table: each fault you tried, shown by a failing test or not, fixed or not.
- **Your swarm, where it helps.** Parts with separate files or questions, each to a `swarm-worker`: the goal, the score, your worktree's path, its files, what is out of scope. You merge, open the evidence yourself and decide. Helpers never ring, commit, push or install. Do it yourself where that is quicker.
- **Two read rounds at most.** One fresh helper on the model you are not running on reads the result against this packet's rows, without your reasoning. A second round reads only what the first one fixed. Only a run case that fails a row reopens work; anything else goes in the hand-back as open.
- **Where several helpers answer the same question:** each has a different way in, and none sees another's answer until its own is written. Pick on evidence; never vote or blend. One line in the hand-back: which findings came from one helper only, and which held up.
- **Tests:** each item has one, seen red first; then the test files that read what you changed, once. No Rust.
- **No measuring run this packet does not ask for.**
- If the librarian sends you a change to this packet, it is his word and wins over this text. Name it in the hand-back.
- Another seat or helper can be wrong. Weigh what it says against the file.
- Work you notice outside your piece: one line each at the end of the hand-back, and leave it.
- Worktree `C:/consonance-scratch/c-l401-opening`, branch `c-l401-opening`, cut from 6f6b5edc9232520d7138359f9ad65b266b77fdec (local main; it is ahead of origin). Never edit C:/Consonance/lighthouse itself. The repository is public: no credential, nothing from his private files, and nothing that reads like a security hole spelled out, in a commit. Such a finding goes to me by `raise_pull`.
- New code and comments carry no lap ids, no room paths and none of his words.
- His game never pauses a run, and is never closed. Long runs go under `heavy-run.js` at BelowNormal, in the background.
- **You may refuse,** in whole or in part: `VERDICT: HOLD`, with the reason.

## Hand-back
- `exo_memory/handback/p-l401-opening-C_2026-12-22.md`, under 16,000 bytes. First line `VERDICT: GREEN|RED|HOLD`; second, `READ FIRST opened:` and which; then `BRIEF: held` or `BRIEF: wrong: <what in this packet, path>`; then the table of faults, each figure beside its command, the helpers used, and what you could not check.
- One line on what the leads file changed in your plan after you opened it: nothing, or what.
- A source file you add or delete: one line naming it under `## MAP.md lines for Harmonia`. No node writes MAP.md. Your own map line is `exo_memory/map/C.md`.
- Its BASE line: `BASE: C:/consonance-scratch/c-l401-opening 6f6b5edc9232520d7138359f9ad65b266b77fdec`
- Commit it on your branch, `git push origin c-l401-opening`, then `hand_on`.

BASE: C:/Consonance/lighthouse 6f6b5edc9232520d7138359f9ad65b266b77fdec (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\plan_after_restart_2026-12-22-L.md · C:\Consonance\lighthouse\exo_memory\research\review_convergence_2026-12-06.md · `git rev-parse HEAD`
NEXT: C hand_on exo_memory/handback/p-l401-opening-C_2026-12-22.md when the branch is pushed with the hand-back committed on it
