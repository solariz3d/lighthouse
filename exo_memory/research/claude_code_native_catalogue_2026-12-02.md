# What Claude Code does natively for running several sessions and agents together (2026-12-02)

A catalogue of the built-in side only, for comparison with a home-built multi-session system (listed separately by
another seat). Each entry: what it does, one limit, the version it arrived in where known, and the source. It extends
`research/claude_code_features_for_consonance_2026-11-21.md` (changelog read to 2.1.330); that note is not repeated
except where an entry needs it.

## How this was read (re-run any line to check it)

- **Installed version:** `claude --version` returned `2.1.334 (Claude Code)` on 2026-12-02.
- **Changelog:** `curl -s https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md` (1,500,021 bytes).
  The newest version in it is **2.1.334**. The four versions after 2.1.330 (2.1.331 to 2.1.334, lines 3-850 of the file)
  were filtered two ways: every `Added`/`New` line, then every other line matching
  `session|agent|worktree|hook|compact|cache|memory|CLAUDE.md|mcp|schedul|loop|cron|notif|idle|subagent|background|batch|workflow|desktop|usage|stall|monitor|channel`,
  leaving out gateway, self-hosted runner, VS Code, web and mod-API lines. A feature announced only in a line the filter
  dropped could be missed.
- **Arrival versions** come from the 2026-11-21 note, from the version notes in the docs pages, or from the first
  changelog line that names the feature (`awk` over `## <version>` headers). Where the first mention found is a fix
  rather than the introduction, the entry says "arrival not found".
- **Docs:** raw markdown from `https://code.claude.com/docs/en/<page>.md` for: `agents`, `agent-view`, `desktop`,
  `sub-agents`, `hooks`, `hooks-guide`, `memory`, `settings`, `settings-reference`, `common-workflows`, `costs`,
  `prompt-caching`, `mcp`, `channels`, `channels-reference`, `agent-teams`, `cross-session-messaging`, `workflows`,
  `worktrees`, `scheduled-tasks`, `desktop-scheduled-tasks`, `routines`, `goal`, `sessions`, `statusline`,
  `model-config`, `context-window`, `remote-control`, `commands`, `env-vars`, `terminal-config`, `tools-reference`,
  `interactive-mode`, `cli-reference`. Page list from `https://code.claude.com/docs/llms.txt`. All returned HTTP 200;
  `/docs/en/background-sessions.md` does not exist (404; background sessions live on the agent-view page). The large
  pages (desktop, hooks, mcp, agent-view, sub-agents) were read by section, not whole.
- Marks: every line below is **[read]** from the source named, unless marked **[inferred]**.

## The map in one table (from `/docs/en/agents`)

| Native way | Who coordinates | Where it runs | Status |
| :- | :- | :- | :- |
| Subagents | Claude, inside one session | local | GA |
| Agent view / background sessions | you dispatch each one | local, under a supervisor | research preview |
| Agent teams | a lead session | local | experimental, off by default |
| Dynamic workflows | a JavaScript script | local, in the background | paid plans; on Pro, a `/config` switch |
| Projects | Claude, from one conversation | cloud (or local via Remote Control) | public beta |

Plus three supports that are not ways to run agents: worktrees, cross-session messaging, and `/batch`.

## 1. Lifecycle: starting, holding and stopping sessions

