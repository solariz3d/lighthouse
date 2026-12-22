# L398: which tests pin only wording (read from the test code)

Read only. Nothing was built or run, so every "stays green" and "goes red" below is INFERRED from reading. File:line is the `fn` line at HEAD bb6badbb8. Shorthand such as `m2417` means main.rs:2417; `c` mcp.rs, `g` graph.rs, `gg` graph_gates.rs, `ch` cut_at_handback.rs, `s` sync_launch.rs, `a` tests/arch_test.rs.

**Result: 15 tests I would take (1A), 13 that fit the letter of the rule but that a harmless rewording does not break (1B), 6 that need your judgement (1C). This suite has little pure-wording fat.** Most tests that look like prose either exercise a branch through its message or pin text that another program reads.

A limit of the check you plan: for a test that reads only a constant string, no behaviour change can ever turn it red. Green there confirms that it guards no code. It does not show that the sentence is worthless.

## 1. Candidates

### 1A. Strongest

**The "already running" dialog (6 tests, one check).** They pin sentences of `second_instance_message()`, two string constants (main.rs:9712).
- `second_instance_tests::no_sentence_asserts_that_a_window_exists` (src/main.rs:9745): every sentence with "window" starts with "If ".
- `second_instance_tests::the_windowless_case_names_task_manager_and_the_process` (src/main.rs:9757): names Task Manager and consonance.exe.
- `second_instance_tests::ending_the_process_comes_after_a_wait` (src/main.rs:9770): "minute" comes before "end consonance.exe".
- `second_instance_tests::the_two_mcp_servers_reason_is_kept` (src/main.rs:9792): "two instances mean two MCP servers", "chair token", "port config".
- `second_instance_tests::the_dialog_text_is_ascii` (src/main.rs:9801): body is ASCII, exact title.
- `second_instance_tests::the_dialog_shows_the_pinned_message` (src/main.rs:9781): source pin that the dialog calls that function. It exists to keep the other five honest, so it goes only with them.
- Why: whether a second copy is refused is tested in `singleton_tests` (main.rs:9672, 9685), not here.
- **Check:** main.rs:22102, delete `warn_second_instance();`. The second copy then exits with no dialog, the behaviour these are named for, and I expect all six to stay green.
- Note: `consonance/tools/gen-consumer.build.test.js:522` also requires the words "already running" in main.rs. That is a JS test and is unaffected.

**`leave_wiring_tests::the_shutdown_block_reason_says_the_app_is_closing_its_seats` (src/main.rs:29680)**
- Pins the literal "Consonance is closing its seats.\0" inside `block_shutdown`.
- Why: that the block is created, ordered and released is guarded by m29642 and m29702.
- **Check:** main.rs:21849, delete `block_shutdown(hwnd);`. Windows is never asked to wait. m29642 should go red, this one stays green.

**`builder_floor_tests::r1_no_line_says_a_piece_is_always_there` (src/main.rs:6003)**
- Pins that the word "always" is not in the three trigger lines.
- Why: the cutting and replacing is tested by m5986, m5993, m6009 and m6029.
- **Check:** main.rs:5937, change `out.replace_range(at..end, line)` to `out.replace_range(at..end, "")`. The trigger lines vanish from every builder brief. m5993 red, this green.

**`l086_marking_tests::intake_the_frame_does_not_deny_the_rules_an_atom_reports` (src/main.rs:31065)**
- Pins phrases in `CLAIMS_FRAME_OPEN`: not "not a rule of this room"; has "reports a rule" and "master".
- Why: that the frame surrounds the atoms is m31041 and m31049.
- **Check:** main.rs:4513, delete `s.push_str(CLAIMS_FRAME_OPEN);`. m31041 red, this green.

**`provenance_tests::the_atom_frame_says_what_src_does_and_does_not_prove` (src/main.rs:14220)**
- Pins "src" and "not proof" in the same constant.
- **Check:** main.rs:4426, replace the line with `String::new()`, so no `src:` is ever rendered. m14191 and m14208 red, this green.

**`tests::a_packet_says_to_hand_on_the_absolute_path_where_the_pane_wrote_it` (src/graph.rs:2427)**
- Pins "and call hand_on with its absolute path where you wrote it" in two packet messages.
- Why: that hand_on accepts such a path is tested elsewhere (g1815, g2392).
- **Check:** graph.rs:324 change `to.handback` to `by.handback`, and graph.rs:861 change `to.handback` to `to.id`. The pane is told to write to the wrong place. g2128 and g1951 red, this green.
- For keeping: the sentence was the fix for a real failure (D727, two panes refused on a relative path), and its reader is a model.

**`retired_ring_tests::the_server_instructions_send_a_pane_to_hand_on` (src/mcp.rs:6606)** and **`retired_ring_tests::the_verbs_descriptions_send_a_pane_to_hand_on` (src/mcp.rs:6595)**
- Pin "it hands back with hand_on" in the server instructions, and "hand_on" plus two absent phrases in two tool descriptions.
- Why: they describe the gate; they are not the gate. The refusal is c6559, c6568, c6577 and c6585, which stay.
- **Check:** mcp.rs:925 and mcp.rs:1183, change `== "committee"` to `== "nobody"`. The pane is no longer told its way back. The four refusal tests red, these two green.
- c6595 would go red if either verb were unregistered; that is its one structural side effect.

**`gauges_speak_in_numbers_not_verdicts` (tests/arch_test.rs:141)**
- Pins seven phrases ("recommend", "is drifting", ...) out of src/tether.rs, comments included.
- Why: a harmless comment containing "recommend" breaks it, and a gauge returning a wrong number does not.
- **Check:** tether.rs, in `vantage_spread` (from line 177), change `total += 1.0 - jaccard;` to `total += jaccard;`. tether.rs:221 red, this green.

**`chain_state_tests::the_shape_carries_no_verdict_words` (src/main.rs:26914)**
- Pins six words ("late", "dead", "stuck", ...) out of one serialized `ChainState`.
- Why: one fixture only, and a harmless field or note containing "late" ("latest") breaks it.
- **Check:** main.rs:13545, change to `age_ms: Some(0),`. m26803 red, this green.

### 1B. Fits the letter of the rule, but a harmless rewording does not break it

