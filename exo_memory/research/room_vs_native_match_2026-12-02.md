# The room's own machinery against native Claude Code: a row-by-row match (2026-12-02)

Read-only match of `research/room_built_inventory_2026-12-02.md` (154 rows, cited as "row N.N") against
`research/claude_code_native_catalogue_2026-12-02.md` (Claude Code 2.1.334, cited by key, defined below). Three room files
were opened to check a detail: `consonance/src-tauri/src/main.rs:1360-1385` (which seats are spawned with
`--dangerously-skip-permissions`), `main.rs:12774` and `:14600-14620` (the stale-stamp branch and the keep-warm threshold),
`brief/COMMITTEE.md:66-75` (why worktrees), `dev/shell/hooks/ready-stop.js`, and `~/.claude/settings.json` on L
(`cleanupPeriodDays: 3650` at :2; no `idleCompaction`, auto-compact window, `crossSessionInbound` or `StopFailure` key in it).
Nothing was run except those reads and greps.

Verdicts: **NATIVE-BETTER** (native does the job as well or better), **NATIVE-PARTIAL** (native covers part; the missing
part is named), **OURS-ONLY** (nothing native does the job; "on a native hook" means native only supplies the place it runs),
**CONFLICT** (a native feature changes or breaks how ours works now), **UNSETTLED** (the catalogue has no entry that decides it).

---

## 1. Switch

Only three rows are NATIVE-BETTER. Ranked by what switching would save:

1. **Delivering messages into a seat by typing into its screen (row 2.12)** → native cross-session messaging (Windows since
   2.1.234). It removes the most fragile piece the room owns: pasting text, watching the screen to see it drawn, pressing
   Enter. A native message to an idle session starts a turn by itself, so no screen reading is needed. Before switching,
   settle the "hold" setting in Watch out item 4, or messages between seats will be held for approval.
2. **"Compact warm seats" (row 6.3)** → native idle compaction (2.1.299). It compacts a large, idle conversation before its
   cache expires, with no click and no confirmation code to maintain. This is a choice of strategy, not a free swap: it
   works against keep-warm (Watch out item 3).
3. **The room-reader agent (row 4.28)** already is a native subagent (`omitClaudeMd`, 2.1.271). Nothing to switch and
   nothing to maintain beyond the one file. Listed so the count is honest.

## 2. Watch out

1. **Auto-compaction near 400K (2.1.334, rolling out) vs the "don't compact below ~850k" rule (row 6.9).** Seats that used to
   run to about 1M before compacting (the librarian came out of one at 909,787) will now compact at about 400K on their own,
   paying for a summary the rule says costs more than a reload. Set the window yourself per seat (`/autocompact`, or
   `CLAUDE_CODE_AUTO_COMPACT_WINDOW` in the spawn), or rewrite the rule. Whether L's seats already have the rollout is unsettled.
2. **The same change vs "cut at hand-back" (row 6.4).** The room compacts builders between tasks, after a hand-back, at over
   300k. At about 400K the native compaction can now fire in the middle of a long task instead, which is the moment the
   room's design avoids. Set a builder window above the room's cut, or accept mid-task compactions.
3. **Idle compaction and the 5-minute cache vs keep-warm visits (row 6.1).** Keep-warm pings an idle seat at 45 to 51
   minutes to keep its cache. Native idle compaction (2.1.299, and a 2.1.332 fix means it may now fire where it did not)
   compacts a seat over 200,000 tokens after about an hour idle. Any seat keep-warm skips (it skips seats whose stamp is
   stale or busy) gets compacted while he is away. Separately, once usage runs on credits the main cache drops to 5
   minutes, so a 45-minute ping only pays for a full reload. Pick one strategy: turn `idleCompaction` off for the seats, or
   retire keep-warm in favour of it.
