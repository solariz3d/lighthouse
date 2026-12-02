# What the room built for itself to run many Claude Code sessions together: an inventory (2026-12-02)

Half of a comparison. This file lists what Consonance built itself. Another agent is listing native Claude Code features
separately. The last column of every row is a **guess** at the nearest native feature; the other agent checks it.
Nothing here says whether a native feature is better. Each row names a capability and where it lives.

## How this was read

Read-only, on L, 2026-12-02. Nothing was built or run except the listing and grep commands below. Only this file was written.

- `ls consonance/ consonance/src-tauri/src consonance/hooks consonance/tools`; `wc -l src-tauri/src/*.rs` (47,368 lines of Rust;
  `main.rs` 28,324; `mcp.rs` 5,056).
- `cat consonance/src-tauri/src/MAP.md` (the code map, 158 lines). It is the main source for the Rust rows: it is the
  repo's own index by function name.
- `grep -n "fn <name>\b" main.rs mcp.rs` for every Rust function cited, so each `file:line` below was read from the
  current tree, not from MAP.md. MAP.md says anchors are by name because line numbers move.
- `grep -n "^pub fn\|^fn" trailer.rs gate.rs lap_holders.rs pane_exit.rs tether.rs seat_alias.rs harvest_guard.rs priority.rs`
  and `grep -n "fn decide\|fn retire_plan\|fn arrive\|fn run_leave\|fn find_stick\|fn await_handshake" sync_launch.rs`.
- `cat consonance/hooks/README.md consonance/tools/README.md`; the first three comment lines of every non-test `.js`
  in `consonance/tools/` and `consonance/hooks/`, and of `dev/shell/hooks/*`.
- `cat C:\Users\zackn\.claude\settings.json` (what is registered **on this machine**). Also
  `grep -n "Event\|Excluded = " dev/shell/install.ps1` (what the installer registers).
- `grep -n "^# ---\|^function " consonance/launch.ps1`, plus its header, park, dream-retry and dream-at-close sections.
- `grep -n "^#"` on `consonance/GATES.md`, `consonance/AUTONOMY.md`, `consonance/src-tauri/brief/COMMITTEE.md`, `BUILDING.md`.
  Then I read the COMMITTEE sections "The loop", "Your work", "The hand-back" and "The order" in full. In BUILDING I read
  "The loop", "Turns, heavy runs", "Leave the machine", "What a dispatch carries", "The order of a dispatch",
  "The joint step", "Chain or freestyle", "Inside a lap" and "Pushing". In GATES I read "Second reader", "Claim check",
  "Heavy-run lock", "Delivery refusal" and "Turning a gate off".
  (The task named `exo_memory/COMMITTEE.md` and `exo_memory/BUILDING.md`. Neither exists. The masters are under
  `consonance/src-tauri/brief/`.)

Labels: **kind** is one of `code` (the Tauri app, Rust), `hook` (a Claude Code hook script), `tool` (a Node or PowerShell
script run by hand or by another script), `practice` (a written rule nothing enforces). "reg L: yes/no" means the hook is
registered, or not, in this machine's `~/.claude/settings.json` today. A hook can be in the installer and still not be
registered here; the hooks README calls this drift. `inferred` marks a row or clause taken from a header or name without
reading the body.

---

## 1. Session and seat lifecycle

