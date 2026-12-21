# Token plumbing inside Claude Code: the documented knobs (reader 2, 2026-12-21)

**Method.** I fetched these pages live: context-window, prompt-caching, sub-agents, costs, best-practices, model-config, env-vars, settings-reference (partly), hooks, and the MCP page's tool search and output sections.

**Tags.** [read] means the text is on the cited page. [inferred] means my reading of documented behavior. [gap] means I did not find it in what I could read.

**Not read in full.** The output-styles page, the pricing page (no per-token rates), and most of settings-reference beyond the keys listed below.

## 1. Facts that bear on your setup

- **Default window for Opus 5.5.** Models with a native 1M window, which includes Opus 4.7 and later, default to `auto`, a 400K window. Compaction runs at about 367K tokens. [read: model-config, "Compaction near 400K on a 1M model"]
- **Your builder setting is above that default.** The 600K builder value lets context grow past Anthropic's default, and the 250K machine-wide value compacts earlier. [inferred from the comparison]
- **Precedence of the window settings.** Highest first: `CLAUDE_CODE_AUTO_COMPACT_WINDOW` env var, then `--autocompact` flag, then a per-model `modelSettings` entry (saved by `/autocompact`), then top-level `autoCompactWindow`. [read: model-config]
  - Check whether any `env` block or launch script sets `CLAUDE_CODE_AUTO_COMPACT_WINDOW`. If one does, it silently overrides the settings file.
  - Check whether `/autocompact` has saved a per-model entry, which overrides the top-level key.
- **Cache discounts do not stop growth.** The docs describe no setting that stops the per-request re-read of history. The levers are keeping context small, and the cache affects only the price per token. [read: costs, prompt-caching]

## 2. Auto-compact, /compact, and context clearing

- **`autoCompactWindow`** (settings.json, top level). Value: a token count of 100000 or more, capped at the model's window. Also accepts `k` and `M` suffixes from v2.1.304. Per model via `modelSettings`, which requires v2.1.288 or later. [read: model-config, settings-reference]
- **`/autocompact <size>`** (for example `/autocompact 500k`). Saves for the current model. `/autocompact auto` returns to the tuned default. `/autocompact` with no value shows the current window. [read: model-config]
- **`claude --autocompact <size>`**. One-launch override that beats settings files, but not the env var. [read: model-config]
- **`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE`** (1-100). The percent of the window at which auto-compaction triggers. Applies to main sessions and subagents, and only in sessions that compact before the model's limit. [read: env-vars]
- **`CLAUDE_CODE_AUTO_COMPACT_WINDOW`**. Token count of 100000 or more. Beats `/autocompact`, the flag, and `autoCompactWindow`. [read: env-vars, model-config]
- **`/compact [instructions]`**, for example `/compact keep the API changes and the test commands`. Replaces history with a summary. [read: context-window, costs]
  - Survives compaction: system prompt, output style, project-root CLAUDE.md and unscoped rules (reloaded from disk), auto memory, plan-mode plan, skill bodies (capped per skill and in total, oldest dropped), and background commands and subagents, which keep running. [read: context-window]
  - Does not survive: path-scoped rules and nested CLAUDE.md files (reloaded on demand), and context added by hooks earlier, which is summarized. [read: context-window]
  - Cost: the summarization request reads the cache if warm. After a gap longer than the cache TTL it is uncached, which is why compacting a resumed old session costs most. [read: prompt-caching]
- **`SessionStart` hook matching the `compact` source.** Its output is added to the compacted context. This is the documented way to re-inject text after compaction. [read: context-window]
- **`/rewind` with "Summarize from here" or "Summarize up to here".** Partial compaction. Rewinding to an earlier turn truncates to a prefix that is already cached, so it does not pay for a rebuild. [read: context-window, prompt-caching]
- **`/clear`.** Starts fresh and costs nothing. `/clear <name>` names the session you are leaving so `/resume` can find it. [read: costs]
- **`idleCompaction`** (settings, `false` to disable). Compacts a long conversation you have stepped away from. Default threshold: `CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS` at 200000, minimum 100000. [read: env-vars, best-practices; settings-reference partial]
- **`DISABLE_AUTO_COMPACT=1`.** Disables auto and idle compaction. `/compact` still works. [read: env-vars]
- **Tool-result clearing.** The `/usage` cache line names "tool-result clearing" as an expected cache rebuild, so it exists. [read: costs] [gap] I did not find its setting name or how to configure it.

