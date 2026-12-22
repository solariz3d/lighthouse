# Map: the code audit (L, 2026-12-22 02:1x, the librarian). Read-only; nothing changed.

His words, 01:50: "bro if you want super ultra mega swarm the audit, dont blow up my laptop tho". 01:47: "check how the integrity of the code is".
Line numbers are at commit 1eacb3ed2. All 155 findings with their steps and fixes: `C:\Consonance\instances\librarian\notes\audit_code_2026-12-22\audit_full.json` on L. The security part is beside it and stays out of this repo, which is public, until it is fixed. Give a builder its rows by path.

## READ FIRST (copy into every packet, the landing packet too; each hand-back says what it opened)
1. His words: this map's top and "Order".
2. `exo_memory/research/review_convergence_2026-12-06.md:40-54`: when a review stops. Two read rounds, only BLOCKING reopens work, growth is a stop signal.
3. `exo_memory/research/running_only_the_tests_a_change_needs_2026-11-25.md:74-114`: which tests are worth keeping and running.
4. `exo_memory/research/mutation_testing_at_scale_2026-12-03.md:29-34` and `:44-60`: mutants only on changed code, few of them.
5. `exo_memory/research/authority_between_agents_2026-12-22.md`: read the code before you read our claim about it.
6. Messages: `exo_memory/research/room_vs_native_match_2026-12-02.md:44-63` and `:182`; `exo_memory/research/codex_learn_2026-12-02.md:54-57` (another tool keeps queued replies through an interrupt).
7. `exo_memory/loop/map_code_integrity_2026-12-22-L.md`: the shape of the code.
**Absent:** nothing in research/ on a message list that survives a restart, on safe file writes, or on splitting a very large Rust file. Looked up 02:2x: plan_after_restart_2026-12-22-L.md, "Standard ways".

## How it was done, and how far to trust it
- 20 readers (16 areas, then 4 gaps), a Fable critic on each list, a second trace on what was said to break. 47 helpers, 1,248 reads and searches, five at a time, on a copy.
- 155 kept: 10 break, 104 risk, 41 mess. 60 more were left out by the limit of 8 per reader. Many are the same fault found from different sides.
- **The critic refuted 0 of 155.** It lowered 37 ratings. A check that never says no is weak, so the librarian opened the code behind about 20 (all ten that break, and others by hand and by draw): none was wrong, one was not settled (mcp.rs:749), one rests on cargo behaviour nobody ran (launch.ps1:845). Everything else is traced by reading, not run. **Each fix starts with a test that shows the fault; if it cannot be shown, drop it.**

