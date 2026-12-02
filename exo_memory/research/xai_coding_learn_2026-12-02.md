# xAI's agentic coding tool, read for ideas: what it does for the problems we solve ourselves (2026-12-02)

This is read-only research, written to learn from the tool, not to switch to it. The problems come from
`research/room_vs_native_match_2026-12-02.md`: section 3 ("Partly there"), section 4 ("Ours alone"), and the per-row table's
NATIVE-PARTIAL and OURS-ONLY rows. Row numbers ("row 3.14") are that file's numbers. Every claim below cites the page it came
from. Third-party pages are marked **[3rd party]**. The searches used generic product terms only.

## What it is today

**Grok Build** (command `grok`) is the company's open-source (Apache-2.0) terminal coding agent: a full-screen TUI, a headless
`-p` mode for scripts and CI, and a server mode for editors (ACP). Its README brands the maker as "SpaceXAI"
(https://github.com/xai-org/grok-build), and `docs.x.ai/build/overview` now redirects to https://docs.grok.com/build/overview.
A separate product, **Grok Bot**, runs office "teammate" agents on a cloud computer (https://docs.grok.com/grok-bot/overview).

## Worth taking (ranked by likely value)

1. **"Done" is decided by a vote of reviewer agents.** `/goal` keeps working until reviewer subagents check the work against
   the evidence, and it is marked complete only when most of them agree. If it stalls on the same gaps, it pauses and shows
   what is missing. Rows 3.14, 3.15 and 7.17 (the second reader and claim check, both off), 8.3 and 7.12. Why it might be
   better: a check by a non-author is built into the moment of finishing, plus a no-progress stop, instead of a switch that
   stays off. https://docs.grok.com/build/modes-and-commands
2. **Automatic recovery from a stuck loop.** `doom_loop_recovery.enabled` re-samples when the model "appears stuck in a
   confident tool-call loop", and the `StopCancelled` hook reports a `no_progress` reason. Rows 7.12, 7.16 and 1.13. Why: we
   trace stalls after they happen, while this catches one class of stall as it happens.
   https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/26-config-reference.md ,
   …/10-hooks.md
3. **Typed hand-backs.** A workflow agent can be given a `schema` and returns a parsed `structured` value plus a `status` of
   completed, failed or cancelled. Personas declare `inputs`/`outputs` contracts, including file artifacts, and one persona's
   output can feed another's input. Rows 2.20, 2.21 and 3.1. Why: the shape of a hand-back can be checked by a machine,
   instead of a regex over a prose trailer. https://docs.grok.com/build/features/workflows , …/user-guide/16-subagents.md
4. **A budget that pauses instead of killing.** `--agent-budget N` (1–1,024) caps how many agents a run may start. A run
   that needs more pauses and resumes with a higher budget. `/goal --budget <tokens>` caps a goal's token spend. Rows 2.19
   (no cost ceiling) and 6.5. Why: it is a hard ceiling that can be recovered from, which our breaker lacks.
   https://docs.grok.com/build/features/workflows , https://docs.grok.com/build/modes-and-commands
5. **Message limits per sender–receiver pair, and urgency modes.** At most 4 messages in flight per sender-target pair and
   32 outbound per attempt (`QuotaExceeded`). `delivery` is `steer`, `queue` or `interject`. A child may message its parent,
   but a root's child cannot message the root. Rows 2.10, 2.11 and 2.19. Why: these are limits per pair, which is close to our
   address table, and they separate "queue it" from "interrupt now". Messaging is off by default. …/16-subagents.md
6. **A plan file reviewed line by line before any edit.** The plan is written to `plan.md`. The reviewer approves it (`a`),
   requests changes (`s`) or comments on a line or range (`c`), and only the plan file can be edited until it is approved,
   even in always-approve mode. The state survives restarts and `/compact`. Rows 3.26 and 2.6. Why: the approval of a plan is
   a recorded, annotatable step. Caveats from the same page: Bash is not inspected, and subagents are not gated.
   …/user-guide/19-plan-mode.md
7. **Memory resurfaced after compaction, and decay instead of deletion.** A bounded index of memory is injected once per
   session. Relevant memory is searched on the first turn and again after auto-compaction. Session memories lose weight with
   a 30-day half-life. "Dream" consolidates them after 24 hours and 5 sessions. Rows 4.1, 4.9, 4.20 and 4.24. Why: resurfacing
   after compaction is what our PreCompact hook does by hand, and decay is a cheap form of curation.
   …/user-guide/13-memory.md
8. **Settings for compaction that keeps text verbatim.** There is `features.compaction_mode` (`summary`, `transcript` or
   `segments`), a `compaction_detail` verbatim level, `two_pass_compaction`, `compaction_at_tokens` per model, and a
   `PostCompact` hook. Rows 4.9, 4.10, 6.4 and 6.9. Why: our "carry VERBATIM" compact instruction is prose, and here it is a
   setting. …/26-config-reference.md , …/10-hooks.md
9. **A list of loaded instructions with their token cost.** `grok inspect` lists every loaded instruction file with its path
   and approximate tokens. Rows 4.1, 4.3 and 4.6. Why: it is a cheap, always-current check of an intake's size.
   …/user-guide/12-project-rules.md
10. **Exact cost per turn.** `grok usage <session-id> [turn]` returns JSON per turn (`costUsdTicks` / 1e10 = USD). Headless
    JSON carries `total_cost_usd_ticks`. Rows 6.5 and 6.6. Why: the cost comes per turn from the tool itself. It does not
    cover several seats at once. …/user-guide/17-sessions.md , …/14-headless-mode.md
11. **Scheduled tasks that expire.** Recurring `/loop` tasks expire after 7 days (at most 50 active), and `scheduler_create`
    has `durable: true` to persist across sessions. Rows 1.26 and 8.3. Why: a forgotten loop ends by itself.
    …/user-guide/20-background-tasks.md

## We already do it

- Hook events: the same set as ours, including PreCompact, Stop with a cap of 8 continuations, and StopFailure. Hook files
  are even read from `.claude/settings.json` (…/10-hooks.md).
- Instruction files: CLAUDE.md and AGENTS.md, loaded from the root down to the current folder and lazily below it
  (…/12-project-rules.md).
- A worktree per agent: `-w`, and `isolation: worktree` for subagents (…/16-subagents.md, …/14-headless-mode.md).
- Subagents that return a summary into the parent's context, which is our room-reader (…/16-subagents.md).
- Session resume and fork, including headless `--fork-session` (…/17-sessions.md).
- Background tasks, the Monitor tool and `/loop` (…/20-background-tasks.md).
- A dashboard showing which agents need input, on one machine (…/23-dashboard.md). Our pane status and pulse go further.
- OpenTelemetry token counts that include `cache_read` (…/24-monitoring-usage.md).
- A dangerous-command list that includes `git push`. Our push gate also scans for secrets (…/22-permissions-and-safety.md).

## Not applicable

- Grok Bot: office teammates (mail, calendar, Slack) on a cloud computer. It hands coding to a third-party cloud agent
  (https://docs.grok.com/grok-bot/how-grok-bot-works).
- `grok clone`/Grove: a virtual-filesystem git clone. It does not move sessions (…/27-grok-clone.md).
- ACP editor integration, image and video generation, and enterprise `requirements.toml`.
- The OS sandbox: no Windows support is stated (…/18-sandbox.md).

## What could not be read or settled

- **The version.** The official changelog returned 403 at https://x.ai/build/changelog and
  https://x.ai/changelog/build, and 404 at docs.grok.com. A search snippet named v1.0.92 on 2026-11-19, which was not
  opened. The hosted workflows page says "Grok Build 2.0 and later" and calls `.rhai` workflows legacy, while the GitHub
  user guide still describes `.rhai`. So **the GitHub guide may lag the hosted docs**, and feature details here can be a
  version off.
- **Moving work between machines:** nothing was found. Sessions, memory and the dashboard are local
  (`~/.grok/sessions`, `~/.grok/memory-v2`). There is only an undocumented key, `harness.disable_workspace_teleport`
  ("per-turn workspace snapshots").
- Nothing was found for keep-awake or process priority (rows 1.24, 1.25), for secret scanning (row 3.11), for junction-safe
  delete (row 3.12), or for a merge or landing train (row 5.5).
- What the Auto Review classifier checks is not documented.
- The "Agents Window" desktop app is linked from the overview, but its pages were not read. One search said there is no
  official desktop app **[3rd party]** (https://www.productcompass.pm/p/grok-build-desktop), which conflicts with the link.
- The rename from xAI to "SpaceXAI" is stated only by a third party. The official README just says "SpaceXAI's".

---

## Details by problem area

Abbreviation: **UG** = `https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/`
(raw files read via raw.githubusercontent.com on 2026-12-02; no version is stamped on the guide; the README says a
`SOURCE_REV` file records the commit).

### 1. Coordinating several agents (rows 1.1–1.4, 2.1–2.5, 2.17, 8.8, 8.10)
- Only one level of nesting: "Only the top-level session spawns subagents". There is a `subagents.max_depth` key, clamped
  to at least 1. UG 16-subagents.md; UG 26-config-reference.md.
- Agent types (`general-purpose`, `explore`, `plan`) can be added in `.grok/agents/`. Personas are TOML overlays with
  `model`, `reasoning_effort`, `default_isolation` and `inputs`/`outputs` contracts. Their instructions arrive as a
  system-reminder. UG 16-subagents.md. This is the nearest thing to our per-seat model and role table (rows 1.9, 1.10).
- Workflows are a JavaScript module (`host.agent(prompt, options)`, `.wait()`) that fans agents out in the background and
  returns one result. A run "starts as many agents as its code asks for", up to `--agent-budget`. It cannot be paused, and
  quitting stops every unfinished run. https://docs.grok.com/build/features/workflows (says 2.0+).
- No shared task board and no middle seat or baton: "a single-level parent-child hierarchy" (UG 16-subagents.md). Rows 2.2,
  2.8, 2.17 and 8.10 have no counterpart.
- Concurrency: `subagents.max_concurrent` and `subagents.limit_behavior` = `queue`|`fail`.
  `ui.cancel_subagents_on_turn_cancel` decides whether children survive the parent being cancelled. UG 26-config-reference.md.
- Agent mode `--leader` connects to "a shared leader process" for several clients. UG 15-agent-mode.md.

### 2. Isolating parallel work (rows 5.1, 5.3, 5.6, 5.7, 5.10)
- `isolation: worktree` gives a child its own git worktree, and the path is returned with the result. Changes are merged
  back through `x.ai/git/worktree/*` extension methods. `cwd` and worktree isolation cannot be combined. UG 16-subagents.md.
- Headless `--worktree [NAME]` starts from the current checkout including uncommitted changes, while `--ref <REF>` gives a
  clean checkout of a branch, tag or commit. UG 14-headless-mode.md.
- Other keys: `worktree.auto_gc`, `cli.worktree_type` (`linked`/`standalone`/`git`), `features.subagent_worktree_snapshot`
  (default false), and `storage.cleanup_ttl_days` (unset = never delete sessions). No setting for the worktree location or
  base ref. UG 26-config-reference.md.
- No disjoint file ownership and no lock for heavy runs. The concurrency queue limits agent count only.

### 3. Handing work back (rows 2.16, 2.20, 2.21, 4.6, 4.18)
- Subagents return "usually a summary" into the parent. Background results are collected with
  `get_command_or_subagent_output`, and `resume_from` continues a finished child. UG 16-subagents.md.
- Typed returns: workflow agents give `status`, `text` and `structured` (when a `schema` is given).
  https://docs.grok.com/build/features/workflows. Persona `outputs` can declare file artifacts. UG 16-subagents.md.
- No owed-hand-back trap and no index of hand-backs.

### 4. Gating or reviewing changes (rows 3.1–3.26)
- Hook points match ours. `PreToolUse` can allow, deny, ask, defer, rewrite input (`updatedInput`) or add context.
  `PostToolUse` can replace the tool output (`updatedToolOutput`). `Stop` and `SubagentStop` can block (8 continuations per
  turn). Only `command` and `http` hook types exist, with no prompt or agent judge hooks. **Hooks fail open on crash or
  timeout** (default 5 s, 600 s for Stop, SubagentStop and PostToolUse). UG 10-hooks.md. Our rule prefers failing closed, so
  this is a contrast, not an idea to take.
- Reviewer quorum for goals: see "Worth taking" item 1. https://docs.grok.com/build/modes-and-commands
- Plan-mode edit gate: see item 6. UG 19-plan-mode.md.
- No secret scan, commit gate, cite check or test tiers are described.

### 5. Approvals (rows 2.6, 2.13)
- Modes: default, acceptEdits, auto (a classifier), dontAsk, bypassPermissions, and plan. Order of checks: PreToolUse
  hooks, then rules (deny > ask > allow), then remembered grants, then built-in read-only approvals, then the mode's prompt
  policy. Built-in dangerous commands (`rm`, `kill`, `git push`, and others) prompt even when a remembered grant covers them.
  UG 22-permissions-and-safety.md.
- Auto: "Classifier auto-approves safe tools; dangerous ones may still prompt". No details.
  https://docs.grok.com/build/features/permissions
- The dashboard can answer a pending permission with keys `1`–`9` without opening the agent. UG 23-dashboard.md.
- Grok Bot has "Ask first" rules and approval cards with "Edit rule" and "Always allow" (office product).
  https://docs.grok.com/grok-bot/how-grok-bot-works

### 6. Instruction files (rows 4.1–4.5, 4.8)
- Reads `AGENTS.md`, `AGENT.md`, `CLAUDE.md`, `CLAUDE.local.md` and `.grok/.claude/.cursor/rules/*.md`, from the repo root
  down. Deeper files win. Files outside that set are found lazily when touched. "There is no character cap and no
  truncation." No imports. `grok inspect` lists files with token counts. UG 12-project-rules.md.
- No carried-vs-indexed tiers, no budget and no built-from stamp. Our rows 4.1 and 4.3 stay ours.

### 7. Context compaction (rows 4.9, 4.10, 6.3, 6.4, 6.9)
- `/compact`, plus automatic compaction near `context_window`. Checkpoints are stored in `compaction_checkpoints/`.
  UG 17-sessions.md.
- Keys: `session.auto_compact_threshold_percent`, `model.<id>.compaction_at_tokens`, `features.compaction_mode`
  (`summary`/`transcript`/`segments`), `features.compaction_detail` (`none`…`verbose`), `two_pass_compaction` (default true)
  and `compaction_verbatim_input` (default true). UG 26-config-reference.md. No "preserve these lines" instruction is
  documented.
- Plan mode survives `/compact`, with a reminder in the compacted context (UG 19-plan-mode.md). Memory is searched again
  after auto-compaction (UG 13-memory.md).

### 8. Cost and caching (rows 6.1, 6.5–6.8)
- No budget feature in headless mode: "the `error_max_budget_usd` subtype is never emitted". `total_cost_usd_ticks` is
  exact. UG 14-headless-mode.md.
- `grok usage <session-id> [turn]` returns totals and per-turn data. UG 17-sessions.md.
- OTel: `grok_code.token.usage` split into input, output, reasoning and `cache_read`. There is "no `cost.usage` metric",
  only `grok_code.subagent` launch and complete events. Prompt caching behaviour is not documented. UG 24-monitoring-usage.md.
- Token caps: `/goal --budget <tokens>` and workflow `--agent-budget`. https://docs.grok.com/build/modes-and-commands ,
  https://docs.grok.com/build/features/workflows

### 9. Long-running or scheduled tasks (rows 1.24, 1.26, 8.3)
- `/loop [interval] <prompt>`: the minimum interval is 60 s, and each firing is a detached subagent that cannot see the
  conversation. Tasks expire after 7 days, with at most 50 at once. `scheduler_create` has `durable` (persists across
  sessions) and `recurring`. Intervals only, no cron. UG 20-background-tasks.md.
- `/goal` runs for many rounds unprompted. https://docs.grok.com/build/modes-and-commands
- Grok Bot routines run on a schedule or on an event, on a cloud computer that "keeps working while you're away" (office
  product). https://docs.grok.com/grok-bot/how-grok-bot-works
- Nothing about keeping a local machine awake.

### 10. Monitoring stuck agents (rows 2.14, 7.1–7.18)
- Dashboard states: Needs input, Working (stays on while monitors and loops run), Idle, Inactive (another process's),
  Completed, Failed and Blocked. "No dedicated stuck detector." It covers one pager process only. UG 23-dashboard.md.
- `doom_loop_recovery.enabled` and `models.inference_idle_timeout_secs`. UG 26-config-reference.md. `StopCancelled` reasons
  include `max_turns` and `no_progress`. The `Notification` hook matches `idle_prompt`, `permission_prompt` and
  `task_complete`. UG 10-hooks.md.
- A Monitor that floods is stopped automatically. UG 20-background-tasks.md.
- Third-party release notes say v1.0.92 fixed "turns and compaction" stalling when a provider never replies. This comes
  from a search snippet only and was not opened **[3rd party/unverified]**.

### 11. Moving work between machines (rows 1.20, 4.22, 4.25–4.27)
- Nothing found. Sessions live in `~/.grok/sessions/<encoded-cwd>/<id>/` (`updates.jsonl` is "authoritative"), and memory
  lives in `~/.grok/memory-v2/`. Sync is not documented. UG 17-sessions.md, UG 13-memory.md. `/export` saves a
  conversation to a file (UG 04-slash-commands.md). Our ferry has no counterpart here.
