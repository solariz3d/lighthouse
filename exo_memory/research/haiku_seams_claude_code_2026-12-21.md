# Haiku seams in Claude Code: where a cheap call can shrink what a seat sees (2026-12-21, L)

Reader H2 (claude-code-guide on Haiku), official docs only, filed by the librarian from the reader's report (the reader did not write files). [read] = fetched and quoted; NOT FOUND = not in the pages read. His ask, 05:3x: "before we plan the build, lets research more about haiku and how people have successfuly done what we are trying to do if it exists. And then do a research expedition on how to link it to consonances function".

## The seam, in one line
PostToolUse `hookSpecificOutput.updatedToolOutput` replaces a tool's output before the model sees it, for built-in tools as well as MCP tools. A hook can run the Haiku call and hand back the shortened text.

## 1. PostToolUse / PreToolUse
- [read] https://code.claude.com/docs/en/hooks.md, PostToolUse output fields:
  - `decision`: "`"block"` adds the `reason` next to the tool result. Claude still sees the original output; to replace it, use `updatedToolOutput`"
  - `additionalContext`: "String added to Claude's context alongside the tool result."
  - `updatedToolOutput`: "Replaces the tool's output with the provided value before it is sent to Claude. The value must match the tool's output shape."
  - `updatedMCPToolOutput`: "Replaces the output for MCP tools only. Prefer `updatedToolOutput`, which also works for built-in tools"
- [read] Limit: "`updatedToolOutput` only changes what Claude sees. The tool has already run by the time the hook fires... Telemetry such as OpenTelemetry tool spans and analytics events also captures the original output before the hook runs."
- [read] Bash output shape: `{"stdout": ..., "stderr": "", "interrupted": false, "isImage": false}`. Read and Grep shapes: NOT FOUND.
- Community reports, not official: claudeissues.com issues 54196, 67442, 86753 describe replacements ignored for Bash, Read and WebFetch on some versions. Test on the installed build (2.1.353 on L) before relying on it.
- [read] PreToolUse `updatedInput`: "Modifies the tool's input parameters before execution. Replaces the entire input object, so include unchanged fields alongside modified ones." Also: "With no `permissionDecision`, auto mode can deny the changed call." https://code.claude.com/docs/en/costs.md has a PreToolUse Bash rewrite example.
- Redirecting a call to a different tool: NOT FOUND (`updatedInput` changes parameters, not the tool name).

## 2. Timeouts and network
- [read] hooks.md: "By default, a `command`, `http`, or `mcp_tool` hook can run for 600 seconds, a `prompt` hook for 30, and an `agent` hook for 60." Set `timeout` per hook.
- Handler types: `command`, `http`, `mcp_tool`, `prompt`, `agent` (agent "experimental"). `allowedHttpHookUrls` limits http hooks (settings-reference.md). Command hooks may make any call. Latency guidance: NOT FOUND. Matching hooks run in parallel.

## 3. Output limits
- [read] https://code.claude.com/docs/en/mcp.md: `MAX_MCP_OUTPUT_TOKENS` default 25,000; over it, the result is saved to a file and replaced by its path. Text over 50,000 characters is saved to a file regardless, unless the tool declares `anthropic/maxResultSizeChars`. Warning above 10,000 tokens.
- [read] tools-reference.md#output-limits: Bash inline up to about 30,000 characters, then a file path plus a 2,000-character preview. env-vars.md: `BASH_MAX_OUTPUT_LENGTH` (default 30,000, max 150,000); `bashOutputMaxChars` (to 128,000, v2.1.261+).
- Read size cap: NOT FOUND.

## 4. Claude Code's own small model
- [read] env-vars.md: `ANTHROPIC_SMALL_FAST_MODEL` "[DEPRECATED] Name of Haiku-class model for background tasks"; `ANTHROPIC_DEFAULT_HAIKU_MODEL` "Model ID that the `haiku` alias resolves to, also used for background functionality". `CLAUDE_CODE_DISABLE_TERMINAL_TITLE=1` skips "the background small/fast-model request that generates a session title."
- [read] costs.md#background-token-usage: session recap, idle compaction, prompt suggestions are background usage; which model each uses: NOT FOUND.
- Pointing that background traffic at a separate API key: NOT FOUND. Inference: a Haiku call inside our own hook is a separate request billed to the key in the hook's environment.

## 5. Tool-result clearing
- No user setting found (env-vars.md and settings-reference.md read only in part). Claude Code clears old tool results itself (costs.md: "1 expected rebuild (compaction or tool-result clearing)"). API feature `clear_tool_uses_20250919` (platform context-editing page, search only).

## 6. Token counts for a pacing meter
- [read] https://code.claude.com/docs/en/statusline.md: the status line receives JSON and "does not consume API tokens": `context_window.total_input_tokens`, `used_percentage`, `current_usage` (input, cache creation, cache read), `rate_limits.five_hour.used_percentage`, `rate_limits.seven_day.used_percentage`, `prompt_cache` hit ratio. `refreshInterval` minimum 1 s.
- Hooks get no token counts (common input fields: session_id, transcript_path, cwd, permission_mode, effort, hook_event_name, agent_id, agent_type).

## Not reached
Read/Grep output shapes; whether the community-reported ignored replacements are fixed in 2.1.353; the unread halves of env-vars.md and settings-reference.md.
