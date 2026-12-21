# Test rows changed or removed in main.rs (D757 rust, A)

The 4 leave_wiring reds of the first try, each a source-text row that pinned the removed save:
- `the_sessions_start_time_is_recorded_once_at_launch_and_reaches_the_leave` looked for the start time in `leave_run`'s save
  call. Its rule changed (the save is gone), so it was re-pointed and renamed
  `…_reaches_the_launch_stamp`: the same once-set string now reaches the launch stamp.
- `step_six_is_bounded_on_the_shutdown_path_and_unbounded_on_the_keepers_close`: removed, because step 6 (the result-write
  retry) is gone. `LeaveBounds::result_deadline` stays, read only by `worst_case` (named below).
- `the_window_close_becomes_the_leave_and_exits_only_from_the_button_after_the_result`: the hook and `leave_exit`'s phase gate
  are kept as they were. The SHOWN-after-write-loop part is replaced by "the close waits on the seats, then exits, in one place".
  Renamed `…_and_the_leave_exits_once_the_seats_have_ended`.
- `the_close_waits_for_spawns_in_flight_before_it_drains`: the flight-wait and drain-order checks are kept. The one line that
  required the in-flight count to reach the save's DONE is removed with the save.

main.rs rows removed with the code they pinned: `the_app_exits_only_when_the_applier_has_started`,
`a_session_id_is_exactly_the_uuid_shape`, `the_applier_gets_a_hidden_console_and_its_own_process_group`,
`a_take_on_a_diverged_seat_is_forwarded_as_take_stick_and_its_sids_are_checked`,
`the_rehearsal_builds_its_offers_through_offers_for_rows`, `the_close_saves_with_the_named_export_and_its_bound`,
`the_leave_publishes_only_on_its_publish_bound_and_before_the_close_button`,
`the_close_completes_either_way_the_outcome_rides_beside_the_stick_result`, `the_unattended_exit_waiter_never_publishes`.
