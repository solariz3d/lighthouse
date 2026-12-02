# What OpenAI's Codex does for the problems we solve ourselves (2026-12-02)

Read-only research, to learn from and not to switch to. The problems are the NATIVE-PARTIAL and OURS-ONLY rows and the
sections 3 ("Partly there") and 4 ("Ours alone") of `research/room_vs_native_match_2026-12-02.md`, cited here as "row N.N".
Sources are OpenAI's official Codex docs, changelog and GitHub repository, read on 2026-12-02. Versions: Codex CLI **0.173.0**
(latest stable, 2026-12-02), 0.172.0 (2026-11-24), 0.171.0 (2026-11-20); Codex app 26.1120 (2026-11-23).
Note: `developers.openai.com/codex` now redirects (308) to `learn.chatgpt.com/docs`; the pages were read at
`learn.chatgpt.com/codex/...`. Each page was read through a fetch tool that summarises, so a quoted phrase is the tool's quote
of the page. Nothing was run, nothing was installed, and no search named this project or anyone in it.

---

## Worth taking (ranked by likely value)

1. **Mark items that must survive compaction word for word, and keep them outside the summary's budget.** Codex 0.173 keeps
   "explicitly pinned history" outside the carry-over budget. It also takes the compaction prompt from a file, and can set the
   threshold to count only growth after the carried part. Rows 4.9, 4.10, 6.4, 6.9. Why better: we ask the summariser to carry
   the room side, and the record shows it drops it first. Pinning does not rely on the summariser at all.
   https://github.com/openai/codex/releases, https://learn.chatgpt.com/docs/config-file/config-reference
2. **Take a snapshot before deleting a worktree, keep a fixed number of them, and never delete one a live or pinned chat is
   using.** Codex keeps the 15 most recent and snapshots each one before deleting it, so it can be restored. Rows 5.7, 5.10,
   3.12. Why better: today a sweep deletes outright, with a delete gate in front of it. A snapshot means a wrong delete can be
   undone. https://learn.chatgpt.com/codex/environments/git-worktrees
3. **Command rules that test themselves.** Each rule is allow, prompt or forbidden, and the strictest match wins. Chained
   commands are checked piece by piece. Each rule carries `match` and `not_match` examples that are checked when the rules
   load. Rows 3.11, 3.12, 3.20. Why better: our push and delete gates are code. Rules that carry examples catch a broken rule
   at load time, before it waves a real command through. https://learn.chatgpt.com/codex/rules
4. **A hook that crashes blocks the action instead of letting it through, and a changed hook does not run until someone
   approves it again.** `onFailure: block` on PreToolUse hooks arrived in 0.173. Changed hooks are "skipped until re-trusted".
   Rows 3.1 to 3.13, 1.27, 3.18. Why better: a gate that errors open is a silent gap, and a hook edited by mistake goes live
   unseen. https://github.com/openai/codex/releases (0.173.0), https://learn.chatgpt.com/codex/hooks
5. **A brake on repeated refusals.** After 3 refusals in a row, or 10 in the last 50, Codex's approval reviewer stops the turn.
   The agent is told not to work around a refusal: it continues "only with a materially safer alternative", or stops and asks.
   Rows 2.19, 3.2, 3.14. Why better: our gates refuse one ring at a time, and nothing counts a seat hitting the same wall over
   and over. https://learn.chatgpt.com/codex/sandboxing/auto-review
6. **Hook output that is too long goes to a file, and the model sees a preview and the path.** Codex caps injected context at
   2,500 tokens by default and writes anything longer to disk. Rows 4.9, 4.11 to 4.13, 2.20. Why better: whether our
   PreCompact output stays under Claude Code's 10,000-character limit is unsettled. Spilling to a file is the hand-back's own
   file-plus-pointer rule, applied to hooks. https://learn.chatgpt.com/codex/hooks