4. **Messages held for approval in bypass seats (row 2.13).** Every seat the app spawns with `skip_perms` runs with
   `--dangerously-skip-permissions` (`main.rs:1376`). With nothing set, such a session holds a native message from a
   non-bypass session behind an approval dialog for 5 minutes. A dialog like that on a pane's screen is something the
   screen-reading readiness check, and the delivery that presses Enter, were not built for. What they do with it is unsettled:
   the queue might stall, or the Enter might answer the dialog. Set `crossSessionInbound` (`refuse` to keep seats closed to
   outside sessions, `accept` if you switch item 1) in each seat's `--settings`.

No worktree, hook or cache-sharing collision was found beyond these four. The native worktree sweep removes only worktrees
Claude itself made, and L sets `cleanupPeriodDays: 3650`. The ready stamp's Stop hook does not fire on a user interrupt or
an API error, but the app already treats a stale stamp as stale (`main.rs:12774`). These two apply only **if you switch**:
`isolation: worktree` branches from the default branch, not the current one, unless `worktree.baseRef: "head"`; and a worktree
that native code removes is not a shell command, so the delete gate (row 3.12) would not see a junction inside it.

## 3. Partly there

- **Messages between seats (rows 2.3, 2.4, 2.5, 2.11):** native messaging carries the text. The room's gates, labels, audit
  rows and "withdraw a queued message" are not native.
- **Worktrees (rows 5.1, 5.7):** `claude -w` gives each pane its own index and cleans up after itself. It places worktrees
  inside the checkout, and the caveats above apply.
- **Named seats with their own model and effort (rows 1.2, 1.9, 1.10):** `claude --agent <name> --bg` runs a named agent with
  its own model and effort and restores it on resume. The assembled per-seat intake is not native.
- **Is a seat busy or idle (rows 2.14, 7.7, 7.6):** `claude agents --json` and `notify_when_idle` (2.1.236) report this
  without reading the screen. The first covers only background sessions, and whether it lists the app's seats is unsettled.
- **Usage by seat (rows 6.5, 6.6):** `/usage` cache meters and OpenTelemetry spans with cache tokens (2.1.331) could feed the
  ledger. Native views are per conversation, on this machine only.
- **Model-judge hooks (rows 3.14, 3.15, 7.17):** native `agent` and `prompt` hook types run a judge inside the hook, with no
  detached `claude -p` worker. All three rows are off today.
- **Code maps loaded at wake (row 4.4):** native path-scoped rules and lazily loaded subfolder CLAUDE.md files load when a
  file is touched, not when a packet names a repo.
- **Approval of a pull (row 2.6):** the native hold prompt gives a per-message approve or deny, with an expiry. The threshold,
  the count and the card are not native.

## 4. Ours alone

- **Who may speak to whom, one baton holder, and the owed hand-back (rows 2.10, 2.17, 2.16):** native messaging is open
  between sessions, with only an accept, hold or refuse switch on the receiver.
- **The gates on a ring (rows 3.1, 3.3, 3.4, 3.10):** native supplies hook points, not these checks.
- **Push and delete safety (rows 3.11, 3.12):** no native secret scan or junction-aware delete is in the catalogue.
- **Heavy-run lock and landing train (rows 5.6, 5.5):** nothing native limits concurrent heavy runs or merges a train.
  `/batch` opens one PR per unit.
- **Moving the live room between machines (rows 1.20, 4.25, 4.26):** native memory and transcripts stay on one machine.
- **Launch: pull, verify, retire the past (rows 1.15, 1.16, 1.19):** no native counterpart.
- **Intake tiering and the stamp (rows 4.1 budget part, 4.3, 4.6):** native loads CLAUDE.md whole; it has no carried-vs-indexed
  tiering and no built-from stamp.
- **Hand-back as a file plus a pointer (row 2.20):** native subagents return their summary into the parent's context.
- **Keep-awake and process priority (rows 1.24, 1.25):** native scheduled tasks assume the machine is already awake.

## 5. Counts

