# Packet L401, split (A): four small fixes, then main.rs becomes seven files

LAP: L401 (the LAP.md row, open the code up) … LEDGER ID: L401.
TIER: prove it (stored data, concurrency) — seen at once: no; cheap to undo: yes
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
6. On messages: `exo_memory/research/room_vs_native_match_2026-12-02.md:44-63` and `:182`; `exo_memory/research/codex_learn_2026-12-02.md:54-57`.
Your hand-back says, by number, which you opened.

## Outcome
Four faults in the app are gone, each with a test. Then main.rs is split into files by job, so that next lap five builders can work in the app at the same time.

## Part 1: the fixes, a commit each, a test each, seen red first
1. **The app never pastes into a box that holds text, however long the message waits, and he can see that a message is waiting.**
   - Seen live 12-22 03:02:38, `C:/Consonance/data/board.jsonl` line 81045: a ring held 800 s was "FORCED after the bounded hold", its box "read as text on 15, read empty on 3080 of 3095 readings; at the bound: text", and his next Enter sent both. Make that row the test: its shape, not its message.
   - The time limit was there for something. Find what, and say how that case ends now: a box wrongly read as text must not hold a message for ever with nobody told.
   - A STOP is under the same rule. If that leaves a STOP that cannot arrive while he types, say so in the hand-back.
   - What he sees is small and stays out of his way. It goes in a new file, `consonance/ui/message-waiting.js`, with its line in index.html, because C has term.js and app.js. Put a picture of it in your evidence folder; the librarian shows it to him.
2. **A STOP works from a desktop lap.** An order that opens with a D id (D741) and says STOP interrupts a busy pane, as one with an L id does.
3. **A letters or panes file that is there but cannot be read or parsed stops the work that needed it, and says so.** It is never treated as empty, and nothing is written over it. A file that is missing is a first run and is still fine.
4. **`~/.consonance.json` with a byte-order mark at its start loads with all its settings.**

## Part 2: the split, moves only
1. New files in `consonance/src-tauri/src/`, one commit per file, in this order. The names are fixed, because next lap is dealt out by them. Which function goes where is your call; the words are the intent.
   | File | Holds |
   |---|---|
   | `base.rs` | settings, folders, seeds, captures, logging, the small helpers everything calls |
   | `intake.rs` | the text a seat wakes with |
   | `record.rs` | the board, the transcript tailer, offsets, cost, the scribe |
   | `warm.rs` | keep-warm, visits, compacting warm seats, the cut at hand-back |
   | `seats.rs` | starting, resuming, reopening and ending a claude process |
   | `delivery.rs`, last | reading the typing box, the inbox, paste and receipt, the chair and call verbs |
   main.rs keeps `main()`, the command list and closing.
2. **No moved line changes** except its visibility, its `use` lines, and a path the move forces. Show it: a script that sets each commit's removed lines against its added lines and prints what is left over.
3. **The tests go with their code. The same tests pass before and after,** by count and by the last part of each name.
4. **Every commit builds and is green by itself,** so the landing can take your branch up to any one of them.
5. Code outside main.rs keeps calling what it calls today, without an edit.
6. **A test that searches main.rs for a string can pass by finding nothing once the code has moved.** For the ones that check a string is absent, or count something, break the thing once and see red.