7. **Reviewer findings carry a severity, and only the top two levels are posted.** In GitHub review, Codex posts only P0 and
   P1 findings. Each changed file follows the review rules in the instructions file nearest to it, and a team can raise or
   lower a category's severity. Rows 3.14, 5.4, 4.4. Why better: a second reader that reports everything gets skimmed, and a
   threshold keeps its findings read.
   https://developers.openai.com/codex/integrations/github
8. **A goal with a token budget that pauses itself when it needs a decision.** `/goal` makes the goal text both the first
   prompt and the test for done. `goals.max_goal_token_budget` caps the spend. A goal pauses on its own when it needs a
   decision, and the human can pause, resume, edit or clear it. Rows 2.21, 2.19, 7.4. Why better: a packet has a test tier and
   a next station but no spending cap. https://learn.chatgpt.com/codex/long-running-work,
   https://learn.chatgpt.com/docs/config-file/config-reference
9. **A hand-back checked against a schema.** `codex exec --output-schema` forces the final answer to fit a JSON Schema, and
   `-o <path>` writes it to a file. Rows 2.20, 3.1, 3.25. Why better: the trailer gate checks one line with a pattern. A
   schema could check the whole header (NEXT, checked or inferred, the files), the same way every time.
   https://learn.chatgpt.com/codex/non-interactive-mode
10. **A turn that was interrupted says so.** Codex has an `Interrupt` hook event and, with `agents.interrupt_message`, records
    a note the model can see when a turn is cut off. 0.172 keeps a child agent's queued replies when the parent is
    interrupted. Rows 2.14, 7.6. Why it matters: Claude Code's Stop hook does not fire on an interrupt, so we cannot copy this
    directly. It shows the gap is worth a stamp of its own ("interrupted", not just "stale").
    https://learn.chatgpt.com/codex/hooks, https://learn.chatgpt.com/docs/config-file/config-reference
11. **Serve sessions from one host instead of moving files between machines.** Codex can run a remote app server that a
    terminal attaches to with `--remote`, and `codex agents --remote <URL>` opens a command center on a shared server.
    Handoff moves "the chat and Git state" between a local machine and an SSH host. Rows 1.20, 4.25, 4.26. Why it might be
    better: it removes the ferry, but it is a change of architecture and needs both machines online, so it is the lowest of
    these. https://learn.chatgpt.com/codex/remote-connections, https://learn.chatgpt.com/docs/cli/reference

## We already do it (or go further)

