# A map of `consonance/src-tauri/src/`

What each file does and where to look for things. Anchors are **function names**, not line numbers (lines move every lap;
`grep -n "fn <name>"` finds them). Read from the code itself, 2026-10-30. When you add or move a module, update its line here.

**Size, so you know what you are opening** (re-count with `wc -l *.rs`): 22 `.rs` files and `bin/` (11 probes). `main.rs` is
about 24,400 lines, and **its non-test code ends with `fn main()` at about line 16,100**; everything after it, and about 46 % of
the file in all, is `#[cfg(test)]` modules. `mcp.rs` ~4,400, `cochlea.rs` ~4,100, `sync_launch.rs` ~3,500; the rest are under 800.

## Where to look for X

| you want | start at | then |
|---|---|---|
| **a message delivered into a pane** (every ring and inject ends here) | `main.rs` `gate_or_queue` (the one call every delivery site makes first: queue it or write it; since L295 a STOP or HOLD from the chair or the librarian is decided by `interrupt_marker` and `interrupt_decision`: Esc then the message to a busy pane (`send_esc_and_settle`), never over his draft; a waiting one is taken first by the drain, `Inbox::take_interrupt`, `interrupt_take`; newest order wins: a chair order (`supersedes`, the `[chair:MAIN] ` head only `chair_inject_exec` writes; never a STOP, a ring, a visit or a notice) to a busy pane is not queued behind the turn: an open native door takes it through its own plain skip, every other seat by Esc then the paste (`supersede_decision`, the STOP rule plus `WaitForGit` from `running_git_step`, so a running git merge, commit or push is never cut), a waiting one is taken by the drain (`Inbox::take_order`), and `with_order_note` asks the pane for a "stopped at:" line) | `drain_inboxes` (the drain thread, one tick per pane, each under `guarded`), `deliver_pull` / `inject_to_pane` (the one write into a pane), `deliver` (paste, wait until the paste is seen drawn in the box (R2, bounded by `PASTE_SEEN_MAX_MS`), then Enter, then verify it submitted: an empty box counts as a submit only after our text was seen in it; never edits the composer); since D694 (on branch `d694-native-door-b`, not landed) `inject_to_pane` first tries `native_door.rs` for ONE seat (B): a post into its own inbox pipe, plain priority except a STOP or HOLD right after its Esc, which goes at `now` (his ruling 1: `native_door::priority_for`, the Esc marked by `send_esc_and_settle`), and, through an open door (a token file that parses) with an empty composer, without waiting for the seat's turn to end, at the door and in the drain (item 1: `native_skips_wait`), the paste kept as the fallback with no token file, and for a slash command, which is typed and never posted (`native_door::is_command`); a cut pending or a slash command still holds an open door, at the door and in the drain (`native_holds_anyway`, the drain asking `Inbox::head_is_command`); a native door's paste posts `native_door::pasted_row` to the board as well as the log (`Submit::Posted`; the token file written by `dev/shell/lib/inbox-token.js`, removed at the child's exit in `on_pane_exit` and before the spawn in `spawn_claude_pane`) |
| **is a pane ready to receive** | `main.rs` `pane_state`, `drain_decision`, `pane_idle_for_delivery` | the ready stamp (`write_harvest_stamp`, `read_stamp`, `gate_stamp`), the screen reads (`composer_state`, `input_box_empty`, `turn_in_flight`); an OPEN DIALOG (a permission prompt, a question, a plan approval) is never idle: `open_dialog` (markers `DIALOG_MARKERS`, read from real screens) is asked first by `composer_state` and reads `Unreadable::Dialog`, which holds without the bound and whatever the switch, even at `CONSONANCE_DELIVER_ONLY_WHEN_IDLE=0`, because a dialog's answer is a decision and a draft is only text (`dialog_holds`: at the door `gate_or_queue`, at the drain head `Inbox::take_ready_read`, and in `interrupt_decision`, which sends no Esc into one: `Interrupt::WaitForDialog`); at the door it is asked before D694's `native_skips_wait`, which skips the turn wait only on an empty composer, and a dialog never reads empty, so a native door holds on a dialog too |
| **the inbox** (queued messages waiting for a pane) | `main.rs` `struct Inbox` | `gate_or_queue`, `drain_inboxes`, `withdraw_directive`; since L295 a queued `call_librarian` ring carries its letter (`Inbox::mark_ring`, `Queued::ring_from`) and is counted on delivery in the one row shape `counted_ring_row` (chain-status.js reads it); a dialog hold gets one board row, not one a tick (`Inbox::note_reading` returns the dialog when a hold begins, `Queued::in_dialog`, `dialog_hold_row`); when a dialog closes, each message it held starts its bounded wait again (`Inbox::note_reading_at` sets `wait_from`) |
| **the rings** (`call_librarian`, `call_chair`, `chair_inject`) | `mcp.rs` the `#[tool]` methods of `impl ConsonanceMcp`: `call_librarian`, `call_chair`, `chair_inject` | their auth (`auth_address`, `auth_station`, `auth_chair`, `auth_librarian`), then `main.rs` `pane_call_librarian_exec`, `librarian_call_exec`, `pane_call_chair_exec` (a pane’s call_chair, row 4 of the address table, L307; under a `fanout` round it collects hand-backs through `fanout_collect_at` and rings MAIN once with all N, L368), `chair_inject_exec`; the debt gate skips a `fanout` lap (`mcp.rs` `debt_gate_applies`, L368) |
| **who may speak to whom** | `main.rs` `address_row` (None is refused, never defaulted), `chair_target_guard` | `mcp.rs` `required_station`, `station_allows` |
| **the gates on a ring** | `mcp.rs` `trailer_gate` (the NEXT line; the pure rule is `trailer.rs`), `digest_gate` (the digest at ring), `map_gate` (source files created or deleted since the ring's `BASE:` with no MAP.md change), `seal_gate` (sealed tasks), `gates_mode` | the return-leg trap: `mcp.rs` `mark_owed`, `mark_rung`, `handback_refusal_text`; the private-folder refusal `points_into_private` |
| **the ask-first gate on a raised pull** | `gate.rs` (threshold, GateCard; holds no actuator) | `main.rs` `gate_decide` (the chair's Approve or Deny), then `deliver_pull` |
| **the board** | `main.rs` `board_push` (the one funnel every writer passes; dedup and the blind window are applied there), `struct Board`, `get_board` | `board_path` (the file), the dedup belt (`dedup_key`, `note_unseen`), the blind window (`blind_lock`); the MCP side is `mcp.rs` `post_board`, `read_board` |
| **launch** (what happens when the app starts) | `main.rs` `fn main()` → `.setup(...)`: `priority::start`, `leave_cleanup_at_launch`, `sync_at_launch`, `start_exit_waiter`, `watch_session_end`, `keep_awake_thread`, the drain and keep-warm threads, `mcp::start` | `sync_launch.rs` (`decide`, `retire_plan`, `apply_retire`), `launch_effects` |
| **a seat starting** | `main.rs` `spawn_claude_pane` (the one funnel every pane spawn goes through; read-only seats are enforced here) | `spawn_main`, `spawn_librarian`, `spawn_third_place`, `spawn_sibling`, `spawn_fresh`, `new_room`, `spawn_body`, `resume_pane` |
| **a pane's cargo builds go to one folder per pane** (L363 B) | `main.rs` `pane_build_dir` (`<scratch root>\.build\<letter>`, a lettered seat only), `scratch_root` (`CONSONANCE_SCRATCH`, else `scratch_dir`) | `spawn_claude_pane` sets `CARGO_TARGET_DIR` unless Consonance's own env already has one; the BUILD DIR plog line |
| **Main, the librarian and the Third Place waking by themselves** (D696: only on a launch started with `CONSONANCE_WAKE_ALL=1`, the librarian's restart script) | `main.rs` `wake_all` (taken in `main()` and removed from the environment, the launch-id rule) and the commands `wake_all_at_launch`, `restart_line_to_main` (`RESTART_LINE`, once, through `gate_or_queue`) | `ui/term.js` `restoreKeptPanes` → `wakeSeatsAtLaunch`; `ui/wake-at-launch.test.js` |
| **what a seat reads when it wakes** (its CLAUDE.md shell) | since L368 its CORE: `main.rs` `seat_core` (the core or None; `brief/core/<seat>.md` through `room_brief_at`, the librarian's `exo_memory/librarian/core.md` from the repo; `"intake": "full"` in ~/.consonance.json is the kill switch, `intake_mode`), then `core_brief` (core + `core_by_path_block`), taken first in the five callers `main_intake`, `third_place_intake`, `librarian_intake`, `intake_with_map` (builders, both writers) and `prepare_sibling_dir`; with no core, `main.rs` `assemble_intake_for` (`assemble_intake_within` is it with no maps) | the map of what the packet will change (D585: `packet_maps_for`, `latest_packet`, `packet_repo_maps`, `repo_map_section`), `intake_light`, `fit_optional`, `optional_index`, `map_section`, `librarian_intake`, `main_intake`, `third_place_intake` |
| **what a seat is told when it starts** (the body line) | consonance/hooks/sessionstart-body.js main (one line per start; the librarian's room line from required()) | ledger <data>/sessionstart-body.jsonl |
| **what a seat gets back after a compaction or a resume** (its pinned carry, D689) | consonance/hooks/sessionstart-pinned.js main (the seat is its folder directly under the instances folder; the file is exo_memory/pinned/<seat>.md, word for word, cut at 2,000 bytes with a line) | ledger <data>/sessionstart-pinned.jsonl |
| **the librarian's first ring after a wake** (the wake gate) | consonance/hooks/wake-gate.js decide (wakeIndex, openedWhole, required) | ledger <data>/wake-gate.jsonl; --replay <transcript> |
| **capture** (keeping a pane's own transcript) | `main.rs` `capture_path`, `gc_captures` (layer 1: the raw PTY log); `harvest_once` (one pass of the capture watcher) | `capture.rs` (layer 2: screen grid → clean turns), `harvest_guard.rs` (the watcher's recovery policy), `start_tailer` (the JSONL transcript tail that feeds the board) |
| **a pane ending by itself** | `main.rs` `on_pane_exit` | `pane_exit.rs` (the policy), `reopen_seat`, `exit_gate_for` |
| **keep-warm visits** | `main.rs` `keep_warm_tick` (its own thread), `keep_warm_send` | `keep_warm_decision`, `visit_text`, `keep_warm_harvest` |
| **compact warm seats** (named "close for the night" until L218: the list of warm, large seats, and the cut on his click) | `main.rs` `close_small_plan` (the list, from `consonance/tools/close-small.js --json`; it only reads) and `close_small_confirm` (his click, the one way in) | `close_small.rs` (`confirm`, the click's check; `compacted_since`), `close_small_run` (the seats at once, one thread each, since L221), `close_small_cut_seat` (the ask, its turn ending), `compact_and_confirm` (the one `/compact` send and the transcript's `compact_boundary`); the progress (L221): every row through `close_small_note` (ledger, then the run to the screen), read by `close_small::progress`, `close_small_progress`*, the X's question in `close_on_x` (the ledger's count and the run's own flag `CLOSE_SMALL_IN_FLIGHT`, so an unreadable ledger still asks), and `close_small_interrupted_at_launch`; ledger <data>/close-small.jsonl; UI `ui/close-small.js` |
| **a builder pane cut at its hand-back, or before its dispatch** (L218; `cut_at_handback` in ~/.consonance.json, empty by default, so it does nothing) | `cut_at_handback.rs` (the pure rule: `listing`, `at_ring`, `after_turn`, `before_dispatch`, `open_background_tasks`) | `main.rs` `cut_at_handback_after_ring` (called by `pane_call_librarian_exec` after a delivered ring), `cut_before_dispatch` (called by `chair_inject_exec` before its gate), `cut_listing`, `compact_and_confirm`; rows `cut_at_handback_wiring_tests` |
| **a seat retired at a task boundary** (L368 piece 2; the marker `<data>/retire/<pane id>`, off under `"intake": "full"`) | `retire.rs` (`mark`, `on_spawn`: the transcript to the attic via `sync_launch::retire_plan`/`apply_retire`, nothing deleted; `is_handback_ring` is `cut_at_handback::at_ring`) | `main.rs` `retire_on_spawn` (read before the resume decision in `spawn_main`, `spawn_librarian`, `spawn_third_place`, `resume_pane`; never in `on_pane_exit`/`pty_reopen`), `retire_after_ring` (both ring executors; at the librarian it guards the L218 cut), `retire_respawn` (same id, so same letter); rows `retire_wiring_tests` |
| **the chair and the librarian retired at lap close, live** (L370 piece 8; off under `"intake": "full"`) | `main.rs` `start_fixed_seat_lap_close_watch` (one thread per seat from `spawn_main`/`spawn_librarian`; each tick is the pure `lap_close_tick`: a filed lap after the seat's session (`fixed_seat_began`/`fixed_seat_since`) marks it, and respawns it only when Ready, its inbox empty and the app not leaving), `fixed_seat_respawn_fresh` (`harmonia_respawn_fresh`'s sequence; chair intake `main_intake_with_pulse`, shared with `spawn_main`), `respawning` + `hold_for_respawn` (a ring to a seat mid-respawn is held in its inbox in the five ring executors, not refused) | rows `l370_fixed_seat_retire_tests` |
| **Harmonia, the lander's fixed seat** (seat name `"harmonia"`, `HARMONIA_SID`; L368, finished L369) | `main.rs` `spawn_harmonia` (the `spawn_librarian` shape; intake `harmonia_intake`: `seat_core_raw("harmonia")`, mode-blind, so `"intake": "full"` does not refuse it), `harmonia_cwd` | `start_harmonia_lap_close_watch` (lap close = a filed row in `lap.jsonl` after Harmonia's session, `retire::filed_after`; no ring path), `harmonia_respawn_fresh`; in `fixed_seat_cwd`, `fixed_id_seats`, `cut_listing`, `seat_model_named`, `keep_warm_decision`; rows `harmonia_tests` |
| **a builder pane is denied, not held, by a prompt nobody sees** (L216) | `main.rs` `no_prompt_for` (skip_perms AND a `sibling-` folder under the instances root; `"builder_no_prompt": false` turns it off) | `spawn_claude_pane` adds ONE `--settings` (`launch_settings`, `launch_settings_file`; Claude Code applies only the last one given): `<data>/builder-no-prompt.settings.json` (`NO_PROMPT_SETTINGS`), or with the floor too `<data>/builder-launch.settings.json` (`BUILDER_LAUNCH_SETTINGS`); rows `one_settings_tests` and; rows `no_prompt_tests` |
| **a builder pane launches without the Artifact tool and most of the skills listing** (L225 B1, Q2 half B) | `main.rs` `floor_launch_for` (a `sibling-` folder under the instances root; `"builder_floor": false` turns it off with the intake floor) | `spawn_claude_pane` names the floor's key in its one settings file (`skillListingBudgetFraction: 0.001`, never 0, which Claude Code refuses with the whole file; `FLOOR_LAUNCH_SETTINGS`, alone in `<data>/builder-floor.settings.json` or with the no-prompt keys in `builder-launch.settings.json`; `launch_settings`) and `--disallowedTools Artifact` (`FLOOR_DISALLOWED`); rows `floor_launch_tests` |
| **the next move's glow, and ⟳ Restart** (L233: the button for the proper next move wears a steady gold halo) | `ui/next-move.js` (`nextMove`, the pure rule; `view`, `apply`; it polls `next_move_facts` every 5 s) | `main.rs` `next_move_facts`* (the three facts: `newer_build` and `exe_mtime` against `process_start`, whats-live's rule; `next_move_working`, the X's own reading; `next_move_compact`, close-small.js's list cached 60 s in `NEXT_MOVE_COMPACT`), `restart_app`* (refuses while closing or compacting or with no newer build; asks when a seat works; starts `consonance/tools/relaunch.js`, then the X's Leave); rows `next_move_tests`, `ui/next-move.test.js`, `tools/relaunch.test.js` |
| **leaving / closing / the stick** | `main.rs` `leave_run`, `close_route`, `leave_confirmed`, `block_shutdown` | `sync_launch.rs` `run_leave`, `arrive`, `await_handshake`, `find_stick`; `main.rs` `stick_state` and the other `stick_*` commands |
| **a frontend call** (`invoke('x')` in `ui/`) | `main.rs` the 53 `#[tauri::command]` functions, listed in `.invoke_handler(tauri::generate_handler![...])` at the end of `fn main()` | |

## The files

| file | what it does |
|---|---|
| `main.rs` | The app: the Tauri commands, the pane processes, delivery, the board, intake, capture, keep-warm, launch and leave. Sections below. |
| `mcp.rs` | The one shared MCP control plane over loopback HTTP: the tools every seat's claude calls (`post_board`, `read_board`, `raise_pull`, `call_librarian`, `call_chair`, `chair_*`), their auth by token and by mount, and four gates (trailer, digest, map, seal). |
| `trailer.rs` | The pure check behind the NEXT-trailer gate: is the last non-empty line of a message a `NEXT:` hand-off, by verb policy. |
| `gate.rs` | The ask-first gate for raised pulls (control plane only; it holds no actuator, and delivering an approved pull is `main.rs`'s). |
| `lap_holders.rs` | Whose turn it is when more than one lap is open: the pure half of the baton guard. L368 `fanout`: `holder_satisfies` (a fanout lap is held by the chair and the panes at once), `fanout_round` (the open fanout lap whose `--to` names a letter) and `collect_step` (hold until all N are in, then release once). |
| `seat_alias.rs` | What a person types (`Main`, `MAIN`, a letter) mapped to what the pane-name table indexes. |
| `pane_exit.rs` | What to do when a pane's claude process ends by itself: show it, record it, reopen a fixed seat once. |
| `cut_at_handback.rs` | The pure half of L218: which panes the key lists (the chair, the librarian and the Third Place refused by name), whether a ring is a hand-back, whether the ended turn is cut (no background task open, context over 100k since L294; the close keeps its own 300k), and whether a cold, large pane is cut before its dispatch. |
| `graph.rs` | L370 piece 2 (O): `hand_on`, the one pane verb whose destination is a REGISTERED graph file, not the ADDRESS_TABLE (C's amendment (b)). Pure: `registrations` (`<data>/graph-registry.jsonl`, newest row per lap), `prepare` (refuses a changed digest, a closed lap, another pane's node; finds the one edge, the end node, or no edge), `run_edge` through `run_gate` (piece 3's seam, a STUB failing closed), the label `[graph:<lap> <from>→<to>]` and the `graph-edge`/red baton rows. Impure: `hand_on_exec` (the actuator's `ChairCmd::HandOn`; replies at once, gates and delivery on its own thread), `deliver` (the dispatch's doors, no order note), `red` (rings MAIN, then moves the baton). Verb: `mcp.rs` `hand_on`; rows `graph::tests`. |
| `retire.rs` | L368 piece 2: the retire marker. Present at a spawn, it moves the seat's transcript to the attic and is spent, so the seat starts fresh on its own id; absent (a crash, a relaunch), nothing moves and the seat resumes. |
| `close_small.rs` | The pure half of "Compact warm seats" (L212; named "Close for the night" until L218): the click may cut only the list that was shown, once and while fresh, and only seats still warm and large; the ask each seat is sent; a compaction read from the transcript (with its tokens before and after); the run's progress read from its ledger, seat by seat (L221: `progress`, `summary`, `to_go`, `interrupted_line`, `close_compacting`, `close_must_ask`). |
| `harvest_guard.rs` | The capture watcher's recovery and liveness policy, kept out of the watcher (two threads read one emulator mutex under two policies). |
| `capture.rs` | Layer 2 of capture: pure functions turning a vt100 screen grid into clean, role-tagged turns (a port of `ui/term.js`'s `latestTurn` / `isChrome`). |
| `sync_launch.rs` | Pull, verify, then start (the launch verdict, `decide`), the retire rule for a machine waking as its own past, and the stick: arrive, handshake, keep-awake, leave. |
| `native_door.rs` | D694: ONE seat's rings (`NATIVE_DOORS`, B) posted into its own inbox pipe instead of pasted: the token file's parse (since L307 the documented safety-only rule: the exact local `\\.\pipe\` prefix, no `/`, control character or empty/`.`/`..` segment, 256 characters at most; a token non-empty, at most 4,096), the two-line payload (plain: since L307 `priority_for` always answers Plain, and the Esc marks `note_esc`/`take_esc` are dead until L309 removes them; in `main.rs`, `esc_allowed` and `seat_order` send no Esc to a native seat for an ordinary order, while a STOP keeps its Esc), when a ring skips the wait for the turn to end (`door_open`, `skips_turn_wait`: an open door and an empty composer), and the fallback rule (no token file, a malformed one, a pipe that will not open, or a slash command (`is_command`) is pasted, and the board row that says so is `pasted_row`; a write that breaks after the open is an error, never a paste). |
| `priority.rs` | Keeps Consonance and its WebView2 children at High priority and out of EcoQoS (set at startup, kept). |
| `tether.rs` | A zero-token lexical proxy the chair can read: how tied to checkable ground a turn is, and how much it adds to the board. A surfaced number, never a verdict. |
| `cochlea.rs` | The listening tab's maths: audio as ratios and intervals (FFT, peaks, chords, pulse). Pure, no unsafe. |
| `cochlea_service.rs` | The listening tab's threads and ledger: capture thread, analysis thread, and what is worth saying (with a refusal to run near anti-cheat). |
| `capture_audio.rs` | WASAPI per-process loopback: the unsafe COM half that cannot be unit-tested. |
| `listen.rs` | Choosing which process to listen to (per process, never the whole desktop, so a voice call is never captured). |
| `nowplaying.rs` | What is actually playing, read from Windows' media session. |
| `test_scratch.rs` | Test-only scratch folders that remove themselves on drop. |
| `d476p4_review_c_tests.rs`, `d476p4_rr_c_tests.rs`, `d476p4_rr2_c_tests.rs` | Review tests from one lap, included into `main.rs` as `#[cfg(test)]` modules by `#[path]` at its very end. Not app code. |
| `bin/` | Standalone probes and replays, each with its run line in its header: `pty_spike` (can portable-pty drive claude), `jsonl_tap` (the transcript path and its `usage`), `capture_probe` (layer 2 on real output), `composer_probe` (is the composer's separator reliable), `flush_probe` and `resume_probe` (transcript flush and `--resume` after a hard kill), `harvest_replay` (a `.log` through the harvester), `compact_probe` (does `/compact` written with deliver()'s bytes run as the command: yes, L218 R0, once the probe answers the terminal's queries as xterm.js does), `ring_probe` (L225 B4: does a ring written with deliver()'s bytes submit when the seat is mid-turn, onto typed text, or with an @ path), `interrupt_probe` (L295: what a busy seat does with text written mid-turn, with Esc then text, and with Esc over a typed draft), `cochlea_replay` and `conf_sweep` (the listening maths on recorded frames). |

## `main.rs`, by area

The file has `// ----` and `// ──` banners, but they mark when an area began, not everything under them: grouped here by what
the functions do. Functions marked * are `#[tauri::command]`.

- **Config.** `get_state`*, `parse_config`, `save_config`*, `save_config_at` (backs the file up first when a save changes it, L247: `backup_before_save`), `config_exists`*, `merged_config_text`, `usb_mode_on`.
- **Directories and the seeded room.** `set_dirs`, `data_dir`, `instances_root`, `repo_root`, `default_room`, `seed_room`, `apply_seed`, `seed_decision`, `cards_dir`.
- **Pane processes (PTY).** `struct Panes`, `struct PaneEmus`, `spawn_claude_pane` (the funnel; a model named per seat in `~/.consonance.json` `seat_models` rides it as `--model`: `seat_model_from`, shipped empty, Lap W C1; the run preset, L247: `run_preset` in the config (a Settings key), `normal` today's spawn exactly, `turbo` the model and `--effort` of the one table `TURBO_SEATS`, by role (main, librarian, third_place, builder: a managed `sibling-` seat), never by letter, an unknown value refused in plog and run as normal: `run_preset_from`, `seat_launch_from` (pure), `seat_launch` (reads the config and logs), rows `run_preset_tests`; a builder pane's `--settings` for denyInsteadOfPrompting, L216: `no_prompt_for`, `is_builder_dir_name`; the floor's launch flags, L225: `floor_launch_for`, `launch_settings`, `launch_settings_file`, one `--settings` a spawn), `pty_spawn`*, `pty_write`*, `pty_resize`*, `pty_kill`*, `pty_reopen`*, `claude_bin`.
- **Capture, layer 1, and the transcript tail.** `capture_path`, `retire_capture`, `gc_captures`; `start_tailer`, `extract_turn`, `extract_turn_tracked`; offsets and backfill (`load_offsets`, `resume_offset`, `backfill_line`).
- **Cost.** `struct Cost`, `turn_cost_usd`, `extract_usage`, `context_window`.
- **The board.** `struct Board`, `board_push`, `board_path`, `dedup_key`, `blind_lock`, `resonance_window`; `get_board`*.
- **Intake (what a seat wakes on).** Since L368 every seat wakes on its core when it has one (`seat_core`, `seat_core_quiet`, `seat_core_name`, `seat_core_raw`, `intake_mode`/`intake_mode_from`, `core_by_path_block`, `core_brief`; the early return is in each caller, never in `assemble_intake_for`; a builder on its core skips `builder_floor_for` and `warm_resume_brief`'s capture; no core is today's bytes plus one board row, `CORE INTAKE FALLBACK`; the cores ship by `tauri.conf.json`'s `brief/core/*.md` line, which `brief/core/README.md` keeps from matching nothing; rows `l368_core_intake_tests`). Since L294 a pane and the chair carry no BOOT: a pane gets the one-line pointer, the deck as card paths and its own map as a path line (`map_pointer_section`); the chair gets BUILDING and `chair_with_him_block`; the librarian and the Third Place still carry the room. Every seat's intake opens with the stamp of what it was built from (Lap W W1: `shelf_stamp`, `shelf_stamp_line`, `shelf_built_from_at` asking origin by `ls-remote`, `launch_pull_line` reading launch.ps1's `launch-pull.json`, `launch_id` taken once and removed from the environment). `assemble_intake_for` (and its no-maps wrapper `assemble_intake_within`); the repositories the packet names and their maps, ahead of the deck (D585: `packet_maps_for`, `latest_packet`, `packet_paths`, `packet_repo_maps`, `repo_map_section`); `intake_light`, `optional_budget`, `fit_optional`, `optional_index`, `source_index`, `map_section`, `map_index`, `own_map_path`; curated resonance (`curated_resonance`, `tail_resonance`); the builder floor (Q2: a `sibling-` seat wakes without the memory, the not-carried index and the references, each a trigger line, after the whole brief is budgeted; `builder_floor_for`, `builder_floor_text`, `floor_lines`, `builder_floor_on`, switch `"builder_floor": false`). The housed seats' shelves (L237): the Third Place's and the librarian's budgets count `~/.claude/CLAUDE.md` (`global_claude_md_len`, `global_claude_md_len_at`), and record/, spread/ and research/ are indexed, never carried (`third_place_shelf`, the `order` table in `corpus_shelf_at_with_index`); rows `shelf_ceiling_tests`.
- **Seats.** Siblings and fresh panes (`spawn_sibling`*, `prepare_sibling_dir`, `spawn_fresh`*), rooms (`new_room`*, `room_brief`; each claims its letter with `pane_letter` BEFORE its first `spawn_claude_pane`, L247, so the first spawn reads its seat model), the sandboxed body (`spawn_body`*), the housed seats (`spawn_main`*, `spawn_librarian`*, `spawn_third_place`*, `main_intake`, `librarian_intake`, `third_place_intake`, `librarian_shelf`, `librarian_shelf_light_at` with the newest entries of a note over the cap (`newest_entries`, `NEWEST_NOTE_RESERVE`, within `NOTES_WITH_TAIL_CAP` together with the window) and the pinned letter (`LIBRARIAN_PINNED`, `PINNED_CAP`), `handback_index`), the single-instance guard (`claim_single_instance`).
- **Pane identity and persistence.** Letters (`pane_letter`, `read_letters`, `seat_role_for_letter`), kept panes (`read_kept`, `write_kept`, `set_pane_kept`*, `list_kept_panes`*), names and roles (`set_pane_name`*, `set_pane_role`*), resume (`resume_pane`*, `plan_resume`, `warm_resume_brief`), scrollback (`pane_scrollback`*, `scrollback_tail`).
- **The committee and the chain.** `committee_form`*, `chain_state`*, `chain_state_from`, `chain_holders`; the dyad (`set_spot_pair`*, `dyad_spot`*, `resolve_pane`, `match_prefix`).
- **The Scribe.** `scribe_distill`*, `run_distill`, `parse_atoms`, `set_auto_distill`*.
- **Pane exits.** `on_pane_exit`, `reopen_seat`, `exit_gate_for`, `pane_exits`.
- **Delivery.** The ready stamp (`harvest_once`, `write_harvest_stamp`, `read_stamp`, `gate_stamp`, `pane_gate`), the screen reads (`composer_state`, `input_box_empty`, `turn_in_flight`, `pane_state`), the INTERRUPTED reading (L304: a stale stamp whose own transcript recorded Claude Code's `[Request interrupted by user]` at or after it reads `PaneGate::Interrupted`, since no hook fires on an interrupt: `interrupt_record_at` and `INTERRUPT_MARKERS`, noted per pane by `start_tailer` through `note_interrupt` into `INTERRUPTED_AT`, applied in `pane_state` by `interrupted_reading` with `stamp_written_at`; delivered exactly as Stale, the word "interrupted" in `gate_word`, and the X does not ask about it in `close_needs_confirm`; rows `interrupted_status_tests`), the queue (`struct Inbox`, `gate_or_queue`, `drain_decision`, `drain_inboxes`, `withdraw_directive`), the write (`inject_to_pane`, `deliver`, `deliver_pull`, `delivery_receipt`, `await_render`), the pull gate (`gate_decide`*).
- **The address table and the chair's verbs.** `address_row`, `chair_target_guard`; `chair_inject_exec`, `chair_decide_exec`, `chair_scrollback_exec`, `chair_status_exec`, `librarian_call_exec`, `pane_call_librarian_exec`, `pane_call_chair_exec` with `fanout_collect_at` (L368: collect a fanout round, `<data>/fanout-collect.jsonl`), `third_place_call_librarian_exec`, `harmonia_call_librarian_exec` (L368: Harmonia the lander, ADDRESS_TABLE row 5, mount `mcp::HARMONIA_MOUNT`); channels and breaker (`open_channel`*, `close_channel`*, `set_breaker_ceiling`*, `reset_breaker`*).
- **Keep-warm and the visit.** `keep_warm_tick`, `keep_warm_decision` (its threshold `keep_warm_after`, 45 min plus a 0..=6 min seat offset since Lap W, so every ping is sent before minute 54; activation `activated_by_use`, a turn a request answered, so a typed slash command is not use), `keep_warm_send`, `keep_warm_row`; `visit_text`, `visit_reply_from`, `keep_warm_harvest`.
- **Compact warm seats** (L212; named "Close for the night" until L218). `CloseSmallState`, `close_small_list`, `close_small_plan`*, `close_small_confirm`*, `close_small_run`, `close_small_send`, `close_small_tail`, `close_small_wait`, `close_small_cut_seat`, `compact_and_confirm` (the one `/compact` send, shared with L218), `close_small_ledger`, and L221's `close_small_note`, `close_small_read_progress`, `close_small_progress`*, `close_small_interrupted_at_launch`, `CLOSE_SMALL_IN_FLIGHT`; its wiring rows are `close_small_wiring_tests`.
- **The cut at a hand-back, and before a dispatch** (L218). `CUT_TURN_WAIT`, `cut_listing`, `cut_listing_refusals_at_launch`, `cut_at_handback_after_ring`, `cut_before_dispatch`; rows `cut_at_handback_wiring_tests`.
- **Launch.** `sync_at_launch`, `run_state_pull`, `machine_identity`, `launch_effects`, `start_exit_waiter`, `start_jev_shadow`, `leave_cleanup_at_launch`.
- **The stick.** `stick_state`*, `stick_rehearse`*, `stick_start_applier`*, `stick_release`*, `stick_ack_result`*, `stick_close_app`*, `checked_stick_folder`.
- **The next move and ⟳ Restart** (L233). `PROCESS_START`, `process_start`, `newer_build`, `exe_mtime`, `NEXT_MOVE_COMPACT_EVERY`, `NEXT_MOVE_COMPACT`, `next_move_compact`, `next_move_working`, `next_move_facts`*, `restart_app`*, `sleep_off_the_workers`; rows `next_move_tests`.
- **Leave and close.** `leave_close_requested`, `close_route`, `close_needs_confirm`, `leave_confirmed`*, `leave_run`, `run_publish`; the OS ending the session (`block_shutdown`, `watch_session_end`); keep-awake (`keep_awake_thread`); `leave_exit`*.
- **Audio commands** (the listening tab's front door). `audio_sources`*, `audio_status`*, `audio_start`*, `audio_snapshot`*, `audio_stop`*.
- **Clipboard.** `clipboard_read`*, `clipboard_write`*.
- **`fn main()`.** Priority, the launch steps, the threads (drain, keep-warm, the MCP server and the others), then `.invoke_handler` with the 53 commands.

## `mcp.rs`, by area

- **The server and its tools.** `struct ConsonanceMcp`, `impl ConsonanceMcp` (the `#[tool]` methods: `chair_inject`, `call_chair`, `call_librarian`, `chair_phase`, `chair_decide`, `chair_scrollback`, `chair_status`, `raise_pull`, `post_board`, `read_board`), `impl ServerHandler` (`get_info`), `start` (it writes one config per mount and nests its route: the letters, `/mcp/third-place`, and, L369, `/mcp/harmonia` with `config_path_harmonia` and `HARMONIA_MOUNT`, O's seat name "harmonia").
- **Auth.** `auth_chair` (token), `auth_librarian` and `auth_address` (mount), `auth_station`, `required_station`, `station_allows`, `seat`.
- **Refusals.** `refused_attempt_row`, `refused_address_row`, `refusal_should_post`, `points_into_private`.
- **The return-leg trap** (a hand-back is owed before the next ring). `marks`, `mark_rung`, `mark_owed`, `mark_stands`, `owed_refusal_text`, `handback_refusal_text`, `move_baton_cmd`.
- **The seal gate.** `parse_seal_blocks`, `seal_gate`, `seal_gate_at`, `seal_refusal`, `seal_recovery_push`, `run_git_for_seal`.
- **The digest gate** (a pointer's digest is computed at ring, never trusted from the text). `pointers_in`, `strip_supplied_digests`, `digest_gate`, `digest_gate_at`.
- **The NEXT-trailer gate.** `gates_mode`, `trailer_gate` (the rule itself is `trailer.rs`).

## `sync_launch.rs`, by area

- **The launch verdict.** `decide`, `seam_line`.
- **Retiring a machine's past.** `retire_plan`, `apply_retire`, `attic_for`, `read_carried`.
- **Promotion and adoption.** `read_completion`, `promotion_open`, `read_adopted`, `write_adopted`, `read_live_host`.
- **The stick: arriving.** `layout_at`, `find_stick`, `arrive`, `await_handshake`, `offer_for`, `record_keep`, `rehearsal_is_quiet`, `keep_awake_work`, `kill_replaced`.
- **The stick: leaving.** `await_seats`, `enter_flight`, `await_flights`, `run_leave`, `write_leave_result`, `leave_cleanup`.

## `cochlea.rs`, by area

Free functions for the signal (`fft`, `hann`, `spectrum`, `peaks`), pitch and harmony (`cents`, `note_name`, `pitch_class`, `chord`,
`just_rank`, `interval`, `harmonic_of`, `voices`), level and time (`rms_db`, `trend`, `pulse_phasor`, `pulse_period`, `steadiness`,
`pulse_fold`, `pitch_track`, `modulation_energy`), and `replay`; most of the file's remaining functions are methods on its types and its tests.

## What this file cannot tell you

**Why** a thing is built the way it is. The code's comments name the lap that made it (`D143`, `L052`, `P-ADDRESS`…) and often
the hand-back, but the reasons, the rulings and the measurements behind them live in the lighthouse repo:
`exo_memory/handback/` (search the id), `exo_memory/loop/` (the plans and packets), and `consonance/src-tauri/brief/BUILDING.md`
and `COMMITTEE.md` (the rules the gates enforce). Start there when a check looks stricter than it needs to be: most of them are
the answer to a specific failure, and the comment above the function usually names it.

## Beside this folder, not part of the app

- `consonance/tools/handoff-check.js` and `handoff-check.test.js` (L305): what this machine owes the other, read from origin and the disk,
  never from memory. Seven checks, each line OK, OWED or STALE: local main against origin/main plus every handoff file in the working tree
  that origin/main lacks or differs from, and the newest handoff written for this machine; unlanded origin branches; the running exe
  against origin/main's newest first-parent commit touching `consonance/src-tauri`; the board's `NATIVE NOT SENT` rows newer than that
  exe, except the slash-command kind, by kind and newest time (`checkBoard`, a tail read of `<data>/board.jsonl`, so also under `--fast`;
  L307); `dev/shell/install.ps1 -Check`; the rows of
  `exo_memory/loop/OWED.md` (a done row's sha must be on origin/main); the open lap on this machine, by `lap-open.js` (OWED while one
  is open and per `parallel` lap, STALE when more than one is open or a row's status is not a word the ledger defines; L306); the releases the newest handoffs name, by `gh release view`.
  `--fast` skips the network and install.ps1 and reuses the last full run's lines (`<data>/handoff-check.json`). The librarian's
  SessionStart line (`hooks/sessionstart-body.js`) runs `--fast --not-ok`; `launch.ps1` starts a full run detached after the pull.
  Read only, exit 0. A Node tool, not part of the app.

- `consonance/tools/lap-open.js` and `lap-open.test.js` (L306): which lap is open, from `exo_memory/loop/LAP.md` (`| id | machine |
  chunk | opened | status | sha |`, columns found by the header) in the given checkout's working tree and origin/main, per machine.
  `openLap(repoDir, machine)` gives the last open row on that machine or null; `openSet(repoDir, machine)` gives that row plus every
  `parallel` row; with no machine, each machine's newest open row plus every `parallel` row. A row is open when `open`, or when `landed` with a sha not an ancestor of origin/main;
  `dropped` is closed; a status the ledger does not define opens nothing and is a ledger fault, returned by `ledgerFaults(repoDir, machine)`
  as `{ id, machine, word, row }` for the gates to deny on (handoff-check prints it STALE). A row with no machine binds every machine.
  `lapLine(text)` reads the `LAP: <id> — <chunk>` line in the first 15 lines, never a `>`-quoted or fenced one. The packet gate
  (`hooks/tier-gate.js`), the dispatch gate (`hooks/dispatch-gate.js`) and `handoff-check.js` read it. Read only. A Node module, not
  part of the app.

- `consonance/tools/landing-train.js` (L194): the landing train for dreamzone-3. Panes mark branches READY; it merges them in
  its own worktree, checks the batch under the exclusive hold and the memory gate, scans (credentials and privacy, failing
  closed), fast-forwards and pushes main, and promotes the checked build into his checkout when no game runs. A check that
  exits 3 with the world self-test's machine-bound summary is read again once, in the same hold, by the config's `reread`
  command, and a green second reading lands with both readings kept (D675). Its rows are
  `landing-train.test.js`, each seen red by `landing-train.mutants.js`. dreamzone-3's check and game guard are
  `landing-train-dz3-check.cmd` and `landing-train-dz3-guard.cmd`, and the config lives in the data folder
  (`landing-train.config.dreamzone-3.json`). A Node tool, not part of the app.

- `consonance/tools/launch-hookcheck.js` and `launch-hookcheck.test.js` (L304, 4b): the launch's hook check. `consonance/launch.ps1`
  `Invoke-HookCheck` runs it once the app has started; it runs `dev/shell/install.ps1 -Check` and `landed-live.js --all` and prints only
  what is not clean (DRIFT, ABSENT, HOLD EXPIRED, DECLARED NOT REGISTERED, EXCLUDED BUT LIVE; OWED, NEW, LOCAL EDIT), which the launch shows
  in a dialog that closes itself. It writes nothing and never blocks. A Node tool, not part of the app.

- `consonance/tools/relaunch.js` and `relaunch.test.js` (L233): ⟳ Restart's helper. `restart_app` starts it detached with the app's pid
  and exe; it waits until that pid is gone (the single-instance mutex is free only then), opens the exe at the same path without
  `CONSONANCE_LAUNCH_ID` or `CONSONANCE_DATA`, and writes one row to `<data>/relaunch.jsonl`. A Node tool, not part of the app.

- `consonance/tools/t180-rebuilder/`: the T-180 Rebuilder's source (`Rebuilder.cs`, the `rebuilder.ico` it compiles with, and a
  `README.md`). It is the launcher his desktop shortcut runs on each machine. It pulls the track builder, rebuilds and reinstalls it
  when main moved, and since L147 points the shortcut back at itself after it installs. It is compiled with the .NET Framework's
  `csc` and installed to `%LOCALAPPDATA%\T-180 Rebuilder` (the README says how).

- `consonance/tools/usage-median.js` and `usage-median.test.js` (L368 piece 7): the one-lap falsifier's instruments. For a window
  (`--since`, `--until`), the median and mean context per request (in + cache_create + cache_read, never `ctx_size`) per seat and across
  all seats from `<data>/usage-ledger.jsonl` (a row with no usage is skipped, never zero), and refusals and warnings per seat from the seven
  gate ledgers (`<data>/{dispatch,push,send,sources,tier,wake,delete}-gate.jsonl`; dispatch rows carry no sender, so they are keyed by verb).
  Read only. A Node tool, not part of the app.

- `consonance/tools/usage-ledger.js` and `usage-ledger.test.js` (L213), with the writer `consonance/hooks/usage-ledger.js`: the usage ledger.
  The writer is one file registered twice (the status line, and a SessionStart hook): it appends one row per turn per seat of numbers only
  (the 7-day figure, cache fields, token classes) and one wake row per start to `<data>/usage-ledger.jsonl`; the reader prints, per seat,
  how far the account's 7-day figure moved on that seat's turns; with `--transcripts` (L225 A2) it also counts, per seat, the model calls from the seat's transcript and how many only wait (`isWaitCommand`, `countCalls`, `callsBySeat`; the rule is written above `isWaitCommand`). Registration is `dev/shell/install.ps1` (a `$files` row, a `$register` row
  and the status line block); a Node tool and hook, not part of the app.

- `consonance/hooks/model-switch-note.js` (L214, A): a `PreModelSwitch` hook that warns how many tokens a switch will rewrite in a warm seat
  (never blocks) and writes one numbers-only row per switch to `<data>/model-switch.jsonl`. `dev/shell/agents/room-reader.md` (L214): a
  read-only agent that does not carry the room's intake (`omitClaudeMd`, `effort: low`), installed by `install.ps1` to its second
  destination, `~/.claude/agents/` (the `$agentFiles` table, kept out of `$files`), which also sets `CLAUDE_CODE_SUBAGENT_EFFORT=medium` in the
  settings' `env` where unset; an agent's own `effort` wins over that variable. `consonance/tools/agent-first-call.js` measures an agent's
  first-call tokens with and without the intake.

- `consonance/hooks/tier-gate.js` and `tier-gate.test.js` (D688, C): a `PreToolUse` hook on Write, Edit, MultiEdit and the two shell tools that DENIES a
  lap packet (`exo_memory/loop/packet_*.md`, dated 2026-12-02 or later by its name) when it has no `TIER: just do it | check it | prove it — seen at once:
  yes/no; cheap to undo: yes/no` line in its first 15 lines, or carries checks its tier does not allow (`decide`, the pure rule; the deny names the line
  that tripped it). An "Amended" section may raise the tier after a miss. Since Amended 11:4x (D688 reopened) it also refuses UNDER-tiering: a just-do-it
  or check-it packet whose paths or subject touch a prove-it area (`AREAS`, `areasTouched`; overridden only by an Amended `TOUCHES:` line saying why
  it is seen at once and cheap to undo), and a release packet with no `REVIEW:` line naming its review of the diffs since the last one. Since L306 (A) it
  also keeps the LAP rule (`decideLap`): a new packet, or an existing one dated 2026-12-06 or later, needs a `LAP: <id> — <chunk>` line in its first 15 lines, and one whose lap
  is not in this machine's open set is refused, also when none is open ("open its row in LAP.md first"); a `parallel` row's packet carries
  `PARALLEL: "<his words>" (date, path)` (any quote pair; not `>`-quoted; outside fenced blocks, paired by kind). The open set comes from
  `consonance/tools/lap-open.js` (`openSet(repoDir, machine)`, `lapLine`; the machine is `CONSONANCE_MACHINE`, else `machine_tag`, else
  none, which reads each machine's newest open row plus every parallel row, never the host name; while `ledgerFaults` reports a status
  LAP.md does not define, every lap is refused, naming the row and the word), loaded by path from the room's checkout (`repoRoot()`, as dispatch-gate.js: `FERRY_REPO`, else `room_path`), never the
  pane's cwd; when it cannot load, one visible line says `LAP gate off: cannot load lap-open.js (<path>)`. It fails open
  on any error and writes `<data>/tier-gate.jsonl` (the lap rule's rows carry `rule: "lap"`). Its mutants are `consonance/tools/tier-gate.mutants.js` (both suites); registration is
  `dev/shell/install.ps1` (`-Only tier-gate.js`). `consonance/tools/tier-time.js` (and its test) reads the board and prints, per just-do-it lap, the
  minutes from his words to the hand-back ring that says the thing is in front of him, and the registered falsifier: per tier, the landed laps a later
  fix came back to (`wrongCounts`, `verdict`; more than 1 in 5 just-do-it laps moves the line, over 30 days by default).

- `consonance/hooks/dispatch-gate.js` and `dispatch-gate.test.js`: the `PreToolUse` hook on `chair_inject` and `call_chair` that questions a
  dispatch citing no commit or path (print mode by default), and since L306 the lap rule for `chair_inject` orders (`lapDecision`, the pure rule;
  `lapCheck`, `isStopOrder`, `headLap`, `machineTag`). An order's lap is its `LAP:` line, else any L or D id starting its head (after blank
  and `[[…]]` directive lines), else `chair_inject`'s own `lap` field; a field that disagrees with the text is DENIED, naming both. An order
  naming a lap outside this machine's open set (`openSet(repo, machine)`) is DENIED with the reason, also when no lap is open, and every lap
  id is DENIED while the reader reports a ledger fault (`LEDGER_FAULT_EXPORT`, a status the ledger does not define). With no machine set, the
  set is read room-wide and every lap message says so. An order naming no lap, or a STOP, HOLD (any case, first word after the head) or
  `[interrupt]` the rule would refuse, is a warning on `systemMessage`. The reader,
  `consonance/tools/lap-open.js`, is loaded from the room the gate resolves (`repoRoot`), never beside the installed copy or from the cwd; when
  it cannot load or has no `openSet`, every order carries "LAP gate off: cannot load lap-open.js (<path>)", and with no repo the INERT line
  says "LAP gate off" too. The ledger row is `<data>/dispatch-gate.jsonl` (`lap`, `lap_rule`; outcome `denied`). Registration is
  `dev/shell/install.ps1` (`-Only dispatch-gate.js`).
