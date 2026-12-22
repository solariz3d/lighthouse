# History route: how the Rust suite got slow, what misbehaved, what was dropped

Read only: git log/show and grep in `C:/consonance-scratch/a-l398-rustsuite` (HEAD bb6badbb8). No cargo, nothing timed by me.
`H/` = `exo_memory/handback/`. `main.rs` = `consonance/src-tauri/src/main.rs`. Every row is **read** at the path given unless marked **inferred**.

## Short answer
The slowness is one function on the live record, not the test count. `unmapped_handbacks` (main.rs:10714) searches the joined text of
every `map/*.md` for the name, then the stem, of every top-level `handback/*.md`. It arrived on 10-11 in 35a06ffbd and runs once per
strict shelf walk. About 25 tests walk the REAL checkout's record, about 57 walks in all, most of them holding `DIRS_SERIAL`, so they
queue behind one lock. Hand-backs x map bytes grew about 7x since, and suite time grew with it.
**Inferred** (code + growth fit + a tree without the record). Not profiled: a per-test timing should confirm it before anything is cut.

## A. How it got slow

### Data points: `src\main.rs` binary, whole bin unless noted
Machine: lap prefix D### = desktop, L### = laptop. LAP.md's machine column agrees for the laps I checked (L307, L380, L383, L384, D739,
D750, D751); **inferred** for the rest. "?" = not settled.

