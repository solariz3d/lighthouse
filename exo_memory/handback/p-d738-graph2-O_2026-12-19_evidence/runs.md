# O D738 graph2: run records (grep of each log)

## race-red.log
test mcp::board_room_tests::rooms_taken_back_to_back_on_two_threads_never_trip_on_each_others_folder ... FAILED
thread '<unnamed>' (19692) panicked at src\mcp.rs:5912:45:
the room's instances folder: Os { code: 183, kind: AlreadyExists, message: "Cannot create a file when that file already exists." }
thread 'mcp::board_room_tests::rooms_taken_back_to_back_on_two_threads_never_trip_on_each_others_folder' (13648) panicked at src\mcp.rs:5954:9:
test result: FAILED. 3 passed; 1 failed; 0 ignored; 0 measured; 1849 filtered out; finished in 0.07s

## green1.log
test result: ok. 111 passed; 0 failed; 0 ignored; 0 measured; 1771 filtered out; finished in 2.00s

## mcp1.log
test mcp::d476_review_c_tests::a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board ... FAILED
thread 'mcp::d476_review_c_tests::a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board' (5596) panicked at src\mcp.rs:5650:9:
test result: FAILED. 262 passed; 1 failed; 0 ignored; 0 measured; 1619 filtered out; finished in 6.40s

## mcp2.log
test mcp::d476_review_c_tests::a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board ... FAILED
thread 'mcp::d476_review_c_tests::a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board' (13324) panicked at src\mcp.rs:5650:9:
test result: FAILED. 262 passed; 1 failed; 0 ignored; 0 measured; 1619 filtered out; finished in 5.77s

## mcp3.log
test mcp::d476_review_c_tests::a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board ... FAILED
thread 'mcp::d476_review_c_tests::a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board' (17264) panicked at src\mcp.rs:5650:9:
test result: FAILED. 262 passed; 1 failed; 0 ignored; 0 measured; 1619 filtered out; finished in 5.69s

## d476-base.log
test mcp::d476_review_c_tests::a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board ... FAILED
thread 'mcp::d476_review_c_tests::a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board' (18712) panicked at src\mcp.rs:5639:9:
test result: FAILED. 0 passed; 1 failed; 0 ignored; 0 measured; 1851 filtered out; finished in 0.00s

## final.log
test mcp::d476_review_c_tests::a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board ... FAILED
thread 'mcp::d476_review_c_tests::a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board' (17124) panicked at src\mcp.rs:5650:9:
test result: FAILED. 388 passed; 1 failed; 0 ignored; 0 measured; 1494 filtered out; finished in 6.27s

## mutants.log (23 listed, P4 BAD pattern on the first pass, rerun below)
L1 KILLED by graph::tests::a_join_counts_an_in_edge_green_under_the_extended_file, …
L2 KILLED by graph::tests::an_extension_that_changes_a_registered_node_is_refused
L3 KILLED by graph::tests::an_extension_that_changes_a_registered_edge_s_gates_is_refused
L4 KILLED by graph::tests::an_extension_that_removes_a_registered_edge_is_refused
L5 KILLED by graph::tests::a_new_edge_into_a_registered_node_is_refused
L6 KILLED by graph::tests::an_extension_that_adds_no_node_is_refused
L7 KILLED by graph::tests::an_extension_while_a_hand_on_of_the_lap_runs_is_refused
L8 KILLED by graph::tests::an_extension_after_the_pass_is_rung_is_refused
L9 KILLED by graph::tests::a_new_edge_out_of_a_node_already_green_is_refused
L10 KILLED by graph::tests::a_new_edge_out_of_a_node_already_red_is_refused
L11 KILLED by graph::tests::an_extension_of_a_lap_that_is_not_open_is_refused
L12 KILLED by graph::tests::the_registered_file_unchanged_is_not_an_extension
L13 KILLED by graph::tests::an_extension_whose_new_root_has_no_packet_on_disk_is_refused
L14 KILLED by graph::tests::a_hand_on_read_before_an_extension_is_not_still_registered_after_it
L15 KILLED by graph::tests::hand_on_checks_its_registration_again_after_its_claim
L16 KILLED by graph::tests::a_join_counts_an_in_edge_green_under_the_extended_file, …
L17 SURVIVED (test result: ok. 107 passed; 0 failed; 0 ignored; 0 measured; 1775 filtered out; finished in 2.70s)
P1 KILLED by graph::tests::a_root_whose_packet_is_missing_is_named, …
P2 KILLED by graph::tests::a_root_whose_packet_is_a_directory_is_named
P3 KILLED by graph::tests::a_root_packet_through_a_junction_out_of_the_checkout_is_named
P5 KILLED by graph::tests::register_graph_checks_the_roots_packets_before_it_registers
m3 KILLED by mcp::digest_committed_tests::a_pointer_naming_a_directory_committed_at_origin_main_is_not_hashed_as_a_file
21 of 23 killed

## mutant-L17.log (rerun)
L17 KILLED by graph::tests::another_laps_extension_row_is_not_read_as_this_laps
1 of 1 killed

## mutant-P4.log (rerun)
P4 KILLED by graph::tests::only_roots_need_their_packet_on_disk
1 of 1 killed