| # | name | what it does | where | kind | nearest native (guess) |
|---|---|---|---|---|---|
| 1.1 | Pane spawn funnel | Every seat is a real `claude` CLI process in a PTY inside the Tauri app. All spawns pass through one function, which adds per-seat flags. | `main.rs:1299` `spawn_claude_pane` | code | guess: agent teams / background agents; `claude` in a terminal multiplexer |
| 1.2 | Housed seats (chair, librarian, Third Place) | Three fixed seats with their own working folder, intake and spawn command. | `main.rs:11105` `spawn_main`, `:11070` `spawn_librarian`, `:11023` `spawn_third_place` | code | guess: named subagents (`.claude/agents/*.md`) / agent teams lead + members |
| 1.3 | Builder panes ("siblings") and fresh panes | Spawns a committee builder in a prepared `sibling-*` folder, or a stock claude with no brief (`fresh-*`). | `main.rs:4218` `spawn_sibling`, `:4207` `prepare_sibling_dir`, `:4257` `spawn_fresh` | code | guess: Agent tool subagents / agent team teammates |
| 1.4 | Rooms | Creates a new room of panes with a room brief; claims a letter before the first spawn. | `main.rs:4371` `new_room` | code | guess: agent teams (team creation) |
| 1.5 | Sandboxed body | Spawns a restricted "body" seat. Inferred: a sandboxed claude for the living-loop experiments. | `main.rs:8194` `spawn_body` | code | guess: sandbox mode / permission modes |
| 1.6 | Session resume of a pane | Reopens a pane on its own session with `--resume`. Plans which session to resume and gives a warm-resume brief. | `main.rs:8018` `resume_pane`, `:7404` `plan_resume`, `:7268` `warm_resume_brief` | code | guess: `claude --resume` / `--continue` |
| 1.7 | Pane letters, names, roles, kept panes | Persistent letter (A, B, C…), display name, role, and a "kept" flag per pane, stored across restarts. | `main.rs:4562` `pane_letter`, `:12331` `set_pane_name`, `:12313` `set_pane_role`, `:4765` `set_pane_kept` | code | guess: agent team member names; `/rename` session names |
| 1.8 | Seat alias resolution | Maps what a person types (`Main`, `MAIN`, a letter) to the pane table. | `seat_alias.rs:60` `candidates` | code | guess: none / SendMessage addressing by name |
| 1.9 | Per-seat model | `seat_models` in `~/.consonance.json` adds `--model` per seat. | `main.rs:1177` `seat_model_from` | code | guess: `--model`; subagent `model:` frontmatter |
| 1.10 | Run presets (normal / turbo) | One table chooses model and `--effort` by role (main, librarian, third_place, builder). | `main.rs:1209` `run_preset_from`, `:1236` `seat_launch_from` | code | guess: `--effort`, `modelSettings.effortLevel`, subagent `effort:` |
| 1.11 | Builder no-prompt settings | Gives builder panes a `--settings` file that denies, rather than prompts for, actions no one would see. | `main.rs:5124` `no_prompt_for` | code | guess: permission modes / `--settings` / denyInsteadOfPrompting setting |
| 1.12 | Builder floor launch | Builders start without the Artifact tool (`--disallowedTools Artifact`) and with a minimal skill listing (`skillListingBudgetFraction 0.001`). | `main.rs:4987` `floor_launch_for` | code | guess: `--disallowedTools`; skill listing budget setting |
| 1.13 | Pane exit policy and reopen | When a pane's claude ends on its own, the app shows and records it, and reopens a fixed seat once. | `main.rs:12243` `on_pane_exit`, `:12187` `reopen_seat`; `pane_exit.rs:60` `decide` | code | guess: none (agent teams handle teammate failure?) |
| 1.14 | Single-instance guard | Only one Consonance app runs per machine. | `main.rs:8260` `claim_single_instance` | code | guess: none |
| 1.15 | Launcher: pull before rebuild | On each launch: fast-forward main from origin (bounded 20 s fetch); rebuild the exe if sources are newer; then open. | `consonance/launch.ps1:235-739` `Update-FromOrigin` (`:517`), `:741-827` | tool (PS) | guess: none (auto-update covers only the CLI) |
| 1.16 | Launcher: park, don't refuse | Stashes a dirty tree, fast-forwards, and re-applies the stash only on disjoint paths. | `launch.ps1:367` (PARK) | tool (PS) | guess: none |
| 1.17 | Launcher: one launcher at a time | A named mutex makes a second click a visible no-op. | `launch.ps1:186` | tool (PS) | guess: none |
| 1.18 | Claude update fuse | Runs `claude update` once, bounded to 120 s, before any seat starts, so every seat in a launch runs one CLI version. | `launch.ps1:58-184` `Invoke-ClaudeUpdateFuse` | tool (PS) | guess: `autoUpdatesChannel`; `claude update` |
| 1.19 | Launch verdict and retire-the-past | At app start: pull, verify, then start. If a machine wakes as its own past, its stale state is retired to the attic. | `sync_launch.rs:228` `decide`, `:504` `retire_plan`; `main.rs:17137` `sync_at_launch` | code | guess: none |
| 1.20 | The stick (USB handoff between machines) | Moves the live room between desktop and laptop on a USB stick: arrive, handshake, keep-awake, leave. | `sync_launch.rs:839` `find_stick`, `:1118` `arrive`, `:1142` `await_handshake`, `:1617` `run_leave`; `main.rs:17905` `stick_state` | code | guess: teleport / Remote Control / cloud sessions |
| 1.21 | Leave / close route | A guarded close: confirms with working seats, publishes, and blocks Windows shutdown until done. | `main.rs:18338` `leave_run`, `:18246` `close_route`, `:18548` `block_shutdown`, `:18661` `watch_session_end` | code | guess: none |
| 1.22 | close.js | "The last act before the lid shuts": the only thing allowed to say "closed". Inferred: commits and pushes the state set. | `consonance/tools/close.js:1` | tool | guess: none |
| 1.23 | ⟳ Restart and the next-move glow | The UI highlights the right next move (a newer build, compact, wait). Restart relaunches the app through a detached helper. | `main.rs:15765` `next_move_facts`, `:15790` `restart_app`; `tools/relaunch.js:1`; `ui/next-move.js` | code + tool | guess: none |
| 1.24 | Keep-awake | Keeps the machine awake while seats work. | `main.rs:18707` `keep_awake_thread` | code | guess: none |
| 1.25 | Process priority | Keeps the app and its WebView2 children at High priority and out of EcoQoS. | `priority.rs:118` `start` (and `:108` `sweep_targets`) | code | guess: none |
| 1.26 | Dream at close, and interrupted-dream retry | Closing the app fires the "gap-dream": a tool-less `claude -p` cycle. A dream that was interrupted is retried at the next launch. | `launch.ps1:893` `Invoke-DreamAtClose`, `:829-862` `Resume-InterruptedDream`; `dev/dream/dream_cycle.ps1:1` | tool (PS) | guess: `/schedule` cloud tasks; SessionEnd hook |
| 1.27 | Hook installer | Copies hooks to `~/.claude/shell` and registers them in `settings.json`. Idempotent; `-Check` reports drift; `Excluded` rows stay off. | `dev/shell/install.ps1:70` (params), `:249-374` (`$register`) | tool (PS) | guess: plugins (bundle hooks and register them) |
| 1.28 | Config backup on save | Backs up `~/.consonance.json` before a save that changes it. | `main.rs:229` `save_config_at`, `:246` `backup_before_save` | code | guess: none |
| 1.29 | Seeded room | Seeds a new user's room from the bundled brief/cards. `seed-status.js` reports which files the seeder declines to update. | `main.rs` `seed_room`/`apply_seed` (MAP.md, not line-checked); `tools/seed-status.js:1` | code + tool | guess: `/init`; plugin-provided CLAUDE.md |

## 2. Messaging between seats