| verdict | rows |
|---|---|
| NATIVE-BETTER | 3 |
| NATIVE-PARTIAL | 42 |
| OURS-ONLY | 95 |
| CONFLICT | 4 |
| UNSETTLED | 10 |
| **total** | **154** |

---

## Catalogue keys (version, source)

Changelog = `https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md`; docs = `https://code.claude.com/docs/en/<page>.md`.

| key | catalogue entry | version | source |
|---|---|---|---|
| K-desk | Desktop parallel sessions; "Work across sessions" (desktop-run sessions only) | Desktop v1.2581.0+ | docs `desktop` |
| K-bg | Background sessions / agent view, supervisor | 2.1.139; attach/stop/rm 2.1.251; names 2.1.290 | docs `agent-view` |
| K-json | `claude agents --json` state/status/waitingFor (poll) | 2.1.145 | docs `agent-view` |
| K-agentbg | `--agent <name>` with `--bg`, restored on resume | not given | docs `agent-view` |
| K-resume | `--resume`, `--fork-session`, `/branch`, `/fork` | in-place bg resume 2.1.257 | docs `agent-view`, `cli-reference` |
| K-xmsg | Cross-session messaging (`SendMessage`, `@name`); idle session starts a turn; 50 queued | 2.1.224; Windows 2.1.234; `@` 2.1.232 | docs `cross-session-messaging` |
| K-hold | `crossSessionInbound` accept/hold/refuse; bypass sessions hold; `dialogExpiry` 5 min | 2.1.224; "Always deliver" 2.1.332; expiry notice 2.1.333 | docs `cross-session-messaging`, changelog |
| K-idle | `notify_when_idle` (one notice, same machine, 12 h) | 2.1.236 | docs `cross-session-messaging` |
| K-teams | Agent teams, shared task list (experimental, not Desktop) | 2.1.32 | docs `agent-teams` |
| K-chan | Channels (MCP push into a session) | 2.1.80, research preview | docs `channels`, `mcp` |
| K-sub | Subagents: `model`, `effort` (2.1.292), `omitClaudeMd` (2.1.271), `memory` (2.1.33), `autoCompactWindow` (2.1.296) | as listed | docs `sub-agents` |
| K-wt | `claude -w` (2.1.49), `isolation: worktree` (2.1.50), cleanup sweep, `.worktreeinclude` | as listed | docs `worktrees` |
| K-batch | `/batch` | 2.1.63 | docs `commands` |
| K-hooks | Hook events: SessionStart (resume fields 2.1.251), Stop (2.1.163), StopFailure (2.1.78), PreCompact (block 2.1.105), PreModelSwitch (2.1.251), SessionEnd, Notification | as listed | docs `hooks` |
| K-hooktypes | `prompt` and `agent` hook types | not given | docs `hooks` |
| K-mem | CLAUDE.md layering, `@` imports, `.claude/rules/` with `paths:` | AGENTS.md 2.1.277 | docs `memory` |
| K-auto | Auto memory (machine-local, not in subagents) | 2.1.59 | docs `memory` |
| K-ac | Auto-compaction window near 400K on 1M models | 2.1.334 (rolling out) | changelog, docs `commands` |
| K-ttl | Prompt cache TTL 1 h main / 5 min other; drops to 5 min on usage credits | `promptCacheTtl` 2.1.242 | docs `prompt-caching` |
| K-icomp | Idle compaction (>200k tokens, idle ~1 h) | 2.1.299 (key 2.1.290; fix 2.1.332) | docs `settings-reference` |
| K-usage | `/usage` cache meters, plan breakdown, statusline `prompt_cache` | 2.1.251/2.1.260; 2.1.242/2.1.243 | docs `costs`, `statusline` |
| K-otel | OpenTelemetry spans with cache tokens | 2.1.331 | changelog |
| K-sched | `/loop` (2.1.71), CronCreate (2.1.85), desktop and cloud scheduled tasks | as listed | docs `scheduled-tasks`, `desktop-scheduled-tasks`, `routines` |
| K-stall | Stall handling; supervisor restarts an exited background session | not given | docs `env-vars`, `workflows`, `agent-view` |
| K-mods | Mod `session.state` event, `$.session.messages` | 2.1.333 | changelog (mods pages not read) |
| K-notif | Notifications, OSC 7501 | 2.1.295 | docs `agent-view`, `desktop`, `terminal-config` |