**If the other five are in and you are still moving files,** I ring you: finish the file you are on, and hand on with what has moved. That is planned (the plan's own falsifier), not a failure.

## Checked
- main.rs is 34,460 lines (`wc -l`) and has 59 `#[tauri::command` lines.
- 116 lines in main.rs name its own file (`grep -c 'src/main.rs"\|include_str!("main.rs")'`), nearly all of them tests that read it as text. So do graph.rs:2540, :2549, :2709, :2721, :2807 (through `fn src`, :2519), mcp.rs:2560, cut_at_handback.rs:896 and :929, and tests/arch_test.rs:313 and :356.
- JS that opens it, found by `grep -rn "main\.rs"` over consonance, dev and jev:
  - in hooks: graph-write-gate.test.js, jev-flags.js and its test, reply-slot.test.js, send-gate.test.js;
  - in tools: boundary-check.artifacts.test.js, corpus-age.js, forget-rate.js, gen-consumer.test.js, gen-consumer.build.test.js, gen-consumer.fixture-scope.test.js, jev-module.test.js, jev-room.js, lap-row.test.js, librarian-notes.test.js, portable-paths.test.js, raise-target.test.js, reply-slot.mutants.js, shelf-recursion.test.js, shelf-tier.test.js, targetless-pull.test.js, touched-tests.js;
  - in ui: chain-indicator.test.js, gate-card-routing.test.js, third-place-wiring.test.js, wake-at-launch.test.js;
  - and dev/mutation/*.js, jev/bin/jev-flags.js.
  Some of these are tools that read it when they run, not tests. The list is a text search, so expect one or two it missed.
- `consonance/tools/gen-consumer.js:565` lists tests under the file they are in, for the public copy. A test that moves needs its row moved.
- L398's landing ran all the Rust tests in 138 s and all the JS in 150 s, side by side (`exo_memory/handback/p-l398-land-R_2026-12-22.md`).

## Standard ways (from search results of 12-22; the pages were not opened, so open one before leaning on it)
- **Writing a file:** write it beside, then rename over it. On Windows Rust's rename replaces the old file (https://doc.rust-lang.org/std/fs/fn.rename.html); it can fail while another program holds the file, so try again a few times. The app has one already: `write_json_atomic`, `consonance/src-tauri/src/sync_launch.rs:526`.
- **Splitting:** files inside one crate tidy the work and do not make the build faster, because the crate is the unit. The gain here is builders side by side.

## Files
- Yours: `main.rs`, `cut_at_handback.rs`, the six new files, `tests/arch_test.rs`, every JS file listed above, gen-consumer.js, and new files for a helper. Also `consonance/ui/message-waiting.js`, its test, and `consonance/ui/index.html`.
- **Shared with E, by region:** in graph.rs and mcp.rs you change only the tests' readers of main.rs (the lines above). The rest of both files is E's.
- **Not yours:** graph_gates.rs, graph_register.rs, lap_holders.rs (E); term.js and app.js (C); the hooks themselves (P, E, O).

## Your own read, first
Look at the files yourself, then write a few lines to `exo_memory/loop/read_l401_split_2026-12-22.md` in your worktree and commit it: what is there, what you would do, what could break. Our findings about your piece exist, and they are claims. The lap's map and the librarian's notes hold them too, so leave those shut until your read is committed. Your helpers are under the same rule.

LEADS: exo_memory/loop/leads_l401_split_2026-12-22.md, after your own read: exo_memory/loop/read_l401_split_2026-12-22.md

## How this lap runs
- **The method is yours.** The outcome and the "must do" list are fixed. What stands under "Checked" is fact, with its path; if a file says otherwise, the file wins, and you say so.
- **A fix starts with a test that shows the fault.** If it cannot be shown, drop it and say so. The hand-back has a table: each fault you tried, shown by a failing test or not, fixed or not.
- **Your swarm, where it helps.** Parts with separate files or questions, each to a `swarm-worker`: the goal, the score, your worktree's path, its files, what is out of scope. You merge, open the evidence yourself and decide. Helpers never ring, commit, push or install. Do it yourself where that is quicker.
- **Two read rounds at most.** One fresh helper on the model you are not running on reads the result against this packet's rows, without your reasoning. A second round reads only what the first one fixed. Only a run case that fails a row reopens work; anything else goes in the hand-back as open.
- **Where several helpers answer the same question:** each has a different way in, and none sees another's answer until its own is written. Pick on evidence; never vote or blend. One line in the hand-back: which findings came from one helper only, and which held up.
- **Tests:** the tests of what you changed while you work; all of the Rust once before the first move and once after the last, and the JS files listed above once at the end. E builds Rust too: use your own CARGO_TARGET_DIR under C:/consonance-scratch, and one heavy-run slot at a time.
- **No measuring run this packet does not ask for.**
- If the librarian sends you a change to this packet, it is his word and wins over this text. Name it in the hand-back.
- Another seat or helper can be wrong. Weigh what it says against the file.
- Work you notice outside your piece: one line each at the end of the hand-back, and leave it.
- Worktree `C:/consonance-scratch/a-l401-split`, branch `a-l401-split`, cut from 6f6b5edc9232520d7138359f9ad65b266b77fdec (local main; it is ahead of origin). Never edit C:/Consonance/lighthouse itself. The repository is public: no credential, nothing from his private files, and nothing that reads like a security hole spelled out, in a commit. Such a finding goes to me by `raise_pull`.
- New code and comments carry no lap ids, no room paths and none of his words.
- His game never pauses a run, and is never closed. Long runs go under `heavy-run.js` at BelowNormal, in the background.
- **You may refuse,** in whole or in part: `VERDICT: HOLD`, with the reason.

## Hand-back
- `exo_memory/handback/p-l401-split-A_2026-12-22.md`, under 16,000 bytes. First line `VERDICT: GREEN|RED|HOLD`; second, `READ FIRST opened:` and which; then `BRIEF: held` or `BRIEF: wrong: <what in this packet, path>`; then the table of faults, each figure beside its command, the helpers used, and what you could not check.
- One line on what the leads file changed in your plan after you opened it: nothing, or what.
- A source file you add or delete: one line naming it under `## MAP.md lines for Harmonia`. No node writes MAP.md. Your own map line is `exo_memory/map/A.md`.
- Its BASE line: `BASE: C:/consonance-scratch/a-l401-split 6f6b5edc9232520d7138359f9ad65b266b77fdec`
- Commit it on your branch, `git push origin a-l401-split`, then `hand_on`.

BASE: C:/Consonance/lighthouse 6f6b5edc9232520d7138359f9ad65b266b77fdec (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\plan_after_restart_2026-12-22-L.md · C:\Consonance\lighthouse\exo_memory\research\review_convergence_2026-12-06.md · `git rev-parse HEAD`
NEXT: A hand_on exo_memory/handback/p-l401-split-A_2026-12-22.md when the branch is pushed with the hand-back committed on it