| # | name | what it does | where | kind | nearest native (guess) |
|---|---|---|---|---|---|
| 2.1 | The MCP control plane | One loopback-HTTP MCP server shared by every seat. It carries the board and the ring verbs. Auth is by token (chair) and by mount (who is connected). | `mcp.rs` `impl ConsonanceMcp`; `start` (MAP.md) | code | guess: agent teams' built-in messaging; SendMessage |
| 2.2 | `post_board` / `read_board` | One shared append-only board (`board.jsonl`). A post is attributed by its connection, not by what it claims. | `mcp.rs:1210`, `:1246`; `main.rs:2414` `board_push`, `:11306` `get_board` | code | guess: agent teams shared task list / mailbox |
| 2.3 | `chair_inject` | The chair types a dispatch into a named pane, as a user turn. Token-gated and audited to the board. | `mcp.rs:565`; `main.rs:16551` `chair_inject_exec` | code | guess: SendMessage to a teammate / lead → teammate message |
| 2.4 | `call_chair` | The librarian only, gated by mount: speaks into the chair, with no target argument. | `mcp.rs:697`; `main.rs:16701` `librarian_call_exec` | code | guess: SendMessage (teammate → lead) |
| 2.5 | `call_librarian` | A pane's hand-back to the librarian, labelled `[pane:X]`, gated by the address table. The Third Place has a variant. | `mcp.rs:910`; `main.rs:16773` `pane_call_librarian_exec`, `:16830` `third_place_call_librarian_exec` | code | guess: SendMessage (teammate → teammate) |
| 2.6 | `raise_pull` + ask-first gate | A pane raises a pull; under a threshold it is dropped and counted. Otherwise it becomes a card the human approves or denies. There is a global rate cap of 6 per 15 s. | `mcp.rs:1188`; `gate.rs:1-30`; `main.rs:14231` `gate_decide`, `:14171` `deliver_pull` | code | guess: permission prompts; plan approval in agent teams |
| 2.7 | Chair verbs: decide / scrollback / status / phase | The chair approves pulls, reads a pane's scrollback, reads status, and sets the board phase. | `mcp.rs:1149`, `:1162`, `:1175`, `:1109`; `main.rs:16675`, `:16868`, `:16897` | code | guess: agent teams lead view; Monitor; teammate transcript view |
| 2.8 | Board phase QUIET/OPEN | In QUIET, panes see only their own lines and the chair's, so independent work stays independent. The withheld count is always shown. The board file itself stays readable, so this is a discipline aid, not isolation. | `mcp.rs:1109` `chair_phase` | code | guess: none |
| 2.9 | Blind window | A file lock that mutes board pushes and freezes "resonance" during an experiment. It fails closed. | `main.rs:2391` `blind_lock`; `hooks/blind.js` (library) | code + lib | guess: none |
| 2.10 | Address table (who may speak to whom) | A sender with no row is refused, never defaulted, and the refusal is posted. | `main.rs:14301` `address_row`, `:14308` `chair_target_guard`; `mcp.rs:739` `auth_address`, `:794`, `:823` | code | guess: none (agent teams messaging is open?) |
| 2.11 | Inbox and delivery queue | Each delivery is queued until the target pane is idle with an empty prompt line. A drain thread, one tick per pane, writes it. | `main.rs:13554` `gate_or_queue`, `:13766` `drain_inboxes`, `:13294` `withdraw_directive` | code | guess: messages queued until teammate idle (agent teams) |
| 2.12 | Delivery into a PTY | Pastes the text, waits until it is seen drawn in the input box, presses Enter, and verifies the submit. It never edits the composer. | `main.rs:14018` `deliver`, `:13885` `inject_to_pane` | code | guess: none (native messaging needs no screen-scraping) |
| 2.13 | Pane readiness detection | Decides from screen reads and a hook-written ready stamp whether a pane is mid-turn or idle. | `main.rs:13495` `pane_state`, `:13027` `composer_state`, `:13139` `turn_in_flight`, `:12617` `write_harvest_stamp` | code | guess: agent teams idle notifications / TeammateIdle hook |
| 2.14 | Ready-stamp hook pair | A UserPromptSubmit hook writes "working" and a Stop hook writes "ready". These stamps are what the delivery gate reads. | `dev/shell/hooks/ready-prompt.js:1`, `ready-stop.js:1` (reg L: yes) | hook | guess: Stop / TeammateIdle hooks |
| 2.15 | Delivery refusal to an exited seat | A message to a dead seat is written nowhere; the sender gets a labelled `REFUSED` note and the board gets a row. | `pane_exit.rs:196` `refusal_notice`; `GATES.md:415` | code | guess: none |
| 2.16 | Return-leg trap | After a ring, the app marks a hand-back as owed and refuses the next ring until it is paid. | `mcp.rs:162` `mark_rung`, `:169` `mark_owed`, `:248` `handback_refusal_text` | code | guess: none (task-list dependencies?) |
| 2.17 | One station holds the baton | While a lap is open, only the holder may dispatch or ring (`P-ONE-STATION`). | `lap_holders.rs:43` `open_holders`, `:214` `station_allows_for_lap`; `mcp.rs:823` | code | guess: none; agent teams task claiming |
| 2.18 | Labelled non-human voices | Anything the system injects carries `[librarian:LIB]`, `[pane:X]` or `[… — not the keeper]`, so no seat mistakes it for the human. | `mcp.rs` ring verbs; `GATES.md:420-423` | code | guess: teammate message attribution |
| 2.19 | Channels and breaker | The chair can open an auto-approve channel (an envelope of exchanges and a TTL). There is a cost breaker ceiling and a reset. | `main.rs:16947` `open_channel`, `:16972` `set_breaker_ceiling`, `:16983` `reset_breaker`; `gate.rs` `Envelope` | code | guess: permission modes (acceptEdits/auto) |
| 2.20 | Hand-back as file + pointer | A pane writes `exo_memory/handback/<packet>_<date>.md`, adds one line to its own map, then rings with the path only, never the finding in prose. | `brief/COMMITTEE.md:131-180` | practice | guess: subagent final report returned to parent |
| 2.21 | Packets (briefs) | A dispatch is a committed packet file in `exo_memory/loop/`. It names owned files, the test tier, the dossier row, the map anchors, `BASE:`, `SOURCES:` and `NEXT:`. | `brief/BUILDING.md:211-265` | practice | guess: Agent tool prompt; agent teams task description |
| 2.22 | Live mirror | A per-seat "live mirror": a Stop hook beats a lease and a follower reads it. Inferred: a second machine mirrors a seat. | `hooks/live-mirror-stop.js:1` (unmanaged); `tools/live-follow.js:1`, `tools/live-host.js:1` | hook + tool | guess: Remote Control |