## 3. Subagents (Agent tool and `.claude/agents/*.md`)

- **Isolation.** Each subagent runs in its own context window. A non-fork subagent starts fresh. It sees its system prompt, the task message, CLAUDE.md (except for the built-in Explore, Plan, and web-fetch agents, or a definition with `omitClaudeMd`), a git status snapshot, and any preloaded skills. It does not see your conversation. [read: sub-agents]
- **What returns to the parent.** Only the subagent's summary, plus an agent ID for resuming it. The full transcript is stored on disk at `~/.claude/projects/{project}/{sessionId}/subagents/agent-{agentId}.jsonl`. [read: sub-agents]
- **Prompt cache.** A non-fork subagent has its own cache. Its first request does not read the parent's cache. The parent's prefix is unaffected, and the parent sees only the call and the result appended. [read: prompt-caching]
  - Subagents get the 5-minute TTL by default, even on a subscription. [read: prompt-caching]
- **Forks** (`/subtask`, or fork mode, on by default from v2.1.302). A fork inherits the parent's system prompt, tools, model, and history, and shares its cache. Its own tool calls stay out of the parent. Forks cannot spawn further forks. Turn off with `CLAUDE_CODE_FORK_SUBAGENT=0`. [read: sub-agents]
- **Model field.** `model:` in the frontmatter accepts `sonnet`, `opus`, `haiku`, `fable`, a full model ID, or `inherit`. If omitted, it uses the conversation's model. [read: sub-agents]
  - Precedence: per-invocation parameter (aliases only) > definition's `model` field > `CLAUDE_CODE_SUBAGENT_MODEL` env var > main conversation's model. [read: sub-agents]
  - Force one model on all subagents: set `CLAUDE_CODE_SUBAGENT_MODEL` and `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` in the `env` block of settings.json (v2.1.257+). The force setting ignores definition-level models. Forks and `inherit` still use the parent's model. [read: sub-agents]
- **Haiku caveat for read-heavy work.** Haiku 5.5 costs more per token on prompts longer than 100K tokens. A read-heavy subagent that grows past 100K may not be cheaper per token than Sonnet or Opus. [read: model-config] [gap] I did not read the pricing page to confirm the rates.
- **Subagent requests still count toward usage.** [read: costs, best-practices]
- **Other frontmatter fields.** `tools` and `disallowedTools` (`disallowedTools` is applied first). `maxTurns` (output returns marked partial). `effort` (`low` through `max`). `autoCompactWindow` (minimum 100000, v2.1.296+; ignored when the whole session runs as that subagent via `--agent`). `experimental.cacheTtl` (`5m` or `1h`, v2.1.248+). [read: sub-agents]
- **Subagent auto-compaction.** Happens inside the subagent's own window. `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` applies. [read: sub-agents]
- **Related env vars.** `CLAUDE_CODE_SUBAGENT_EFFORT` (default effort for subagents, v2.1.315+). `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` (default at least 20). `CLAUDE_CODE_DISABLE_EXPLORE_PLAN_AGENTS=1`. `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1`. [read: env-vars, sub-agents]
- **Delegation guidance.** The docs recommend delegating verbose operations such as tests, docs, and logs so their output stays out of the main context. [read: costs]

## 4. Tool output size

- **`BASH_MAX_OUTPUT_LENGTH`.** Characters of Bash output read back into a result. Default 30000, maximum 150000. The `bashOutputMaxChars` setting, if set, overrides it. [read: env-vars, settings-reference]
- **`CLAUDE_CODE_FILE_READ_MAX_OUTPUT_TOKENS`.** Token limit for Read results. Default at least 25,000. A Read call with `allow_large` can exceed it when the context has room. [read: env-vars]
  - [gap] I did not find Read tool line-count limits.
- **`MAX_MCP_OUTPUT_TOKENS`.** Default 25000. Successful text results without a declared limit are saved to a file once they exceed 50,000 characters, regardless of this variable. The file path replaces the result in context. [read: mcp]
  - An MCP server can declare `anthropic/maxResultSizeChars` in `_meta` (up to 500,000 characters). [read: mcp]
  - Error results over about 11,000 characters keep their first and last 5,000. [read: mcp]
- **Hook filtering of tool output.** A `PreToolUse` hook can rewrite a Bash command through `updatedInput`. The costs page gives an example that appends `| tail -n 100` to test runners. [read: costs]
- **Hook `additionalContext` and stdout cap.** 10,000 characters per string. Over the cap, the output is saved to a file with a 2,000-character preview, and Claude is not asked to read the file. [read: hooks]