**The "app cannot stop a restart" sweep (11 tests, about 290 lines of test-only parser, main.rs:29817-30104).**
- `leave_wiring_tests::no_string_the_app_can_show_claims_it_stops_a_restart` (src/main.rs:29808): no string literal in main.rs, sync_launch.rs or ui/*.js, *.html claims the app stops a restart.
- `leave_wiring_tests::the_restart_claim_sweep_catches_a_claim_and_allows_the_true_sentence` (src/main.rs:30049), `leave_wiring_tests::sweep_reads_past_a_char_literal_quote` (src/main.rs:29965), `leave_wiring_tests::sweep_reads_past_an_escaped_quote` (src/main.rs:29971), `leave_wiring_tests::sweep_skips_quotes_inside_comments` (src/main.rs:29977), `leave_wiring_tests::sweep_reads_a_raw_string_whole` (src/main.rs:29983), `leave_wiring_tests::sweep_still_flags_a_true_claim_after_a_char_literal` (src/main.rs:29989), `leave_wiring_tests::sweep_does_not_read_strings_inside_test_code` (src/main.rs:29995), `leave_wiring_tests::sweep_does_not_read_an_identifier_as_shown_text` (src/main.rs:30001), `leave_wiring_tests::until_you_restart_is_not_a_claim_the_app_stops_one` (src/main.rs:30007), `leave_wiring_tests::claim_in_reads_multi_byte_text_without_panicking` (src/main.rs:30014): tests of the sweep's own parser and phrase matcher. No product code is under them.
- Why: this is a truth-in-copy lint. It goes red only for a false claim or a false match (L307 records false matches).
- **Check:** main.rs:22194, delete `watch_session_end(app.handle());`. m29642 red, all eleven green.
- Take all or none. Largest single saving in this report, and the one with the clearest argument for keeping: it stops the app lying to its user.

**`the_retired_diversity_claim_does_not_return_unmarked` (tests/arch_test.rs:657)**
- Pins four retired sentences out of README.md, GUIDE.md and ui/index.html.
- **Check:** the tether.rs change under a141. No Rust behaviour is under it.
- Its own comment calls it "a tripwire, not a proof".

**`d739_hand_off_tests::the_fresh_line_figure_is_gone` (src/main.rs:34014)**
- Pins three retired identifiers out of main.rs and retire.rs.
- **Check:** main.rs `start_fixed_seat_hand_off_watch`, make it return at once. m33981 may stay green because it also reads text; this one certainly does.

### 1C. One formatted line with values in it: your judgement

These also check that a value reaches the line, so they are not purely prose.

- `offset_tests::the_backfill_announces_the_seam_instead_of_smoothing_it` (src/main.rs:2417). Pins "one time", "shift", "not comparable", "stays confounded" and two counts. **Check:** main.rs:22427, change `panes == 0` to `panes != 0`; the line is never posted when it should be; green.
- `chair_tests::the_unconfirmed_string_names_the_failure_and_the_recovery` (src/main.rs:23372). Pins "NOT CONFIRMED", "UNSUBMITTED", "press Enter", "Do NOT re-inject" and the pane id. **Check:** main.rs:20348, change to `_ => format!("delivered to {}", short_id(&tid)),`; m23394 red, this green. For keeping: the text exists because the chair twice reported an unsent message as sent.
- `tests::l370_premise_the_board_row_has_one_shape` (src/premise.rs:272). One exact row. I found no reader that parses it (grep of consonance *.js and *.rs for `premise-disputed`; chain-status.js reads the ledger row, not this board row). **Check:** main.rs:20649, delete the `chair_audit(...)` line; green.
- `tests::the_fallback_row_names_the_seat_the_reason_and_the_paste` (src/native_door.rs:611). Prefix, reason and suffix of one row; no parser found. **Check:** main.rs:17217, delete `chair_audit(app, row);`; m31761 red, this green.
- `tests::the_red_s_own_text_names_harmonia_and_never_hands_the_chair_the_baton` (src/graph.rs:2928). "Harmonia lands the pass without", not "replan"; its label assert repeats g2150. **Check:** graph.rs:332, delete `s.push_str(&gate_lines(results));`; g2150 red, this green. Changing the label's receiver would turn it red.
- `stick_wiring_tests::the_launch_starts_no_carry_and_no_applier` (src/main.rs:22087). Three retired script names out of `sync_at_launch`; m32093 already pins that function's whole body. **Check:** main.rs:22102 as above; green.

### Trims: keep the test, drop its prose asserts

- `jev_shadow_start_tests::the_app_no_longer_starts_the_jev_shadow_runner_and_the_old_site_says_why` (src/main.rs:30904): the loop over three needles pins a COMMENT ("D164, 2026-09-27:", a quote, a file name). The rest guards a credential.
- `shelf_stamp_tests::the_restart_line_is_fixed_text_to_main_only_through_the_door` (src/main.rs:11796): the first three asserts pin the restart sentence; the rest is wiring.
- `tests::the_header_declares_the_tap_the_units_and_the_real_restless_rule` (src/cochlea_service.rs:681): five asserts search explanatory prose in the header; `kind`, `det` and the ev block's presence are real fields.
- `l086_marking_tests::intake_the_frame_says_what_the_lines_are_who_made_them_and_that_they_are_not_directives` (src/main.rs:31056): keep the `- **` assert, which protects two scans, and the "not instructions" words, which are the anti-injection frame.

## 2. Looks like wording, is not (examined and kept)

- `chair_tests::a_failed_injection_is_never_audited_as_delivered` (src/main.rs:23327), `chair_tests::a_delivered_injection_reads_as_delivered` (src/main.rs:23335), `chair_tests::an_empty_message_still_audits_honestly` (src/main.rs:23416), `chair_tests::every_inject_audit_line_carries_the_chairs_model` (src/main.rs:23428), `chair_tests::an_undisclosed_gradient_becomes_self_disclosing` (src/main.rs:23441), `chair_tests::an_unobserved_chair_model_is_named_not_blank` (src/main.rs:23449), `chair_tests::a_received_injection_says_so` (src/main.rs:23457), `chair_tests::an_unconfirmed_injection_is_never_readable_as_received` (src/main.rs:23467): `ui/chain-indicator.js`, `tools/tier-time.js` and `tools/tell-index.js` parse this row. m23441 repeats one assert of m23428.
- `ring_reply_tests::a_rendered_ring_says_delivered_in_the_words_senders_already_read` (src/main.rs:31101), `ring_reply_tests::a_ring_left_in_the_input_box_says_not_submitted_and_where_it_is` (src/main.rs:31111), `ring_reply_tests::an_unrendered_ring_never_says_delivered` (src/main.rs:31122): receipt to reply mapping, and `graph::end_outcome` (graph.rs:443) classifies replies by words such as "not delivered" and "waiting for", so rewording can change routing.
- `tests::harmonia_asleep_rings_main_red_with_the_reason` (src/graph.rs:2635): the same classifier, run on the real strings.
- `l295_interrupt_rule_tests::row5_the_counted_row_is_the_shape_chain_status_reads` (src/main.rs:16778), `l370_graph_fixes_tests::fix6_a_green_edge_is_counted_to_the_receiving_pane_s_letter` (src/main.rs:16584), `l370_graph_fixes_tests::fix6_a_graph_ring_into_main_is_the_red_ring` (src/main.rs:16589), `pane_call_tests::the_success_audit_line_is_the_shape_the_counter_reads` (src/main.rs:26566): row shapes written for chain-status.js.
- `tests::every_delivery_label_is_the_head_its_writer_writes` (src/cut_at_handback.rs:895), `tests::every_bracketed_message_head_is_sorted` (src/cut_at_handback.rs:927): the heads decide whether a prompt is his words or a delivery.
- `keep_warm_tests::the_ping_carries_no_next_trailer_and_asks_only_for_ok` (src/main.rs:30870): hooks and tools/usage.js recognise this text; it also bars a NEXT line.
- `provenance_tests::the_scribe_prompt_requires_every_atom_to_cite_its_rows` (src/main.rs:14072): the prompt's `rows` shape is what the parser needs back.
- `scribe_wrap_tests::the_board_rows_sit_between_one_open_marker_and_one_close_marker_that_carry_the_same_fresh_id` (src/main.rs:13963), `scribe_wrap_tests::a_data_line_before_the_rows_says_they_are_data_and_that_instructions_inside_are_not_to_be_followed` (src/main.rs:13974), `scribe_wrap_tests::after_the_rows_the_task_is_restated_so_the_last_thing_read_is_not_a_board_row` (src/main.rs:13986), `scribe_wrap_tests::a_planted_instruction_in_a_board_row_stays_inside_the_data` (src/main.rs:13993), `scribe_wrap_tests::a_row_carrying_a_forged_close_marker_cannot_end_the_data_early` (src/main.rs:14001), `scribe_wrap_tests::if_the_rows_ever_contain_the_drawn_id_a_new_one_is_drawn` (src/main.rs:14012), `l086_marking_tests::committee_a_planted_line_in_a_contribution_sits_inside_one_pair_of_fresh_markers` (src/main.rs:30962), `l086_marking_tests::committee_the_focus_thread_is_data_too_it_is_another_seats_text` (src/main.rs:30972), `l086_marking_tests::committee_a_data_line_before_and_the_task_restated_after` (src/main.rs:30980), `l086_marking_tests::committee_a_forged_close_marker_in_a_contribution_cannot_end_the_data` (src/main.rs:30990), `l086_marking_tests::committee_an_id_the_data_happens_to_contain_is_redrawn` (src/main.rs:30999), `l086_marking_tests::committee_the_contributions_keep_their_attribution_heading_and_text_byte_for_byte` (src/main.rs:31005): injection markers around untrusted text; placement and redraw are real logic.
- `provenance_tests::the_topic_summaries_in_the_map_sit_inside_their_own_claims_frame` (src/main.rs:14227): placement inside the frame, plus the `- **` scan.
- `l391_core_source_tests::a_core_older_than_head_is_served_with_a_stamp_that_says_behind` (src/main.rs:4933), `l391_core_source_tests::the_served_core_names_its_path_and_content_hash` (src/main.rs:4944), `l391_core_source_tests::the_served_core_names_its_mtime` (src/main.rs:4955), `l391_core_source_tests::a_core_equal_to_head_says_so_and_not_behind` (src/main.rs:4965), `l391_core_source_tests::a_core_no_commit_holds_reads_differs_not_behind` (src/main.rs:4974), `l391_core_source_tests::a_shared_seat_names_both_files_each_against_head` (src/main.rs:4982), `l391_core_source_tests::with_no_checkout_the_core_says_it_was_not_checked` (src/main.rs:4994), `l391_core_source_tests::a_core_read_through_a_verbatim_path_is_checked_against_head` (src/main.rs:5033), `l391_core_source_tests::an_older_core_read_through_a_verbatim_path_says_behind` (src/main.rs:5042): each reaches a different branch against real git.
- `shelf_stamp_tests::the_shelf_names_an_origin_commit_this_checkout_lacks` (src/main.rs:11684), `shelf_stamp_tests::the_stamp_line_has_the_shape_the_body_line_parses` (src/main.rs:11711), `shelf_stamp_tests::the_launch_pull_is_named_only_for_this_launch` (src/main.rs:11721): branches and a parsed shape. `shelf_stamp_tests::a_credential_in_a_quoted_url_never_reaches_the_stamp` (src/main.rs:11734): credential.
- `shell_budget_tests::a_zero_allowance_says_so_in_the_shell_instead_of_going_quiet` (src/main.rs:7869), `shell_budget_tests::an_empty_body_never_claims_a_carry` (src/main.rs:7896), `shell_budget_tests::a_real_carry_and_a_failed_one_do_not_grep_alike` (src/main.rs:7923), `shell_budget_tests::a_pane_with_no_map_is_told_its_first_append_creates_the_file` (src/main.rs:7968), `shell_budget_tests::the_index_tier_states_the_arithmetic_that_produced_it` (src/main.rs:7980), `shell_budget_order_tests::the_two_greps_that_decide_this_read_four_carried_and_zero_failed` (src/main.rs:8114), `shell_budget_order_tests::a_core_brief_over_budget_says_so_instead_of_going_quiet` (src/main.rs:8482), `shell_budget_order_tests::an_unreadable_source_index_is_not_a_deck_of_zeroes` (src/main.rs:8463): carried and failed must differ; tier logic and real sizes.
- `shelf_tests::the_collapsed_index_line_names_count_range_and_the_command_that_recovers_them` (src/main.rs:24765), `shelf_tests::the_header_counts_the_index_window_drop_from_what_was_delivered` (src/main.rs:24846), `shelf_tests::the_shelf_header_reports_the_delivered_set_not_the_rules_set` (src/main.rs:25440), `shelf_tests::the_window_line_never_claims_a_full_window_over_a_partial_one` (src/main.rs:25496): counts and states of what was delivered.
- `suggestion_off_tests::an_outranked_hold_with_no_readings_claims_nothing_it_did_not_read` (src/main.rs:1208), `ready_signal_tests::no_delivered_row_claims_a_ready_signal_and_denies_one` (src/main.rs:27478), `ready_signal_tests::no_two_forcing_causes_read_alike` (src/main.rs:27509), `ready_signal_tests::an_unforced_row_carries_no_forced_clause` (src/main.rs:27572), `ready_signal_tests::the_mirror_is_bounded_and_says_which_cause_forced_it` (src/main.rs:27633), `composer_tristate_tests::an_outranked_hold_the_gate_could_not_read_never_says_never_cleared` (src/main.rs:28352), `composer_tristate_tests::an_outranked_hold_with_text_throughout_says_it_never_read_clear` (src/main.rs:28463), `composer_tristate_tests::a_mixed_hold_gives_its_counts_and_claims_neither_whole` (src/main.rs:28474), `composer_tristate_tests::empty_readings_are_counted_not_dropped` (src/main.rs:28486), `composer_tristate_tests::the_reading_at_the_bound_is_named` (src/main.rs:28494), `composer_tristate_tests::the_composer_clause_rides_on_the_other_two_forced_rows` (src/main.rs:28501), `composer_tristate_tests::the_old_row_invariants_hold_with_readings_too` (src/main.rs:28534): gate state to row; counts and distinctness. `composer_tristate_tests::no_forced_row_has_a_run_of_blanks_in_it` (src/main.rs:28565) (no double blanks) is the closest to cosmetic of this set.
- `keep_warm_tests::the_missed_row_names_the_reason_the_seat_was_not_pinged` (src/main.rs:30755), `keep_warm_tests::the_report_row_says_waiting_on_your_answer_and_keeps_every_other_row_word_for_word` (src/main.rs:30800), `keep_warm_tests::the_third_place_row_carries_no_numbers` (src/main.rs:30877), `pane_exit_wiring_tests::an_exited_pane_s_row_says_exited_not_waiting_on_you` (src/main.rs:31875), `tests::the_rows_say_what_happened_and_never_awake` (src/pane_exit.rs:400): role branches; the Third Place's numbers stay off the board.
- `submit_check_tests::l225_the_unconfirmed_notes_tell_the_reader_what_to_do_and_not_to_resend` (src/main.rs:31295), `submit_check_tests::l225_a_submitted_or_failed_write_still_carries_no_note` (src/main.rs:31303), `native_door_wiring_tests::a_native_post_is_received_only_with_the_render_check_and_says_it_is_a_peers` (src/main.rs:31610), `native_door_wiring_tests::a_native_posts_note_says_its_priority` (src/main.rs:31716): submit result to note, including silence.
- `ring_stamp_tests::a_stamped_ring_keeps_its_text_as_a_prefix_and_ends_on_one_send_line` (src/main.rs:32424), `ring_stamp_tests::the_stamp_is_never_a_leading_line_because_every_ring_reader_anchors_on_the_head` (src/main.rs:32433), `ring_stamp_tests::a_held_delivery_says_both_times_and_how_long_it_waited` (src/main.rs:32440), `ring_stamp_tests::a_clock_that_moved_back_reads_zero_seconds_not_a_negative_wait` (src/main.rs:32462): ring readers anchor on the head; time arithmetic.
- `newest_order_tests::an_order_carries_the_stopped_at_line_above_its_send_stamp` (src/main.rs:16474), `l295_interrupt_rule_tests::only_a_stop_or_hold_carries_the_note_and_it_sits_above_the_send_stamp` (src/main.rs:16736): only the right messages carry the note, above the stamp.
- `close_confirm_tests::the_gate_words_are_the_contracts` (src/main.rs:22034): words sent to the UI in the `close-confirm` event.
- `addressable_seat_tests::a_human_is_refused_by_name_not_by_falling_through` (src/main.rs:25909), `addressable_seat_tests::an_unknown_role_is_refused_without_calling_it_a_person` (src/main.rs:25919), `resolve_pane_tests::a_miss_and_a_collision_do_not_print_the_same_sentence` (src/main.rs:26621), `tests::a_refusal_names_the_rule_the_file_and_the_shape` (src/trailer.rs:438), `tests::a_refusal_hands_the_whole_message_back_so_nothing_is_lost` (src/trailer.rs:446), `tests::a_refusal_names_which_part_is_missing` (src/trailer.rs:452), `tests::a_warned_hand_back_is_delivered_whole_with_the_rule_named` (src/trailer.rs:476), `tests::l084_the_refusal_names_the_rule_the_file_and_the_keepers_words_and_returns_the_message` (src/trailer.rs:572), `tests::l084_each_new_reason_names_only_itself` (src/trailer.rs:581), `tests::a_ring_refusal_would_name_the_hand_back_rule_not_the_dispatch_rule` (src/trailer.rs:598), `tests::every_refusal_points_to_gates_md_section_3_before_the_returned_message` (src/trailer.rs:607), `tests::the_refusal_names_the_exit_and_never_reads_delivered` (src/pane_exit.rs:360), `tests::red_first_an_owed_hand_back_refuses_the_next_inject_and_names_the_recovery` (src/mcp.rs:2284), `tests::the_two_silences_are_told_apart_and_only_one_says_wait` (src/mcp.rs:2348), `tests::the_trapped_pane_is_handed_its_own_legal_exit` (src/mcp.rs:2368), `tests::the_owed_refusal_says_where_the_baton_actually_is` (src/mcp.rs:2437), `tests::a_ledger_that_names_no_holder_is_said_rather_than_guessed` (src/mcp.rs:2447), `tests::the_owed_refusal_also_prints_the_retake_that_needs_no_ring` (src/mcp.rs:2456), `tests::the_owed_refusal_warns_when_the_lap_it_names_may_not_be_the_one_rung_on` (src/mcp.rs:2466), `tests::every_refusal_this_gate_adds_prints_a_runnable_command` (src/mcp.rs:2477), `trailer_gate_tests::a_refusal_names_gates_md_at_its_resolved_path` (src/mcp.rs:5594), `trailer_gate_tests::the_audit_line_names_what_was_missing` (src/mcp.rs:5782), `refusal_pointer_tests::a_refused_attempt_row_carries_the_pointer_and_the_mount` (src/mcp.rs:5910), `refusal_pointer_tests::a_long_attempt_is_bounded_and_the_row_says_how_much_was_dropped` (src/mcp.rs:5921), `refusal_pointer_tests::the_row_is_not_counted_as_another_out_of_turn_refusal` (src/mcp.rs:5933), `address_refusal_pointer_tests::an_address_refusal_row_carries_the_pointer_the_mount_and_its_cause` (src/mcp.rs:5986), `address_refusal_pointer_tests::the_two_refusal_rows_are_told_apart_and_neither_reads_as_out_of_turn` (src/mcp.rs:5997), `address_refusal_pointer_tests::an_address_refusal_row_is_bounded_like_the_other` (src/mcp.rs:6008), `address_refusal_pointer_tests::the_out_of_turn_row_is_byte_identical_to_d077` (src/mcp.rs:6016), `tests::a_form_only_red_is_returned_to_the_pane_naming_what_to_fix` (src/graph.rs:3606), `tests::a_hand_back_over_the_bar_is_refused_naming_the_bar` (src/graph.rs:3677), `tests::a_first_block_past_its_bar_is_refused_naming_that_bar` (src/graph.rs:3696): refusals and their records. Stay by rule.
- `third_place_mount_tests::the_third_place_is_told_only_about_its_one_verb` (src/mcp.rs:6086): chosen by mount, and keeps the private seat unaware of the other verbs.
- `tests::the_notice_says_why_the_seat_went_fresh_and_where_its_thread_is` (src/retire.rs:450), `tests::a_notice_with_no_recorded_reason_says_so` (src/retire.rs:461), `tests::the_notice_drops_control_characters_and_cuts_a_long_reason` (src/retire.rs:469), `tests::an_unmatched_session_says_so_in_its_own_line` (src/nowplaying.rs:197): control characters, length cut, empty reason, matched or not.
- `tests::r1_the_line_for_the_whole_run_counts_done_and_to_go` (src/close_small.rs:448), `tests::r1_while_running_a_failed_seat_is_said_failed_not_done` (src/close_small.rs:455), `tests::r1_a_run_with_its_end_row_is_done_and_says_so` (src/close_small.rs:465): the arithmetic of done, failed and to go.
- `curated_intake_tests::map_points_at_the_documents_and_the_master_rather_than_inlining_them` (src/main.rs:22710): the directory comes from the curation passed in. "append-only" is a trim.
- `composer_tristate_tests::a_dim_placeholder_reads_as_text_and_this_is_a_defect` (src/main.rs:28282): a premise on a recorded screen; the assert is on the state.
- `tests::the_red_s_text_carries_every_gate_output` (src/graph.rs:2150), `tests::the_waiting_line_is_not_read_as_a_delivery` (src/graph.rs:2349), `tests::the_end_ring_names_the_gates_that_read_each_hand_back` (src/graph.rs:2938): gate output, wait set and gate names computed from the graph.

## 3. Pins a brief, left

A sentence, rule or heading of a brief:
`committee_brief_tests::the_committee_brief_resolves` (src/main.rs:23830), `committee_brief_tests::committee_practice_reaches_the_intake` (src/main.rs:23841), `committee_brief_tests::the_brief_does_not_duplicate_the_verb_list` (src/main.rs:23857), `committee_brief_tests::the_handback_route_reaches_the_pane_intake` (src/main.rs:23872), `librarian_tests::the_intake_carries_the_citation_rule` (src/main.rs:24118), `librarian_tests::the_brief_precedes_the_room` (src/main.rs:24127), `librarian_tests::the_intake_states_what_the_seat_must_not_do` (src/main.rs:24145), `l294_slim_seats_tests::a_sibling_intake_carries_no_boot_and_keeps_committee_and_the_pointer` (src/main.rs:9869), `l294_slim_seats_tests::the_chair_s_intake_keeps_building_and_the_block_and_carries_no_boot` (src/main.rs:9907), `l294_slim_seats_tests::the_librarian_and_the_third_place_still_carry_the_room_and_nothing_of_l294` (src/main.rs:9927), `shelf_tests::the_third_place_intake_fits_under_the_limit_it_must_obey` (src/main.rs:25093), `shelf_tests::the_librarian_intake_fits_under_the_limit_it_must_obey` (src/main.rs:25265), `shelf_tests::the_shelf_carries_the_forward_pointed_layer` (src/main.rs:25053), `fork_note_tests::the_markers_open_and_close_the_template_the_generator_fills` (src/main.rs:31962), `fork_note_tests::the_intake_cuts_the_note_from_the_bundled_brief_after_the_header_and_before_the_room` (src/main.rs:31969), `the_shipped_room_carries_every_section_of_the_maintained_room` (tests/arch_test.rs:599), `the_master_keeps_one_pointer_line_and_the_dated_tail_lives_in_the_journal_index` (tests/arch_test.rs:760)

Reads a real brief, core or room file but checks structure, size or paths:
`l368_core_intake_tests::every_core_in_the_repo_is_bundled` (src/main.rs:5316), `l370_shared_core_tests::every_sharing_seats_real_core_opens_on_the_shared_block_at_byte_0_and_carries_it_once` (src/main.rs:5375), `l294_slim_seats_tests::a_sibling_intake_names_the_deck_by_path_and_carries_no_card` (src/main.rs:9880), `intake_light_tests::light_the_librarian_intake_is_under_target_with_the_cards_and_the_room` (src/main.rs:12109), `intake_light_tests::light_the_pane_intake_is_under_target_with_the_cards_and_the_room` (src/main.rs:12144), `intake_light_tests::light_every_pointer_resolves_to_a_file_that_exists` (src/main.rs:12240), `intake_light_tests::every_seat_intake_opens_with_the_stamp` (src/main.rs:12448), `intake_light_tests::light_the_librarian_worst_case_intake_is_under_145_000` (src/main.rs:12492), `committee_brief_tests::the_journal_pointer_tail_is_indexed_rather_than_pasted` (src/main.rs:23894), `committee_brief_tests::no_seat_that_pastes_the_master_whole_wakes_carrying_the_dated_tail` (src/main.rs:23920), `committee_brief_tests::every_path_the_intake_emits_resolves` (src/main.rs:23945), `shelf_tests::anything_the_budget_leaves_out_is_named_in_the_intake` (src/main.rs:25116), `shelf_tests::the_librarian_intake_carries_boot_exactly_once` (src/main.rs:25237), `shelf_tests::the_cards_are_reached_before_the_root_tier` (src/main.rs:25647), `shelf_tests::the_shelf_windows_the_librarians_own_notes` (src/main.rs:25762), `shelf_tests::the_librarian_intake_size_is_recorded_and_not_silently_doubling` (src/main.rs:25861), `shelf_tests::the_shelf_reaches_the_intake` (src/main.rs:25874), `every_named_record_file_exists_and_every_record_file_is_named` (tests/arch_test.rs:540)

Of the second list I did not read the bodies of m5316, m5375, m12109, m12144, m12240, m12448, m12492, m23945 and m25861. They are placed by name and by which files they open.

## 4. Source-pin tests (288)

Each reads a source file as text. Nearly all are wiring or order pins for functions that need a live app handle. They break on harmless refactors, not on rewording, and in most cases they are the only guard of that wiring. I would not prune them as wording. The "also by behaviour" line is per group, with exceptions noted per test; it is INFERRED from bodies I read and, for the pure halves, partly from test names.

Implied by another pin, so the shorter one adds nothing: m33513 by m33521; m31733 by m31670; m31740 by m31685; c1834 by c1996; c2255 by c4632; c4611 by c5474. These are duplicates, not wording, so they are outside your question. c1834, c2255 and c4611 are gate tests: the gate stays guarded by the longer pin, but your rule may still hold them.

### 4a. Text only, no behaviour behind the pin (also in section 1)
Guards: a sentence, or the absence of a phrase or a retired name.
Also by behaviour: no, and nothing breaks for a user if they go. a657 and m29808 read shipped prose or strings; m34014 and m22087 only assert that retired names stay out of the source.
- `second_instance_tests::the_dialog_shows_the_pinned_message` (src/main.rs:9781)
- `leave_wiring_tests::the_shutdown_block_reason_says_the_app_is_closing_its_seats` (src/main.rs:29680)
- `leave_wiring_tests::no_string_the_app_can_show_claims_it_stops_a_restart` (src/main.rs:29808)
- `gauges_speak_in_numbers_not_verdicts` (tests/arch_test.rs:141)
- `the_retired_diversity_claim_does_not_return_unmarked` (tests/arch_test.rs:657)
- `d739_hand_off_tests::the_fresh_line_figure_is_gone` (src/main.rs:34014) — retired identifiers only; m34005 guards the behaviour side (the watch reads no size)
- `stick_wiring_tests::the_launch_starts_no_carry_and_no_applier` (src/main.rs:22087) — retired script names; m32093 covers the same ground wider

### 4b. Removed features stay removed
Guards: the USB mode and the Jev runner do not come back; m30904 also holds two credential lines (no AI_GATEWAY_API_KEY handed to the child), so it stays.
Also by behaviour: partly: m32031 and m32057 load and save a config with the stale key.
- `usb_mode_removed_tests::the_key_is_gone_from_the_settings_keys_and_the_config` (src/main.rs:32045)
- `usb_mode_removed_tests::the_settings_tab_no_longer_offers_it` (src/main.rs:32074)
- `usb_mode_removed_tests::the_close_and_the_launch_reach_for_no_stick_no_waiter_and_no_hold` (src/main.rs:32093)
- `jev_shadow_start_tests::the_app_no_longer_starts_the_jev_shadow_runner_and_the_old_site_says_why` (src/main.rs:30904) — see section 1 trims

### 4c. What the spawn passes to the seat's process
Guards: flags, settings file, env vars, model, mount config, one site each, set before the spawn.
Also by behaviour: the pure rule behind each flag is tested (settings text, floor, no-prompt, preset, build dir); that the spawn USES it is tested only here.
- `suggestion_off_tests::the_seat_spawn_applies_it_before_the_command_is_spawned` (src/main.rs:1141)
- `suggestion_off_tests::the_seat_spawn_keeps_every_seat_off_the_alternate_screen` (src/main.rs:1157)
- `seat_launch_floor_tests::the_spawn_names_the_housed_seats_file_at_its_one_settings_site` (src/main.rs:6403)
- `one_settings_tests::a_builder_spawn_passes_exactly_one_settings` (src/main.rs:6460)
- `floor_launch_tests::r1_the_spawn_passes_the_floor_rule_exactly_what_it_read` (src/main.rs:6513)
- `no_prompt_tests::the_spawn_asks_the_rule_and_settings_is_passed_from_one_place` (src/main.rs:6580) — its one-site count is repeated in m6403 and m6460
- `no_prompt_tests::the_spawn_passes_the_rule_exactly_what_it_read` (src/main.rs:6600)
- `fresh_permission_tests::the_seat_model_is_passed_on_spawn_and_resume` (src/main.rs:7321)
- `fresh_permission_tests::elevated_panes_do_not_also_get_the_allowlist` (src/main.rs:7332)
- `run_preset_tests::a_newborn_pane_has_its_letter_before_its_first_spawn` (src/main.rs:7429)
- `run_preset_tests::an_unknown_value_runs_as_normal_and_is_refused` (src/main.rs:7452) — mostly behaviour already
- `run_preset_tests::the_spawn_takes_the_launch_once` (src/main.rs:7473)
- `third_place_return_tests::the_third_place_is_launched_with_its_own_mount` (src/main.rs:32559)
- `third_place_return_tests::harmonia_is_launched_with_its_own_mount` (src/main.rs:32570)
- `pane_build_dir_tests::the_spawn_sets_cargo_target_dir_from_the_pane_letter_and_never_over_one_already_set` (src/main.rs:33148)
- `pane_build_dir_tests::every_seat_resolves_shared_node_tools_from_one_folder_and_never_over_a_node_path_already_set` (src/main.rs:33157)
- `native_door_wiring_tests::a_native_doors_spawn_clears_the_old_token_and_names_the_new_one` (src/main.rs:31622)
- `native_door_wiring_tests::a_childs_exit_removes_its_token_file` (src/main.rs:31632)
- `no_console_tests::every_process_the_app_starts_is_started_with_no_window` (src/main.rs:29538)
- `no_console_tests::no_process_is_started_detached` (src/main.rs:29561)

### 4d. Resume, reopen, child exit
Guards: order of guard, rewrite, spawn, insert, clear; stored transcripts are not renamed except in the fallback.
Also by behaviour: the decisions are (ensure_resume_cwd, plan_resume, pane_exit::decide, exit_gate, replaced_child_from); the order in the app functions is not.
- `suggestion_off_tests::every_reopen_tells_the_ui_the_spawn_s_own_resume_decision` (src/main.rs:1183)
- `where_a_seat_lives_tests::the_resume_guard_precedes_every_side_effect_and_keeps_the_roster_row` (src/main.rs:9014)
- `where_a_seat_lives_tests::a_kept_pane_whose_transcript_is_on_disk_attempts_a_real_resume` (src/main.rs:9044)
- `where_a_seat_lives_tests::the_orphan_rename_is_reachable_only_through_the_fallback` (src/main.rs:9069)
- `where_a_seat_lives_tests::a_refused_resume_falls_back_to_a_fresh_pane_and_every_other_error_still_propagates` (src/main.rs:9097)
- `where_a_seat_lives_tests::a_refused_resume_is_caught_from_the_childs_exit_while_it_is_still_reachable` (src/main.rs:9123)
- `where_a_seat_lives_tests::the_resume_arm_rewrites_the_intake_before_the_pane_that_reads_it_exists` (src/main.rs:9315)
- `where_a_seat_lives_tests::the_refusal_row_has_exactly_one_author` (src/main.rs:9336)
- `where_a_seat_lives_tests::both_roster_keep_sites_decide_through_the_one_predicate` (src/main.rs:9397)
- `pane_exit_wiring_tests::the_door_and_the_drain_ask_the_exit_gate_first` (src/main.rs:31807)
- `pane_exit_wiring_tests::the_cut_tells_only_fixed_senders_and_both_new_sessions_clear_the_exit` (src/main.rs:31840)
- `pane_exit_wiring_tests::the_reopen_is_marked_before_the_exit_and_cleared_after_the_new_pid` (src/main.rs:31861)
- `pane_exit_wiring_tests::the_existing_waiter_reports_the_exit` (src/main.rs:31892)
- `pane_exit_wiring_tests::the_reopen_is_behind_the_once_guard_and_only_for_our_own_child` (src/main.rs:31904)
- `pane_exit_wiring_tests::keep_warm_skips_an_exited_child` (src/main.rs:31918)
- `retire_wiring_tests::every_seat_spawn_reads_the_marker_before_it_decides_to_resume` (src/main.rs:33184)
- `retire_wiring_tests::a_crash_still_resumes_and_never_touches_the_marker` (src/main.rs:33204)
- `retire_wiring_tests::the_late_exit_of_a_replaced_child_is_not_the_panes` (src/main.rs:33227)
- `retire_wiring_tests::a_retired_builder_comes_back_on_its_own_id_and_keeps_its_letter` (src/main.rs:33248)
- `l370_fixed_seat_retire_tests::the_respawn_holds_the_seat_from_kill_to_insert` (src/main.rs:33583)
- `l370_fixed_seat_retire_tests::the_chair_intake_is_built_once_for_the_spawn_and_the_respawn` (src/main.rs:33595)
- `l370_fixed_seat_retire_tests::each_fixed_seat_spawn_writes_its_claude_md_before_its_pane` (src/main.rs:33605)
- `l370_fixed_seat_retire_tests::each_fixed_seat_resumes_from_its_own_transcript_and_passes_that_decision_to_its_pane` (src/main.rs:33618)
- `l370_fixed_seat_retire_tests::the_spawn_funnel_opens_the_pty_straight_after_its_flight` (src/main.rs:33631)
- `l370_fixed_seat_retire_tests::the_respawn_clears_its_hold_after_the_match_on_both_arms` (src/main.rs:33678)
- `l370_fixed_seat_retire_tests::a_failed_respawn_clears_then_refuses_what_was_held` (src/main.rs:33717)
- `l370_fixed_seat_retire_tests::the_respawn_says_on_the_pane_that_it_went_fresh` (src/main.rs:33768)
- `d740_talk_wiring_tests::a_builders_fresh_start_tells_the_pane_before_the_new_child` (src/main.rs:33892)
- `d739_hand_off_tests::both_respawns_tell_the_pane_before_the_new_child_and_after_the_notice` (src/main.rs:34050)
- `l374_seat_close_tests::every_fixed_seat_spawn_asks_whether_its_child_is_alive` (src/main.rs:34092)

### 4e. Retire and hand-off marks
Guards: which ring marks or retires which seat, and that a refused ring marks nothing.
Also by behaviour: the rules in retire.rs are (after_hand_off_in, filed_after, is_handback_ring); the call sites are not.
- `retire_wiring_tests::harmonias_lap_close_watch_obeys_intake_full` (src/main.rs:33239)
- `retire_wiring_tests::a_delivered_hand_back_retires_and_retire_wins_over_the_cut` (src/main.rs:33263)
- `retire_wiring_tests::a_held_fanout_hand_back_retires_its_builder` (src/main.rs:33285)
- `retire_wiring_tests::a_queued_hand_back_retires_its_builder` (src/main.rs:33306)
- `retire_wiring_tests::a_queued_ring_that_is_not_a_hand_back_retires_nothing` (src/main.rs:33319)
- `retire_wiring_tests::a_refused_ring_retires_nothing` (src/main.rs:33335)
- `harmonia_tests::harmonia_is_in_every_fixed_seat_list` (src/main.rs:33415)
- `harmonia_tests::harmonia_retires_at_lap_close_and_at_its_own_landing_ring_never_by_a_builder_ring_path` (src/main.rs:33469)
- `harmonia_tests::a_landing_ring_marks_harmonia_when_the_retire_is_on_and_it_is_a_hand_back` (src/main.rs:33484)
- `harmonia_tests::a_refused_landing_ring_marks_nothing` (src/main.rs:33495)
- `harmonia_tests::a_queued_landing_ring_still_marks` (src/main.rs:33505)
- `harmonia_tests::the_watch_starts_harmonia_fresh_on_its_marker` (src/main.rs:33513) — strictly implied by m33521
- `harmonia_tests::the_watch_waits_for_ready_before_it_starts_harmonia_fresh` (src/main.rs:33521)
- `harmonia_tests::the_harmonia_watch_reads_inbox_and_open_tasks_before_it_respawns` (src/main.rs:33547)
- `d740_talk_wiring_tests::the_watch_reads_what_began_the_hand_off` (src/main.rs:33798) — its after hand off in line is repeated in m33981
- `d740_talk_wiring_tests::a_ring_that_failed_to_reach_the_chair_takes_its_mark_back` (src/main.rs:33850)
- `d740_talk_wiring_tests::a_marker_left_at_close_is_withdrawn_at_launch` (src/main.rs:33861) — half behaviour
- `d740_talk_wiring_tests::a_seat_left_alone_is_unmarked_once` (src/main.rs:33882)
- `d739_hand_off_tests::the_chairs_dispatch_marks_the_chair` (src/main.rs:33932)
- `d739_hand_off_tests::the_librarians_ring_to_the_chair_marks_the_librarian` (src/main.rs:33943)
- `d739_hand_off_tests::a_hand_off_marks_nothing_with_the_retire_off` (src/main.rs:33952)
- `d739_hand_off_tests::the_third_place_is_never_marked` (src/main.rs:33963)
- `d739_hand_off_tests::the_watch_decides_on_the_hand_off_and_the_seat` (src/main.rs:33981)
- `d739_hand_off_tests::neither_a_lap_close_nor_a_size_starts_the_chair_or_the_librarian_fresh` (src/main.rs:34005)
- `d739_hand_off_tests::the_chair_and_the_librarian_start_the_hand_off_watch_at_spawn` (src/main.rs:34025)
- `d739_hand_off_tests::harmonia_and_the_builders_are_unchanged` (src/main.rs:34038)

### 4f. The door, the drain, the inbox
Guards: nothing is written into a busy pane, a dialog or his draft; stop, order and FIFO order; rows are counted after the write.
Also by behaviour: the decisions are (drain_decision, interrupt_decision, supersede_decision, take_*); the order inside gate_or_queue, drain_inboxes and inject_to_pane is not.
- `newest_order_tests::row2_a_second_order_to_a_busy_native_seat_goes_through_its_open_door_without_esc` (src/main.rs:16409)
- `newest_order_tests::the_door_the_drain_and_the_chair_ask_the_order_rule` (src/main.rs:16484)
- `newest_order_tests::an_ordinary_order_sends_no_esc_to_a_native_seat_and_a_stop_keeps_its_esc` (src/main.rs:16503)
- `l370_graph_fixes_tests::fix4_the_cut_before_dispatch_asks_the_rule_that_knows_the_graph_label` (src/main.rs:16575)
- `l370_graph_fixes_tests::fix6_the_drain_counts_a_queued_graph_delivery_after_the_write` (src/main.rs:16594)
- `l370_premise_wiring_tests::a_ring_to_the_chair_routes_its_dispute_before_a_fanout_round_can_hold_it` (src/main.rs:16629)
- `l370_premise_wiring_tests::a_ring_to_the_librarian_routes_its_dispute_before_its_own_door` (src/main.rs:16640)
- `l370_premise_wiring_tests::the_route_writes_the_ledger_row_then_goes_to_main_through_the_door` (src/main.rs:16650)
- `l370_premise_wiring_tests::the_drain_counts_a_back_edge_that_waited_after_the_write` (src/main.rs:16664)
- `l295_interrupt_rule_tests::the_door_and_the_drain_ask_the_interrupt_rule` (src/main.rs:16746)
- `l295_interrupt_rule_tests::the_landing_ring_rows_name_harmonia_and_never_the_librarian` (src/main.rs:16787)
- `l295_interrupt_rule_tests::row5_counted_once_on_delivery_never_at_queue_time` (src/main.rs:16803)
- `cut_at_handback_wiring_tests::a_pending_cut_holds_the_drain_and_the_dispatch_and_is_set_before_its_thread` (src/main.rs:20022)
- `chair_tests::the_unconfirmed_arm_actually_calls_that_function` (src/main.rs:23394) — goes with m23372 if that goes
- `chair_tests::the_chair_inject_receipt_reads_the_board_first` (src/main.rs:23530)
- `librarian_channel_tests::every_write_into_a_pane_asks_the_inbox_first` (src/main.rs:27104)
- `composer_tristate_tests::drain_inboxes_records_each_reading_and_builds_the_row_from_them` (src/main.rs:28401)
- `composer_tristate_tests::drain_inboxes_steps_over_withdrawn_heads_before_it_delivers_and_says_so` (src/main.rs:28423)
- `composer_tristate_tests::the_chair_says_what_it_withdrew_and_says_when_it_withdrew_nothing` (src/main.rs:28444)
- `inbox_tests::the_drain_loop_and_each_pane_in_it_run_guarded` (src/main.rs:29077)
- `inbox_tests::the_door_and_the_drain_both_ask_for_a_dialog_before_they_write` (src/main.rs:29464)
- `inbox_tests::an_open_native_door_does_not_skip_the_wait_into_a_dialog` (src/main.rs:29484)
- `ring_reply_tests::both_rings_gate_first_and_reply_only_through_ring_reply` (src/main.rs:31136)
- `submit_check_tests::l225_the_drain_row_carries_the_note` (src/main.rs:31310)
- `submit_check_tests::the_source_writes_one_paste_and_no_clear_or_delete_key` (src/main.rs:31504)
- `native_door_wiring_tests::inject_to_pane_tries_the_native_door_first_and_keeps_the_paste` (src/main.rs:31581)
- `native_door_wiring_tests::the_native_write_is_reached_only_through_inject_to_pane` (src/main.rs:31598)
- `native_door_wiring_tests::a_stop_right_after_its_esc_is_posted_at_now_and_every_other_ring_plain` (src/main.rs:31644)
- `native_door_wiring_tests::an_esc_is_marked_only_once_it_is_written` (src/main.rs:31657)
- `native_door_wiring_tests::a_native_ring_skips_the_turn_wait_at_the_door_after_the_exit_gate_and_the_stop_rule` (src/main.rs:31670)
- `native_door_wiring_tests::the_drain_skips_the_turn_wait_for_an_open_native_door_too` (src/main.rs:31685)
- `native_door_wiring_tests::native_skips_wait_reads_what_the_native_write_reads` (src/main.rs:31701)
- `native_door_wiring_tests::the_door_holds_an_open_native_door_for_a_cut_or_a_slash_command` (src/main.rs:31733) — same string as in m31670
- `native_door_wiring_tests::the_drain_holds_an_open_native_door_for_a_cut_or_a_slash_command_at_its_head` (src/main.rs:31740) — same string as in m31685
- `native_door_wiring_tests::a_paste_to_a_native_door_posts_a_board_row` (src/main.rs:31761)
- `ring_stamp_tests::the_three_ring_senders_stamp_the_message_after_writing_the_label_and_before_the_gate` (src/main.rs:32472)
- `ring_stamp_tests::the_drain_rewrites_the_stamp_to_say_delivered_just_before_it_writes` (src/main.rs:32484)
- `interrupted_status_tests::the_live_paths_read_it_the_tailer_notes_the_line_and_pane_state_relabels` (src/main.rs:33098)
- `l370_fixed_seat_retire_tests::a_dispute_in_the_respawn_gap_is_held_and_delivered_not_dropped` (src/main.rs:33644)
- `l370_fixed_seat_retire_tests::every_ring_to_a_fixed_seat_holds_while_it_is_started_again` (src/main.rs:33735)
- `d740_talk_wiring_tests::every_write_into_a_seat_is_recorded` (src/main.rs:33808)
- `d740_talk_wiring_tests::a_write_is_stamped_before_either_door_writes` (src/main.rs:33818)

### 4g. The cut and the close-small run
Guards: /compact has one send site, reached only from the click or the listed cut, never from a timer or an MCP verb.
Also by behaviour: the ledger reading and the dial are; the call graph is not.
- `cut_at_handback_wiring_tests::the_one_compact_send_has_three_callers_and_the_two_new_ones_ask_the_key_first` (src/main.rs:19987)
- `cut_at_handback_wiring_tests::the_ring_reaches_it_only_after_a_delivered_handback_and_the_dispatch_before_its_gate` (src/main.rs:20003)
- `close_small_wiring_tests::the_cut_of_a_seat_is_called_only_from_the_run_and_the_run_only_from_the_click` (src/main.rs:20066)
- `close_small_wiring_tests::compact_is_sent_from_one_place_and_no_timer_reaches_it` (src/main.rs:20095)
- `close_small_wiring_tests::the_click_is_a_command_the_ui_calls_and_the_list_is_another` (src/main.rs:20105)
- `close_small_wiring_tests::l221_every_row_of_a_run_goes_to_the_screen_through_the_note` (src/main.rs:20121)
- `close_small_wiring_tests::l221_the_seats_are_cut_at_once_and_done_follows_every_seat` (src/main.rs:20137)
- `close_small_wiring_tests::l221_the_x_asks_while_a_run_has_seats_to_go` (src/main.rs:20145)
- `close_small_wiring_tests::l221_the_run_in_flight_is_known_without_the_ledger` (src/main.rs:20159)
- `close_small_wiring_tests::l221_an_interrupted_run_is_said_at_launch_once` (src/main.rs:20172)
- `tests::l294_the_close_s_bar_is_not_moved_with_the_dial` (src/cut_at_handback.rs:825)
- `tests::every_delivery_label_is_the_head_its_writer_writes` (src/cut_at_handback.rs:895)
- `tests::every_bracketed_message_head_is_sorted` (src/cut_at_handback.rs:927)

### 4h. Close, shutdown, keep-awake, launch order
Guards: the Leave's order, the OS session end, power hold, and that directories resolve before anything reads them.
Also by behaviour: sync_launch.rs tests the pure halves (await_seats, flights, or_kill, OnDrop, keep_awake_*); no test drives the window or the OS.
- `offset_tests::the_backfill_decision_must_be_made_after_the_configured_dirs_resolve` (src/main.rs:2450) — half behaviour
- `sync_launch_wiring_tests::the_pull_runs_after_the_resolver_and_before_everything_that_reads` (src/main.rs:21233)
- `close_confirm_tests::the_main_windows_x_goes_to_the_question_not_straight_to_the_leave` (src/main.rs:22047)
- `close_confirm_tests::leave_confirmed_is_a_command_and_runs_todays_leave` (src/main.rs:22056)
- `close_confirm_tests::the_check_asks_with_close_confirm_or_runs_the_leave` (src/main.rs:22066)
- `leave_wiring_tests::every_seat_carries_its_pid_from_the_one_place_a_session_is_built` (src/main.rs:29596)
- `leave_wiring_tests::the_sessions_start_time_is_recorded_once_at_launch_and_reaches_the_launch_stamp` (src/main.rs:29611)
- `leave_wiring_tests::a_spawn_that_fails_after_its_child_runs_kills_that_child` (src/main.rs:29624)
- `leave_wiring_tests::the_os_end_of_session_is_handled_on_the_apps_own_visible_window` (src/main.rs:29642)
- `leave_wiring_tests::the_shutdown_leave_is_the_ordinary_leave_on_shorter_bounds` (src/main.rs:29687)
- `leave_wiring_tests::a_session_end_during_the_keepers_close_joins_it_and_does_not_exit_on_the_shutdown_bound` (src/main.rs:29702)
- `leave_wiring_tests::the_end_of_session_message_is_chained_to_tao` (src/main.rs:29730)
- `leave_wiring_tests::the_keep_awake_hold_is_recorded_from_the_call_not_from_the_answer` (src/main.rs:29742)
- `leave_wiring_tests::the_keep_awake_hold_is_system_only_and_lives_on_one_thread` (src/main.rs:29757)
- `leave_wiring_tests::the_shutdown_path_releases_the_block_even_if_the_leave_panics` (src/main.rs:29771)
- `leave_wiring_tests::the_keep_awake_hold_is_taken_on_mains_power_only` (src/main.rs:29788)
- `leave_wiring_tests::insert_pane_kills_a_live_session_it_replaces` (src/main.rs:30108)
- `leave_wiring_tests::the_close_waits_on_the_pids_and_never_reads_the_killers_result` (src/main.rs:30118)
- `leave_wiring_tests::the_window_close_becomes_the_leave_and_the_leave_exits_once_the_seats_have_ended` (src/main.rs:30136)
- `leave_wiring_tests::a_second_close_request_answers_busy_and_starts_no_second_leave` (src/main.rs:30150)
- `leave_wiring_tests::no_seat_wakes_once_the_close_has_begun` (src/main.rs:30160)
- `leave_wiring_tests::every_spawned_session_reaches_panes_through_the_helper_that_releases_its_flight` (src/main.rs:30173)
- `leave_wiring_tests::the_close_waits_for_spawns_in_flight_before_it_drains` (src/main.rs:30186)
- `leave_wiring_tests::the_process_list_probe_asks_about_the_app_itself_in_the_same_call` (src/main.rs:30201)
- `leave_wiring_tests::the_launch_cleanup_runs_after_the_resolver_and_before_the_launch_verdict` (src/main.rs:30221)
- `usb_mode_removed_tests::the_launch_stamp_is_at_and_pid_written_whole` (src/main.rs:32131) — nearly all behaviour
- `usb_mode_removed_tests::the_launch_stamp_is_written_after_the_resolver_and_never_stops_the_launch` (src/main.rs:32155)
- `leave_tests::the_flight_is_counted_before_the_phase_is_read` (src/sync_launch.rs:1074)

### 4i. Restart, wake and next-move commands
Guards: commands are registered; the restart refuses before it starts anything.
Also by behaviour: newer_build, wake_all_value and restart_line_decision are; the commands are not.
- `shelf_stamp_tests::the_wake_all_flag_is_removed_from_the_environment_once_read` (src/main.rs:11767) — half behaviour
- `shelf_stamp_tests::the_restart_line_is_fixed_text_to_main_only_through_the_door` (src/main.rs:11796) — three prose asserts plus real wiring, see section 1 trims
- `next_move_tests::both_commands_are_in_the_handler_list` (src/main.rs:19525)
- `next_move_tests::restart_strips_the_launch_id_and_closes_through_the_leave` (src/main.rs:19533)
- `next_move_tests::restart_refuses_before_it_starts_anything` (src/main.rs:19541)
- `next_move_tests::working_is_the_x_s_own_reading` (src/main.rs:19551)
- `next_move_tests::a_compact_run_clears_the_cached_list_when_it_ends` (src/main.rs:19557)
- `next_move_tests::process_start_is_taken_first_in_main` (src/main.rs:19564)

### 4j. Who may ring whom (gate tests: stay)
Guards: destinations come from the address table; no target argument; provenance label from the mount; every refusal and outcome posted.
Also by behaviour: the table itself is; the executors are not. `let dest = HARMONIA_SID;` alone is pinned in five tests: m16787, m26136, m26176, m26375, m26512.
- `shelf_tests::the_third_place_transcript_never_reaches_the_board` (src/main.rs:25150)
- `seat_role_tests::the_reader_delegates_and_hardcodes_no_letter` (src/main.rs:25983)
- `librarian_call_tests::the_librarian_verb_can_reach_exactly_one_seat` (src/main.rs:26035)
- `librarian_call_tests::the_librarian_speaks_under_its_own_name_never_the_chairs` (src/main.rs:26048)
- `librarian_call_tests::every_outcome_reaches_the_board` (src/main.rs:26058)
- `address_table_tests::the_pane_executor_has_no_destination_but_the_table` (src/main.rs:26136)
- `address_table_tests::row_one_agrees_with_the_live_verb` (src/main.rs:26150)
- `harmonia_row_tests::a_builders_hand_back_reaches_harmonia_and_never_the_librarian` (src/main.rs:26176)
- `harmonia_row_tests::harmonia_s_mount_resolves_to_her_seat_and_her_ring_to_her_executor` (src/main.rs:26194)
- `pane_verb_row_tests::a_delivered_send_is_posted_to_the_board` (src/main.rs:26243)
- `pane_verb_row_tests::every_refusal_is_posted_to_the_board` (src/main.rs:26260)
- `pane_verb_row_tests::every_seat_but_the_librarian_has_no_row_and_the_executor_refuses_without_one` (src/main.rs:26270)
- `pane_verb_row_tests::the_executor_reads_the_live_graph_for_the_holder` (src/main.rs:26325)
- `old_loop_out_tests::the_app_s_end_ring_reaches_harmonia_without_a_row` (src/main.rs:26375)
- `old_loop_out_tests::the_actuator_hands_no_pane_ring_to_the_end_ring_executor` (src/main.rs:26385)
- `workchain_row_tests::a_panes_call_chair_reaches_main` (src/main.rs:26460)
- `workchain_row_tests::a_panes_call_chair_cannot_be_pointed_anywhere_else` (src/main.rs:26482)
- `workchain_row_tests::the_librarians_call_chair_still_works` (src/main.rs:26500)
- `workchain_row_tests::call_librarian_from_a_pane_is_unchanged` (src/main.rs:26512)
- `pane_call_tests::a_pane_speaks_under_its_mount_letter_and_no_other_name` (src/main.rs:26539)
- `pane_call_tests::an_unlettered_mount_is_refused_before_delivery` (src/main.rs:26547)
- `pane_call_tests::every_outcome_reaches_the_board` (src/main.rs:26556)
- `pane_call_tests::the_success_audit_line_is_the_shape_the_counter_reads` (src/main.rs:26566) — shape read by chain-status.js
- `resolve_pane_tests::resolve_pane_delegates_and_never_matches_prefixes_itself` (src/main.rs:26690)
- `resolve_pane_tests::set_pane_name_delegates_to_the_guard_and_does_not_check_the_constant_itself` (src/main.rs:26770)
- `librarian_channel_tests::the_committee_destination_is_its_own_raise_pull_row` (src/main.rs:27026)
- `librarian_channel_tests::the_channel_keys_on_the_mount_and_never_on_what_the_caller_typed` (src/main.rs:27041)
- `librarian_channel_tests::the_destination_is_the_table_row_and_the_absence_of_a_row_is_a_refusal` (src/main.rs:27060)
- `third_place_return_tests::no_seat_can_send_the_third_place_news_of_uptake` (src/main.rs:32528)
- `third_place_return_tests::the_third_place_speaks_under_its_own_name_and_the_table_is_its_only_destination` (src/main.rs:32544)

### 4k. Keep-warm and visits
Guards: one ping per tick, a visit writes only its text, private words stay off the board.
Also by behaviour: partly: the text and the harvest are tested as functions.
- `keep_warm_tests::the_tick_rations_only_the_ping_every_pane_is_still_visited` (src/main.rs:30411)
- `keep_warm_tests::the_keep_warm_pass_hands_the_decision_the_pane_id_not_the_role` (src/main.rs:30428)
- `keep_warm_visit_tests::a_refused_line_is_told_to_its_own_seat_at_its_next_visit_and_to_no_other` (src/main.rs:32663) — mostly behaviour
- `keep_warm_visit_tests::a_tailer_restarted_between_a_visit_and_its_reply_still_posts_the_reply_as_fixed` (src/main.rs:32741) — mostly behaviour
- `keep_warm_visit_tests::the_send_carries_a_nonce_and_the_harvest_reads_by_it` (src/main.rs:32781)
- `keep_warm_visit_tests::keep_warm_sends_visits_and_its_refusal_rows_carry_no_words` (src/main.rs:32801)
- `keep_warm_visit_tests::visit_third_place_has_one_caller_and_the_tick_never_starts_it` (src/main.rs:32825)
- `owed_visit_tests::the_guard_the_visit_path_only_changes_what_a_visit_says` (src/main.rs:32913)
- `next_pass_visit_tests::the_guard_the_next_pass_path_only_changes_what_the_chairs_visit_says` (src/main.rs:33014)

### 4l. Intake, scribe, installer, test hygiene
Guards: the intake refuses without its brief, sections in order, the scribe's output goes through the check, hooks are in the installer, tests never touch the live data dir.
Also by behaviour: the pure halves are; the wiring is not.
- `l368_core_intake_tests::the_core_path_keeps_the_refusal_when_the_brief_is_missing` (src/main.rs:5245)
- `builder_floor_tests::r1_both_builder_intake_writers_pass_through_the_floor` (src/main.rs:6038)
- `dirs_guard_tests::every_dirs_writer_goes_through_the_guard` (src/main.rs:7551)
- `shell_budget_order_tests::l129_the_intake_takes_its_reserve_through_intake_reserve` (src/main.rs:8412)
- `l294_slim_seats_tests::a_pane_s_own_map_is_a_path_line_not_a_body` (src/main.rs:9894) — first half is behaviour
- `provenance_tests::run_distill_hands_the_scribes_output_to_keep_distilled_and_writes_no_atom_itself` (src/main.rs:14171)
- `ready_signal_tests::the_hook_pair_is_in_the_installer_and_writes_what_the_reader_parses` (src/main.rs:28178)
- `fork_note_tests::the_intake_cuts_the_note_from_the_bundled_brief_after_the_header_and_before_the_room` (src/main.rs:31969)
- `l374_seat_close_tests::plog_checks_the_live_dir_under_test_only` (src/main.rs:34135)
- `board_room_tests::every_test_that_drives_a_verb_holds_a_board_room` (src/mcp.rs:6890)

### 4m. graph.rs, graph_gates.rs
Guards: claim before thread, gates before delivery, append and marker under the lock, red to Harmonia.
Also by behaviour: pass_once, fan_out, form_return, handback_bar and end_outcome are tested as functions; hand_on_exec, finish, settle and ring_main are not.
- `tests::hand_on_is_a_lettered_committee_pane_verb_that_asks_the_actuator` (src/graph.rs:2446)
- `tests::the_actuator_runs_hand_on_and_drops_an_expired_call_loud` (src/graph.rs:2456)
- `tests::the_address_table_has_no_hand_on_row_and_hand_on_reads_no_row` (src/graph.rs:2465)
- `tests::the_green_delivery_queues_behind_the_turn_and_carries_no_order_note` (src/graph.rs:2477)
- `tests::green_retires_the_sender_as_a_delivered_hand_back_does` (src/graph.rs:2497)
- `tests::red_moves_the_baton_only_after_main_is_rung` (src/graph.rs:2524)
- `tests::a_disputed_premise_in_a_graph_lap_goes_to_main_with_its_lap_and_the_edge_still_runs` (src/graph.rs:2547)
- `tests::the_app_rings_harmonia_for_the_end_node_and_retires_the_sender` (src/graph.rs:2606)
- `tests::harmonia_asleep_rings_main_red_with_the_reason` (src/graph.rs:2635) — half behaviour
- `tests::the_end_node_is_checked_and_claimed_before_its_ring_and_rung_off_the_chair_loop` (src/graph.rs:2668)
- `tests::a_graph_red_in_the_respawn_gap_is_held_not_refused` (src/graph.rs:2685)
- `tests::a_direct_delivery_writes_the_counted_graph_row` (src/graph.rs:2699) — half behaviour
- `tests::root_delivery_reuses_the_edge_doors_and_follows_a_good_registration` (src/graph.rs:2714)
- `tests::hand_on_checks_its_registration_again_after_its_claim` (src/graph.rs:3315)
- `tests::d739_registration_reads_each_packets_writes_from_the_checkout` (src/graph.rs:3366) — mostly behaviour
- `tests::register_graph_checks_the_roots_packets_before_it_registers` (src/graph.rs:3389)
- `tests::hand_on_returns_a_form_red_before_its_thread_and_releases_the_claim` (src/graph.rs:3649)
- `tests::hand_on_runs_the_size_bar_before_the_claim_and_records_nothing` (src/graph.rs:3720)
- `graph_gates_tests::the_tests_gate_runs_through_heavy_run_at_belownormal` (src/graph_gates.rs:941)

### 4n. mcp.rs gates (gate tests: stay)
Guards: mount, station, debt, seal, digest, map and trailer gates, in order, before delivery.
Also by behaviour: each gate function is; the order in the verbs mostly is not. Same ground by behaviour: c4622 by `d476_review_c_tests::another_seats_ring_refused_by_the_digest_gate_is_still_kept_with_its_pointer` (src/mcp.rs:6302); c6252 by `d476_review_c_tests::a_third_place_ring_refused_by_the_digest_gate_leaves_one_fixed_line_and_none_of_its_words` (src/mcp.rs:6290); c6123 by `private_spelling_tests::a_third_place_ring_into_private_spelled_with_a_doubled_separator_or_a_dot_segment_is_refused_at_guard_3` (src/mcp.rs:6338); c2088 and c2175 largely by `tests::d749_a_retaken_dispatch_that_goes_out_posts_its_line_and_hands_the_lap_back` (src/mcp.rs:2246), `tests::d749_a_trailer_refusal_after_a_retake_leaves_the_laps_holder_as_it_was` (src/mcp.rs:2221) and `tests::d749_a_seal_refusal_after_a_retake_leaves_the_laps_holder_as_it_was` (src/mcp.rs:2229).
- `tests::post_board_stamps_the_calling_seat_rather_than_a_constant` (src/mcp.rs:1823)
- `tests::call_chair_is_gated_on_the_mount` (src/mcp.rs:1834) — strictly implied by c1996
- `tests::call_librarian_is_gated_on_the_address_table` (src/mcp.rs:1845)
- `tests::the_address_gate_asks_the_table_and_audits_refusals` (src/mcp.rs:1857)
- `tests::the_librarian_gate_admits_one_seat_and_audits_refusals` (src/mcp.rs:1874)
- `tests::the_exemption_does_not_take_the_mount_gate_with_it` (src/mcp.rs:1996)
- `tests::chair_inject_is_gated_on_the_station` (src/mcp.rs:2074)
- `tests::d749_chair_inject_retakes_the_baton_before_it_delivers` (src/mcp.rs:2088)
- `tests::d749_every_return_after_the_retake_hands_the_lap_back_first` (src/mcp.rs:2175)
- `tests::call_librarian_is_gated_on_the_station` (src/mcp.rs:2255) — strictly implied by c4632 and by c6096
- `tests::the_pane_facing_refusal_is_holder_blind_and_that_is_the_known_limit` (src/mcp.rs:2406) — half behaviour
- `tests::the_trap_gate_is_wired_into_both_verbs` (src/mcp.rs:2520)
- `tests::what_replaces_the_station_gate_for_call_chair_is_the_inbox` (src/mcp.rs:2555)
- `tests::a_station_refusal_reaches_the_board_and_names_the_escape` (src/mcp.rs:2581)
- `tests::no_verb_here_writes_the_holder` (src/mcp.rs:2596)
- `seal_gate_tests::chair_inject_runs_the_seal_gate_after_the_debt_gate_and_before_anything_is_sent` (src/mcp.rs:3739)
- `digest_at_ring_tests::the_ring_hashes_before_it_checks_the_trailer_and_before_it_sends` (src/mcp.rs:4611) — strictly implied by c5474
- `digest_at_ring_tests::a_refused_digest_keeps_the_attempt_on_the_board` (src/mcp.rs:4622)
- `digest_at_ring_tests::the_digest_gate_changes_no_gate_decision` (src/mcp.rs:4632)
- `map_gate_tests::the_map_gate_runs_after_the_digest_and_before_the_trailer_gate_and_the_delivery` (src/mcp.rs:5474)
- `map_gate_tests::a_refused_map_keeps_the_attempt_on_the_board_and_reads_the_mode_on_the_calling_thread` (src/mcp.rs:5484)
- `trailer_gate_tests::d633_each_verb_returns_the_note_to_its_sender` (src/mcp.rs:5757)
- `trailer_gate_tests::l084_trailer_gate_runs_check_for_with_the_verb` (src/mcp.rs:5830)
- `trailer_gate_tests::chair_inject_runs_the_trailer_gate_last_after_the_seal_gate_and_returns_on_refusal` (src/mcp.rs:5839)
- `trailer_gate_tests::call_chair_runs_the_trailer_gate_before_delivery_and_returns_on_refusal` (src/mcp.rs:5852)
- `trailer_gate_tests::call_librarian_warns_after_the_out_of_turn_arm_and_can_never_refuse_on_a_trailer` (src/mcp.rs:5865)
- `refusal_pointer_tests::the_refusal_branch_posts_the_attempt_and_returns_the_same_text` (src/mcp.rs:5941)
- `refusal_pointer_tests::an_admitted_call_does_not_post_the_row` (src/mcp.rs:5955)
- `address_refusal_pointer_tests::the_address_branch_posts_the_attempt_and_returns_the_same_text` (src/mcp.rs:6026)
- `third_place_mount_tests::the_third_place_ring_is_not_held_to_the_loop_station` (src/mcp.rs:6096)
- `third_place_mount_tests::a_private_pointer_is_refused_before_delivery_and_its_text_is_not_posted` (src/mcp.rs:6123)
- `third_place_mount_tests::every_gate_row_a_third_place_ring_triggers_is_fixed_text` (src/mcp.rs:6137)
- `third_place_mount_tests::the_address_refusal_on_the_third_place_seat_is_fixed_text` (src/mcp.rs:6167)
- `harmonia_mount_tests::the_server_writes_the_config_and_mounts_the_route` (src/mcp.rs:6222)
- `d476_review_c_tests::a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board` (src/mcp.rs:6252)

### 4o. arch_test.rs
Guards: every token verb authenticates, no rank field reaches a pane, sensors hold no actuator, Main has no close control, closing a pane asks first.
Also by behaviour: no; these are the only guards of those rules in the crate.
- `every_chair_verb_authenticates` (tests/arch_test.rs:159)
- `no_serialized_struct_carries_a_rank_field_without_an_exemption` (tests/arch_test.rs:312)
- `the_chair_analyst_surface_is_not_blinded` (tests/arch_test.rs:355)
- `control_and_sensor_planes_hold_no_actuator_handle` (tests/arch_test.rs:369)
- `main_pane_renders_no_close_control` (tests/arch_test.rs:399)
- `the_pane_close_guard_is_actually_fed_a_role` (tests/arch_test.rs:455)
- `closing_a_pane_asks_before_it_kills` (tests/arch_test.rs:504)

## 5. Counts, and what I did not read

- 1,957 tests: `rg -c '^\s*#\[(tokio::)?test' -g '*.rs' .` in the crate, summed. My own extractor (a Node script in my scratchpad, brace-matched with strings and comments masked) also finds 1,957.
- main.rs 997, mcp.rs 237, graph.rs 147: same rg command.
- 832 test bodies dumped for reading, of 1,957: main.rs 465/997, mcp.rs 155/237, graph.rs 53/147, graph_gates.rs 34/48, close_small.rs 27/34, graph_register.rs 18/53, trailer.rs 15/40, arch_test.rs 13/13, cochlea_service.rs 9/11, harvest_guard.rs 8/17, the rest 35.
- How they were chosen: every test that reads a source file; every test where all, or at least half, of the asserts compare literal text; and others picked by name.
- **Not read: 1,125 bodies.** I read their names only. By the extractor, under half of their asserts search literal text, but that filter is a pattern and can miss a prose assert behind a helper.
- Files with no body read: lap_holders.rs, priority.rs, seat_alias.rs, test_scratch.rs, tether.rs tests, d476p4_rr_c_tests.rs, d476p4_rr2_c_tests.rs. Nearly unread: cochlea.rs (2/80), capture.rs (3/22), retire.rs (3/37), sync_launch.rs (1/36), cut_at_handback.rs (4/51).
- src/bin/*.rs holds no `#[test]`.
- 288 source pins: extractor pattern plus helper tracing, 301 hits, less 14 false hits I removed after reading, plus 3 arch tests it missed, less 2 graph_register false hits.
- Not checked: whether any .md or board reader depends on a candidate's text; the grep for outside readers covered *.js, *.ps1, *.vbs and *.rs under consonance/, not dev/.

Other work noticed:
- JS tests pin Rust source text too (for example ui/chain-indicator.test.js:236). 72 *.test.js files mention main.rs, graph.rs or mcp.rs, so a Rust rewording can turn the JS suite red.
- c6890, m7551 and m34135 guard the test suite's own isolation. Keep them through any test merge.