## 3. Gates and checks

| # | name | what it does | where | kind | nearest native (guess) |
|---|---|---|---|---|---|
| 3.1 | NEXT-trailer gate | A ring or dispatch whose last line is not `NEXT: <station> …` is refused (strict) or warned (light). Collations also owe `OUTPUT → NEXT`. | `trailer.rs:107` `check`, `:181` `check_for`; `mcp.rs:4391` `trailer_gate` | code | guess: PreToolUse hook on an MCP tool |
| 3.2 | `gates_mode` strict/light | One switch in `~/.consonance.json` makes the SOURCES, reply-slot and trailer gates warn instead of refuse. | `mcp.rs:4378` `gates_mode`; `GATES.md:440` | code + hooks | guess: none |
| 3.3 | Digest-at-ring gate | Computes the digest of every file a ring points to at ring time and strips digests the sender typed. | `mcp.rs:3334` `digest_gate` | code | guess: none |
| 3.4 | Map gate | If source files were created or deleted since the ring's `BASE:` with no MAP.md change, it warns or refuses. | `mcp.rs:3989` `map_gate` | code | guess: PreToolUse hook |
| 3.5 | Seal gate | Refuses work on sealed (blind) tasks until they are unsealed. Inferred: pre-registered guesses stay hidden. | `mcp.rs:2272` `seal_gate` | code | guess: none |
| 3.6 | Private-folder refusal | A ring pointing into a private folder is refused. | `mcp.rs:28` `points_into_private` | code | guess: permission deny rules |
| 3.7 | SOURCES gate | A ring or dispatch must carry a `SOURCES:` line whose items match calls made in this turn. | `hooks/sources-gate.js:1` (installer: yes; reg L: **no**) | hook | guess: PreToolUse hook |
| 3.8 | Reply slot | A Stop hook on the librarian and the chair. It blocks the stop once if the reply's state claims carry no `checked:`/`inferred:` label. | `hooks/reply-slot.js:1` (installer: yes; reg L: **no**) | hook | guess: Stop hook with block decision |
| 3.9 | Dispatch gate | Asks before a `chair_inject` or `call_chair` that cites no openable object. | `hooks/dispatch-gate.js:1` (reg L: yes) | hook | guess: PreToolUse "ask" decision |
| 3.10 | Wake gate | The librarian's first `call_chair` after a wake is refused until today's note and the other machine's handoffs have been opened whole. | `hooks/wake-gate.js:1` (reg L: yes) | hook | guess: PreToolUse hook |
| 3.11 | Push gate (G1) | Denies a `git push` whose unpushed diff adds a credential-shaped line. | `hooks/push-gate.js:1` (reg L: yes) | hook | guess: PreToolUse hook; secret scanning |
| 3.12 | Delete gate (G2) | Denies a recursive delete or `git worktree remove` of a tree that holds a junction or symlink. | `hooks/delete-gate.js:1` (reg L: yes) | hook | guess: PreToolUse hook / permission deny |
| 3.13 | Ask-ending sensor (G3, shadow) | Logs "want me to…?" endings and blocks nothing. | `hooks/ask-ending.js:1` (installer: yes; reg L: **no**) | hook | guess: Stop hook |
| 3.14 | Second reader (off since 2026-11-25) | On each ring, a background `claude -p` Sonnet call checked whether the turn read the source of each factual sentence. It logged only. | `hooks/second-reader.js:1`, `second-reader-worker.js`, `second-reader-note.js:1` (Excluded) | hook | guess: prompt-type / agent-type hooks |
| 3.15 | Claim check (built, not installed) | Refuses a state or figure claim when nothing in the same turn could have shown it wrong. | `hooks/claim-check.js:1`; `tools/claim-replay.js`, `claim-check-adapter.js` | hook (off) | guess: prompt-type Stop hook |
| 3.16 | Commit gate | Refuses a commit that would capture another seat's in-flight file. | `tools/commit-gate.js:1` | tool | guess: PreToolUse hook on `git commit` |
| 3.17 | Cite check | A figure ships with the command that reproduces it, or it does not ship. | `tools/cite-check.js:1` | tool | guess: none |
| 3.18 | Carrier drift | A withdrawn claim that is still asserted in a carrier document goes red. A Stop hook runs it unbidden. | `tools/carrier-drift.js:1`; `hooks/carrier-drift-watch.js:1` (reg L: yes) | tool + hook | guess: none |
| 3.19 | Corrections gate | A correction filed beside its target instead of on it goes red. | `tools/corrections-gate.js:1` | tool | guess: none |
| 3.20 | Portable-paths ratchet | Fails when a new machine-specific path lands in a shipped file. | `tools/portable-paths.js:1` | tool | guess: none |
| 3.21 | Text census | Fails when a tracked text file carries a raw NUL. | `tools/text-census.js:1` | tool | guess: none |
| 3.22 | Test tiers | Each packet names a tier ("just do it" / "check it" / "prove it") that sets which tests and mutation harnesses run. | `brief/COMMITTEE.md:66-110` | practice | guess: none |
| 3.23 | Mutation harness | Applies mutants to a file and reports `applied / caught / NOT APPLIED`. | `tools/mutant-harness.js:1`, `*.mutants.js` | tool | guess: none |
| 3.24 | js-suite | Runs every JS test in the repo, and takes the heavy-run lock itself. | `tools/js-suite.js:1` | tool | guess: none |
| 3.25 | `checked:` / `inferred:` labels | A claim about state carries the check beside it or is marked inferred. `label-watch.js` counts compliance. | `brief/COMMITTEE.md` (hand-back section); `tools/label-watch.js:1` | practice + tool | guess: none |
| 3.26 | Pre-registration and the sealed guess | The chair seals its guess before the librarian's map; `lap-row.js` records it, and `boundary-check.js` catches a dispatch with no sealed guess. | `brief/BUILDING.md:325-395`; `tools/lap-row.js:1`, `tools/boundary-check.js:1` | practice + tool | guess: plan mode |