## 5. MCP tool definitions and tool search

- **`ENABLE_TOOL_SEARCH`.** Unset or `true`: MCP tools are deferred (the default on supported models: Opus 4, Sonnet 4, Haiku 4.5 and later). `auto`: tools load upfront while their definitions total under 10% of the window, then tool search turns on. `auto:N`: custom percent, 0-100. `false`: all tools loaded upfront. [read: mcp, env-vars]
- **Per-request cost.** With tool search on, only tool names and server instructions enter context at session start. Full schemas load on demand. [read: mcp]
  - Server instructions are capped at 4,096 characters, and a tool description that loads upfront at 4,096. A deferred tool's description can be up to 16,384. [read: mcp]
- **`alwaysLoad`.** Set `"alwaysLoad": true` in a server's config to load its tools upfront, or `"alwaysLoad": false` to keep them deferred. Servers can mark individual tools with `"anthropic/alwaysLoad"` in `_meta`. [read: mcp]
- **CLI tools instead of MCP.** The costs page recommends `gh`, `aws`, `gcloud`, and similar CLIs over MCP servers, since they add no per-tool listing. [read: costs]
- **Your `consonance` server.** Its instructions are long. [inferred] Check the size with `/context`.

## 6. Hooks that inject text

- **Events that accept `additionalContext`.** SessionStart and SubagentStart; UserPromptSubmit and UserPromptExpansion; PreToolUse, PostToolUse, PostToolUseFailure, and PostToolBatch; Stop and SubagentStop; PostModelSwitch. [read: hooks]
- **Placement.** The text is wrapped in a system reminder and inserted into the conversation at the point the hook fired. It is not shown as a chat message, and Claude reads it on the next request. [read: hooks]
- **Persistence.** The text is saved in the transcript. On `--continue` or `--resume`, the saved text is replayed rather than the hook re-run. [read: hooks]
- **Accumulation per turn.** Each firing adds an entry at its position in the conversation. If a hook fires on every prompt, its text stays in history and is re-read on each later request until compaction. [inferred from the placement and transcript rules; the docs do not state the per-turn token cost of hooks]
- **Cost of hooks.** The hooks page has no statement on token cost. [gap]

## 7. Prompt cache

- **Layout.** The cache matches on the exact prefix in this order: system prompt and tool definitions; project context (CLAUDE.md, auto memory, unscoped rules); conversation. [read: prompt-caching]
- **What invalidates it.** Switching models (`/model`, `opusplan`, automatic fallback); effort changes on most models; fast mode toggles; connecting or removing an MCP server when tool search is off; removing a whole tool through a deny rule when tool search is off; enabling or disabling plugins that provide MCP servers; compaction; batch removal of old images; a Claude Code upgrade. [read: prompt-caching]
- **What keeps it.** Editing repo files; editing CLAUDE.md mid-session, which is not reloaded until `/clear`, `/compact`, or restart; permission-mode changes; output-style changes (delivered as a message); skills and commands; `/recap`; `/rewind`; spawning a subagent. [read: prompt-caching]
- **Effort on Opus 5.5.** With an API key or a subscription, changing effort keeps the cache on Opus 5.5, Sonnet 5.5, Haiku 5.5, and Fable 5.1+. [read: prompt-caching]
- **TTL controls.** `promptCacheTtl` (`"5m"` or `"1h"`) for the main conversation; `subagentPromptCacheTtl` for subagents, workflows, and background requests. Env vars: `CLAUDE_CODE_PROMPT_CACHE_TTL`, `CLAUDE_CODE_SUBAGENT_PROMPT_CACHE_TTL`, `ENABLE_PROMPT_CACHING_1H=1`, `FORCE_PROMPT_CACHING_5M=1` (highest precedence). Subscription users within included usage get 1 hour on the main conversation by default. API key and cloud users get 5 minutes. One-hour writes cost more. [read: prompt-caching, env-vars, settings-reference]
- **Cache scope.** The cache is effectively per machine and directory. Sessions in different directories do not share it. Parallel sessions in the same directory can. Sequential sessions share a prefix only if the startup git status snapshot matches. [read: prompt-caching]
- **Checking the cache.** `/usage` shows a `Prompt cache (main)` line with hit ratio, misses, and a likely cause. A status line script can read `current_usage`. [read: prompt-caching, costs]
- **Do not disable.** `DISABLE_PROMPT_CACHING=1` is documented for debugging only. [read: prompt-caching]