- **A shared board with posts attributed by connection (rows 2.1, 2.2).** Codex merged an "agent message board" MCP server on
  2026-11-02 (PR #58904). Child agents post and the parent reads, and attribution is checked against registered membership.
  We also have board phases, a blind window and an address table. https://github.com/openai/codex/pull/58904
- **Wait for every output, then collate.** A Codex parent "waits until all requested results are available, then returns a
  consolidated response", which is our wait-for-all-outputs rule. https://learn.chatgpt.com/codex/agent-configuration/subagents
- **The builder does not land its own work (rows 5.4, 5.5).** Codex's CI pattern has a read-only job produce a patch and a
  separate job open the pull request. We also have a landing train and a heavy-run lock, and Codex has neither: its review
  "doesn't gate merging". https://learn.chatgpt.com/codex/non-interactive-mode, https://learn.chatgpt.com/codex/code-review
- **Several blind attempts at one problem.** `codex cloud exec --attempts` runs up to N attempts in the cloud. Ours are blind
  attempts plus a guess sealed before the results. https://learn.chatgpt.com/docs/cli/reference
- **A model and effort per seat (rows 1.2, 1.9, 1.10).** Codex agents are TOML files, resolved in the order spawn value, then
  `[agents]` default, then the parent's value. Our role table does the same job.
  https://learn.chatgpt.com/codex/agent-configuration/subagents
- **Keep the machine awake (row 1.24).** Codex `features.prevent_idle_sleep` is experimental, off by default, and works only
  while a turn is running. Ours goes further. https://learn.chatgpt.com/docs/config-file/config-reference
- **Tiered intake and the built-from stamp (rows 4.1, 4.3).** Codex reads AGENTS.md files from the root down to the current
  folder, once at startup, and stops adding files at 32 KiB. It has no carried-versus-indexed tiers and no stamp.
  https://learn.chatgpt.com/codex/agent-configuration/agents-md
- **Hooks around compaction (rows 4.9, 4.10).** Codex has PreCompact, PostCompact, and SessionStart with `source: "compact"`,
  which is the shape we already run on Claude Code's hooks. https://learn.chatgpt.com/codex/hooks
- **Moving the room between machines in git (rows 1.20, 4.22, 4.23).** Codex memories are generated files on one machine, and
  the docs advise against editing them by hand. Ours are dated, append-only and in the repo.
  https://learn.chatgpt.com/docs/customization/memories?surface=cli
- **Stall traces, launch checks, the cite and claim checks, and scoring (rows 7.12, 1.15 to 1.19, 3.17 to 3.25, 8.1).**
  Codex has timeouts, reconnects and "graceful suspension and recovery for agent trees" (0.171), but nothing that traces a
  stall to its cause or scores a seat. https://github.com/openai/codex/releases

## Not applicable

Cloud VMs and environments, the mobile app and pets, `@codex` on GitHub, credit pricing (cached input costs about 10 to 20
times less than input, and there is no cache-write charge), plugins, enterprise and Bedrock hosting, and computer use. Codex's
judge hooks (`prompt` and `agent` types) are "parsed but skipped", so Claude Code is ahead there (rows 3.14, 3.15, 7.17).

## Could not read or settle

- **The message board:** I found no doc page for it and no maturity label, so whether it is switched on or behind a flag is
  unknown. 0.172's "board evidence for synchronous approvals" may refer to it; unsettled.
- **Auto-review timeouts:** the docs say "a timeout alone is not proof that the action is unsafe". Whether a timed-out action
  goes ahead or is blocked is not stated.
- **Scheduled tasks:** what happens to a run missed while the machine was off is not documented.
- **Default limits:** the default for `agents.max_concurrent_threads_per_session`, and any limit on subagent nesting depth, are
  not documented.
- **Maturity labels:** the feature-maturity page defines the five levels but assigns none to subagents, hooks, goals, rules or
  remote connections. A translated rules page calls rules experimental, and the CLI reference marks `codex cloud`,
  `codex app-server` and `execpolicy` as experimental or preview.
- **Best-of-N:** only the `--attempts` flag is official. The details (1 to 4 attempts, `codex cloud diff --attempt`) come from
  third-party guides and were not used.
- **Unread:** `github.com/openai/codex/blob/main/docs/agents_md.md` returned 503. The changelog's last 20,594 characters
  (before 0.168) were not read.
- **Not checked against Claude Code:** I did not check whether Claude Code has these ideas natively outside the catalogue the
  match used (for example a PostCompact hook or a compaction prompt file). Check before building.

---

## Details by problem area

### A. Several agents: coordination, hand-back, who may speak to whom (rows 2.3 to 2.5, 2.10, 2.11, 2.16, 2.17, 2.20)
- **Subagents** are on by default. There are built-in `default`, `worker` and `explorer` agents, plus custom TOML agents in
  `~/.codex/agents/` or `.codex/agents/`. Codex handles spawning, routing follow-ups, waiting and closing. Subagents "return
  summaries to the main chat", and the docs describe no hand-back by file. `/subagents` in the CLI switches between threads.
  https://learn.chatgpt.com/codex/agent-configuration/subagents
- **Approvals from background threads:** an approval request from an inactive thread shows which thread it came from. In a
  non-interactive run, "an action that needs new approval fails" and the error goes back to the parent. (Same page.)
- **The message board, PR #58904 (merged 2026-11-02):** a standalone HTTP MCP server backed by SQLite. Callers need bearer
  authentication, and their thread and session IDs must match "persisted agent membership". A test covers a child posting and
  a restarted parent reading. https://github.com/openai/codex/pull/58904
- **Queueing a message:** `codex queue` sends a message to an existing session by UUID or exact name, and `--resume` loads the
  session if it is not running. There is no address table and no baton. https://learn.chatgpt.com/docs/cli/reference
- **Changelog:** 0.172 keeps a child agent's queued replies when the parent turn is interrupted. 0.171 adds suspension and
  recovery of agent trees and shows subagent transcripts in the TUI. 0.173 adds OpenTelemetry tracing of subagent lifecycles.
  https://github.com/openai/codex/releases
- *For us:* transport and orchestration are native in Codex. Rules about who may speak to whom, the baton, and the hand-back
  owed back are not, as on Claude Code.

### B. Keeping parallel work apart (rows 5.1, 5.7, 5.10, 1.5)
- **Worktrees** live in `$CODEX_HOME/worktrees` (outside the repo, and changeable). They start from a chosen branch in detached
  HEAD and carry its uncommitted changes. `.worktreeinclude` copies files that git ignores. Codex keeps the 15 most recent,
  never deletes one tied to a pinned or running chat, and "saves a snapshot of the work" before deleting. Handoff moves a chat
  between the local checkout and a worktree. https://learn.chatgpt.com/codex/environments/git-worktrees
- **The sandbox** has three modes: read-only, workspace-write and danger-full-access. It uses Seatbelt on macOS, the native
  Windows sandbox in PowerShell, and bubblewrap on Linux and WSL2. `writable_roots` add folders, and no paths are listed as
  specially protected. https://learn.chatgpt.com/codex/sandboxing
- **Concurrency:** chats can run at the same time, "but two chats should not change the same files"; the docs leave that to
  the user. https://learn.chatgpt.com/codex/long-running-work

### C. Gates, approvals and review before merge (rows 3.1 to 3.16, 2.6, 5.4 to 5.6)
- **Hooks:** the events are PreToolUse, PermissionRequest, PostToolUse, PreCompact, PostCompact, UserPromptSubmit,
  SubagentStart, SubagentStop, Stop, PreModelRequest, PostModelRequest, Interrupt, SessionStart and SessionEnd. In
  PermissionRequest "any deny wins". Stop with `block` turns the reason into a new prompt. Hooks need to be trusted, and a
  changed hook is skipped until it is trusted again. `allow_managed_hooks_only` exists. Up to eight background hooks run at
  once. https://learn.chatgpt.com/codex/hooks. 0.173: a failed synchronous PreToolUse hook can block the tool.
  https://github.com/openai/codex/releases
- **Rules (execpolicy):** `prefix_rule` with allow, prompt or forbidden, where the strictest match wins. Chained commands are
  split and checked piece by piece. `match` and `not_match` examples are checked when the rules load, and
  `codex execpolicy check` tests a command. Project rules load only in a trusted project. https://learn.chatgpt.com/codex/rules
- **Auto-review (also called "Guardian"):** a separate reviewer agent sees a compact transcript and the exact action. It is
  built to block sending secrets, hunting for credentials, broad weakening of security and destructive actions. The turn stops
  after 3 refusals in a row or 10 in 50, and `/approve` allows one retry, which is reviewed again. The docs call it "not a
  deterministic security guarantee". https://learn.chatgpt.com/codex/sandboxing/auto-review
- **Code review:** `/review` and `codex review` review a base branch, uncommitted changes or a commit "without changing your
  working tree". On GitHub only P0 and P1 findings are posted, and each file follows the nearest AGENTS.md "Review
  guidelines". Review "doesn't gate merging". https://learn.chatgpt.com/codex/code-review,
  https://developers.openai.com/codex/integrations/github
- **Git safety in exec:** `codex exec` refuses to run outside a git repository by default "to prevent destructive changes".
  https://learn.chatgpt.com/codex/non-interactive-mode

### D. Instruction and memory files, and how they load (rows 4.1 to 4.8, 4.20 to 4.24)
- **AGENTS.md** is read once at startup and not reloaded later. It takes the first non-empty global file
  (`AGENTS.override.md` or `AGENTS.md`), then one file per folder from the root down to the current folder, joined so the
  nearest file comes last and wins. Fallback filenames can be set. Files stop being added at `project_doc_max_bytes`
  (32 KiB). To check what loaded, ask Codex to "Summarize the current instructions" or read the log.
  https://learn.chatgpt.com/codex/agent-configuration/agents-md
- **Memories** are off by default. Codex extracts them from finished chats and consolidates them in the background, waiting
  until a chat has been idle, and stores them under `$CODEX_HOME/memories_v2/` on one machine. `/memories` controls each chat,
  and `disable_on_external_context` keeps chats that used outside tools out of them. The docs say to use AGENTS.md for rules
  that must always apply. https://learn.chatgpt.com/docs/customization/memories?surface=cli

### E. Compaction, cost and caching (rows 6.1 to 6.9)
- **Compaction settings:** `model_auto_compact_token_limit` sets the threshold. `model_auto_compact_token_limit_scope` is
  either `total` or `body_after_prefix`, which counts only growth after the carried part. The compaction prompt can be set
  inline with `compact_prompt` or from a file with `experimental_compact_prompt_file`.
  https://learn.chatgpt.com/docs/config-file/config-reference
- **Changelog:** 0.173 keeps pinned history outside the carry-over budget, and 0.171 keeps active additional context across
  compaction. https://github.com/openai/codex/releases
- **Cost:** 0.171 shows token use, context use, thread cost and rate limits in the status line. 0.173 adds native USD to the
  turn-cost telemetry. https://github.com/openai/codex/releases. Cached input costs about 10 to 20 times less than input, there
  is no cache-write charge, and the docs give no keep-warm advice. https://learn.chatgpt.com/codex/pricing

### F. Long-running and scheduled work, and stuck agents (rows 7.x, 8.3, 1.13, 1.24, 1.26)
- **Goals:** `/goal` sets a goal that can be paused, resumed, edited or cleared. It continues automatically, has a token
  budget, and pauses itself when it needs a decision. It "keeps the same sandbox and approval policy". On a Mac a setting
  prevents sleep while it runs. https://learn.chatgpt.com/codex/long-running-work
- **Scheduled tasks:** they run on a schedule or, on the web, on Gmail, Slack or GitHub events. A local task needs the computer
  on and the app running, and can run in a background worktree. The "Scheduled view acts as your inbox", with an unread
  marker. What happens to missed runs is not documented. https://learn.chatgpt.com/codex/automations
- **Monitoring:** the desktop shows four statuses: Running, Needs input, Ready and Blocked. A `notify` program receives a JSON
  payload when a turn completes. https://learn.chatgpt.com/codex/notifications,
  https://learn.chatgpt.com/docs/config-file/config-reference. The app server streams `turn/started`, `item/*` and
  `turn/completed` with a final status, so a client never reads the screen. https://learn.chatgpt.com/codex/app-server
- **Stuck agents:** a stream idle timeout (300,000 ms by default) and limited reconnect attempts after repeated disconnects
  (0.171). No stall diagnosis was found. https://learn.chatgpt.com/docs/config-file/config-reference,
  https://github.com/openai/codex/releases

### G. Moving work between machines and surfaces (rows 1.20, 4.25, 4.26)
- **Remote connections:** SSH hosts run commands and files on the remote machine. Handoff "transfers the chat and Git state"
  and interrupts a running response first. A phone pairs with a desktop host that must be awake. The docs do not say whether
  memories move. https://learn.chatgpt.com/codex/remote-connections
- **CLI:** `codex app-server --listen ws://...` with `codex --remote` (the docs warn that non-loopback listeners currently
  accept unauthenticated connections by default), `codex agents --remote <URL>`, `codex exec --remote` (0.171), and
  `codex apply` to bring a cloud task's diff into the local checkout. https://learn.chatgpt.com/codex/app-server,
  https://learn.chatgpt.com/docs/cli/reference, https://github.com/openai/codex/releases
- **Cloud tasks** keep running while the computer sleeps, and a task's VM state can be recovered for 7 days.
  https://learn.chatgpt.com/codex/environments/cloud-environments