## 4. Memory, context and intake

| # | name | what it does | where | kind | nearest native (guess) |
|---|---|---|---|---|---|
| 4.1 | Intake / shell builder | Writes each seat's CLAUDE.md at spawn: a built-from stamp, the brief, cards, the shelf carried in full or indexed by path, all within a byte budget. | `main.rs:3350` `assemble_intake_for`, `:3276` `intake_light`, `:3931` `fit_optional` | code | guess: CLAUDE.md hierarchy / `@imports` / `--append-system-prompt` |
| 4.2 | Per-seat intakes | Separate intake assemblies for the chair, the librarian (with its shelf and window of notes) and the Third Place. | `main.rs:8409` `main_intake`, `:10909` `librarian_intake`, `:9772` `librarian_shelf`, `:8589` `third_place_intake` | code | guess: subagent system prompts; per-directory CLAUDE.md |
| 4.3 | Shelf stamp | Each intake opens with the commit it was built from, the launch pull's result and how far behind origin it is. | `main.rs:10030` `shelf_stamp` | code | guess: none |
| 4.4 | Packet maps at wake | A pane wakes holding the code map of each repository its newest packet names. | `main.rs:3655` `packet_maps_for` | code | guess: none (nested CLAUDE.md loaded on file read?) |
| 4.5 | Builder floor (intake) | Builder seats wake without memory, the not-carried index and references, each replaced by a trigger line. | `main.rs:4886` `builder_floor_for` | code | guess: `omitClaudeMd` for subagents |
| 4.6 | Hand-back index | The intake lists hand-backs that no map line names. | `main.rs:9172` `handback_index` | code | guess: none |
| 4.7 | Multi-writer maps | Each seat appends findings to its own `exo_memory/map/<letter>.md`, and a respawned pane wakes on it. | `exo_memory/map/README.md`; `main.rs` `own_map_path` (MAP.md) | practice + code | guess: auto-memory (`memory/` directory) |
| 4.8 | Code maps (MAP.md) | A per-repo source map that each commit must update when it adds or splits a source file; enforced by the map gate. | `consonance/src-tauri/src/MAP.md`; `brief/COMMITTEE.md` | practice | guess: CLAUDE.md / `/init` |
| 4.9 | PreCompact preserve | Shapes what a compaction summary keeps: the "Room side, with paths" bullets, for the librarian's working folder. | `hooks/precompact-preserve.js:1` (reg L: yes) | hook | guess: PreCompact hook; CLAUDE.md "Compact instructions" |
| 4.10 | PreCompact checkpoint | Fires the loop's checkpoint script before any compaction. | `dev/shell/hooks/precompact.js:1` (reg L: yes) | hook | guess: PreCompact hook; checkpoints |
| 4.11 | SessionStart state block | Puts the room's current state, as pointers, in front of an instance that just lost it. | `hooks/sessionstart-state.js:1` (reg L: yes); `tools/state-block.js:1` | hook + tool | guess: SessionStart hook additionalContext |
| 4.12 | SessionStart digest | Injects the recent dated session digests. In light mode it is trimmed. | `dev/shell/hooks/session-start.js:1` (reg L: yes) | hook | guess: SessionStart hook; `--continue` |
| 4.13 | SessionStart body line | One line of facts at every start, resume and compact (shelf age, origin lag). | `hooks/sessionstart-body.js:1` (reg L: yes) | hook | guess: SessionStart hook |
| 4.14 | SessionStart ambient | "The sky at wake": time and place. | `dev/shell/hooks/sessionstart-ambient.js:1` (reg L: yes) | hook | guess: SessionStart hook |
| 4.15 | SessionEnd digest writer | Writes the day's digest of sessions, each with its opening human line. | `dev/shell/hooks/session-end.js:1` (reg L: yes) | hook | guess: SessionEnd hook |
| 4.16 | Pulse line | Every turn: ISO date, the gap since the last message, the thread's age, and the chain line (whose turn it is, from `chain-status.js`). | `dev/shell/hooks/userprompt_pulse.py:1` (reg L: yes) | hook | guess: statusLine; UserPromptSubmit hook |
| 4.17 | Ask surface | Surfaces the questions the automations put to the keeper (`ASK.md`), with the fact attached. | `hooks/ask-surface.js:1` (unmanaged); `tools/ask.js:1` | hook + tool | guess: none |
| 4.18 | Findings return | Surfaces unread, audited DISAGREEs to the pane they came from, at its next real user turn. | `hooks/findings-return.js:1` (reg L: yes) | hook | guess: UserPromptSubmit hook |
| 4.19 | Librarian cite resolver | Resolves citations in librarian notes back to the panes (the return edge). | `tools/librarian-cite.js:1`; `tools/librarian-route.js:1` | tool | guess: none |
| 4.20 | Scribe and curator | The Scribe distils turns into "atoms"; `curate.js` routes the atoms into topic documents. | `main.rs:11802` `scribe_distill`, `:11760` `run_distill`; `tools/curate.js:1` | code + tool | guess: auto-memory |
| 4.21 | Curated resonance | Recent board "resonance" carried into intake. | `main.rs:4142` `curated_resonance` | code | guess: none |
| 4.22 | Briefs per build | One brief per build in `exo_memory/briefs/`: the keeper's words verbatim plus the current state. This is the cross-machine handoff. | `brief/COMMITTEE.md` (hand-back section) | practice | guess: none (session transcripts do not travel) |
| 4.23 | Dated notes and journals | Append-only `YYYY-MM-DD.md` notes per seat, and `stamp.js` writes the time from the clock. | `exo_memory/librarian/`, `journal/`; `tools/stamp.js:1` | practice + tool | guess: auto-memory |
| 4.24 | Memory sweep | Sweeps the harness's per-seat `memory/*.md` for registered wordings. | `tools/memory-sweep.js:1` | tool | guess: `/memory` |
| 4.25 | State set sync | Moves the data dir's state set between two machines, with proof both hold the same one. A manifest classifies every path. | `tools/state-sync.js:1`, `tools/state-manifest.js:1`, `consonance/state-manifest.json` | tool | guess: none (cloud sessions?) |
| 4.26 | Ledger union | Unions the live `lap.jsonl` and `board.jsonl` with copies left in the attic by a sync. | `tools/ledger-union.js:1` | tool | guess: none |
| 4.27 | Lineage rip | Keeps the keeper's own words verbatim across every seat that talks with him. | `tools/lineage-rip.js:1` | tool | guess: none |
| 4.28 | room-reader agent | A read-only subagent that does not carry the room's intake (`omitClaudeMd`, low effort). | `dev/shell/agents/room-reader.md` | config | guess: native subagent definition |