## The patterns (the work goes by pattern, not by finding)
1. **Waiting messages live only in memory, and are taken off the list before they are delivered.** Closing the app, a seat restarting, or a failed write loses them: main.rs:21629, :17034, :17106, :19894; graph.rs:892, :1475, :1701. Found from six sides. Fix once: the list on disk, a message removed only after it is delivered, and re-sent at launch. No write failure is on the board since 12-01, so the restart loss has not been seen here.
2. **The app can step on what he is typing.** After 240 s a waiting message is pasted into a box that holds text, then Enter (main.rs:15554-15571). **It has happened 14 times, 09-29 to 12-15, mostly in the librarian's pane** (board rows "FORCED after the bounded hold ... at the bound: text"). A slash command being typed reads as an empty box (:15129; a test holds this as known, :27989). Fix: never write into a box that holds text, with no time limit; tell the sender it waits.
3. **Files are rewritten in place, and a file that cannot be read counts as empty.** One bad read of letters.json gives every seat a new letter (main.rs:5636); panes.json drops the kept panes (:5471); captures and briefs can be cut in half (:928, :13004). Fix once: write beside, then swap; a failed read stops, it never becomes "empty".
4. **One crash spreads, and nothing records it.** main.rs:14266, :22287, :21580, :15865, and map_code_integrity_2026-12-22-L.md item 1. The swarm reached this without being shown it.
5. **A STOP with a desktop lap number is not read as a STOP.** interrupt_marker strips only `L` ids (main.rs:16145); D laps start with D. The same for "same lap" (cut_at_handback.rs:451). One line each. The hook's own rule already takes both (dispatch-gate.js:312).
6. **Buttons.** The role chip on the Third Place, the librarian or Harmonia changes its role for good until a restart (ui/term.js:839). Removing one of those panes leaves its wake button dead (:1096). Convene sends to every idle pane, the Third Place included (:949). F5 empties the window (:1570).
7. **Launcher.** If a code map is the newest file, the build changes nothing and the app refuses to open (launch.ps1:845). Two power-loss cases (:670, :682). A damaged exe gives no message (:802).
8. **Tools that delete or replace.** landing-train.js:181, :277, :314; scratch.js:604; janitor.js:211; state-sync.js:477, :622; install.ps1:1045.
9. **Lap gates.** They read the room's old copy of a hand-back, not the one handed on (graph_gates.rs:155); new files never added pass with nothing committed (:380); a dispute written in a worktree reaches no one (main.rs:20612).
10. **Tests that cannot fail.** main.rs:23532, :27192, :25157, :7559; chain-indicator.test.js:689; 13 of 26 in swell-head.test.js.
11. **The split of main.rs.** Six files with line ranges and shared state: delivery, seats, warm, intake, record, base (area "shape" in the full list).

## Order
**The order now lives in `exo_memory/loop/plan_after_restart_2026-12-22-L.md`: small fixes, the split, then the big fixes. The list below is the 02:14 one, kept as the detail.**

**His, 02:17: "yes but also, shouldnt we wait for the fast efficiency update and restart before starting this massive job? Its still taking way too long, not the swarms".** So the split has his yes, and nothing below starts until: L398 has landed, L399 has landed, and the app has restarted on them with the hub closed. The fixes below need a second restart to go live.

**Where the time goes, L398 from 01:02 to 02:18** (each builder's own transcript, its helpers left out): running commands 4 to 11 minutes. Thinking and writing: O 66, E 47, A 38 (all Fable, xhigh); P 20, C 18, B 15 (all Opus 5.6, xhigh). Waiting on helpers or a slot: B 50, A 33, E 20. Not a fair race between the models: E and O had the two gates. The 5.6 guide says to start at medium (map_swarm_laps_2026-12-22-L.md, "Where our cores and rules work against Opus 5.6", item 6).
**Corrected 02:26, his: "it isnt the reasoning taking up the time ,its the rust run taking 20 mins lol".** He is right about the laps as a whole. The figures above are one lap's builders and count only runs they sat in; background runs landed under waiting. Full test runs, from the record: Rust 1,178.9 s at tonight's base, 820 to 881 s in each 12-21 landing that states it; the whole JS suite 36 min run serially (B, 01:03 tonight); and on 12-21 the USB removal spent about 3h45 of 10 hours in full landings (map_suite_speed_2026-12-21-D.md:14). L398 brings Rust to 83.2 s and JS to 182.6 s (the chair's figure for B, not landed).
For this job's packets: effort by his word; one critic round, a second only for a fault it found; no measuring run that the score does not ask for.

1. **Nothing gets lost:** patterns 1, 2, 3, 4 and 5, plus the security part. All in the app's Rust, so after L398. Each with its failing test first.
2. **The split,** alone in its lap, right after.
3. Then side by side: buttons, launcher, deleting tools, lap gates, tests that cannot fail, the shared JS helper, dead code from a list he sees.

## Falsifier
If fewer than 8 of the first 10 faults a builder tries to show can be shown by a failing test, the swarm was finding stories, and the rest of the list is not worked from.

## Not checked
The T-180 builder, dependencies, Clippy, most of the 60 left out, and the parts each reader named as not read (in the full list).