- **Parallel sessions in the desktop app.** The Code tab's sidebar holds many sessions; `Ctrl+N` starts one,
  `Ctrl+Tab` switches, Alt+click opens a second side by side, Ctrl+click opens one in its own window. Limit: the CLI
  equivalent is just separate terminals ("Multiple sessions: CLI = Separate terminals, Desktop = Sidebar tabs"), and
  Desktop has no scripting (`--print`, SDK) and no agent teams. Version: Desktop app versioning (pane layout needs
  Desktop v1.2581.0+; "open in split view" by Claude needs v8.23656.0+). Source: `/docs/en/desktop` ("Work in parallel
  with sessions", "Feature comparison", "What's not available in Desktop").
- **Desktop "Work across sessions".** Claude in one Code-tab session can list the others, read what each did, message
  them, rename or archive them. Limit: it sees only sessions the desktop app runs itself (local, SSH, WSL), never CLI
  or VS Code sessions, even in worktrees of the same project. Source: `/docs/en/desktop` ("Work across sessions").
- **Background sessions and agent view** (`claude agents`; `claude --bg "<prompt>"`, `/background`, `/fork`). Each
  background session is its own Claude Code process under a **supervisor** that survives closing the terminal and
  sleep; `claude attach|logs|stop|respawn|rm <id|name>`, `claude daemon status|logs|stop`. Limit: research preview;
  sessions stop on machine shutdown; a finished/waiting session left unattached about an hour has its process stopped
  (pin with `Ctrl+T` to keep it); if the supervisor dies, sessions stop within about a minute unless `claude agents`
  is run again. Version: agent view 2.1.139; `attach/logs/stop/respawn/rm` 2.1.251; names accepted 2.1.290.
  Source: `/docs/en/agent-view` ("Manage sessions from the shell", "The supervisor process", "Limitations").
- **Session state for scripts:** `claude agents --json [--all] [--cwd]` gives per session `state`
  (`working|blocked|done|failed|stopped`), `status` (`busy|waiting|idle`) and `waitingFor` (`permission prompt`,
  `input needed`, `sandbox request`, ...). It is named "the supported way to read session state from outside Claude
  Code ... from a status bar, a scheduler, or another Claude session that supervises background work". Limit: it is a
  poll, not a push; the files under `~/.claude/jobs/<id>/` are "not a stable interface". Version: `--json` 2.1.145.
  Source: `/docs/en/agent-view` ("Read session state from a script").
- **Row summaries in agent view.** A Haiku-class model writes each row's one-line status at each turn end and every few
  minutes in a long turn. Limit: each summary is a billed request. Source: `/docs/en/agent-view` ("Cost of row
  summaries").
- **`--agent <name>` with `--bg`.** A background session can run a custom subagent as its main agent, restored on
  resume. Limit: an unknown name still reports "backgrounded" but the session exits at once. Source: `/docs/en/agent-view`.
- **Resume, fork, branch.** `--resume <id> --bg` continues a session in the background (in place since 2.1.257, else a
  copy with a `note:`); `--fork-session`, `/branch`, `/fork` (copy into a new background session). Limit: `--bg` with
  `--continue` or a named `--resume` always makes a copy. Source: `/docs/en/agent-view`, `/docs/en/cli-reference`.
- **`/goal <condition>`**: after each turn a model checks the condition and starts another turn if unmet. Limit: idle
  check-ins while background work holds the goal are capped at three per goal between prompts (uncapped before
  2.1.246), and each sends the full context. Version: 2.1.139. Source: `/docs/en/goal`, `/docs/en/costs`.
- **Projects** (claude.ai/code or the desktop app): one conversation in which Claude starts parallel "threads" and shows
  which need you. Limit: cloud by default; public beta. Source: `/docs/en/agents`.
- **Agent view background shell jobs**: `claude --bg --exec 'pytest -x'` runs a command as a row, no model. Limit:
  output is in memory only and the row is cleaned up about five minutes after exit. Source: `/docs/en/agent-view`.
- New since 2.1.330 [read, changelog]: 2.1.334 fixed "an agents view row going back to needs input" and "a background
  session's status being undone by a `/clear` or `/cd`"; 2.1.333 fixed "idle background sessions woken by a finished
  task never being retired, which left their processes running for days" and background sessions failing after
  `/background` when `--model default` resolved to a model the account lacks.

## 2. Messaging between sessions

- **Cross-session messaging** (`ListAgents`, `SendMessage`, `/list-agents` alias `/peers`, `@name` mentions). Claude in
  one session sends plain text to another local session (Unix socket; named pipe on Windows), or through Remote
  Control to cloud and other-machine sessions. A message arriving at an idle session starts a turn; mid-turn it is
  read between tool calls. Limits: plain text only, about 1M characters cap, burst refusal, at most 50 queued, loops
  throttled but "two sessions that answer each other slowly enough not to be throttled can exchange thousands of
  messages" and each delivered message costs a full-context turn; a message never counts as consent and slash
  commands in it do not run. Version: 2.1.224 macOS/Linux, **2.1.234 native Windows**; `@` mentions 2.1.232.
  Source: `/docs/en/cross-session-messaging`.
- **Inbound controls:** `crossSessionInbound` = `accept|hold|refuse`; with nothing set, a bypass-permissions session
  **holds** messages from non-bypass senders for approval, and vice versa. `dialogExpiry` (default 5 minutes; `"never"`)
  drops unanswered holds; at most 100 held. Limit: a Desktop or VS Code session cannot show the approval dialog, so a
  held message just waits to the deadline. Version: 2.1.224, `/config` row 2.1.232; "Always deliver" in the hold prompt
  **2.1.332**; a notice when a held message expires unanswered **2.1.333**. Source: `/docs/en/cross-session-messaging`,
  changelog.
- **`notify_when_idle`**: one session asks another (same machine) for a single notice when it next goes idle or exits;
  no tokens spent in the watched session. Limit: main conversation only, same machine only, dropped after 12 hours.
  Version: 2.1.236. Source: `/docs/en/cross-session-messaging`.
- **The inbox socket for scripts and hooks:** `CLAUDE_CODE_MESSAGING_SOCKET` and `CLAUDE_CODE_MESSAGING_TOKEN` are
  exported to hooks (before `SessionStart`) and Bash; a script can post into its own session. Limit: on native
  Windows the first line must be `{"type":"auth","token":...}` or nothing is delivered; the connection closes if no
  full line arrives within 30 seconds; `--bare` sessions bind no socket. Source: `/docs/en/cross-session-messaging`.
- **`-p` workers can receive:** a `claude -p` session binds an inbox; set `crossSessionInbound: accept` in its
  `--settings` to take messages unattended. Source: same page.
- **Agent teams messaging:** teammates message each other and the lead directly and share a task list. Limit:
  experimental (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`); no resume of in-process teammates; one team per session; no
  nested teams; lead fixed; not in Desktop. Version: 2.1.32. Source: `/docs/en/agent-teams` ("Limitations").
  2.1.333 fixed "agent team inboxes that can't be read or written: messages being lost during a write, and a teammate
  repeating turns without end".
- **Subagents by name:** a named subagent can be messaged or resumed after it finishes; subagents with `SendMessage`
  get a sibling roster. Limit: names come only with agent teams enabled. Source: `/docs/en/sub-agents`.
- **Channels** (`--channels`): an MCP server declaring `claude/channel` pushes events into an open session; can be
  two-way. Limit: research preview; needs claude.ai or Console API-key auth (not Bedrock/Vertex/Foundry); events
  arrive only while the session is open; on the v2 MCP runtime a server that negotiates revision 2026-07-28 is not
  registered as a channel (`MCP_PROTOCOL_NEGOTIATION=legacy`). Version: 2.1.80. Source: `/docs/en/channels`,
  `/docs/en/mcp` ("Push messages with channels").

## 3. Isolation and parallel work

- **Subagents.** Fresh context, return one summary; by default spawned in the background from the main conversation.
  Frontmatter: `model`, `effort`, `isolation: worktree`, `omitClaudeMd`, `autoCompactWindow`, `memory`, `background`,
  `maxTurns`, `skills`, `mcpServers`, `hooks`, `permissionMode`, `experimental.cacheTtl`. Limits: at least 20
  concurrent per session (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`); nesting three layers deep
  (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`); background subagents get a smaller tool set; permission grants answered
  for a background subagent apply to the whole session. Source: `/docs/en/sub-agents`.
  - `isolation: worktree` (2.1.50): runs in a temporary worktree branched from the **default branch**, not the
    parent's HEAD, unless `worktree.baseRef: "head"`. Limit: it takes its instruction files from the main
    conversation, not from its worktree.
  - `effort` field and per-call `effort` parameter (2.1.292); `CLAUDE_CODE_SUBAGENT_EFFORT` (2.1.316). Order with no
    field: `CLAUDE_CODE_EFFORT_LEVEL`, then the spawner's effort, then `CLAUDE_CODE_SUBAGENT_EFFORT`, then the
    session's. Limit: the env var `CLAUDE_CODE_EFFORT_LEVEL` overrides every per-agent value.
  - `model` (`sonnet|opus|haiku|fable|<id>|inherit`); `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` (2.1.257). Limit: a subagent's
    window is its own model's size.
  - `omitClaudeMd: true` (2.1.271): no user/project/local CLAUDE.md at start. Limit: managed policy files still load,
    and a subdirectory's CLAUDE.md and path-scoped rules still load when it works there.
  - `autoCompactWindow` (2.1.296): compact earlier, value >= 100000 written as a plain integer (`200k` reads as 200 and
    is ignored). Limit: no effect when the whole session runs as that agent via `--agent`.
- **`claude --worktree <name>` / `-w`** (2.1.49): new worktree under `.claude/worktrees/<name>` on branch
  `worktree-<name>`; the session is then blocked from editing or running git in the main checkout. Limit: the
  checks do not track what a shell command writes (`cp`, redirects pass); on Windows only the working-directory check
  applies to PowerShell; `-p` runs skip the exit cleanup and leave the worktree locked. Source: `/docs/en/worktrees`.
- **Worktree cleanup:** an interactive exit offers keep/remove (clean unnamed worktrees removed automatically); a
  periodic sweep removes subagent and background-session worktrees older than `cleanupPeriodDays`. Limit: gitignored
  files (such as `.env`) do not count as work and can be lost; the sweep keeps worktrees holding changes or unpushed
  commits. 2.1.334 fixed "resuming an unchanged worktree dropping an unpushed commit that only its branch still had".
  Source: `/docs/en/worktrees`, changelog.
- **`.worktreeinclude`** (gitignore syntax): copies matching gitignored files into every worktree Claude creates.
  Limit: only files that are both matched and gitignored; with a `WorktreeCreate` hook you copy them yourself.
  Arrival not found in the changelog (earliest mention a fix at 2.1.207; 2.1.334 fixed non-ASCII names being skipped).
  Source: `/docs/en/worktrees`.
- **Background sessions move into a worktree before their first edit** (`worktree.bgIsolation: "none"` to turn off).
  Limit: skipped for a session you backgrounded yourself, outside git, or for writes outside the working directory.
  Source: `/docs/en/agent-view` ("How file edits are isolated").
- **What worktrees share:** the `.git` directory, project plugins, "don't ask again" approvals (saved to the main
  checkout's `settings.local.json`, except on Windows where the rule stays with the worktree), and untracked
  skills/agents/commands read through from the main checkout. Source: `/docs/en/worktrees`.
- **`/batch <instruction>`** (2.1.63): researches, splits one large change into 5-30 units, and after approval spawns one
  background subagent per unit in its own worktree, each running tests and opening a PR. Limit: needs git or a
  `WorktreeCreate` hook (outside git from 2.1.281). Source: `/docs/en/commands`.
- **Dynamic workflows** (`Workflow` tool, `/workflows`; 2.1.154): a JavaScript script runs many subagents; results stay in
  script variables, not Claude's context; resumable in the same session; auto-pauses at a usage limit. Limits: no
  mid-run user input; no filesystem/shell from the script itself; 16 concurrent agents by default
  (`CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS`, 1-256); 1,000 agents per run; a `Large workflow` warning past 25
  agents or 1.5M projected tokens is advisory only. 2.1.333 added stopping one running agent of a workflow while the
  others continue, and fixed messaging a running workflow agent starting a second copy. Source: `/docs/en/workflows`,
  changelog.
- **Forks:** `/subtask <task>` spawns a background subagent that inherits the whole conversation and reads the parent's
  cache; `/fork` copies the session into a new background session. Limit: forks run at the parent's settings, not a
  subagent's own. Source: `/docs/en/sub-agents` ("Fork the current conversation"), `/docs/en/commands`.
- **Desktop worktree switch:** turn on **Worktree** before a session starts; location and branch prefix in Settings.
  Limit: an archived session's uncommitted worktree changes can be lost. Source: `/docs/en/desktop`.

## 4. Hooks

Hook types: `command`, `http`, `mcp_tool`, `prompt`, `agent`. Events (34, the table at `/docs/en/hooks` lines 33-66):
`SessionStart`, `Setup`, `UserPromptSubmit`, `UserPromptExpansion`, `PreSkillShellCommand`, `PreToolUse`,
`PermissionRequest`, `PermissionDenied`, `PostToolUse`, `PostToolUseFailure`, `PostToolBatch`, `Notification`,
`MessageDisplay`, `SubagentStart`, `SubagentStop`, `TaskCreated`, `TaskCompleted`, `Stop`, `StopFailure`,
`TeammateIdle`, `InstructionsLoaded`, `ConfigChange`, `CwdChanged`, `DirectoryAdded`, `FileChanged`, `WorktreeCreate`,
`WorktreeRemove`, `PreCompact`, `PostCompact`, `PreModelSwitch`, `PostModelSwitch`, `Elicitation`, `ElicitationResult`,
`SessionEnd`.

- **`SessionStart`** (matchers `startup|resume|clear|compact|fork`). On resume/fork it receives
  `seconds_since_last_response`, `context_tokens`, `prompt_cache_likely_expired`, `estimated_cache_write_usd` (2.1.251).
  Limit: only `command` and `mcp_tool` types; Claude's first response waits for it.
- **`Stop`**: can block to continue the turn (`additionalContext` and continue, 2.1.163); receives
  `last_assistant_message`, `background_tasks` (shell, subagent, monitor, workflow, teammate, MCP task) and
  `session_crons`, so a hook can tell "done" from "paused waiting on background work". Limit: 8 consecutive
  continuations then the turn ends (`CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`); does not fire on user interrupt.
- **`StopFailure`** (2.1.78): fires instead of Stop when a turn ends on an API error; matcher on `error`
  (`rate_limit`, `server_error` incl. 529, `authentication_failed`, `max_output_tokens`, ...). Limit: output and exit
  code ignored (no decision control); it reports, it cannot retry.
- **`PreCompact` / `PostCompact`**: PreCompact can block (exit 2 or `decision: block`, 2.1.105) and its stdout becomes
  summary instructions (under 10,000 characters); matcher `auto` covers idle compaction too. Limit: blocking a
  compaction triggered by a context-limit error makes the request fail.
- **`PreModelSwitch` / `PostModelSwitch`** (2.1.251): block, confirm or annotate `/model`, the picker, `/config`, fast
  mode, SDK/Remote Control `set_model`. Limit: PostModelSwitch also fires for switches Claude Code makes itself
  (restore on resume); automatic fallback is a switch that changes the cache.
- **`Notification`** types include `idle_prompt`, `permission_prompt`, `agent_needs_input`, `agent_completed`
  (2.1.198), `quota_auto_resume_*`. Limit: fires when you "appear to be away", by its own timing rules.
- **`SubagentStart/Stop`, `TeammateIdle`, `TaskCreated/Completed`, `WorktreeCreate/Remove`**: hooks for each piece of
  the parallel machinery.
- **Async hooks**: `async: true` runs in the background and delivers `additionalContext` next turn; `asyncRewake: true`
  wakes an idle Claude on exit code 2. Limit: async output waits for the next turn unless asyncRewake; in `-p` async
  hooks are killed at teardown; 2.1.333 capped asyncRewake wakes at 8 in a row. Arrival of asyncRewake not found in
  the changelog (first mention a fix at 2.1.287).
- **`onFailure: "block"`** (2.1.295; mcp_tool 2.1.328): a hook that fails blocks the action instead of letting it through.
- **New since 2.1.330:** `PreSkillShellCommand` (2.1.332) can refuse a skill's inline shell commands as it loads.
Source for the section: `/docs/en/hooks`, changelog.

## 5. Memory and context

- **CLAUDE.md layering:** managed policy, `~/.claude/CLAUDE.md`, project `./CLAUDE.md` or `./.claude/CLAUDE.md`,
  `./CLAUDE.local.md`; every directory from root to cwd is concatenated (root first), subdirectory files load lazily
  when Claude touches files there; `.claude/rules/` with `paths:` frontmatter; `@` imports; AGENTS.md when no CLAUDE.md
  (2.1.277). Limit: a file over 4 MiB is skipped whole; only the project-root CLAUDE.md is re-injected after
  compaction, nested ones reload on demand. Source: `/docs/en/memory`.
- **Auto memory** (2.1.59): Claude writes `~/.claude/projects/<project>/memory/MEMORY.md` plus topic files (types
  user, feedback, project, reference); first 200 lines or 25KB of MEMORY.md load at start. Limits: machine-local;
  shared by all worktrees of one repo; not loaded into subagents (forks excepted); in a background session or one
  started by another Claude session the toggle can turn it off but not back on. `autoMemoryDirectory` moves it.
  Source: `/docs/en/memory`.
- **Subagent `memory` field** (`user|project|local`, 2.1.33): a subagent's own persistent directory under
  `agent-memory/<name>/`. Source: `/docs/en/sub-agents`.
- **Auto-compaction window**: `/autocompact <tokens|auto>` (saved to user settings), `CLAUDE_CODE_AUTO_COMPACT_WINDOW`;
  2.1.334 added an Auto-compact window row to `/config` and changed the per-model automatic setting to "near 400K on
  most current 1M models, `-p` and SDK runs too (rolling out)". Limit [inferred]: a seat that relied on running near
  1M before compacting is affected by that rollout unless it sets the window itself. Source: changelog 2.1.334,
  `/docs/en/commands`.
- **Compaction no longer re-attaches uploaded files, downloads and saved tool results** (2.1.333); and CLAUDE.md and rules
  were being sent twice after `EnterWorktree` (fixed 2.1.332). Source: changelog.

## 6. Cost and caching

- **Prompt cache TTL:** on a subscription within plan usage, the main conversation gets the 1-hour TTL and everything
  else (subagents, workflow agents) 5 minutes; over the limit on usage credits the main conversation drops to 5
  minutes. `promptCacheTtl` / `subagentPromptCacheTtl` (2.1.242) choose it. Limit: each model has its own cache, so a
  `/model` switch rereads the whole history uncached; `/model` asks first only while the cache is warm.
  Source: `/docs/en/prompt-caching`.
- **Cache sharing:** forks, `/fork` copies, resumed subagents and compaction requests read the parent's cached prefix;
  workflow fan-outs hold same-prefix agents up to 5 s (`CLAUDE_CODE_WORKFLOW_PREFIX_STAGGER_MS`) so they read the first
  agent's cache. Limit: an ordinary subagent's first request never reads the parent's cache. Source: same page,
  `/docs/en/workflows`.
- **Idle compaction** (2.1.299; `idleCompaction` key 2.1.290 per the settings reference; `/config` row 2.1.302): a
  conversation on the 1-hour TTL, above 200,000 tokens (`CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS`, floor 100,000), idle
  about an hour, is compacted before the cache expires. Limit: it is a compaction made on a timer and costs tokens
  while you are away; 2.1.332 fixed it being skipped for subscribers well under their weekly limit, so it may now fire
  where it did not before [inferred]. Source: `/docs/en/settings-reference` (`idleCompaction`).
- **Cache meters:** `/usage` (alias `/cost`) `Prompt cache (main)` line with hit ratio, misses, tokens re-cached, warm
  or cold (2.1.251) and the likely cause of the last miss (2.1.260); a `prompt_cache` object and `rate_limits`
  (5-hour, 7-day) for status-line scripts. Limit: main conversation only; plan breakdown is computed from local
  history on this machine. Source: `/docs/en/costs`, `/docs/en/statusline`.
- **Plan usage breakdown in `/usage`:** attribution to skills, subagents, plugins and MCP servers; recommendations; a
  Loops row per heavy `/loop` (2.1.242/2.1.243). Limit: approximate, this machine only. Source: `/docs/en/costs`.
- **Why usage climbs** (official list): long context, cache misses, scheduled tasks, background-command check-ins,
  cross-session messages delivered as full-context turns (`crossSessionInbound: hold` to stop), goal check-ins,
  subagents/workflows, teammates, compaction. Source: `/docs/en/costs` ("Why usage climbs in a long session").
- **New since 2.1.330:** OpenTelemetry `llm_request` spans carry `gen_ai.usage.*` including cache tokens (2.1.331);
  `cacheWrite5m`/`cacheWrite1h` in `modelPricing` (2.1.334); a mod's `$.session.usage()` reports whether the cache is
  warm, when it expires and why it last missed (2.1.333).

## 7. MCP

- **`alwaysLoad`** (2.1.121): a server's tools skip tool-search deferral (also per tool via `_meta`
  `"anthropic/alwaysLoad"`). Limit: every upfront tool costs context on every request. Source: `/docs/en/mcp`.
- **Automatic backgrounding of long MCP calls:** a main-conversation MCP call still running after two minutes becomes a
  background task (`CLAUDE_CODE_MCP_AUTO_BACKGROUND_MS`). Limit: not for subagent calls, not in `-p`, does not survive
  exiting the session. Source: `/docs/en/mcp`.
- **MCP tasks** (server-run jobs via the MCP tasks extension; docs say 2.1.304, terminal 2.1.319 per the earlier note):
  the call returns once the server accepts the job; the result arrives as a notification; a remote task keeps running
  after exit. Limit: the server must support the extension. Source: `/docs/en/mcp` ("MCP tasks that run on the server").
- **Time limits:** per-server `timeout`, `MCP_TOOL_TIMEOUT` (default about 28 hours), an idle timeout (5 minutes
  remote, 30 minutes stdio; `CLAUDE_CODE_MCP_TOOL_IDLE_TIMEOUT`). Source: same page.
- **Channels**: see section 2.
- **Claude Code as an MCP server** and skills from MCP servers (beta, 2.1.332, shown as `server:skill`). Source:
  `/docs/en/mcp`, changelog.

## 8. Scheduling and monitoring

- **`/loop`** (2.1.71) and **`CronCreate`/`CronList`/`ScheduleWakeup`** (CronCreate 2.1.85): session-scoped prompts on an
  interval or self-paced (1 minute to 1 hour). Limits: fire only while the session runs and is idle; no catch-up for
  missed fires; recurring tasks expire after 30 days (7 days before 2.1.330); each fire sends the full context.
  Backgrounding carries loops to a background session. Source: `/docs/en/scheduled-tasks`.
- **Desktop scheduled tasks** (local): a new session at a set time; minimum 1 minute when Claude sets it. Limit: only
  while the app is open and the computer awake. Source: `/docs/en/desktop-scheduled-tasks`.
- **Cloud scheduled tasks** (`/schedule`, formerly routines): cron, API or GitHub-event triggers. Limit: fresh clone, no
  local files, minimum 1 hour. Source: `/docs/en/routines`, `/docs/en/scheduled-tasks`.
- **`Monitor` tool** (2.1.98): runs a command in the background and feeds each output line to Claude (or a WebSocket).
  Limit: monitors stop with the session's process and are not restarted on resume. Source: `/docs/en/tools-reference`,
  `/docs/en/scheduled-tasks`.
- **Notifications:** agent view sends a terminal notification when a background session needs input, finishes or
  fails; Desktop sends an OS notification when a session you are not viewing finishes; `PushNotification` tool
  (desktop notification, phone push via Remote Control); `inputNeededNotifEnabled` push; OSC 7501 Program Status
  Protocol (2.1.295) for terminals that show working/waiting/done per session. Limit: terminal notifications are off
  in most terminals by default (`preferredNotifChannel` or a Notification hook); push needs Anthropic-hosted
  infrastructure. Source: `/docs/en/agent-view`, `/docs/en/desktop`, `/docs/en/terminal-config`, `/docs/en/tools-reference`.
- **Stall handling, built in:**
  - Subagent and workflow-agent stall timeout `CLAUDE_ASYNC_AGENT_STALL_TIMEOUT_MS`, default 10 minutes; a stalled
    workflow agent restarts automatically up to five times, then fails with `agent stalled on all 6 attempts`.
    Source: `/docs/en/env-vars`, `/docs/en/workflows`.
  - Streaming idle watchdogs close a stalled API connection (`CLAUDE_STREAM_IDLE_TIMEOUT_MS`, minimum 5 minutes).
  - The supervisor restarts a background session's process that exited unexpectedly, and restarts an unresponsive
    session when you open it. Source: `/docs/en/agent-view`.
  - `claude agents --json` (`blocked` + `waitingFor`), `claude daemon status`, `/status` `Session kind`.
  - `StopFailure` and `Notification` hooks as push signals; `Stop` hook `background_tasks`/`session_crons`.
  Limit: nothing built in watches an *interactive* terminal session that sits idle or blocked and pings another
  session about it except `notify_when_idle` (same machine, one notice, 12 h) [inferred from the pages read].
- **New since 2.1.330:** 2.1.333 gave mods a `session.state` event (busy, waiting, idle) and `$.session.messages({id})`
  to read another saved session of the project; 2.1.334 fixed cron steps over 59 minutes being listed with a wrong
  interval.

## Could not reach or did not read

- No source was unreachable except the non-existent `/docs/en/background-sessions.md` (404).
- Not read: `/docs/en/claude-projects`, `/docs/en/remote-control` beyond what other pages say, the mods API pages
  (`/docs/en/plugins/mods/*`, which now include messaging other sessions and running work on a timer), the Agent SDK
  pages, and `/docs/en/channels-reference` beyond its title.
- Arrival versions not found in the changelog for `.worktreeinclude`, `asyncRewake`, and Desktop features (Desktop has
  its own version numbers).