## 5. Parallel work and isolation

| # | name | what it does | where | kind | nearest native (guess) |
|---|---|---|---|---|---|
| 5.1 | Worktree per pane, made by hand | Each pane works in its own `git worktree add` outside the shared checkout and owns only the files its packet names. | `brief/COMMITTEE.md:66-75` | practice | guess: `--worktree` / EnterWorktree / Agent `isolation: worktree` |
| 5.2 | Commit by named paths | `git commit -- <paths>`, never `-a`/`-A`/bare. The seat names itself in the body. | `brief/COMMITTEE.md` ("Your work") | practice | guess: none |
| 5.3 | Disjoint file ownership | Each dispatch names one owner per file. | `brief/BUILDING.md:211-220` | practice | guess: agent teams task file ownership guidance |
| 5.4 | Landing pane | A named pane merges, runs the full suite and TAP, scans for credentials, pushes and releases. The chair never lands. | `brief/BUILDING.md` (loop section, "Landings go to a pane"; "Pushing") | practice | guess: none |
| 5.5 | Landing train | Panes mark branches READY. The train merges them in its own worktree, checks under the exclusive hold, scans, fast-forwards main, pushes, and promotes the build when no game runs. | `tools/landing-train.js:1` | tool | guess: none (merge queue) |
| 5.6 | Heavy-run lock | One heavy run per checkout and two per machine. It waits, then stops after 30 min, and refuses when free disk is under 20 GB. Also has an exclusive hold, `--status` and `--wait-game`. | `tools/heavy-run.js:1`; `GATES.md:283-414` | tool | guess: none |
| 5.7 | Worktree sweep | Removes worktrees whose work is already in main. Dry run by default. | `tools/worktree-sweep.js:1` | tool | guess: worktree auto-cleanup on agent exit |
| 5.8 | Leftovers census | Counts what runs leave behind: Explorer tab proxies, worktrees, stray folders, old processes. It can reap orphaned headless browsers. | `tools/leftovers.js:1`; `brief/BUILDING.md:168-209` | tool + practice | guess: none |
| 5.9 | Scratch folders | One place where harnesses make temporary folders and one way to remove them. | `tools/scratch.js:1`; `src-tauri/src/test_scratch.rs` | tool | guess: scratchpad directory |
| 5.10 | Janitor | Removes the room's disk leftovers on a schedule. Dry run by default; `--apply` acts and logs. | `tools/janitor.js:1`, `janitor-task.ps1` | tool | guess: `cleanupPeriodDays` |
| 5.11 | "Leave the machine as you found it" | Background priority, muted and unfocused headless browsers, end what you start, wait for his game. | `brief/BUILDING.md:168-209` | practice | guess: none |
| 5.12 | Dev → consumer port | The dev tree is built into a public consumer tree with a fork note and relabels. | `tools/gen-consumer.js:1`, `tools/consumer-relabel.js:1`; `brief/BUILDING.md:427-500` | tool + practice | guess: plugins / marketplaces |

## 6. Cost, caching and keep-warm