| date | machine | passed | seconds | source |
|---|---|---|---|---|
| 09-22 | D | 870 | 34.79 | H/p-d110-measure-C_2026-09-22.md:26 |
| 09-27 | L | 984 | 9.43 | H/p-l129-read-B_2026-09-27.md:85 |
| 10-08 | ? | 988 | 14.64 | H/p-consumer-fork-C_2026-10-08_evidence/inv/full1.log:13 |
| 10-10 | D | 1011 | **9.06** (source tree) | H/p-d277parity2-B_2026-10-10_evidence/d277q/cargo-src.out:1247; md:25 calls it source |
| 10-11 | D | 1020 | **83.79** (35a06ffbd's own branch) | H/p-shelfbudget-C_2026-10-11_evidence/cargo-full.log:5 |
| 10-11 | D | 1027 | 78.88 to 112.44 | H/p-dirsguard-C_2026-10-11_evidence/job1.log:21-25, time1.log:3 |
| 10-11 | D | 1035 | 77.01 to 85.53 | same, job1.log:27-37 |
| 10-19 | D | 1072 | 106.20 / 166.73 | H/p-d415-landing-O_2026-10-19_evidence/cargo-test.out:1316, cargo-test-7a1cf49b.out:1326 |
| 10-20 | D | 1083 | 98.48 | H/p-d423-landing-O_2026-10-20_evidence/cargo-whole.out:1325 |
| 10-22 | D | 1099 | 108.79 | H/p-d424-landing-O_2026-10-22_evidence/cargo.out:1343 |
| 10-24 | D | 1100 | **111.52** (source) | H/p-d454-gen-B_2026-10-24_evidence/src-cargo6.out:1727 |
| 10-24 | D | 1089 | **10.42** (generated public tree) | same folder, gen-cargo6.out:1226 (also gen-cargo5.out:1226, 9.90) |
| 10-26 | D | 1113 to 1137 | 121 to 211 | H/p-d476-return-O_2026-10-26_evidence/touched-modules.out:1361; H/p-d476-visit-build-O_2026-10-26_evidence/touched-modules-resume.out:1389 |
| 10-28 | D | 1138 | 154.48 | H/p-d507-landing-O_2026-10-28_evidence/whole-tests.out:1164 |
| 11-02 | D | 1175 then 1181 | 618 then 179 (the md's figures) | H/p-d621-bookkeeping-O_2026-11-02.md:46, :86 |
| 11-03 | D | 1189 | 264.31 / 289.72 | H/p-d635-room-landing-C_2026-11-03_evidence/cargo-test.bcc5a26e.summary:10, .993ace6a.summary:10 |
| 11-14 | ? | 1219 | 296 (whole cargo) | H/p-land-idx-O_2026-11-14.md:23 |
| 11-21 | L | 1230 | 299.65 | H/p-l216-no-prompt-B_2026-11-21_evidence/rust_rows.txt:27 |
| 11-26 | L | 1352 | 305.62 | H/p-l247-turbo-preset-A_2026-11-26_evidence/landing/cargo-test.out:118 |
| 12-05 | D | 1410 | 388 to 401 | H/p-d696-wake-E_2026-12-05_evidence/cargo-run1..3.txt:3 |
| 12-06 | L | 1448 | 461.09 | H/p-l307-workchain-O_2026-12-06.md:89 |
| 12-13 | L | 1466 | 523 | H/p-l363-scratchB-O_2026-12-13.md:86 |
| 12-14 | L | 1522 | **774.16** | H/p-l370-retireRead-A_2026-12-14.md:120 |
| 12-15 | L | 1712 / 1741 | 710 / 738 | H/p-l380-land-R_2026-12-15.md:65; H/p-l383-land-R_2026-12-15.md:97 |
| 12-16 | L | 1742 / 1754 | 778.11 / 751.77 | H/p-l384-land-Q_2026-12-16.md:45; H/p-l385-land-Q_2026-12-16.md:59 |
| 12-20 | D | 1998 | 805.25 (serial) / 883.81 (beside JS) / 899.45 | H/p-d751-slots-O_2026-12-20_evidence/{serial,pair}/cargo-test.results.txt:13; H/p-d750-tailer-C_2026-12-20_evidence/green-summary.txt:8 |
| 12-21 | D | 2046 | 851.55 / 866.64 | H/p-d757-usb2-A_2026-12-21_evidence/rust-bin-extract.txt:4; H/p-d757-land3-R_2026-12-21_evidence/cargo-test-summary.txt:12 |
| 12-21 | D | 1941 | 865.94 / 868.88 | H/p-d757-land4-R_...:12; H/p-d758-land-R_2026-12-21_evidence/cargo-test-summary.txt:12 |
| 12-21 | D | 1936 | 895.75 | H/p-d758-land2-R_2026-12-21_evidence/cargo-test-summary.txt:12 |

Whole-command times: cargo 815 s serial, 901 s beside the JS suite (H/p-d751-slots-O_2026-12-20.md:25-26); 881 s (H/p-d758-land-R_2026-12-21.md:60).
Other binaries finish in about 2 s or less (cargo-test-summary.txt of d758-land-R).

### Reading: two jumps and a slope, not growth with the count
**Jump 1, 10-10 to 10-11: 9 s to 84 s for 9 more tests.** The 84 s run is the branch that added `unmapped_handbacks` (built as 65b16815,
on main as 35a06ffbd, "D296 part 2"). `git show 35a06ffbd^:.../main.rs | grep -c unmapped_handbacks` gives 0. Tests it added:
`shelf_handback_tests` and `index_title_tests`; they use small scratch rooms and are **not** the likely cost. The cost landed on the older
live-room tests that call the same walk. The two runs used different trees and target folders, so other causes are not excluded.

**Control, 10-24:** same version, source tree 111.52 s, generated public tree 10.42 s. The public tree does not carry the room's record
(**inferred**; I did not list it). So about 90% of the time then came from what is on disk, not from the code or the count.

**Slope.** Figures from `git ls-tree -r -l` at the last commit of each date. Work = top-level hand-backs x map bytes:

| date | hand-backs | map KB | product (GB) | suite s | s per GB |
|---|---|---|---|---|---|
| 10-11 | 863 | 2185 | 1.89 | 84 | 44 |
| 10-20 | 1020 | 2350 | 2.40 | 98 to 115 | 41 to 48 |
| 10-28 | 1184 | 2511 | 2.97 | 154 | 52 |
| 11-03 | 1338 | 2637 | 3.53 | 264 to 290 | 75 to 82 |
| 11-25 | 1830 | 3111 | 5.69 | 297 to 307 | 52 to 54 |
| 12-05 | 2251 | 3602 | 8.11 | 388 to 401 | 48 to 49 |
| 12-13 | 2581 | 3943 | 10.18 | 523 | 51 |
| 12-16 | 2825 | 4107 | 11.60 | 752 to 778 | 65 to 67 |
| 12-21 | 3031 | 4311 | 13.07 | 850 to 896 | 65 to 69 |

Counter-check on the count: 1998/2046 tests ran in 805 to 899 s, and 1941 (after the USB cut) in 866 to 869 s. Removing 105 tests saved nothing visible.

**Jump 2, 12-13 to 12-14: 523 s to 774 s.** Between them sit L368, L369 and L370. The suspect is 5c5275441 (12-14 06:54, "every seat wakes
on its core"), which added `l368_core_intake_tests::no_core_and_the_kill_switch_are_byte_identical_to_today` (main.rs:5229). It builds the
librarian's strict intake 4 times, so 8 live walks in one test. It explains part of the 250 s, roughly 100 (**inferred**); the rest is not
explained. Noise on this suite is large (10-19 same day: 106 and 167 s; 11-02: 618 then 179 s).

### Filtered runs on 12-20/21 point at the same modules
| filter (short) | tests | seconds | source |
|---|---|---|---|
| graph*, mcp, native_door, premise, sync_launch, trailer, cut_at_handback... | 740 | **12.81** | H/p-d751-named-A_2026-12-20_evidence/realrun.txt:72,164 |
| chair, graph*, l294_slim, l368_core, l391, managed_cwd, shell_budget | 329 | **177.51** | H/p-d758-land-R_2026-12-21_evidence/touched-summary.txt:7-8 |
| wider set, still no shelf_tests or intake_light | 839 | 173.95 | H/p-d758-land2-R_2026-12-21_evidence/touched-summary.txt:7-8 |
| adds intake_light, shelf_tests, shelf_handback, third_place_return | 874 | **749.67** | H/p-d757-land4-R_2026-12-21_evidence/touched-summary.txt:7-8 |
| intake_light, l368, l370_shared, harmonia, shelf_tests, builder_floor, l391 | **95** | **762** | H/p-d757-briefs-P_2026-12-21.md:45 |
| `intake` | 64 | 494.47 | exo_memory/librarian/2026-12-21.laptop.md:89 |
| intake_light alone, one thread (L, 12-16) | 17 | 139.32 / 162.06 | H/p-l385-land-Q_2026-12-16.md:88, :167 |

So 95 tests account for about 760 of about 869 s. One live walk is put at "about 25 s", with real batches at 16.3 to 16.5 s
(H/p-l397-read-E_2026-12-21.md:13, :17, :22). About 57 walks x 15 s is about 855 s (**inferred**).

### Suspects by name (live walks counted from the source; approximate)
A strict `librarian_intake()` is 2 walks, because `librarian_shelf` walks once for the floor and once for the body (main.rs:11285-11287).
- 8: `l368_core_intake_tests::no_core_and_the_kill_switch_are_byte_identical_to_today` (:5229)
- 4 each, `intake_light_tests`: `key_absent_the_librarian_intake_is_todays` (:12089), `light_the_librarian_intake_is_under_target_with_the_cards_and_the_room` (:12109). `every_seat_intake_opens_with_the_stamp` (:12448) has 2 call sites, one of them in a light/strict loop
- 2 each: `l294_slim_seats_tests::the_librarian_and_the_third_place_still_carry_the_room_and_nothing_of_l294` (:9927);
  `committee_brief_tests::no_seat_that_pastes_the_master_whole_wakes_carrying_the_dated_tail` (:23920);
  `librarian_tests`: `the_intake_carries_the_citation_rule` (:24118), `the_brief_precedes_the_room` (:24127), `the_intake_states_what_the_seat_must_not_do` (:24145)
- `shelf_tests`, 3: `the_librarian_intake_fits_under_the_limit_it_must_obey` (:25265)
- `shelf_tests`, 2 each: :24899, :24940, :25008, :25237, :25647, :25689, :25861, :25874
- `shelf_tests`, 1 each: :24846, :24972, :25025, :25053, :25071, :25440, :25552, :25585, :25762. `the_index_window_is_newest_first_by_date_not_by_path` (:24794) has at least 1 live walk plus scratch ones
- 1: `third_place_return_tests::the_librarian_shelf_carries_the_newest_third_place_entry` (:32591)

Not suspects despite calling the walk: `shelf_ceiling_tests` and `shelf_handback_tests` use scratch rooms. They appear in "over 60 seconds"
lists because they wait on `DIRS_SERIAL` (**inferred**). The same goes for `where_a_seat_lives_tests`, `managed_cwd_tests` and `migrate_tail_and_sweep_tests`.

**What this suggests:** make `unmapped_handbacks` cheap (for example, tokenise the map text once into a set) or build the live intake once and
share it. Both keep every assertion. The first is product code: the strict librarian intake pays the same walk. `contains(stem)` also matches
inside a longer name, so a set lookup is not automatically identical and needs a same-output check.

**Against the D map's guess:** `exo_memory/loop/map_suite_speed_2026-12-21-D.md:27` infers "real waits" (sleeps). 740 tests including mcp, graph
and sync_launch in 12.81 s argues against sleeps as the main cost. Sleeps in modules outside that filter are not ruled out.

## B. Tests that misbehaved
Fixed, by the record:
1. `dirs_guard_tests::a_panicking_writer_still_puts_dirs_back`: 6/60 parallel, 0/40 serial (librarian/LEDGER.md:53). Its sibling `a_writer_puts_dirs_back_when_it_finishes` too: 11 reds in 4000. Two rows shared one lock/slot; fixed 10-11, 56b4c426d (H/p-dirsguard-C_2026-10-11.md:8-13). LEDGER:53's `--test-threads=1` rule predates the fix.
2. Three `shelf_tests` rows, 10-10: red in 2 of about 27 runs. Seven shelf tests read `DIRS` without the lock; the lock was added. The author calls it "the likely cure, not a proven one" (H/p-d277repair-E_2026-10-10.md, section 3 and :70-73).
3. `mcp::retired_ring_tests::a_committee_pane_s_call_librarian_refusal_is_posted_with_its_pointer`: 79/400 and 66/400 in parallel, 0 alone. Two tests posted identical text in the same millisecond and the dedup dropped one (H/p-l385-land-Q_2026-12-16.md:57-72). Fixed ab9d4b5dd (L386).
4. `mcp` BoardRoom fixture: three rows red in parallel, os error 183/5 on one per-process folder (H/p-d736-land-R_2026-12-19.md:66). Fixed c3f0d1948; red-first proof H/p-d738-graph2-O_2026-12-19.md:13.
5. `third_place_return_tests::the_librarian_shelf_carries_the_newest_third_place_entry`: red once 11-25 (H/p-l237-read-A_2026-11-25.md:11); red in batch, 9/0 alone (H/p-l395-land-R_2026-12-21.md:67-73); red 4 of 8 beside `send_to_pane_tests`, 0 of 7 guarded (H/p-l397-read-E_2026-12-21.md:24). `DirsGuard::take()` is in HEAD (main.rs:32591 ff).

**Open:**
6. `intake_light_tests::key_absent_the_librarian_intake_is_todays` (:12089): red in the full bin and in 1 of 3 module-alone runs. It builds the intake twice and compares while other seats write to the live room (shelf budget 22192 vs 22183) (H/p-d757-rust-A_2026-12-21.md:93-103). A lock cannot fix this. I found no fix in the record. `no_core_and_the_kill_switch...` (:5229) compares 4 live builds, so it has the same exposure (**inferred**; no red found).
7. Live-room size bars, red or green with the day's notes: `light_the_librarian_worst_case_intake_is_under_145_000` (:12492; H/p-d736-land-R_2026-12-19.md, finding 3), `light_the_librarian_intake_is_under_target...` (:12109; loop/map_all_lighthouse_2026-12-16-D.md:28). These are real reds, not races, but they depend on data.
8. `mcp::send_to_pane_tests::refused_and_posted_from_every_other_mount` and `::the_librarian_s_mount_reaches_the_actuator`: blocked 07:07 to 07:23 at 0.1 s CPU and killed by hand (librarian/2026-12-21.laptop.md:100; loop/handoff_lighthouse_2026-12-21-L.md:51). **This was under B's mutant, not on the real code.** HEAD has a 5 s timeout on the second test's `recv`. The first uses `try_recv` and could wait on the BoardRoom lock (**inferred**).
9. `mcp::tests::no_open_lap_gates_nothing` (mcp.rs:2324): failed one run, passed the next, 09-09 (H/p-composer-update_2026-09-09.md:203; librarian/2026-09-09.md:103). No diagnosis found.
10. A test may write to the live board: L's `board.jsonl` got test-shaped rows during a run, "Seen, not traced" (loop/handoff_lighthouse_2026-12-15-L.md:65).

**"Running for over 60 seconds"**: first seen 10-19 (H/p-d415-landing-O_2026-10-19_evidence/cargo-test.out:1282 ff). Nearly all are `shelf_tests`, then `intake_light_tests` and `DIRS_SERIAL` waiters. The line does not separate working from waiting, so it is not a per-test time.

## C. Dropped things and the tests that remain
| dropped | citation | what remains |
|---|---|---|
| **USB mode / stick** | his "remove that one completely": loop/map_l397_fix_2026-12-21-D.md:31; commits 846b7f5aa, 656c65ee1, ed9018f2c | `usb_mode_removed_tests::*` (main.rs:32007): absence pins, **mixed with live launch-stamp tests** (`the_launch_stamp_is_at_and_pid_written_whole`, `the_launch_stamp_is_written_after_the_resolver_and_never_stops_the_launch`) to keep. `stick_wiring_tests::the_launch_starts_no_carry_and_no_applier` (:22087): absence pin only |
| **Stick exit waiter** (part of the above) | main.rs:21378 comment | sync_launch.rs: `a_live_waiter_lock_keeps_every_leave_file`, `an_unreadable_waiter_lock_keeps_every_leave_file`, `a_dead_waiter_and_a_dead_app_remove_both_files` (:1019), `no_waiter_lock_and_a_dead_app_remove_both_files` (:1028), `a_waiter_pid_reused_by_another_image_is_not_a_live_waiter` (:1036), `the_cleanup_removes_nothing_when_the_waiter_lock_cannot_be_checked_against_the_list` (:1139). **Still live code**: `leave_cleanup` tidies files older builds left, and it deletes. Keep until that code goes |
| **Jev** | his "just dont use jev, revoke key": loop/plan_jev_off_2026-09-27.md; a18a0df54 | `jev_shadow_start_tests` (:30887): `the_runner_is_told_the_app_pid_and_nothing_else`, `the_app_no_longer_starts_the_jev_shadow_runner_and_the_old_site_says_why` (:30904). They pin dead code (`start_jev_shadow` :21421, `jev_shadow_args` :21407). Clearest cut; the function should go with them |
| **Old loop** (a pane's `call_chair` / `call_librarian`) | his "remove the old paths completely unless they are still same ones we use for the graph": loop/plan_retire_old_loop_2026-12-15.md:3; 88e100079 | `workchain_row_tests` (:26448): `a_panes_call_chair_reaches_main` now asserts the opposite of its name; also `a_panes_call_chair_cannot_be_pointed_anywhere_else`, `call_librarian_from_a_pane_is_unchanged`. **Keep** `the_librarians_call_chair_still_works` and `pane_call_tests` (:26527, the app's end ring). `old_loop_out_tests` (:26337) and mcp.rs:6559, :6577 pin the refusal, a live gate: keep |
| **Chair fan-out collect** (L368) | not dropped by any word I found | `fanout_collect_tests` (:26394). Its one non-test caller is `pane_call_chair_exec` (:20544), whose committee address row is gone, so it looks unreachable (**inferred**). Ask before cutting |
| **150k fresh line** | his "it doesnt really make sense to have a limit anymore": loop/scan_D738_2026-12-19.md:14; fa50c8877 | `d739_hand_off_tests::the_fresh_line_figure_is_gone` (:34014), an absence pin. `neither_a_lap_close_nor_a_size_starts_the_chair_or_the_librarian_fresh` (:34005) guards against a session wipe: keep |
| **Publish at close** | **undecided**, his Q1 "wire in or delete": loop/map_d758_2026-12-21-D.md:46; loop/map_swarm_laps_2026-12-22-L.md | `publish_at_close_tests` (:30235), 8 tests, on `run_publish` / `publish_outcome`, called from nowhere. Do not prune before his answer |

**Not dropped, easy to misread:** keep-warm. What was withdrawn on 12-20 is the proposal to switch it OFF (loop/cut_list_ceremony_2026-12-20-D.md:27, :46). Its tests stay.

None of the section C tests is a time cost by the record (sync_launch and mcp were inside the 12.81 s run). Pruning is tidiness, not speed.

## Looked for and not found
- Any per-test timing. The D map says none exists (map_suite_speed_2026-12-21-D.md, "Absent").
- `consonance/CHANGELOG.md`: not present.
- Main-bin figures between 11-26 and 12-05, or an explanation of the 618 s run on 11-02.
- A diagnosis for B9, or a fix for B6.
- Why `s per GB` steps from about 50 to about 66 after 12-13, beyond the 8 walks added on 12-14.

## Limits
- Walk counts come from a text scan plus reading some bodies; treat them as +/- a few. I did not read every `shelf_tests` body.
- Greps were bounded. B and C may miss cases described in other words.
- I did not check the record for wording-only tests; that question was not in my route.