## 8. Effort, thinking, and output

- **`effortLevel`** (settings) and **`/effort`**. Values `low`, `medium`, `high`, `xhigh`, `max`. Defaults to `medium` on Opus 5.5. `CLAUDE_CODE_EFFORT_LEVEL` overrides both. Lower effort is cheaper for simple tasks. Thinking tokens are billed as output, even when collapsed. [read: model-config, costs]
- **Thinking cannot be turned off on Opus 5.5, Sonnet 5.5, Haiku 5.5, or Fable.** `alwaysThinkingEnabled: false` and `MAX_THINKING_TOKENS=0` do nothing there. Positive `MAX_THINKING_TOKENS` values are ignored on adaptive models. [read: model-config, env-vars]
- **`CLAUDE_CODE_SUBAGENT_EFFORT`.** Default effort for subagents only. [read: env-vars]
- **`CLAUDE_CODE_MAX_OUTPUT_TOKENS`.** Caps output per request. [read: env-vars]
- **`outputStyle`.** The docs list output style as part of the system prompt. [gap] I found no token-reduction claim for output styles and did not read the page.

## 9. Visibility commands

- **`/context`.** Live breakdown by category with optimization suggestions. `/context all` in fullscreen mode lists per-file. [read: context-window]
- **`/usage`.** Session tokens and cost, cache stats, and on subscriptions a breakdown of usage by skill, subagent, plugin, and MCP server, with recommendations. [read: costs]
- **`/cost`.** [gap] The docs point to `/usage` and I did not find `/cost` in the pages I read.
- **`/memory`.** Opens and edits CLAUDE.md and auto memory. [read: context-window]
- **Status line.** Can show context usage and cache fields. [read: costs, prompt-caching]
- **OpenTelemetry.** Exports cache read and creation tokens per user and session. [read: prompt-caching]

## 10. Other items

- **CLAUDE.md size.** Keep under about 200 lines. Move workflow-specific instructions into skills, which load on demand. [read: costs]
- **`CLAUDE_CODE_DISABLE_CLAUDE_MDS=1`.** Stops loading any CLAUDE.md. [read: env-vars]
- **Background traffic that sends the full context.** Session-scoped scheduled tasks, background command check-ins, cross-session messages delivered as new turns when idle, goal check-ins, and prompt suggestions (which reuse the cache). [read: costs]
  - For cross-session messages, `crossSessionInbound: "hold"` holds them instead. [read: costs]
  - `CLAUDE_CODE_GOAL_CHECKIN_MINUTES=0` turns off goal check-ins. [read: costs]
- **Images.** Each image persists until removed in a batch, and removal causes one uncached turn per batch. [read: prompt-caching]
- **Plugins.** Enabling or disabling skills, agents, hooks, or themes does not invalidate the cache. MCP-providing plugins do. [read: prompt-caching]

## 11. Candidate levers for the measured problem, ordered by documented effect

This ordering is my synthesis, not a documented ranking.

1. Delegate large reads and test runs to subagents. The parent receives only the summary, so the parent's context stops growing with the reads. Subagent requests still draw on usage.
2. Cap tool output at the source: `BASH_MAX_OUTPUT_LENGTH` or `bashOutputMaxChars`, plus `MAX_MCP_OUTPUT_TOKENS`, and a `PreToolUse` filter hook for noisy commands.
3. Lower the auto-compact window, but check first that no env var or per-model entry overrides it, since the 600K builder value is above the 400K default.
4. Compact at task boundaries with a focus string, or use `/clear` plus a new prompt, rather than letting compaction fire mid-task. A compaction after a cold cache is the most expensive kind.
5. Use `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` to compact earlier inside the window, which also applies to subagents.
6. Confirm the cache hit ratio with `/usage`. Two sessions in different directories never share a cache.

## Sources read

- https://code.claude.com/docs/en/context-window.md
- https://code.claude.com/docs/en/prompt-caching.md
- https://code.claude.com/docs/en/sub-agents.md
- https://code.claude.com/docs/en/costs.md
- https://code.claude.com/docs/en/best-practices.md
- https://code.claude.com/docs/en/model-config.md
- https://code.claude.com/docs/en/env-vars.md
- https://code.claude.com/docs/en/settings-reference.md
- https://code.claude.com/docs/en/hooks.md
- https://code.claude.com/docs/en/mcp.md