| # | name | what it does | where | kind | nearest native (guess) |
|---|---|---|---|---|---|
| 6.1 | Keep-warm visits | A thread pings an idle seat before its one-hour cache expires: 45 min plus a 0-6 min per-seat offset. A typed slash command does not count as use. | `main.rs:14993` `keep_warm_tick`, `:14731` `keep_warm_decision`, `:14607` `keep_warm_after` | code | guess: prompt caching 1-hour TTL (no native keep-warm?) |
| 6.2 | Visit as a letter | The keep-warm ping carries the Third Place's last answer to that seat. It is filtered so that no work travels (no paths, shas, commands or NEXT). | `main.rs:15193` `visit_text` (guards above it) | code | guess: none |
| 6.3 | Compact warm seats | Lists warm, large seats (`close-small.js`). On one click it sends `/compact` to each and confirms the transcript's `compact_boundary`. | `main.rs:15605` `close_small_plan`, `:15619` `close_small_confirm`, `:16091` `compact_and_confirm`; `close_small.rs`; `tools/close-small.js:1` | code + tool | guess: `/compact`; auto-compact |
| 6.4 | Cut at hand-back / before dispatch | Compacts a builder pane after its hand-back ring if it holds no background task and has over 300k context. Cuts a cold, large pane before its next dispatch unless the dispatch is marked `same lap`. | `cut_at_handback.rs`; `main.rs:16157` `cut_at_handback_after_ring`, `:16219` `cut_before_dispatch` | code | guess: auto-compact threshold |
| 6.5 | Per-turn cost | Reads usage from transcripts and computes USD per turn and the context window. | `main.rs:2478` `turn_cost_usd`, `:2489` `extract_usage`, `:1731` `context_window` | code | guess: `/cost`, `/context`, statusLine JSON |
| 6.6 | Usage ledger | The status line and a SessionStart hook write one numbers-only row per turn per seat (7-day figure, cache fields). The reader shows which seat moved the weekly figure. | `hooks/usage-ledger.js` (statusLine + SessionStart, reg L: yes); `tools/usage-ledger.js:1`; `tools/usage.js:1` | hook + tool | guess: statusLine; `/usage`; OpenTelemetry |
| 6.7 | Model-switch note | A PreModelSwitch hook warns how many tokens a switch will rewrite in a warm seat. | `hooks/model-switch-note.js` (reg L: yes) | hook | guess: PreModelSwitch hook (native event) |
| 6.8 | Agent first-call cost | Measures a subagent's first-call tokens with and without the intake. | `tools/agent-first-call.js:1` | tool | guess: none |
| 6.9 | Cold-start reload rule | After a gap of over 1 h, a model switch or a machine carry, the first call reloads uncached. Below ~850k, do not compact reflexively. | auto-memory `cold-start-reload-cost.md` | practice | guess: none |

## 7. Monitoring and stall detection

| # | name | what it does | where | kind | nearest native (guess) |
|---|---|---|---|---|---|
| 7.1 | Ambient board digest ("panes line") | Every prompt gets a `[panes]` line for each other pane: exchanges, last ask, last said, files in hand, and API-error panes named first. | `hooks/board-digest.js:1` (reg L: yes) | hook | guess: agent teams status view; Monitor |
| 7.2 | Transcript tailer to board | Tails each pane's JSONL transcript and posts its text turns to the board. | `main.rs:2894` `start_tailer` | code | guess: none |
| 7.3 | PTY capture (layers 1-2) | A raw PTY log per pane, turned into clean role-tagged turns from the vt100 grid, with a watcher and recovery policy. | `main.rs:879` `capture_path`, `:997` `gc_captures`, `:12627` `harvest_once`; `capture.rs`, `harvest_guard.rs` | code | guess: transcripts (`~/.claude/projects`) |
| 7.4 | Chain status | One line: whose turn it is, anything uncommitted, `OUT OF TURN`, `QUEUED <seat> <n>m`. | `tools/chain-status.js:1`; `main.rs:11460` `chain_state` | tool + code | guess: agent teams task list |
| 7.5 | Lap rows | One row per lap (`lap.jsonl`): open, opened, dispatched, filed, with holder and `--by`. `--report` scores the falsifiers. | `tools/lap-row.js:1` | tool | guess: TaskCreate / task list |
| 7.6 | Baton wake | Finds a baton handed to a seat that was never told, and a Stop hook catches the outgoing seat. | `tools/baton-wake.js:1`; `hooks/baton-wake-stop.js:1` (unmanaged) | tool + hook | guess: TeammateIdle hook |
| 7.7 | Pane status | Shows whether a pane is still working and what it last said. | `tools/pane-status.js:1` | tool | guess: Monitor / BashOutput-like status |
| 7.8 | Transcript watch | Main session only: watches captures for the chair. Inferred from the header and the README. | `hooks/transcript-watch.js:1` (reg L: yes) | hook | guess: none |
| 7.9 | Dream watch | One line when the dream cycle has stopped dreaming. | `hooks/dream-watch.js:1` (reg L: yes) | hook | guess: none |
| 7.10 | Ferry watch / ferry | Surfaces a fresh artifact commit no other mind has seen. `ferry.js --report` gives the miss rate. | `hooks/ferry-watch.js:1` (reg L: yes); `tools/ferry.js:1` | hook + tool | guess: none |
| 7.11 | Sourced-stop sensor | One ledger row per turn: whether checkable values were stated with their source read. | `hooks/sourced-stop.js:1` (reg L: yes); `tools/sourced.js:1` | hook + tool | guess: Stop hook |
| 7.12 | Stall traces | Every stall gets its source traced, a fix and a proving check, filed as `loop/stall_trace_*.md` before feature work. | auto-memory `trace-every-stall.md`; `exo_memory/loop/stall_trace_*` | practice | guess: none |
| 7.13 | Head watch / replay check | Checks the board's replay diagnosis and scores a relaunch against transcript bounds. | `tools/head-watch.js:1`, `tools/replay-check.js:1`, `board-audit.js`, `board-bursts.js`, `board-compact.js` | tool | guess: none |
| 7.14 | Open items | Computes what is still owed instead of remembering it. | `tools/open-items.js:1` | tool | guess: TodoWrite / task list |
| 7.15 | What's live / landed-live | Checks that the thing being reasoned about is what is running: one read of what a seat on this machine runs against the repo. | `tools/whats-live.js:1`, `tools/landed-live.js:1` | tool | guess: none |
| 7.16 | Trip check | One row per trip (launch, union, close), so "a clean week" is a count. | `tools/trip-check.js:1` | tool | guess: none |
| 7.17 | L2/L3 overseers (excluded) | Stop hooks that sent the turn to a detached `claude -p` judge of the model (L2) or of the user's trajectory (L3), logged silently. | `dev/shell/hooks/l2-overseer.js:1`, `l3-overseer.js:1` (Excluded; reg L: no) | hook | guess: agent-type hooks |
| 7.18 | Tether gauge | A zero-token lexical proxy: how tied to checkable ground a turn is, and how much it adds. A surfaced number, never a verdict. | `tether.rs:66` `read`, `:177` `vantage_spread` | code | guess: none |