## The full table

| row | name | verdict | catalogue | note |
|---|---|---|---|---|
| 1.1 | Pane spawn funnel | NATIVE-PARTIAL | K-bg, K-desk, K-teams | Native runs many sessions (agent view, Desktop sidebar). Missing: one funnel adding per-seat flags inside one app. Agent view is a research preview, and Desktop has no teams. |
| 1.2 | Housed seats | NATIVE-PARTIAL | K-agentbg, K-sub | A named agent can be the main agent, restored on resume. Missing: its own folder, assembled intake and a fixed seat set. |
| 1.3 | Builder and fresh panes | NATIVE-PARTIAL | K-sub, K-teams, K-bg | Subagents, teammates and background sessions spawn workers. Missing: full interactive seats with a sibling folder. |
| 1.4 | Rooms | NATIVE-PARTIAL | K-teams | One team per session, experimental, not in Desktop, no nesting. Missing: room brief, letter claim. |
| 1.5 | Sandboxed body | UNSETTLED | none | The catalogue has no sandbox entry, and the row is inferred. |
| 1.6 | Session resume | NATIVE-PARTIAL | K-resume | Ours calls native `--resume`. Missing: choosing which session, warm-resume brief. |
| 1.7 | Letters, names, roles, kept | NATIVE-PARTIAL | K-bg (names 2.1.290), K-xmsg | Native names sessions. Missing: persistent letter, role, kept flag. |
| 1.8 | Seat alias | NATIVE-PARTIAL | K-xmsg (`@name`) | Native addresses by name. Missing: mapping case variants and letters to a table. |
| 1.9 | Per-seat model | NATIVE-PARTIAL | K-sub, K-agentbg | Ours already passes native `--model`. Per-agent `model:` would replace the table only if seats became `--agent` seats. |
| 1.10 | Run presets | NATIVE-PARTIAL | K-sub (effort 2.1.292, order) | Native per-agent effort. Limit: `CLAUDE_CODE_EFFORT_LEVEL` overrides every per-agent value. Missing: one role table. |
| 1.11 | Builder no-prompt settings | UNSETTLED | none | `denyInsteadOfPrompting` is not in the catalogue. Ours already rides a native setting. |
| 1.12 | Builder floor launch | UNSETTLED | none | `--disallowedTools` and the skill-listing budget are not in the catalogue. |
| 1.13 | Exit policy and reopen | NATIVE-PARTIAL | K-stall, K-bg | The supervisor restarts a background session that exited (research preview, background only). Missing: board record, reopen-once for fixed seats. |
| 1.14 | Single-instance guard | OURS-ONLY | none | |
| 1.15 | Launcher pull before rebuild | OURS-ONLY | none | |
| 1.16 | Launcher park | OURS-ONLY | none | |
| 1.17 | One launcher at a time | OURS-ONLY | none | |
| 1.18 | Claude update fuse | UNSETTLED | none | The catalogue has no update or version-pin entry. |
| 1.19 | Launch verdict, retire the past | OURS-ONLY | none | |
| 1.20 | The stick | OURS-ONLY | K-auto (machine-local), K-xmsg | Remote Control reaches other machines' sessions but moves no files. The remote-control page was not read. |
| 1.21 | Leave / close route | OURS-ONLY | none | |
| 1.22 | close.js | OURS-ONLY | none | |
| 1.23 | Restart and next-move glow | OURS-ONLY | none | |
| 1.24 | Keep-awake | OURS-ONLY | K-sched | Native scheduled tasks run only while the computer is awake; nothing keeps it awake. |
| 1.25 | Process priority | OURS-ONLY | none | |
| 1.26 | Dream at close, retry | NATIVE-PARTIAL | K-hooks (SessionEnd), K-sched | A SessionEnd hook or a desktop task can fire it. Missing: retrying an interrupted dream at the next launch (native has no catch-up for missed fires). |
| 1.27 | Hook installer | UNSETTLED | none | Plugins are not in the catalogue. |
| 1.28 | Config backup | OURS-ONLY | none | |
| 1.29 | Seeded room | UNSETTLED | none | `/init` and plugins are not in the catalogue. |
| 2.1 | MCP control plane | NATIVE-PARTIAL | K-xmsg, K-teams | Native carries text between sessions. Missing: board, mount attribution, token gating, gates. |
| 2.2 | post_board / read_board | NATIVE-PARTIAL | K-teams | Shared task list (experimental). Missing: an append-only board attributed by connection. |
| 2.3 | chair_inject | NATIVE-PARTIAL | K-xmsg | SendMessage starts a turn in an idle session. Missing: token gate, audit row. |
| 2.4 | call_chair | NATIVE-PARTIAL | K-xmsg | Transport only. Missing: mount gate, no-target property, trailer gate. |
| 2.5 | call_librarian | NATIVE-PARTIAL | K-xmsg | As 2.4, plus the `[pane:X]` label. |
| 2.6 | raise_pull + ask-first gate | NATIVE-PARTIAL | K-hold | The hold prompt gives a human approve or deny with an expiry. Missing: threshold drop and count, card, the 6-per-15-s cap (native has a burst refusal instead). |
| 2.7 | Chair verbs | NATIVE-PARTIAL | K-desk, K-mods, K-json | Desktop reads desktop sessions only; mods read saved sessions. Missing: scrollback of a CLI pane, board phase. |
| 2.8 | Board phase QUIET/OPEN | OURS-ONLY | none | |
| 2.9 | Blind window | OURS-ONLY | none | |
| 2.10 | Address table | OURS-ONLY | K-hold | Native has only a per-receiver accept, hold or refuse switch, not per sender pair. |
| 2.11 | Inbox and delivery queue | NATIVE-PARTIAL | K-xmsg | Native queues up to 50 and starts a turn on idle. Missing: withdrawing a queued message. Native reads mid-turn, between tool calls, not "idle with an empty prompt line". |
| 2.12 | Delivery into a PTY | NATIVE-BETTER | K-xmsg (Windows 2.1.234), K-sock | No screen-scraping or Enter press. On Windows the socket needs an auth line first; settle K-hold first (Watch out 4). |
| 2.13 | Pane readiness detection | CONFLICT | K-hold | Bypass seats (`main.rs:1376`) hold non-bypass senders' messages behind a 5-min dialog. Screen reads were not built for it; the effect is unsettled. Set `crossSessionInbound`. |
| 2.14 | Ready-stamp hook pair | NATIVE-PARTIAL | K-json, K-idle, K-mods, K-hooks | Native idle signals exist. Stop does not fire on interrupt or API error (StopFailure fires instead); ours already handles a stale stamp (`main.rs:12774`). |
| 2.15 | Refusal to an exited seat | UNSETTLED | none | The catalogue does not say what happens to a message sent to an exited session. |
| 2.16 | Return-leg trap | OURS-ONLY | none | |
| 2.17 | One station holds the baton | OURS-ONLY | none | |
| 2.18 | Labelled non-human voices | NATIVE-PARTIAL | K-xmsg | A native message never counts as consent, and slash commands in it do not run. Whether a sender label is shown is not in the catalogue. |
| 2.19 | Channels and breaker | OURS-ONLY | K-xmsg | Native loop throttling is not an envelope, TTL or cost ceiling. |
| 2.20 | Hand-back as file + pointer | OURS-ONLY | K-sub | Native returns the summary into the parent's context; the file and pointer are ours. |
| 2.21 | Packets | OURS-ONLY | none | |
| 2.22 | Live mirror | UNSETTLED | none | The remote-control page was not read, and the row is inferred. |
| 3.1 | NEXT-trailer gate | OURS-ONLY | K-hooks | Native has the hook point only. |
| 3.2 | gates_mode | OURS-ONLY | none | |
| 3.3 | Digest-at-ring gate | OURS-ONLY | none | |
| 3.4 | Map gate | OURS-ONLY | none | |
| 3.5 | Seal gate | OURS-ONLY | none | |
| 3.6 | Private-folder refusal | OURS-ONLY | none | Gates ring content, not file access. |
| 3.7 | SOURCES gate | OURS-ONLY | K-hooks | On a native hook. Not registered on L. |
| 3.8 | Reply slot | OURS-ONLY | K-hooks (Stop block, cap 8) | On a native hook; one block is within the cap. |
| 3.9 | Dispatch gate | OURS-ONLY | K-hooks | On a native hook. |
| 3.10 | Wake gate | OURS-ONLY | K-hooks | On a native hook. |
| 3.11 | Push gate | OURS-ONLY | none | No native secret scan in the catalogue. |
| 3.12 | Delete gate | OURS-ONLY | K-wt | Native worktree removal would bypass it (if switching). |
| 3.13 | Ask-ending sensor | OURS-ONLY | K-hooks | On a native hook. |
| 3.14 | Second reader (off) | NATIVE-PARTIAL | K-hooktypes | An agent or prompt hook runs a judge without the detached worker. The rule is ours. |
| 3.15 | Claim check (off) | NATIVE-PARTIAL | K-hooktypes | As 3.14. |
| 3.16 | Commit gate | OURS-ONLY | none | |
| 3.17 | Cite check | OURS-ONLY | none | |
| 3.18 | Carrier drift | OURS-ONLY | none | |
| 3.19 | Corrections gate | OURS-ONLY | none | |
| 3.20 | Portable-paths ratchet | OURS-ONLY | none | |
| 3.21 | Text census | OURS-ONLY | none | |
| 3.22 | Test tiers | OURS-ONLY | none | |
| 3.23 | Mutation harness | OURS-ONLY | none | |
| 3.24 | js-suite | OURS-ONLY | none | |
| 3.25 | checked:/inferred: labels | OURS-ONLY | none | |
| 3.26 | Pre-registration, sealed guess | OURS-ONLY | none | Plan mode is not in the catalogue. |
| 4.1 | Intake / shell builder | NATIVE-PARTIAL | K-mem | Layering, imports and path rules are native. Missing: byte budget, carried-vs-indexed tiers, stamp. |
| 4.2 | Per-seat intakes | NATIVE-PARTIAL | K-mem, K-sub | A folder CLAUDE.md per seat is native; generating it is ours. |
| 4.3 | Shelf stamp | OURS-ONLY | none | |
| 4.4 | Packet maps at wake | NATIVE-PARTIAL | K-mem | Native loads subfolder CLAUDE.md and path rules when a file is touched, not at wake from a packet. |
| 4.5 | Builder floor (intake) | NATIVE-PARTIAL | K-sub (`omitClaudeMd`) | Subagents only; builders are full sessions. |
| 4.6 | Hand-back index | OURS-ONLY | none | |
| 4.7 | Multi-writer maps | NATIVE-PARTIAL | K-auto, K-sub (`memory`) | Native memory is machine-local and not loaded into subagents. Ours travels in git, per seat. |
| 4.8 | Code maps | OURS-ONLY | none | |
| 4.9 | PreCompact preserve | NATIVE-PARTIAL | K-hooks (PreCompact stdout, <10,000 chars), K-ac | Ours is the native mechanism plus CLAUDE.md "Compact instructions". It fires more often under K-ac. Whether its output stays under 10,000 chars is unsettled. |
| 4.10 | PreCompact checkpoint | OURS-ONLY | K-hooks | On a native hook; it fires more often under K-ac and K-icomp. |
| 4.11 | SessionStart state block | OURS-ONLY | K-hooks | On a native hook. |
| 4.12 | SessionStart digest | OURS-ONLY | K-hooks | On a native hook. |
| 4.13 | SessionStart body line | OURS-ONLY | K-hooks (resume fields 2.1.251) | Native gives the gap and the cache state on resume only; shelf age and origin lag are ours. |
| 4.14 | SessionStart ambient | OURS-ONLY | none | |
| 4.15 | SessionEnd digest | OURS-ONLY | K-hooks | On a native hook. |
| 4.16 | Pulse line | OURS-ONLY | K-usage (statusline) | The native status line is shown to the human, not to the model. |
| 4.17 | Ask surface | OURS-ONLY | none | |
| 4.18 | Findings return | OURS-ONLY | none | |
| 4.19 | Librarian cite resolver | OURS-ONLY | none | |
| 4.20 | Scribe and curator | NATIVE-PARTIAL | K-auto | Native writes topic memory. Missing: distilling atoms across seats, curating them into documents. |
| 4.21 | Curated resonance | OURS-ONLY | none | |
| 4.22 | Briefs per build | OURS-ONLY | K-auto | Native memory does not travel between machines. |
| 4.23 | Dated notes and journals | OURS-ONLY | K-auto | Append-only, dated, in the repo; native memory is a machine-local topic store. |
| 4.24 | Memory sweep | OURS-ONLY | none | |
| 4.25 | State set sync | OURS-ONLY | none | |
| 4.26 | Ledger union | OURS-ONLY | none | |
| 4.27 | Lineage rip | OURS-ONLY | none | |
| 4.28 | room-reader agent | NATIVE-BETTER | K-sub (`omitClaudeMd` 2.1.271) | Already a native subagent. |
| 5.1 | Worktree per pane | NATIVE-PARTIAL | K-wt | `-w` gives a separate index and blocks the main checkout. Caveats: worktrees sit inside the checkout; `isolation` bases on the default branch unless `baseRef: head`; on Windows only the cwd check applies to PowerShell; native removal bypasses the delete gate. |
| 5.2 | Commit by named paths | OURS-ONLY | none | |
| 5.3 | Disjoint file ownership | OURS-ONLY | none | |
| 5.4 | Landing pane | OURS-ONLY | none | |
| 5.5 | Landing train | OURS-ONLY | K-batch | `/batch` opens one PR per unit; it is not a merge train. |
| 5.6 | Heavy-run lock | OURS-ONLY | none | |
| 5.7 | Worktree sweep | NATIVE-PARTIAL | K-wt | The native sweep removes only worktrees Claude made. |
| 5.8 | Leftovers census | OURS-ONLY | none | |
| 5.9 | Scratch folders | UNSETTLED | none | The scratchpad directory is not in the catalogue. |
| 5.10 | Janitor | NATIVE-PARTIAL | K-wt (`cleanupPeriodDays`) | Native cleans only its own worktrees and sessions. L sets 3650 days (`settings.json:2`). |
| 5.11 | Leave the machine as found | OURS-ONLY | none | |
| 5.12 | Dev → consumer port | UNSETTLED | none | Plugins and marketplaces are not in the catalogue. |
| 6.1 | Keep-warm visits | CONFLICT | K-icomp, K-ttl | Idle compaction compacts any seat keep-warm skips; on usage credits the TTL is 5 min, so the ping buys nothing. Choose `idleCompaction` off or retire keep-warm. |
| 6.2 | Visit as a letter | OURS-ONLY | none | Rides on 6.1. |
| 6.3 | Compact warm seats | NATIVE-BETTER | K-icomp | Automatic, with a configurable threshold. Caveat: it runs on a timer while he is away, and it pulls against 6.1. |
| 6.4 | Cut at hand-back | CONFLICT | K-ac | Native compaction near 400K can now fire mid-task, before the hand-back cut. Set a builder window, or accept. |
| 6.5 | Per-turn cost | NATIVE-PARTIAL | K-usage | Per conversation, this machine. Missing: USD per turn across all seats. |
| 6.6 | Usage ledger | NATIVE-PARTIAL | K-usage, K-otel | The breakdown attributes to skills, subagents and MCP, not to seats. OTel cache spans could feed the ledger. |
| 6.7 | Model-switch note | NATIVE-PARTIAL | K-hooks (PreModelSwitch 2.1.251), K-ttl | `/model` already asks first while the cache is warm. Ours adds the token figure. |
| 6.8 | Agent first-call cost | OURS-ONLY | none | |
| 6.9 | Cold-start reload rule | CONFLICT | K-ac | The ~400K default contradicts "don't compact below ~850k". Set the window per seat. Whether the rollout has reached L is unsettled. |
| 7.1 | Ambient board digest | NATIVE-PARTIAL | K-json, K-bg (row summaries, billed) | Background sessions only. Missing: injection into each prompt, files in hand. |
| 7.2 | Transcript tailer to board | OURS-ONLY | none | |
| 7.3 | PTY capture | OURS-ONLY | none | Its job shrinks if 2.12 moves to native. |
| 7.4 | Chain status | OURS-ONLY | none | |
| 7.5 | Lap rows | OURS-ONLY | K-teams | The task list is experimental and has no falsifier scoring. |
| 7.6 | Baton wake | NATIVE-PARTIAL | K-idle | One idle notice, same machine. Missing: finding a baton handed to a seat that was never told. |
| 7.7 | Pane status | NATIVE-PARTIAL | K-json | Background sessions only. Whether the app's seats are listed is unsettled. |
| 7.8 | Transcript watch | OURS-ONLY | none | |
| 7.9 | Dream watch | OURS-ONLY | none | |
| 7.10 | Ferry watch | OURS-ONLY | none | |
| 7.11 | Sourced-stop sensor | OURS-ONLY | K-hooks | On a native hook. |
| 7.12 | Stall traces | OURS-ONLY | none | |
| 7.13 | Head watch / replay check | OURS-ONLY | none | |
| 7.14 | Open items | OURS-ONLY | none | TodoWrite is not in the catalogue. |
| 7.15 | What's live | OURS-ONLY | none | |
| 7.16 | Trip check | OURS-ONLY | none | |
| 7.17 | L2/L3 overseers (off) | NATIVE-PARTIAL | K-hooktypes | As 3.14. |
| 7.18 | Tether gauge | OURS-ONLY | none | |
| 8.1 | Scoring instruments | OURS-ONLY | none | |
| 8.2 | Mistake bench | OURS-ONLY | none | |
| 8.3 | Second vantage | NATIVE-PARTIAL | K-sched | `/loop`, cron and desktop tasks fire on a clock. The blind reader is ours. The row is inferred. |
| 8.4 | Jev (retired) | OURS-ONLY | none | Its hook is still registered on L. |
| 8.5 | Release chime | OURS-ONLY | K-notif | No native notification type covers "pushed to main". |
| 8.6 | Listening tab | OURS-ONLY | none | |
| 8.7 | Dyad spot pair | OURS-ONLY | none | |
| 8.8 | Committee form | NATIVE-PARTIAL | K-teams | Team creation is experimental. The row is inferred. |
| 8.9 | T-180 Rebuilder | OURS-ONLY | none | |
| 8.10 | Loop practices | OURS-ONLY | K-teams | The native lead is fixed and there is no middle seat; the protocol is ours. |