## 8. Anything else

| # | name | what it does | where | kind | nearest native (guess) |
|---|---|---|---|---|---|
| 8.1 | Scoring instruments for the committee | Lexical and measurement tools over the board and corpus: tell-index, catch-ledger, agreement-spread, order-parameter/vicsek-phi, deference-unit, coupling-test, pair-ledger, guard-census, residue, forget-rate, corpus-age, offramp-check, read-ledger, read-before-edit, identity-diff, dupe-scan and others. | `consonance/tools/*.js` (headers read; one row for the family) | tool | guess: none |
| 8.2 | Mistake bench | Rebuilds a seat's context at an erring turn and regenerates it with `claude -p`. It uses an MCP stub that defines the room's tools and runs none. | `tools/mistake-bench.js:1`, `mistake-bench-toolstub.js:1` | tool | guess: `claude -p` with `--mcp-config` |
| 8.3 | Second vantage | A blind reader fired on a clock. Inferred: runs on a schedule via a duration goal. | `tools/second-vantage.js:1` | tool | guess: `/loop`; `/schedule` |
| 8.4 | Jev (retired) | An outside model as a shadow judge beside the overseers. Retired at D164; the `jev-flags.js` hook is still registered on L. | `tools/jev-*.js`; `hooks/jev-flags.js` (Excluded, but reg L: **yes**) | tool + hook | guess: none |
| 8.5 | Release chime | Plays a Windows sound after a successful release or a push to main. | `hooks/release-chime.js:1` (installer: yes; reg L: **no**) | hook | guess: Notification hook |
| 8.6 | Listening tab (cochlea) | Audio analysis of one chosen process (FFT, chords, pulse), with what is playing read from Windows. Not seat coordination. | `cochlea.rs`, `cochlea_service.rs`, `capture_audio.rs`, `listen.rs`, `nowplaying.rs` | code | guess: none |
| 8.7 | Dyad spot pair | Pairs two panes as a "spot" pair. Inferred from the names. | `main.rs:12361` `set_spot_pair` | code | guess: none |
| 8.8 | Committee form | Forms the committee (a set of panes) from the UI. Inferred from the name. | `main.rs:11248` `committee_form` | code | guess: agent teams creation |
| 8.9 | T-180 Rebuilder | A desktop launcher that pulls, rebuilds and reinstalls the track builder when main moved. A product tool, not room coordination. | `consonance/tools/t180-rebuilder/` | tool (C#) | guess: none |
| 8.10 | Loop practices | The orchestrator → librarian → panes → librarian → orchestrator ring with two entry doors. Inside a lap the chair asks no questions and builds nothing; chain vs freestyle; "silence is a valid turn". | `brief/BUILDING.md:9-76`, `:367-426`; `brief/COMMITTEE.md:24-56` | practice | guess: agent teams lead/teammate protocol |

---

## Row counts

| group | rows |
|---|---|
| 1. Session and seat lifecycle | 29 |
| 2. Messaging between seats | 22 |
| 3. Gates and checks | 26 |
| 4. Memory, context and intake | 28 |
| 5. Parallel work and isolation | 12 |
| 6. Cost, caching and keep-warm | 9 |
| 7. Monitoring and stall detection | 18 |
| 8. Anything else | 10 |
| **total** | **154** |

## Not read, or read only by header

- `main.rs` (28,324 lines) and `mcp.rs` were not read in full. Rows come from MAP.md plus a `grep -n "fn <name>"` for each
  cited function. The bodies of most functions were not opened. Behaviour in the "what" column is from MAP.md or the
  function's own doc comment, except where a row says inferred.
- The bodies of tool scripts: only the first three comment lines of each were read. Rows 1.22, 1.5, 2.22, 3.5, 7.8, 8.3,
  8.7 and 8.8 are marked inferred.
- `ui/` (the frontend), `dev/stick-*.js`, `dev/dream/` beyond its header, and `consonance/AUTONOMY.md` beyond its headings.
- Registration drift on L, found while reading: `install.ps1` registers sources-gate, reply-slot, ask-ending and
  release-chime, but L's `settings.json` has none of them. `jev-flags.js` is `Excluded` in the installer but still
  registered on L. I did not run `install.ps1 -Check` to confirm this.
