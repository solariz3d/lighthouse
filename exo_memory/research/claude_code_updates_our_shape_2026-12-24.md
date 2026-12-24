# Claude Code's updates, June to December 2026, read for the room's shape

Written 2026-12-24 by the Third Place, from five month readers' files in
`exo_memory/research/claude_code_our_shape_2026-12-24/` (`11_august.md` to `15_december.md`), the room's mechanism list
(`00_our_shape.md`), the version dates (`01_version_dates.md`) and the room's own earlier match
(`exo_memory/research/room_vs_native_match_2026-12-02.md`). The keeper's words for the job: "research every update the
past few months anthropic dropped for claude code, scanning for our shape".

Words used here. **The room**: this project's home-built system of several Claude Code sessions working together.
**Seat**: one long-lived named session in it. **Native**, **theirs**: what Claude Code does by itself. **Row**: one
changelog line a reader matched to one room mechanism. **Same**: the same idea for the same problem. **Near**: the same
problem, a different answer. **Adjacent**: a neighbouring problem. **Compaction**: Claude Code replacing a long
conversation with a summary. **Hook**: a script Claude Code runs at a fixed moment (before a tool call, at session
start, before a compaction). **Prompt cache**: the saved copy of a conversation's start that makes the next message
cheap; it expires after an hour idle on a subscription.

The changelog is `~/.claude/cache/changelog.md`. A version's date is the day it was published to npm (UTC).

---

## 1. The answer, in ten plain lines

1. Yes, in part. Of 9,448 changelog entries, 188 touch 37 of the room's 52 mechanisms. After checking: 11 are the same
   idea, 98 are the same problem answered differently, 79 are only a neighbouring problem.
2. The shape shows most in the plumbing around a long-running session: what survives a compaction, the cost of an idle
   or over-long conversation, messages between sessions, a worktree per worker, which session is waiting on the person,
   and guards that still hold when permissions are bypassed.
3. Only four mechanisms have a "same" match: the guard on the account's email address, the warning before a model
   switch on a warm cache, the helper that runs without the project's instructions, and a worktree per worker. Anthropic
   was first in all four, and two of the room's (the model-switch note, the reader) are built directly on theirs.
4. Counted by row, theirs came first 87 times, the room 84 times, and 17 are unknown, mixed or the same day. Even that
   flatters the room: many late rows are improvements to native features older than the line. Counted by mechanism
   where both dates are known (section 4), theirs is first in 23 of 38 lines, the room in 13, and 2 fall on the same day.
5. Where the room was plainly first: keeping an idle seat's cache warm (23 days before their idle compaction), putting
   state back after a compaction, sessions messaging each other and a hold for the person, a time stamp on every turn, a
   path sent in place of content, tracking a withdrawn claim, and a written handoff between machines.
6. Twice the two landed on the same day: a side reader that watches the main agent (2026-10-01) and three levels of
   checking chosen ahead of the work (2026-10-19).
7. In several places Anthropic went the opposite way: a helper that inherits the whole conversation is now the default,
   every background worker pushes, messaging between sessions is open (the cap went from about 20 to 100,000), a
   correction replaces the old text, old transcripts are deleted on a timer, and one audit tool lists injected
   reminders and session-start code as things written for older models.
8. Fifteen mechanisms have no row at all and are the room's alone as far as the changelog shows: the librarian, the
   seat with no work, cards, visits, a brief per build with the person's words verbatim, dreams, the builder's door
   back, letters, laps, the landing train, registered predictions, measuring against the record, research swarms with a
   blind critic, names as a stance, and the floor.
9. Since the room's own match of 12-02 (versions 2.1.335 to 2.1.358) there are 26 new rows and none is "same". What
   matters in that stretch is not new matches but changed ground: five changes to things the room reads or relies on.
10. Two of those touch the room today (section 6): one of the two pre-compaction hooks now prints more than the
    10,000 characters Claude Code keeps, and a column in the usage ledger changed its scale on 2026-12-03. A resemblance
    is not evidence that either side saw the other.

---

## 2. Counts

| | Before August | August | September | October | November | December (to the 24th) | All |
|---|---|---|---|---|---|---|---|
| Versions | 43 (2.1.168 to 2.1.220) | 28 (2.1.221 to 2.1.252) | 27 (2.1.257 to 2.1.286) | 26 (2.1.287 to 2.1.316) | 15 (2.1.317 to 2.1.333) | 21 (2.1.334 to 2.1.358) | 160 |
| Entries | 860 | 735 | 1,825 | 1,749 | 2,378 | 1,901 | 9,448 |
| Plain fixes (first word "Fixed", or a one-line stub) | 557 | 423 | 1,152 | 1,176 | 1,520 | 1,214 | 6,042 |
| Rows | 24 | 24 | 25 | 39 | 47 | 29 | 188 |

The version and entry totals were recounted here by script over the changelog (160 and 9,448; 6,041 fixes by a slightly
different pattern).

| | As the readers gave it | After this check |
|---|---|---|
| Same | 12 | 11 |
| Near | 106 | 98 |
| Adjacent | 70 | 79 |

Ten rows were downgraded and none upgraded. Each is marked "(downgraded)" in section 3. The reasons:
- One "same" to "near": 2.1.210, the footer count of agents waiting on input. Three other readers rated the same kind
  of line "near", because theirs counts sessions and the room's carries a question.
- Nine "near" to "adjacent": 2.1.221 (background sessions report where the work lives; other readers rated
  pointer-like lines adjacent), 2.1.223 (`/code-review` reusing a typed level), 2.1.285 (read-tracking set against the
  SOURCES line; the October reader looked at the same lines and left them out), 2.1.331 (trace-span fields; October
  rated the same kind adjacent), 2.1.317 and 2.1.328 (`onFailure: "block"` reaching more hook types; October rated the
  original option adjacent), 2.1.333 (the runner's notice about unpushed changes), 2.1.345 (a remembered go-ahead set
  against the chair ruling from the record), 2.1.348 (`MEMORY.md` no longer binding, set against the wake page).

Who was first, by row, as section 3 marks each one: **theirs 87, the room 84, unknown, mixed or the same day 17**. Four
rows the readers left "room date unknown" were settled from dates two other readers had checked
(`consonance/hooks/push-gate.js` and `consonance/hooks/delete-gate.js` were both first committed 2026-10-06): three went
to theirs (in two of them the native check is older than the line) and one to the room. A row's "room first" means the room's date is earlier than that
line's publish date; where the line only improves an older native feature, that is not the idea's date.

Rows that rest on a "Fixed" line: **40** (38 wholly, 2 in part): 2 in August, 4 before August, 9 in September, 16 in
October, 3 in November, 6 in December. A fix shows the feature existed by that date, not when it arrived.

### The quote check

A script checked every quoted changelog line in the five month files against the text under its version heading in the
changelog, allowing a trim marked with an ellipsis. **403 quotes were checked. 393 matched under the named version
outright. 10 were flagged and all 10 were cleared by reading them:** six sit under another version that the same row
also names (December rows 5, 11, 17 and 26 each give two or three versions for two quotes), and four are short phrases
quoted with no version at all (the stub line "Bug fixes and reliability improvements" three times, and the phrase
"restart this session fresh"). **No mismatch was found, so no row was dropped or corrected for its quote.** One thing
the check cannot see: December row 11 names 2.1.358 with no quote; that version's one line is about auto mode checking
an `rm` in Git Bash, which fits the row.

---

## 3. By room mechanism

Numbers are those of part A of `00_our_shape.md`. Each row is listed once, under the first mechanism its reader named.
Long lines are trimmed with "…". "First" compares the room's date in part A with the line's publish date.

### 24. Private against public records (10 rows; same)

Room: the rule 2026-10-26; `consonance/hooks/push-gate.js` 2026-10-06; `consonance/hooks/address-gate.js` 2026-12-22.

- 2.1.234 (2026-08-17) · same · theirs first: "Claude is now told to use your account email only to identify you, and not to send it to unrelated services unless you ask"
- 2.1.317 (2026-11-02) · same · theirs first: "Added a check that asks before a web or shell tool call sends your account email address to the network"
- 2.1.321 (2026-11-09) · same · theirs first: "Changed the account email check to refuse only a shell command that holds your email and names a User-Agent, without asking…"
- 2.1.325 (2026-11-13) · same · theirs first: "Improved the account email check: it now also refuses your email as a client's identity in scripts a command runs, file writes, web fetches and MCP calls"
- 2.1.334 (2026-12-01) · same · theirs first: "Improved the account email check: it now also refuses your git email as a client's identity…"
- 2.1.327 (2026-11-17) · near · room first: "Improved commits on newer models and in PowerShell: Claude is now told not to commit files that likely contain secrets"
- 2.1.323 (2026-11-12) · near · room first: "Changed claude.ai chats and Cowork tasks to check a plugin file for secret keys before sending it, and to ask first if it may hold one"
- 2.1.300 (2026-10-14) · near · room first, by 8 days: "Improved mod sharing in the built-in `plugin-authoring` skill: Claude scans a mod's files for keys before opening them…"
- 2.1.280 (2026-09-22) · adjacent · theirs first: "Improved `/ultrareview` uploads: renamed copies of key files, such as `id_rsa copy` or `kubeconfig (1).yaml`, now also stay on your machine"
- 2.1.348 (2026-12-15) · adjacent · room first: "Fixed Claude removing passwords and codes from auto memory after you had asked it to remember them, in conversations started on 2.1.341 through 2.1.346"

How they differ. Theirs narrowed over four releases to one case, the address given as a client's identity, and reaches
scripts, file writes and tool-server calls; the room's refuses the address anywhere in a command and says what it cannot
catch. On secrets, theirs is an instruction at commit time and a scan in single features; the room's is one hook on
every push.
What the docs say: nothing. The docs index was searched for the account or git email check and no page describes it, its
prompt or its off switch (the changelog's "disable the Privacy plugin to stop it" is all there is).

### 21. A usage ledger and token plumbing (15 rows; same)

Room: `consonance/hooks/usage-ledger.js` and `consonance/hooks/model-switch-note.js` 2026-11-21; `consonance/hooks/reread-guard.js` 2026-12-21.

- 2.1.251 (2026-08-28) · same · theirs first: "Added `PreModelSwitch` and `PostModelSwitch` hook events (block, confirm, or annotate a model switch)"
- 2.1.238 (2026-08-20) · same · theirs first (a fix): "Fixed the `/model` and `/effort` cache-miss warning appearing when the prompt cache had already expired"
- 2.1.312 (2026-10-27) · same · theirs first (a fix): "Fixed the `/model` and `/effort` cache warning saying the re-read waits for your next message; a change made while Claude is working can trigger it sooner"
- 2.1.251 (2026-08-28) · near · theirs first: "Added a per-session prompt-cache line to `/cost` (hit ratio, misses, tokens re-cached, warm/cold) and a matching `prompt_cache` object for status line scripts"
- 2.1.243 (2026-08-24) · near · theirs first: "Added a Loops breakdown to `/usage`: per-loop run count, total tokens, tokens per run, and last run…"
- 2.1.174 (2026-06-11) · near · theirs first: "[VSCode] Added usage attribution to the Account & usage dialog (`/usage`) showing cache misses, long context, subagents, and per-skill/agent/plugin/MCP breakdowns over the last 24h or 7d"
- 2.1.299 (2026-10-14) · near · theirs first: "Added `/usage` warnings for max effort, workflows, always-on context and large tool results"
- 2.1.202 (2026-07-06) · near · theirs first (a fix): "Fixed re-invoking an already-loaded skill appending a duplicate copy of its instructions to context"
- 2.1.260 (2026-09-03) · near · theirs first (a fix): "Fixed `/rewind` leaving stale file-read tracking from the rewound-away turns, which caused "File unchanged since last read" stubs and full-file re-injection after external edits"
- 2.1.321 (2026-11-09) · near · theirs first: "Improved sessions with more images than fit in one request: Claude is told whether it has already seen a dropped image, and repeat reads of an unchanged image are limited"
- 2.1.260 (2026-09-03) · adjacent · theirs first: "Added a likely cause for prompt-cache misses (e.g. tool definitions or system prompt changed, idle past the TTL) to `/cost` and the status line's `prompt_cache` field"
- 2.1.300 (2026-10-14) · adjacent · theirs first: "Added `cache_creation_5m_tokens` and `cache_creation_1h_tokens` to the OpenTelemetry `api_request` event, splitting cache writes by lifetime"
- 2.1.331 (2026-11-23) · adjacent (downgraded) · room first, by 2 days: "Added `gen_ai.usage.*`, `gen_ai.response.model` and `gen_ai.operation.name` to `claude_code.llm_request` trace spans…"
- 2.1.327 (2026-11-17) · adjacent · theirs first: "Changed subagent progress summaries in terminal sessions on Amazon Bedrock, Google Vertex AI and Microsoft Foundry to be written from short notes, not the whole conversation, using far fewer tokens"
- 2.1.321 (2026-11-09) · adjacent · theirs first: "Changed background command notifications and TaskStop results to show Claude only the start and end of a command over 1,000 characters, which saves context"

How they differ. Theirs measures one conversation and shows it to the person; the room's keeps one row per turn per
seat in a file, to see which seat moves the weekly limit, and it is fed from their status line. On a repeat read, theirs
answered with a short stub and then removed it (2.1.317, section 6); the room's refuses the read, for builders only.
What the docs say (`https://code.claude.com/docs/en/hooks.md`, `https://code.claude.com/docs/en/prompt-caching.md`):
`PreModelSwitch` receives the old and new model and can cancel the switch or ask for a confirm; a timed-out hook blocks
the switch. With no hook at all, `/model` already asks for a confirm while the cache is warm. On the newest models with
a subscription or an API key the cache is kept across an effort change and no prompt appears. So the room's hook adds a
token figure and a record to a warning that exists without it.

### 33. A worktree per builder, named files per packet (5 rows; same)

Room: 2026-08-26, tightened 2026-09-04.

- 2.1.221 (2026-08-03) · same · theirs first: "Changed sessions forked with `/fork` to create a new worktree of their own instead of working in the original session's checkout"
- 2.1.169 (2026-06-08) · same · theirs first: "Background sessions are now told that shared-checkout edits are blocked until they enter a worktree, avoiding a wasted rejected edit before `EnterWorktree`"
- 2.1.314 (2026-10-30) · near · room first: "Added `permissions.blockWritesOutsideWorkingDirectories`: Write, Edit and NotebookEdit refuse paths outside the working directories in every permission mode"
- 2.1.323 (2026-11-12) · near · room first: "Changed the sandbox on macOS and Linux: `git worktree add`, `move` and `remove` now fail read-only, as do commits in a worktree the session wasn't started in or given, even one inside the project"
- 2.1.327 (2026-11-17) · adjacent · room first: "Changed `ExitWorktree` to ask before removing a worktree that may hold unsaved work…"

How they differ. Theirs is enforced by the client: an isolated session's edits to the main checkout are blocked. The
room's is a rule in the briefs plus two things theirs lacks, named files per packet and commits by named path.
What the docs say (`https://code.claude.com/docs/en/worktrees.md`): `claude --worktree <name>` makes
`.claude/worktrees/<name>/` on its own branch, from the default remote branch unless `worktree.baseRef` is `"head"`.
While isolated, Edit, Write and shell commands aimed at the main checkout are blocked, but a write made by `cp` or a
shell redirect is not seen. A clean worktree is removed on exit; one with changes prompts.

### 45. Subagents for errands, never for the judgment (3 rows; same)

Room: `dev/shell/agents/room-reader.md` 2026-11-21; the working helper 2026-12-22.

- 2.1.271 (2026-09-14) · same · theirs first, by 68 days: "Added `omitClaudeMd` to agent frontmatter and `--agents` JSON, letting custom and plugin subagents run without user, project and local CLAUDE.md files; managed policy files still load"
- 2.1.277 (2026-09-18) · near · theirs first: "Changed subagent results to reach the main agent under a header marking them as subagent output, with the result indented, so text in a subagent's result cannot pass as the session's own instructions"
- 2.1.203 (2026-07-07) · adjacent · theirs first: "Improved subagent behavior: agents are now less likely to re-delegate their entire task to another subagent"

How they differ. The switch is theirs and the room's reader is built on it. The rules around the helper are the room's:
it reports paths and lines, the seat opens the cited line itself, and it is never told the seat's guess first.
What the docs say (`https://code.claude.com/docs/en/sub-agents.md`): `omitClaudeMd` leaves out the user, project and
local instruction files; managed policy files still load, and so do a subfolder's instruction file and path-scoped rules
when the helper works there. A helper gets saved memory only if its definition has a `memory` field. A fork, by
contrast, inherits the whole conversation, system prompt, tools, model and prompt cache.

### 47. The person is asked for decisions, never to carry messages (11 rows; near)

Room: `consonance/tools/ask.js` 2026-08-28.

- 2.1.210 (2026-07-14) · near (downgraded from same) · theirs first, by 45 days: "The agents footer hint now shows how many background agents are waiting on your input, with a brief color emphasis when the count changes"
- 2.1.205 (2026-07-08) · near · theirs first: "Improved agent view: rows now show a colored state word and a classifier-written headline instead of raw tool call text, and the peek opens with full status including the exact ask for blocked sessions"
- 2.1.259 (2026-09-02) · near · room first, by 5 days: "[VSCode] Added an Active quick filter and a status filter menu (Needs input, Working, Completed) to the session list sidebar"
- 2.1.295 (2026-10-08) · near · room first: "Added Program Status Protocol (OSC 7501) support: terminals that implement it can show whether Claude Code is working, waiting on you, or done"
- 2.1.325 (2026-11-13) · near · room first: "Changed Esc on a background MCP task's question to "answer later": nothing is sent to the server, and the question stays in `/tasks`"
- 2.1.325 (2026-11-13) · near · room first: "Improved MCP tasks: Claude is now told when a task is waiting for your answer, and can point you to `/tasks`"
- 2.1.326 (2026-11-16) · near · room first: "Improved Program Status Protocol (OSC 7501) reports: background commands, monitors and MCP tasks are listed, and a session waiting on them shows as working instead of done"
- 2.1.334 (2026-12-01; also 2.1.340, 2026-12-08) · near · theirs first as an idea: "[VSCode] Added a dot on the Session history button and a "Needs input" label in the history, in the new look, for a session you switched away from that is waiting for you"
- 2.1.186 (2026-06-22) · adjacent · theirs first: "Changed background subagents to surface permission prompts in the main session instead of auto-denying; the dialog shows which agent is asking, and Esc denies just that tool"
- 2.1.319 (2026-11-06) · adjacent · room first: "Added `permissions.denyInsteadOfPrompting` setting: a tool call that would wait on a permission prompt is denied and the turn continues, in terminal sessions, subagents and teammates"
- 2.1.349 (2026-12-16) · adjacent · room first: "Improved auto mode, when connected to Anthropic directly, to also ask you about a command it blocked in a subagent, once the subagent has finished"

How they differ. Theirs marks any session that is waiting, from outside, with no work by the agent. The room's seat
writes its own question, separates what only the person can answer from what a seat can rule on, and puts a decision as
one page. The "needs input" state is older on their side than this scan (part C of `00_our_shape.md` puts the agents
view at 2.1.139), so the room was not first on the idea.

### 27. One baton, a fixed table of who may ring whom, an inbox that waits (18 rows; near)

Room: the control plane 2026-06-29; the baton 2026-09-02; `consonance/hooks/send-gate.js` 2026-12-05; `consonance/src-tauri/src/waiting.rs` 2026-12-22.

- 2.1.224 (2026-08-07) · near · room first, by 39 days: "Added cross-session `SendMessage`: Claude Code sessions can now message each other, on any of your machines, with `ListAgents` to discover them (macOS and Linux)"
- 2.1.236 (2026-08-19) · near · not settled: "Added `notify_when_idle` to cross-session `SendMessage`: ask another Claude Code session on this machine to send one notice when it next goes idle — opt-in, one-shot, no polling (macOS and Linux)"
- 2.1.238 (2026-08-20) · near · not settled: "Cross-session messaging: a session whose inbox drops your messages (rate limit or full queue) now tells your session, instead of the messages vanishing silently"
- 2.1.222 (2026-08-04) · near · theirs first, by 20 days: "Improved auto mode safety: messages sent to other agent sessions via `SendMessage` are now evaluated by the permission classifier before dispatch"
- 2.1.271 (2026-09-14) · near · room date unknown (a fix): "Fixed cross-session messages held by the receiving session's permission-mode policy leaving no trace: headless senders now get a delivery notice, and `SendMessage` results no longer imply it was read"
- 2.1.288 (2026-10-02) · near · theirs first (a fix): "Fixed Claude reporting a message to another session as delivered when that session held it: the notice now says it wasn't delivered and names the session…"
- 2.1.290 (2026-10-05) · near · theirs first, by 61 days (a fix): "Fixed `--restricted` (and `CLAUDE_CODE_RESTRICTED=1`) sessions opening the cross-session messaging socket"
- 2.1.333 (2026-11-30) · near · room date unknown: "Added a `session.state` event for mods (busy, waiting, idle), with `state` on `$.session.info()`; existing `*` and `session.*` hooks start hearing it"
- 2.1.333 (2026-11-30) · near · not settled: "Added a notice when a held message from another session expires unanswered"
- 2.1.332 (2026-11-24) · near · room first: "Added "Always deliver" to the prompt for held messages from other sessions"
- 2.1.323 (2026-11-12) · near · room first: "Changed split-pane agent teammates to check that requests come from their team lead: one that outlives its lead has its asks refused, and plan approvals must be re-sent after `/clear` or `/resume`"
- 2.1.327 (2026-11-17) · near · not settled (a fix): "Fixed messages sent from another session with "later" priority joining the running turn, instead of waiting for it to end, in Remote Control and Claude Desktop sessions"
- 2.1.339 (2026-12-07) · near · room first (a fix): "Fixed Claude not being told when a message it sent to another session on the same computer was lost because that session ended before reading it"
- 2.1.339 (2026-12-07) · near · room first: "Changed permission prompts and questions to wait while you have an unsent message: send, clear or stash it (Ctrl+S) to answer"
- 2.1.251 (2026-08-28) · adjacent · theirs first: "Improved framing of messages from your own subagents: Claude is told the sender is a worker inside this session, not an unrelated Claude session"
- 2.1.269 (2026-09-11) · adjacent · room date unknown: "[Claude Code on the web] Added taking back a queued message in a cloud session before Claude reads it…"
- 2.1.287 (2026-10-01) · adjacent · room first: "Changed replies from `claude agents` to arrive as queued messages; slash commands other than `/stop` sent while a turn is running now run when it ends"
- 2.1.309 (2026-10-22) · adjacent · room first (a fix): "Fixed ctrl+o not showing messages from other agents and sessions that are still waiting to be delivered; they now appear in full under the transcript, marked as waiting"

How they differ. Theirs is open: any session to any, the body carried in the message, across machines, with a switch on
the receiver. The room's has a fixed table of who may ring whom, one baton, sends a path and never the content, and
counts a message delivered only when the receiver's own transcript shows it. Through the autumn their fixes walked
toward the room's rule that sent, queued, delivered and read are different states; they still have no positive proof of
arrival.

### 15. Telling the compaction what to keep, and putting state back (7 rows; near)

Room: `consonance/hooks/precompact-preserve.js` and `consonance/hooks/sessionstart-state.js` 2026-08-18.

- 2.1.269 (2026-09-11) · near · room first (a fix): "Fixed the git status Claude is told after a compaction: it is now the current status, not the one from the start of the session"
- 2.1.304 (2026-10-19) · near · room first, by 62 days: "Changed compaction to send Claude the skill list again afterwards; `/reload-skills` now sends only new or changed skills"
- 2.1.311 (2026-10-26) · near · room first (a fix): "Fixed Claude seeing stale MEMORY.md and CLAUDE.md content right after automatic compaction when those files were edited earlier in the session"
- 2.1.333 (2026-11-30) · near · room first (a fix): "Fixed the spinner staying on "Running SessionStart hooks…" until the turn ended after a mod's `session.compact` hook replaced an auto-compaction (anthropics/claude-code#106462)"
- 2.1.337 (2026-12-04; also 2.1.347, 2026-12-14) · near · room first: "Improved MCP tool calls after compaction on third-party providers or with telemetry or feature flags turned off: Claude now knows which tools it had loaded and can load them again"
- 2.1.239 (2026-08-21) · adjacent · not decidable: "Improved the reminder shown after compaction so a skill's original arguments are not re-run as a new request"
- 2.1.305 (2026-10-20) · adjacent · room first (a fix): "Fixed cloud sessions and teammates not telling Claude when a compaction had to leave the oldest messages out of its summary to fit"

How they differ. Both admit a summary does not carry everything and put things back mechanically afterwards. Theirs
puts back what the client itself knows (instruction files, skills, git status, loaded tools). The room's puts back the
room's own state and, through the hook before the compaction, tells the summary which kinds of line must survive.
What the docs say (`https://code.claude.com/docs/en/context-window.md`, `https://code.claude.com/docs/en/hooks.md`,
`https://code.claude.com/docs/en/model-config.md`): after a compaction the project's root instruction file, unscoped
rules, saved memory, skill descriptions, the git status and a plan are reloaded from disk; instructions given only in
conversation are lost, and what hooks added earlier is summarised. A `PreCompact` hook's output "becomes instructions
for the compaction summary" and should stay under 10,000 characters. `PostCompact` cannot inject. `SessionStart` hooks
matching `compact` run and their output is added. The default window is about 400K tokens on 1M models. All of this is
the ground the room's two hooks already stand on.

### 16. Going fresh at a task boundary (9 rows; near)

Room: the cut at the hand-back 2026-11-21; the fresh-start rule 2026-12-14.

- 2.1.191 (2026-06-24) · near · theirs first: "Added `/rewind` support for resuming a conversation from before `/clear` was run"
- 2.1.268 (2026-09-10) · near · theirs first (a fix): "[Claude Tag] Fixed a channel's long-running session being replaced with a fresh one mid-conversation; the scheduled refresh now waits until the channel and its threads are quiet"
- 2.1.304 (2026-10-19) · near · theirs first, by 33 days: "Added a warning on Pro and Max plans when resuming an inactive conversation would use a noticeable share of your 5-hour usage limit: resume anyway, or start a new conversation and Claude can look up the previous one if you refer to it"
- 2.1.290 (2026-10-05) · near · theirs first (a fix): "Fixed agent view's "restart this session fresh" re-sending an earlier message from the session instead of starting with an empty conversation"
- 2.1.301 (2026-10-15) · near · theirs first (a fix): "Fixed the "new task? /clear to save tokens" hint coming back right after you interrupt a response"
- 2.1.333 (2026-11-30) · near · split: "Added `$.session.load` for mods to resume, clear, branch or rewind the conversation between turns"
- 2.1.334 (2026-12-01) · near · theirs first: "Changed auto-compact's per-model auto setting to near 400K on most current 1M models, `-p` and SDK runs too (rolling out; on now with third-party providers or telemetry off); see `/autocompact`"
- 2.1.169 (2026-06-08) · adjacent · theirs first for the words: "Background sessions now preserve `--ide`, `--chrome`, `--bare`, `--remote-control`, and other flags across retire→wake, and respawn state validation was hardened"
- 2.1.296 (2026-10-09) · adjacent · theirs first: "Added `autoCompactWindow` to subagent frontmatter and `--agents` definitions, so a subagent can auto-compact earlier than the main conversation's window"

How they differ. Theirs advises the person (a hint, a warning at resume, a restart key) or shortens by summary at a
size. The room's ends the conversation at the work's own boundary without asking, wakes the seat from a written core,
its map and the hand-back, and keeps the old transcript. Theirs has no task boundary; the room's trusts no summary.

### 19. Keep-warm (9 rows; near)

Room: the plan of 2026-09-21; `consonance/src-tauri/src/warm.rs`.

- 2.1.299 (2026-10-14) · near · room first, by 23 days: "Added idle compaction in the terminal: a 200K+ token conversation left idle for about 54 minutes is compacted before its one-hour prompt cache expires, so your next message doesn't reprocess it all"
- 2.1.314 (2026-10-30) · near · room first: "Added idle compaction to VS Code and Claude Desktop's Code tab: a 200K+ token conversation left idle is summarized, and the summary is used on your next message if the prompt cache has expired"
- 2.1.304 (2026-10-19) · near · room first (a fix): "Fixed self-paced `/loop` wakeups scheduled at the 1-hour maximum firing just after the 1-hour prompt cache expired, so those wakeups no longer re-read the conversation uncached"
- 2.1.318 (2026-11-03) · near · room first: "Changed background subagents to move a shell command to the background after 3 minutes on all providers, so the prompt cache doesn't expire while it runs"
- 2.1.347 (2026-12-14) · near · room first: "[VSCode] Added to the new look: a Delete button in a chat's session history (anthropics/claude-code#91945), and the minutes left on the prompt cache (anthropics/claude-code#115157)"
- 2.1.243 (2026-08-24) · adjacent · theirs first: "Added `promptCacheTtl` and `subagentPromptCacheTtl` settings so API-key and cloud-provider users can keep a 1-hour prompt cache on the main conversation while subagents stay at 5 minutes"
- 2.1.296 (2026-10-09) · adjacent · room first (a fix): "[VSCode] Fixed the prompt cache clock reading warm after the panel caught up on messages late, such as after the display was off or a remote window reconnected"
- 2.1.333 (2026-11-30) · adjacent · room first: "Added `promptCache` to a mod's `$.session.usage()` and `session.measure`: whether the prompt cache is warm, when it expires and why it last missed"
- 2.1.318 (2026-11-03) · adjacent · room first: "Changed subagent progress summaries on Bedrock, Vertex, Foundry, or with telemetry off: on a cold prompt cache, one can now wait up to 5 minutes for the subagent's pending response"

How they differ. Same problem, an idle session falling out of the one-hour cache. Theirs shrinks the conversation so the
miss is cheap; the room's sends a small message so there is no miss and nothing is summarised. The two work against
each other, which the 12-02 match already says.
What the docs say (`https://code.claude.com/docs/en/settings-reference#idlecompaction`,
`https://code.claude.com/docs/en/prompt-caching.md`): `idleCompaction` is on by default; it runs when the context is at
or above 200,000 tokens, the cache is on the one-hour lifetime and about an hour has passed. The main conversation gets
one hour on a subscription inside plan usage and five minutes with an API key, a cloud provider or usage credits past
the limit. The docs describe nothing that keeps an idle session's cache warm. So keep-warm itself is still the room's
alone.

### 9. A small core that is always loaded, with the rest opened by path (8 rows; near)

Room: 2026-12-14 (`consonance/src-tauri/brief/core/README.md`).

- 2.1.206 (2026-07-09) · near · theirs first, by 158 days: "Added a `/doctor` check that proposes trimming checked-in `CLAUDE.md` files by cutting content Claude could derive from the codebase"
- 2.1.248 (2026-08-27) · near · theirs first: "Improved the Workflow tool's prompt footprint: its description is now about 1k tokens instead of 5.7k, with the script-writing reference moved into a bundled `workflow-authoring` skill"
- 2.1.229 (2026-08-12) · near · theirs first: "Improved workflow fan-outs to stagger same-prefix sibling agents so subsequent agents read the cached prompt prefix instead of re-paying it…"
- 2.1.275 (2026-09-17) · near · theirs first: "Improved prompt caching for a `--system-prompt` that contains a `__SYSTEM_PROMPT_DYNAMIC_BOUNDARY__` line: the text above it is now cached globally, as the SDK's array form already is"
- 2.1.281 (2026-09-23) · near · theirs first: "Improved the large CLAUDE.md startup notice to also count instruction files together, so many mid-sized files and @-imports are caught"
- 2.1.334 (2026-12-01) · near · theirs first: "Changed `--system-prompt` with a `__SYSTEM_PROMPT_DYNAMIC_BOUNDARY__` line on Bedrock, Agent Platform, Foundry, gateways or with experimental betas off: the text above it gets its own cache breakpoint"
- 2.1.354 (2026-12-21) · near · theirs first for the limit: "Added a start-up warning and a `/status` line when auto memory's `MEMORY.md` is over its 200-line or 25KB load limit"
- 2.1.309 (2026-10-22) · adjacent · theirs first (a fix): "Fixed sessions compacting repeatedly after reading files under a very large nested CLAUDE.md; a nested CLAUDE.md over the size limit now loads only its start"

How they differ. Theirs measures and warns that the startup text is too heavy, or cuts a file at a size and loads its
start, leaving no pointer to the rest. The room's carves a core by hand to under 12 KB, leaves a path to each part that
was cut, and carries a line against the known failure (seeing the path and answering from the head anyway).
What the docs say (`https://code.claude.com/docs/en/memory.md`): the nearest native thing to "a small core, the rest by
path" is saved memory. The first 200 lines or 25KB of `MEMORY.md` load at session start; topic files do not, and
"Claude reads them on demand using its standard file tools." That is the room's layout, for memory the model wrote
itself, with no line against the failure and no stamp of what the index was built from.

### 37. Rules that matter are hooks that refuse (15 rows; near)

Room: `consonance/GATES.md`; the dispatch gate 2026-08-24; the push and delete gates 2026-10-06; the wake gate 2026-11-13.

- 2.1.205 (2026-07-08) · near · theirs first, by 90 days (a fix): "Fixed Windows worktree removal deleting files outside the worktree when an NTFS junction or directory symlink existed inside it"
- 2.1.281 (2026-09-23) · near · theirs first; the native check is older (a fix): "Fixed a recursive `rm` whose target is only command-substitution output, such as `rm -rf "$(pwd)"`, running unprompted in auto and `--dangerously-skip-permissions` mode…"
- 2.1.309 (2026-10-22) · near · theirs first; the native check is older: "Changed the dangerous `rm` and `rmdir` prompt in bypass permissions mode in the Desktop app and VS Code to deny the command at once with a rewrite hint, so unattended sessions keep going"
- 2.1.307 (2026-10-21) · near · room date unknown: "Added the `claude_code.safety_event` OpenTelemetry event for each tool call a permission rule, auto mode, a safety check, a hook or the sandbox stopped, prompted or sent back"
- 2.1.347 (2026-12-14; also 2.1.348, 2026-12-15) · near · room first, by 69 days: "Added a check on macOS, Linux and WSL that refuses to `rm` your home folder, the whole disk or a top-level system folder, even in a script; not on self-hosted runners or with a temporary config folder"
- 2.1.352 (2026-12-17) · near · room first (a fix): "Fixed removing a worktree deleting the files of a disk or folder mounted inside it (Linux and WSL)"
- 2.1.178 (2026-06-15) · adjacent · theirs first: "Improved auto mode: subagent spawns are now evaluated by the classifier before launch, closing a gap where a subagent could request a blocked action without review"
- 2.1.295 (2026-10-08) · adjacent · theirs first: "Added `onFailure: "block"` for command and HTTP hooks: a hook that can't start, times out, or exits with an unexpected code blocks the action instead of letting it through"
- 2.1.317 (2026-11-02) · adjacent (downgraded) · theirs first: "Added `onFailure: "block"` for Agent SDK hook callbacks, so a callback that fails blocks the action instead of letting it run"
- 2.1.328 (2026-11-18) · adjacent (downgraded) · theirs first: "Added `"onFailure": "block"` for `mcp_tool` hooks, as for command and HTTP hooks: a hook whose call fails blocks the action"
- 2.1.300 (2026-10-14) · adjacent · room first: "Added support for rewriting a workflow agent's `prompt` and `model` in the `agent.spawn` mod hook, which could only refuse workflow agents before"
- 2.1.312 (2026-10-27) · adjacent · theirs first (a fix): "Fixed Claude overwriting a very large CLAUDE.md, rules file or @-included file in a subdirectory after seeing only its start; Write now asks Claude to read it all or edit in place"
- 2.1.330 (2026-11-20) · adjacent · room first: "Changed more `rm` commands aimed at the root, home, a top-level folder or the working folder to ask for approval; where nobody can answer, they're refused"
- 2.1.327 (2026-11-17) · adjacent · room date unknown: "Added a list in `/status` of broken agent, skill, command and output style files, keybinding errors, an unavailable sandbox, ignored permission settings and hook matchers that never match"
- 2.1.353 (2026-12-18; also 2.1.354, 2026-12-21) · adjacent · mixed: "Changed `mcp_tool` hooks to block the action they guard in some cases when their server's connection or session is lost; set `"onFailure": "continue"` on the hook to let the action go ahead"

How they differ. Theirs guards a fixed list of dangerous targets (home, root, drives) and judges safety with a model.
The room's guards what is inside the target (a junction that leads elsewhere), checks form and sources as well as
safety, and gives each gate its reason and an off switch. Theirs supplies the place a gate runs and the switch for what
happens when the gate itself breaks; the checks are the room's.

### 32. The hand-back: a file written to be stopped early (6 rows; near)

Room: the verdict gate 2026-12-19 to 12-22.

- 2.1.260 (2026-09-03) · near · theirs first: "Improved structured output: Workflow `agent({schema})` rejects a JSON Schema that can never be satisfied up front, and retry-cap errors now include the last validation failure"
- 2.1.325 (2026-11-13) · near · theirs first: "Improved subagents cut off at the output token limit: they are now asked for the whole answer again, more briefly, instead of returning only its end"
- 2.1.327 (2026-11-17) · near · theirs first: "Improved subagent answers that hit the output token limit twice: they now more often come back whole or say up front that they are partial"
- 2.1.353 (2026-12-18) · near · theirs first (a fix): "Fixed `SubagentStop` hooks being unable to block a subagent that reports through `SubagentHandback` (up to `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` times); `last_assistant_message` now holds that report"
- 2.1.285 (2026-09-29) · adjacent · theirs first: "Improved subagents in auto mode: a subagent's run now ends as soon as it hands its report back to its caller, instead of taking extra turns that reach no one"
- 2.1.299 (2026-10-14) · adjacent · theirs first (a fix): "Fixed `claude plugin eval` passing runs that the API refused: a run that ends on an API error now scores 0 without grading and makes the suite exit 1"

How they differ. Theirs checks a helper's report against a schema or repairs a cut report by asking again. The room's
shapes the report beforehand: a file, its verdict in the first 15 lines, refused over 16,000 bytes, with the builder's
own line on whether the brief matched the files. A schema has no place for "the brief was wrong".

### 31. The work graph (2 rows; near)

Room: `consonance/src-tauri/src/graph.rs` 2026-12-14.

- 2.1.271 (2026-09-14) · near · theirs first, by 91 days: "Changed auto mode so a subagent reports back to its caller through a dedicated hand-back call that the safety classifier reviews, instead of its last message being reviewed after the fact"
- 2.1.345 (2026-12-10) · adjacent · theirs first: "Added a way to resume workflows that failed or that you stopped: press `p` in `/workflows`. Agents that had finished don't run again"

How they differ. Both make the hand-back an explicit act with its own verb, so a check can run at that moment. Theirs
checks the content for safety and still returns the report into the caller's context. The room's verb carries only a
path and the gates read form and verdict. The changelog's word for it is "hand-back", which is the room's word too; who
used it first was not checked.

### 26. A ring is a pointer, never the content (8 rows; adjacent, one near)

Room: the pointer rule 2026-09-01; NEXT 2026-09-16; SOURCES 2026-10-02.

- 2.1.327 (2026-11-17) · near · room first: "Improved the reminder about a completed subagent after compaction: if Claude can't read the agent's output file, it is now told to ask the agent with `SendMessage`"
- 2.1.221 (2026-08-03) · adjacent (downgraded) · theirs first: "Changed background sessions to commit and push to preserve work, open a draft PR only when the task calls for one, follow your CLAUDE.md git instructions, and always end by reporting where the work lives"
- 2.1.212 (2026-07-16) · adjacent · theirs first: "Reduced token usage in inter-agent messaging: `SendMessage` bodies are no longer duplicated into replayed history and tool results"
- 2.1.277 (2026-09-18) · adjacent · room first, by 17 days: "Removed the deprecated TaskOutput tool; Claude reads a background task's output file with Read instead, and the `taskOutputMaxChars` setting and `TASK_MAX_OUTPUT_LENGTH` no longer have any effect"
- 2.1.285 (2026-09-29) · adjacent (downgraded) · theirs first (a fix): "Fixed Artifact tool publishes after a conversation rewind (Esc Esc) overwriting a file's newer content that Claude had read only in the rewound turns; the publish is now refused until Claude re-reads the file"
- 2.1.299 (2026-10-14) · adjacent · room first: "Added `CLAUDE_CODE_DISABLE_FILE_MENTIONS` environment variable: Claude gets the paths of `@` file mentions to read with its file tools, not the files' contents"
- 2.1.346 (2026-12-11) · adjacent · room first: "Changed results of background MCP tools over 50,000 characters to be saved to a file, to use less context; a tool can raise this with `anthropic/maxResultSizeChars`"
- 2.1.347 (2026-12-14) · adjacent · room first (a fix): "Fixed subagents being unable to write `.md` files whose names start with report, summary, findings or analysis (anthropics/claude-code#44657, anthropics/claude-code#81475)"

How they differ. Theirs sends a path only past a size, and only for tool output; a helper's report still comes back as
text. The room's sends a path always, by rule, for what one seat says to another, commits the file first, and says what
the sender opened and who acts next.

### 36. Tiers: just do it, check it, prove it (4 rows; near)

Room: the rule 2026-10-19; `consonance/hooks/tier-gate.js` 2026-12-02.

- 2.1.304 (2026-10-19) · near · the same day: "[Code Review] Added review levels to Code Review: Owners choose Quick, Standard (the default), or Deep for the organization, and can give individual repositories their own level"
- 2.1.202 (2026-07-06) · near · theirs first, by 105 days: "Changed `/review <pr>` back to a fast single-pass review; use `/code-review <level> <pr#>` for the multi-agent review at a chosen effort level"
- 2.1.286 (2026-09-30) · near · theirs first: "Improved commit guidance: when your project or user skills include one named `verify`, Claude is now told to run it right before committing, except for docs-only and tests-only commits"
- 2.1.223 (2026-08-05) · adjacent (downgraded) · theirs first: "Changed `/code-review` with no effort level to reuse the level you typed last; type a level like `/code-review high` to change it"

How they differ. Theirs is a level of review picked by a person or an owner, per review or per repository. The room's
is a level of checking chosen once per packet by one question (would a mistake be seen at once, and is it cheap to
undo), and a hook refuses a packet with no level.

### 40. Second readers and critics, and how they are kept independent (6 rows; near)

Room: the second reader 2026-10-01, off since 2026-11-25; the leads lock 2026-12-22.

- 2.1.287 (2026-10-01) · near · the same day: "Added You should know, a built-in mod where a side agent watches your back and flags things you or Claude might miss…"
- 2.1.215 (2026-07-19) · near · theirs first: "Claude no longer runs the `/verify` and `/code-review` skills on its own; invoke them with `/verify` or `/code-review` when you want them"
- 2.1.287 (2026-10-01) · near · room date unknown (a fix): "Fixed `/advisor` pairing checks: Sonnet 5.5 can now advise Opus 4.7 and 4.8, and advisors the API would refuse are flagged up front instead of being silently dropped"
- 2.1.274 (2026-09-16) · adjacent · room first for the finding: "Changed `/code-review` to use leaner inline review prompts for every model that has no tuned settings of its own, instead of spawning many review subagents"
- 2.1.292 (2026-10-06) · adjacent · room first: "[Code Review] Fixed reviews ignoring a CLAUDE.md's rules when the pull request edits that file; reviews now use its version from the base branch"
- 2.1.333 (2026-11-30) · adjacent · room first: "Added REVIEW.md support to `/code-review`: local reviews now follow the root REVIEW.md on your repository's default branch"

How they differ. Both built a side reader that fires unasked, and both pulled back from review that starts itself. The
room scored its reader, dropped it by its own rule and published the numbers; theirs shipped opt-in and no line reports
a score. The room keeps a reader independent by holding the planners' guesses back; theirs keeps the reviewer's rules
out of reach of the change under review.

### 52. Parts are retired by measurement, and kept on disk (4 rows; near)

Room: the first published null 2026-09-01.

- 2.1.261 (2026-09-04) · near · room first, by 3 days: "Added `/skill-doctor` to show which loaded skills go unused and what they cost in context, so you can prune them"
- 2.1.335 (2026-12-02) · near · room first: "Added `/claude-api harness-audit` to find agent harness code written for older models (loop limits, sub-agents, context management, injected reminders, session-start code) and propose fixes as a diff"
- 2.1.347 (2026-12-14) · near · room first: "Added `/eval-builder` (beta on paid Claude plans) to test `/code-review` on your past pull requests and see if a `REVIEW.md` change helps"
- 2.1.354 (2026-12-21) · adjacent · room first: "Improved `/doctor prompt-audit` to check saved memories and find writing-style rules, such as "sacrifice grammar", that make Claude's writing worse"

How they differ. Theirs counts use, or has a model judge which parts look stale, and proposes deletion. The room's
counted whether a part helped, published the null, and switched the part off while keeping it. Theirs has a ready-made
back-test over past pull requests, which the room has nothing like.

### 17. The attic and the retired seats (5 rows; near)

Room: `exo_memory/record/retired_seats_2026-09-11.md` 2026-09-11.

- 2.1.257 (2026-09-01) · near · theirs first, by 10 days: "[VSCode] Changed "Delete session" to "Archive session": archived sessions move to a collapsible "Archived sessions" group at the bottom of the list with an Unarchive action"
- 2.1.196 (2026-06-29) · near · theirs first (a fix): "Fixed waking a background job permanently deleting its conversation and re-running the original prompt when the transcript probe misread a real transcript; the file is now set aside, never deleted"
- 2.1.248 (2026-08-27) · adjacent · theirs first (a fix): "Fixed Claude Desktop and Cowork sessions disappearing after 30 days: the transcript cleanup now keeps desktop-written sessions while they are in the app…"
- 2.1.319 (2026-11-06) · adjacent · room first: "Added an "Earlier in this session" row to `/tasks` that lists finished subagents, so you can reopen one and message it even after it leaves the list or you restart"
- 2.1.323 (2026-11-12) · adjacent · room first: "Changed `claude rm` and the agents view to say a session is removed from the list, not deleted; `claude rm` help says the conversation is kept and `claude --resume` lists it"

How they differ. Theirs archives in one editor on one machine and still deletes old transcripts on a timer by default.
The room's deletes nothing, holds replaced seats as well as conversations, and keeps a dated list that travels with the
repo.

### 7. With you, not above you (4 rows; near)

Room: `consonance/src-tauri/src/gate.rs` 2026-06-29; the stance 2026-06-26.

- 2.1.198 (2026-07-01) · near · room first, by 2 days: "Subagents now treat messages from the agent that launched them as normal task direction; an agent's message is still never treated as the user's approval"
- 2.1.224 (2026-08-07) · near · room first, by 39 days: "Added `crossSessionInbound` and `dialogExpiry` settings: cross-session messages sent to a session running with bypassed permissions are held for your approval, and messages to other sessions auto-deliver"
- 2.1.304 (2026-10-19) · near · room first: "Added `decider: "person"` to a mod's `tool.check` answer: only the permission dialog or a host's callback can approve the ask, and it is refused with the mod's reason where nobody can be asked"
- 2.1.333 (2026-11-30) · adjacent · room first: "Added reading another saved session of the project with `$.session.messages({ id })`, for mods in terminal sessions"

How they differ. Theirs is a line in the prompt (an agent's message is never the person's approval) and a hold on the
receiver that expires. The room's is in the app's code: an out-of-route request waits as a card and does not expire,
and a test keeps the parts that read and decide away from the part that types.

### 12. Dated, append-only records (4 rows; near)

Room: `exo_memory/BOOT.md` 2026-06-24, journal entries from 2026-06-08.

- 2.1.186 (2026-06-22) · near · about the same time: "Improved memory: the agent is now reminded to compact its `MEMORY.md` index when nearing the size limit"
- 2.1.214 (2026-07-18) · near · room first: "Added an ISO `modified` timestamp to memory file frontmatter"
- 2.1.205 (2026-07-08) · adjacent · room first: "Added an auto mode rule that blocks tampering with session transcript files"
- 2.1.296 (2026-10-09) · adjacent · room first: "[Claude Tag] Added creating, editing and deleting workspace and channel memory files on the Activity page's Memory tab for members with the Claude Tag Admin permission"

How they differ. Both keep memory in files outside the model. The rule under it is opposite: theirs compacts the index
in place and lets a person edit and delete; the room's grows by appending, and a correction is a new dated entry.

### 13. A map per seat, one writer per file (3 rows; near)

Room: `exo_memory/map/README.md` 2026-07-31.

- 2.1.347 (2026-12-14) · near · room first (a fix): "Fixed Claude overwriting saved memories that it hadn't read, or lines that another session had added to `MEMORY.md`"
- 2.1.268 (2026-09-10) · adjacent · room first, by 41 days: "[Claude Tag] Changed memory in public channels: each channel now keeps its own notes, and Claude no longer recalls notes it saved in other public channels; workspace notes stay shared"
- 2.1.333 (2026-11-30) · adjacent · room first: "Added compare-and-set for files in mods: `$.fs.stat` returns a `version`, and `$.fs.write` and `$.fs.remove` accept `ifVersion`"

How they differ. Theirs lets several sessions write one memory file and guards the write. The room's gives each file
one writer, so there is no race to settle.

### 14. A page each seat keeps for itself, put back after every compaction (1 row; near)

Room: `consonance/hooks/sessionstart-pinned.js` 2026-12-02.

- 2.1.333 (2026-11-30) · near · theirs first, by 2 days: "Added `lasts: "transcript"` to `$.state.set`, so a mod's value comes back on resume and fork, follows a rewind and survives compaction"

How they differ. Theirs is a value store for plugin code, tied to the transcript; it is not text placed in front of the
model. The room's is a page the seat writes for itself, put back word for word, and it outlives the transcript.

### 22. Handoffs between machines through the repo (4 rows; adjacent, one near)

Room: the launch sync 2026-09-09; the written handoff 2026-11-04.

- 2.1.328 (2026-11-18) · near · room first, by 14 days: "Improved resumed self-hosted runner sessions: Claude now checks whether its earlier work is still there, and says what is missing"
- 2.1.333 (2026-11-30) · adjacent (downgraded) · room first: "Self-hosted runner: Added a one-time notice to a subagent resumed by a new Claude Code process, on any runner, that earlier unpushed file changes may be gone"
- 2.1.311 (2026-10-26) · adjacent · room first: "Improved `/teleport` and `claude --teleport` to warn when a compacted cloud session loads from its last compaction, so the messages it summarized aren't in the local copy"
- 2.1.328 (2026-11-18) · adjacent · room first: "Improved cross-session messaging: Claude now explains that Remote Control is off when a cloud session or another computer is not listed"

How they differ. Theirs still moves the conversation between machines and warns about what did not come. The room
stopped moving conversations and moves a written handoff, pulled and verified before it starts.

### 18. A witnessed interval (7 rows; adjacent, one near)

Room: the time line 2026-07-18; the body line 2026-11-13.

- 2.1.251 (2026-08-28) · near · room first, by 41 days: "`SessionStart` resume hooks now receive session staleness and the estimated re-cache cost"
- 2.1.246 (2026-08-25) · adjacent · room first: "Added the turn's completion time to the end-of-turn duration line, e.g. `✻ Sautéed for 23s · done 6:05 PM`"
- 2.1.332 (2026-11-24) · adjacent · room first: "Improved resuming a session in Code Mode: Claude is now told up front that its earlier script variables are gone"
- 2.1.327 (2026-11-17) · adjacent · room first: "Added a line when a resumed session's earlier messages can't be loaded"
- 2.1.345 (2026-12-10) · adjacent · room first, by 27 days: "Added `model` and `context_window.context_window_size` to what tool, permission and Stop hooks receive"
- 2.1.348 (2026-12-15) · adjacent · room first: "Improved Remote Control and cloud sessions on desktop and web: they now show how far the branch is behind its base, and when its pull request has new commits to pull"
- 2.1.354 (2026-12-21) · adjacent · room first: "Improved subagents resumed after your plan's usage limit: they're now told that files may have changed, so they're less likely to overwrite edits you made during the wait"

How they differ. Theirs shows the clock to the person, or gives the gap once, at resume, to a hook. The room's gives
the clock and the gap to the seat on every turn, and a line of body facts at every wake.

### 43. Recall at the moment of the message (2 rows; near, both fixes)

Room: the problem named 2026-09-16; the hook's null result 2026-12-20; the finder swarm 2026-12-22.

- 2.1.288 (2026-10-02) · near · theirs first (a fix): "Fixed session titles, memory recall and prompt hooks failing on Mantle or behind gateways that reject structured outputs; added `CLAUDE_CODE_DISABLE_STRUCTURED_OUTPUTS` to turn structured outputs off"
- 2.1.286 (2026-09-30) · adjacent · theirs first (a fix): "[Claude Tag] Fixed memory recall finding nothing in organizations that cannot use the default Sonnet model"

How they differ, and the follow-up the October file asked for. The changelog shows a native step called "memory recall"
that is a side request with a structured answer and, in the Slack product, a call to a mid-size model. It existed by
2026-06-10 (2.1.172, a fix about recall "not finding mounted team memory stores", noted by the August reader). That is
the outline of the room's blind "finder". **The docs do not confirm it.** The memory page
(`https://code.claude.com/docs/en/memory.md`) says only that the index loads at start and that Claude reads topic files
"on demand using its standard file tools"; it describes no separate recall step, what such a step is given, or how well
it finds. The Slack product's memory page (`https://claude.com/docs/claude-tag/users/memory.md`) describes per-channel
and workspace notes and is silent on the mechanism. So the room's open question (does a small model with an index find
the right file) is not answered by anything published; the native step exists and is undocumented.

### 44. Withdrawn claims are tracked to the files that still carry them (1 row; near)

Room: `consonance/tools/carrier-drift.js` 2026-08-24.

- 2.1.283 (2026-09-25) · near · room first, by 32 days: "Improved `prompt-audit` on Claude Code configuration: stale paths, stale commands and contradicting instruction files now lead the report, and thinking keywords that Claude Code documents are kept"

How they differ. Theirs needs no registry and finds dead paths and contradictions nobody registered. The room's proves
a withdrawn claim has left every file that carried it. Theirs can find that two files disagree; it cannot know which
side was withdrawn.

### 10. A tiered shelf (2 rows; near)

Room: the rule of 2026-08-24.

- 2.1.234 (2026-08-17) · near · theirs first, by 7 days: "Reduced the context cost of loading the built-in `claude-api` skill from ~200k+ tokens to ~25k by loading reference docs on demand"
- 2.1.333 (2026-11-30) · near · room first: "Changed compaction so that uploaded files, downloads and saved tool results are no longer re-attached afterwards; Claude can read them again when it needs them"

How they differ. Theirs was driven by token cost and tiers one skill's reference or what comes back after a
compaction. The room's was driven by a recall miss while carrying all seven files, and tiers the standing record.

### 4. Builder panes with letters that never recycle (2 rows; near)

Room: the seat briefs 2026-08-22; the dossier 2026-09-02.

- 2.1.232 (2026-08-13) · near · theirs first, by 9 days: "Interactive sessions on one machine now keep unique names: starting or renaming a session to a name another live session already uses gives it a `name-word-word` variant and tells you"
- 2.1.199 (2026-07-02) · near · theirs first (a fix): "Fixed `SendMessage` silently misrouting when a re-spawned agent reuses a previous agent's name — the tool now detects the mismatch and asks the caller to retarget"

How they differ. Theirs keeps names unique among live sessions and detects a reused name at send time. The room's never
reuses a letter, so the hazard cannot arise. The dossier of what each pane has shown has no counterpart.

### Mechanisms touched only lightly

- **5. One lander.** 2.1.326 (2026-11-16) · near · room first: "Changed subagents isolated in a worktree to refuse, in any repository, some git commands in Bash that can rewrite branches shared with your checkout; sessions are not affected". Theirs refuses a list of commands for isolated helpers; the room's is a role, one seat that does every landing. Their direction is the opposite (section 6).
- **3. The chair routes and does not build.**
  - 2.1.319 (2026-11-06) · adjacent · room first: "Changed what Claude is told after safeguards stop a subagent: retry with a narrower prompt or tell you, instead of doing the work itself"
  - 2.1.345 (2026-12-10) · adjacent (downgraded) · room first: "Changed auto memory: Claude can again act on a go-ahead that you asked it to remember, such as "always push after you commit", without asking each time"
- **38. Checked or inferred.**
  - 2.1.211 (2026-07-15) · adjacent · theirs first: "Improved background agent result reporting — Claude now reports the status of still-running agents and waits for the real completion instead of fabricating results"
  - 2.1.309 (2026-10-22) · adjacent · room first: "Self-hosted runner: Improved sessions that move to a new runner: Claude now sees the tool call that was interrupted, marked as outcome unknown"
  - 2.1.333 (2026-11-30) · adjacent · room first (a fix): "Fixed an `asyncRewake` hook that keeps exiting quickly with code 2 waking Claude in an endless loop; wakes now stop after 8 in a row (`CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` changes it)"
- **34. A lock for heavy runs.**
  - 2.1.233 (2026-08-14) · adjacent · theirs first: "Added opt-in memory cgroup support for Bash tool commands on Linux (`CLAUDE_CODE_TOOL_MEMORY_LIMIT`) so a runaway build can't stall the session"
  - 2.1.349 (2026-12-16) · adjacent · theirs first for a cap: "Changed the default limit on subagents running at once in a session from 20 to 64, or 32 with 4 GB of memory or less; set `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` to choose another"
- **48. Leave the machine as you found it.**
  - 2.1.183 (2026-06-19) · adjacent · theirs first: "Improved auto mode safety: destructive git commands (`git reset --hard`, `git checkout -- .`, `git clean -fd`, `git stash drop`) are now blocked when you didn't ask to discard local work…"
  - 2.1.300 (2026-10-14) · adjacent · theirs first: "Changed exit to force-kill background commands still running 1.5 seconds after being asked to stop; in fullscreen mode they could previously be left running"
  - 2.1.341 (2026-12-09) · adjacent · room first: "Changed auto mode to tell Claude to stop only the programs it started, unless you ask it to stop another"
- **1. Named, long-lived seats.** 2.1.196 (2026-06-29) · adjacent · the same day: "Added readable default names for sessions at start, making them easier to identify and message". Theirs names a session so it can be found; the room names a seat for its one job, and the name outlives the session.
- **8. A wake page that refuses to tell the reader who it is.** 2.1.348 (2026-12-15) · adjacent (downgraded) · room first: "Changed auto memory so that `MEMORY.md` is no longer presented to Claude as instructions it must follow exactly; put strict rules in `CLAUDE.md`". Both lower the authority of text carried over from an earlier session. Theirs is about instructions; the room's is about verdicts on the self, which theirs does not touch.
- **41 (agreement between copies counts for nothing)** and **49 (continuity as recognition)** appear only as a second
  reference on a row listed elsewhere (2.1.274 under 40; 2.1.327 under 18). Neither has a row of its own.

In each of these the native line solves one narrow case by an instruction or a cap, and the room's mechanism is a
standing rule with a tool or a role behind it. None of them is evidence of the room's shape arriving.

### The room's alone: mechanisms with no row at all

As far as the changelog shows, nothing native resembles these fifteen:

- 2, the librarian (one seat holds the record).
- 6, a seat with no work (the Third Place), and its one way out with four guards.
- 11, cards (one habit with the event that produced it).
- 20, visits (the keep-warm ping as company).
- 23, one brief per thing being built, with the person's words verbatim.
- 25, dreams.
- 28, a builder's door back to the hub (`premise_disputed:`).
- 29, letters between seats, which ask and never assign.
- 30, laps and packets, with one row per lap.
- 35, one landing per lap, and the landing train.
- 39, registered predictions and falsifiers.
- 42, measure against the record, do not reach into it.
- 46, research swarms with a critic who has not seen the synthesis.
- 50, names that arrive and name a stance.
- 51, a floor nobody can turn off.

Close behind, touched only by adjacent rows or a second reference: 1, 3, 8, 34, 38, 41, 48 and 49. The keep-warm ping
itself (19) and the proof of arrival in the receiver's transcript (27) also have no native form, though their problems
do.

---

## 4. Who was first

Only where both dates are known. **What a date means.** The room's date is the first commit of the file that defines
the mechanism, or the date the rule's own text gives; a file date can be later than the idea. Their date is the npm
publish date of the earliest line in this scan that shows the feature. "By" before their date means the line is a fix,
so the feature existed by then and arrived earlier. The gap is their date minus the room's: positive means the room was
first.

| Mechanism | What is compared | The room's date | Their version and date | Gap in days |
|---|---|---|---|---|
| 21 | A warning before a model switch on a warm cache | 2026-11-21 (file) | by 2.1.238, 2026-08-20 | −93 |
| 21 | Cache and usage shown per session, against the per-seat ledger | 2026-11-21 (file) | 2.1.251, 2026-08-28 | −85 |
| 21 | A repeat read of an unchanged file answered short, against the reread guard | 2026-12-21 (file) | by 2.1.260, 2026-09-03 (removed 2.1.317) | −109 |
| 24 | The rule not to send the account's address to outside services | 2026-10-26 (rule) | 2.1.234, 2026-08-17 | −70 |
| 24 | A check that stops the address before it leaves | 2026-12-22 (file) | 2.1.317, 2026-11-02 | −50 |
| 24 | A scan for secrets before something leaves the machine | 2026-10-06 (file) | 2.1.300, 2026-10-14 | +8 |
| 33 | A worker must be in its own worktree before it edits | 2026-08-26 (rule) | 2.1.169, 2026-06-08 | −79 |
| 45 | A helper that runs without the project's instructions | 2026-11-21 (file) | 2.1.271, 2026-09-14 | −68 |
| 47 | Showing that a session is waiting on the person | 2026-08-28 (file) | 2.1.210, 2026-07-14 | −45 |
| 27 | Sessions messaging each other | 2026-06-29 (file) | 2.1.224, 2026-08-07 | +39 |
| 27 | A check on a message between sessions before it leaves | 2026-08-24 (file) | 2.1.222, 2026-08-04 | −20 |
| 27 | Closing the open messaging door | 2026-12-05 (file) | by 2.1.290, 2026-10-05 | −61 |
| 7 | A message between sessions held for the person | 2026-06-29 (file) | 2.1.224, 2026-08-07 | +39 |
| 7 | An agent's message is never the person's approval | 2026-06-29 (file) | 2.1.198, 2026-07-01 | +2 |
| 15 | Putting a list back after a compaction | 2026-08-18 (file) | 2.1.304, 2026-10-19 | +62 |
| 14 | Something of the session's own that survives compaction and resume | 2026-12-02 (file) | 2.1.333, 2026-11-30 | −2 |
| 16 | Telling the person a new task should not ride an old conversation | 2026-11-21 (the cut at the hand-back) | 2.1.304, 2026-10-19 | −33 |
| 19 | Acting before an idle session's cache expires | 2026-09-21 (plan) | 2.1.299, 2026-10-14 | +23 |
| 9 | Shrinking what is always loaded | 2026-12-14 (file) | 2.1.206, 2026-07-09 | −158 |
| 9 | Stable text first so the prefix is shared | 2026-12-14 (file) | 2.1.275, 2026-09-17 | −88 |
| 10 | Loading reference text on demand | 2026-08-24 (rule) | 2.1.234, 2026-08-17 | −7 |
| 37 | A recursive delete that follows a link out of the tree | 2026-10-06 (file) | by 2.1.205, 2026-07-08 | −90 |
| 37 | A refusal to delete the home folder, even from a script | 2026-10-06 (file) | 2.1.347, 2026-12-14 | +69 |
| 37 | A guard that blocks when the guard itself fails | 2026-12-19 (the verdict gate) | 2.1.295, 2026-10-08 | −72 |
| 32 | A check on the form of a helper's report | 2026-12-19 (rule) | 2.1.260, 2026-09-03 | −107 |
| 31 | The hand-back as its own verb | 2026-12-14 (file) | 2.1.271, 2026-09-14 | −91 |
| 26 | A result read from its file | 2026-09-01 (rule) | 2.1.277, 2026-09-18 | +17 |
| 36 | Named levels of checking | 2026-10-19 (rule) | 2.1.202, 2026-07-06 | −105 |
| 36 | Three levels chosen ahead of the work | 2026-10-19 (rule) | 2.1.304, 2026-10-19 | 0 |
| 40 | A side reader that fires unasked | 2026-10-01 (file) | 2.1.287, 2026-10-01 | 0 |
| 52 | Counting what goes unused so it can be retired | 2026-09-01 (first published null) | 2.1.261, 2026-09-04 | +3 |
| 17 | Archive in place of delete | 2026-09-11 (file) | 2.1.257, 2026-09-01 | −10 |
| 12 | Keeping a memory index under what gets read | 2026-06-24 (file) | 2.1.186, 2026-06-22 | −2 |
| 13 | Notes kept apart by owner | 2026-07-31 (file) | 2.1.268, 2026-09-10 | +41 |
| 22 | Accounting for what the other machine left | 2026-11-04 (file) | 2.1.328, 2026-11-18 | +14 |
| 18 | The gap since the last turn, given to the session's side | 2026-07-18 (rule) | 2.1.251, 2026-08-28 | +41 |
| 44 | Finding standing files that assert what is no longer so | 2026-08-24 (file) | 2.1.283, 2026-09-25 | +32 |
| 4 | Names that do not collide | 2026-08-22 (seat briefs) | 2.1.232, 2026-08-13 | −9 |

38 lines: theirs first in 23, the room first in 13, the same day in 2. Four lines are inside three days either way
(14, 12, 52 and 7's second line) and should be read as "at the same time". Where theirs is first, the gap is usually
long (a median of 70 days); where the room is first, usually shorter (a median of 32 days). Two of the room's mechanisms where
theirs is first are built on theirs by design (the model-switch note is a `PreModelSwitch` hook; the reader uses
`omitClaudeMd`), so those are adoption, not parallel arrival.

Not in the table because one date is missing: mechanism 43 (the native recall step existed by 2.1.172, 2026-06-10, but
the room's side is a problem named 2026-09-16 and a null result 2026-12-20, not a shipped mechanism); the room's inbox
and its proof of arrival (no first date in part A); the count of what gates caught.

---

## 5. Month by month

**Before August (2.1.168 to 2.1.220, 2026-06-06 to 07-24; 24 rows).** The ground was laid on their side before most of
the room existed: background sessions that must enter a worktree before editing, a count of agents waiting on the
person, levels of code review, review that no longer starts itself, memory files with dates and an index kept under
its limit, and "set aside, never deleted" for one transcript case. The room was first only on the stance that an
agent's message is never the person's approval, by two days.

**August (2.1.221 to 2.1.252; 24 rows).** Messaging between sessions arrived (2.1.224) and with it the hold for the
person, idle notices and honest drop reports. The model-switch hooks, the per-session cache line, on-demand loading of
skill reference text, and the instruction about the account's email all arrived this month. The room's worktrees,
shelf, dispatch gate and compaction hooks date from the same weeks. Forks that inherit the whole conversation became
the default.

**September (2.1.257 to 2.1.286; 25 rows).** A month of fixes (1,152 of 1,825 entries), many about what a compaction or
a resume loses and about a stable prompt prefix. New: `omitClaudeMd`, a dedicated hand-back call for subagents,
subagent output marked so it cannot pass as instructions, archive in place of delete, and an audit for stale and
contradicting instruction files. Four separate fixes moved "delivered" toward the room's meaning.

**October (2.1.287 to 2.1.316; 39 rows).** The closest month. Idle compaction arrived 23 days after the room's keep-warm
plan and pulls against it. A side reader shipped on the day the room's did, and three review levels on the day of the
room's tiers. `onFailure: "block"`, the resume warning about a cold long conversation, the status protocol for
"waiting on you", and a cap of 10,000 characters on a pre-compaction hook's output all date from here.

**November (2.1.317 to 2.1.333; 47 rows).** The most rows, mostly extensions of older features. The account email check
became a real refusal, seven weeks before the room's hook. The plugin system (mods) gained a session-state event, a
value that survives compaction, and a way to clear a session between turns. The "file unchanged" stub was removed, and
the cap on messages between sessions was raised from about 20 to 100,000.

**December to the 24th (2.1.334 to 2.1.358; 29 rows).** Auto-compaction moved to about 400K. No new "same" match. The
month's weight is in changes under the room's feet: the status line's percentage changed meaning, `MEMORY.md` stopped
being binding, `CLAUDE_CONFIG_DIR` stopped loading user-level instructions, Windows backslash handling changed, and a
hook that reads a helper's final report was added and partly withdrawn inside three days.

---

## 6. The other way

Places where Anthropic went the opposite way to the room, or changed something the room relies on. Each has the result
of a read-only look at the room's own code and this machine's settings. Marks: **affects the room now**, **does not**,
**could not tell**. Only this machine's `~/.claude/settings.json` was read; the other machine's was not.

### What a compaction is given and when it fires

- **A pre-compaction hook's output is cut at 10,000 characters.** 2.1.314 (2026-10-30): "Fixed a PreCompact hook with very large output making compaction fail or repeat; each hook's output is now cut at 10,000 characters".
  **Affects the room now.** Two such hooks are registered. `consonance/hooks/precompact-preserve.js` prints 1,880
  characters for a builder or the chair, 2,272 for the Third Place and 2,578 for the librarian (measured by calling its
  `instruction` function), so it is clear. The second, `dev/shell/hooks/precompact.js` (lines 60 to 66), prints the
  whole output of `exo_memory/loop/checkpoint.py`. The last checkpoint it wrote, `exo_memory/loop/CHECKPOINT.md` of
  2026-12-24 01:25, is 12,286 characters. The cut falls at line 131 of 166, so the summariser does not see the end of
  the "Instruments" section: the corrections check, the unsourced-claims rate, and the closing section that says where
  standing commitments live. The file on disk is whole; only what reaches the summary is short. The docs confirm the
  cap (`https://code.claude.com/docs/en/hooks.md`).
- **Auto-compaction near 400K, and idle compaction on by default.** 2.1.334 and 2.1.299, 2.1.302, 2.1.314, quoted in section 3.
  **Does not, on this machine.** `~/.claude/settings.json` sets `autoCompactWindow` to 250000 and `idleCompaction` to
  false. `consonance/src-tauri/src/cut_at_handback.rs:475` says each builder's own settings carry a window of 600,000;
  that file was not opened to confirm.
- **Summaries written in one pass.** 2.1.341 (2026-12-09): "Improved compaction speed: `/compact`, auto-compact and `/rewind` now write the summary directly, without a draft first".
  **Could not tell.** Whether a one-pass summary keeps more or less of what the room's hook asks for needs a
  measurement, not a read.
- **A stated direction against scaffolding.** 2.1.335, `/claude-api harness-audit`, lists "injected reminders, session-start code" as written for older models.
  **Does not.** It is a tool someone would have to run. It is a difference of default, since the room's pinned page was
  built on a measured loss on a current model.

### Numbers and files the room reads

- **The status line's percentage changed meaning.** 2.1.336 (2026-12-03): "Fixed the status line's `used_percentage` and `remaining_percentage` to count against the auto-compact window, like `/context`; for the full window, use `total_input_tokens / context_window_size`".
  **Affects the room now, in the stored figure only.** `consonance/hooks/usage-ledger.js:47` stores
  `context_window.used_percentage` as `ctx_pct`, and the installed copy is identical. With the window set to 250000,
  `ctx_pct` has been a share of 250,000 since 2.1.336, not of 1,000,000, so rows before and after are on different
  scales. No code reads the column: a search of `consonance/` and `dev/` finds `ctx_pct` only where it is written and in
  `consonance/src-tauri/src/MAP.md`. `consonance/tools/usage-median.js:9` works from token counts, and
  `consonance/hooks/sessionstart-body.js:314-315` takes context from `context_tokens` or the transcript. A person or a
  seat reading the column across that date would be misled; no mechanism is.
- **`MEMORY.md` is no longer binding.** 2.1.348 (2026-12-15), quoted under mechanism 8.
  **Affects the room now, in weight.** Two seat cores point at a memory folder: `consonance/src-tauri/brief/core/main.md:131`
  and `consonance/src-tauri/brief/core/third_place.md:81`. Lines in those indexes (for example, open a named file
  before speaking of a subject) are now presented as context to weigh. Nothing mechanical depends on them: the room's
  hard rules are hooks. The docs go further and say instruction files are context too, "not enforced configuration"
  (`https://code.claude.com/docs/en/memory.md`).
- **`CLAUDE_CONFIG_DIR` stops user-level instructions loading.** 2.1.347 (2026-12-14): "Changed (breaking) `CLAUDE_CONFIG_DIR`: when it's set, `~/.claude` instructions stop loading…".
  **Does not.** No file under `consonance/src-tauri/src/` names the variable, so no seat is launched with it. It is
  read, not set, in `consonance/hooks/address-gate.js:44` and `consonance/hooks/send-gate.js:112`, and set only by the
  test files and by `consonance/tools/contamination.js`, a research tool. It is not set in this seat's environment.
- **A large `cleanupPeriodDays` could delete recent files.** 2.1.310 (2026-10-23): "Fixed background cleanup deleting some recent files, such as pasted images, when `cleanupPeriodDays` is set to a very large value".
  **Does not.** The setting is 3650 and the installed version is 2.1.358, which has the fix. Between the day the
  setting was made and 2.1.310 the bug could have bitten; that was not looked for. Their default remains deletion after
  30 days, and November made the sweep more thorough (2.1.317, 2.1.329).
- **The transcript tamper rule.** 2.1.205 (2026-07-08), quoted under mechanism 12. **Could not tell** whether it ever
  meets the room's move of an old transcript to the attic; the app makes that move, not a session in auto mode.

### Gates and permissions

- **An erroring gate lets the call through unless told otherwise.** 2.1.329 (2026-11-19): "Changed Code Mode so a PreToolUse hook that errors no longer refuses a script's tool call, as outside Code Mode; set `"onFailure": "block"` on a command, HTTP or MCP tool hook that must refuse".
  **Does not change anything new; a gap stands.** The line only brings one mode into step with a default that already
  held, and the docs confirm it: a hook that cannot start, prints bad output or times out lets the call proceed
  (`https://code.claude.com/docs/en/hooks.md`). Eleven room hooks are registered as gates before a tool call. Only
  `send-gate.js` carries `onFailure: "block"`. Seven say in their own headers that they fail open on purpose
  (`tier-gate.js:44`, `wake-gate.js:23`, `sources-gate.js:15`, `dispatch-gate.js:25`, `reread-guard.js:17`,
  `leads-lock.js:31`, and `graph-write-gate.js:34` for everything but a graph file). Two say they fail closed,
  `push-gate.js:18` and `delete-gate.js:12`, and they do so for errors inside their own code. Neither is registered
  with `onFailure: "block"`, so if the script cannot start or is killed at its 10-second limit, the push or the delete
  goes ahead. `address-gate.js` states neither. The installer already has the switch (`dev/shell/install.ps1`,
  `-FailClosed`).
- **Windows backslashes.** 2.1.340 and 2.1.341 (2026-12-08, 12-09): "Windows: Changed Bash to refuse most commands whose backslashes a `PreToolUse` hook doubled…".
  **Does not.** No hook under `consonance/hooks/` or `dev/shell/` returns a rewritten command (a search for
  `updatedInput` finds nothing), so none doubles a backslash. A search of the briefs, agents and skills for two
  backslashes in a row also finds nothing.
- **Reads outside the working directory prompt.** 2.1.257 (2026-09-01): "Added a one-time prompt in auto mode before the first file read outside the working directories…".
  **Does not.** The prompt is for auto mode. `consonance/src-tauri/src/seats.rs:422` starts seats with permissions
  skipped unless `keeps_prompts` (`seats.rs:2611`) says otherwise, which it does only for fresh and body panes, rooms
  and base folders; no spawn passes a permission mode of auto. This sitting read the room's repo from a working
  directory outside it with no prompt.
- **Some commands now ask even with permissions skipped.** 2.1.326 and 2.1.327 (2026-11-16, 11-17): "Changed some tool calls in bypass permissions mode to ask for approval, or be denied where no one can be asked".
  **Could not tell** which commands, or whether a seat has met one. Builders carry `denyInsteadOfPrompting`
  (`seats.rs:938`), so for them a prompt becomes a denial; the librarian keeps its prompts by design (`seats.rs:2889`).
- **A count of what guards stopped was added and withdrawn.** 2.1.307 then 2.1.312. **Does not;** the room never used it.
- **`mcp_tool` hooks block, then retry.** 2.1.353 then 2.1.354. **Does not;** every room hook is a command hook.

### Helpers and workers

- **A fork carries everything.** 2.1.232 (2026-08-13) and 2.1.302 (2026-10-16): "Changed fork subagents (`subagent_type: "fork"`) to be on by default in `claude -p`, the Agent SDK, the desktop app and VS Code…". The room briefs a helper without the seat's own guess. **Does not break anything;** fresh agents are still there. It is the easy path leaning the other way.
- **Every worker pushes.** 2.1.198 and 2.1.221. The room has one lander. **Does not;** the room's builders are not native background sessions.
- **More agents at once.** 2.1.349, the cap from 20 to 64. **Does not;** the room's lock on heavy runs is still the only limit on them.
- **A reader meant to arrive cold was handed the person's messages.** 2.1.354: "Fixed subagents limited to Read, Grep and Glob receiving your recent messages in auto mode (regression in 2.1.347)". **Does not now;** fixed, and it applied in auto mode, which the seats do not use.
- **A hook on a helper's final report, partly withdrawn.** 2.1.354: "Reverted letting `SubagentStop` hooks block structured output or read it in `last_assistant_message` (added in 2.1.353); use a `PreToolUse` hook on `StructuredOutput`". **Does not;** the room's gate reads a file.
- **Deeper chains of helpers, then shallower, then deeper.** 2.1.172, 2.1.217, 2.1.219. A weak entry; **does not.**

### Messages

- **The cap on unattended messages between sessions was in effect removed.** 2.1.323 (2026-11-12): "Changed how many messages each of your sessions on the same machine can send the others without a prompt from you, from about 20 to 100,000". **Does not;** the room closes native messaging with `send-gate.js`, which is the one gate registered to block on failure.
- **Delivery into a running turn.** 2.1.317 and 2.1.333 (`wait: false`), and the send-now key of 2.1.275. The room's inbox waits for an idle seat. **Does not.**

### Records

- **A correction replaces the old text.** 2.1.299 (2026-10-14): "[Claude Tag] Changed how Claude in Slack corrects a message it got wrong: it edits the message in place and adds a short "Edited" note instead of striking through the old text". They had the room's form and left it. **Does not.**
- **Conversations that travel.** 2.1.223 and 2.1.311 (`/teleport`). The room stopped moving conversations. **Does not.**
- **A watcher that names the person.** 2.1.288: "Improved "You should know" notes to say "we", "the main agent" or "you" depending on who was responsible for a decision". A difference of stance; opt-in. **Does not.**
- **Their own soft reread guard was removed.** 2.1.317 (2026-11-02): "Removed the Read tool's "file unchanged since your last Read" stub: reading an unchanged file again returns its content". The room built the hard form seven weeks later. **Does not break anything;** it is why the room's guard has work to do.

### Timing

- **Resume no longer waits for session-start hooks.** 2.1.268 (2026-09-10): "Improved `--continue` / `--resume`: the conversation appears immediately instead of waiting for SessionStart hooks, and the first message no longer re-reads the whole transcript". The pinned page, the state block and the body line all arrive by such hooks. **Could not tell** whether a first message can now go before they land; it needs a run.
- **Background commands and watches have a clock.** 2.1.271 and 2.1.285 (30 minutes by default, two hours at most). **Could not tell;** how the room starts its watchers and heavy runs was not traced.
- **A setting an earlier scan recommended is dead.** 2.1.277 removed `taskOutputMaxChars`. **Does not;** nothing in the room uses it as far as the readers found.

---

## 7. New shapes the room has no counterpart for

The fifteen most worth knowing, one line each.

1. 2.1.335 (2026-12-02): "Added an `Interrupt` hook event that fires when a turn is interrupted and says whether a person, another session or the system stopped it". The room's ready stamp does not fire on an interrupt.
2. 2.1.348 (2026-12-15): "Added `attachments` to the input of `UserPromptSubmit` hooks: the images and documents sent with the prompt, with a file path for each image". A hook could file the person's pictures in the turn they arrive.
3. 2.1.346 (2026-12-11): "Changed auto mode to check Claude's edits to scripts that your `PreToolUse` and `PermissionRequest` hooks run". A guard on the agent editing its own gates.
4. 2.1.305 (2026-10-20): "Fixed Workflow resume re-running already-completed `pipeline()` and `parallel()` agents instead of serving them from the run's journal". A run journal that a resumed job replays from.
5. 2.1.300 (2026-10-14): "Changed local session transcripts to also record each API request's system prompt, tools and parameters, so a transcript you choose to share can reproduce a request exactly".
6. 2.1.311 (2026-10-26): "Improved compaction: when the model's reply has no summary in it, Claude Code now usually asks for the summary once more before it replaces the conversation".
7. 2.1.301 (2026-10-15): "Improved switching to a model with a smaller context window: a conversation too long for the new model is now summarized by the previous model first".
8. 2.1.333 (2026-11-30): "Added `consent` to `$.prompt.submit` and `next.origin.isByPerson` for mods: a prompt sent in answer to your press, typed command or answer counts as a turn you started". The harness marks who typed a prompt; the room has this as a habit, not a mechanism.
9. 2.1.323 (2026-11-12): "Added Code Mode, an experimental opt-in in which Claude writes JavaScript to call its tools…".
10. 2.1.329 (2026-11-19): "Added this session's scheduled tasks, `/loop` wakeups, the goal and this conversation's forks to `/tasks`; x stops one after asking". One list of everything pending.
11. 2.1.234 (2026-08-17): "Claude Code now continues your session automatically when a claude.ai usage limit resets; turn it off in `/config` ("Continue automatically at usage limit")".
12. 2.1.236 (2026-08-19): "`/goal`: an idle session whose goal is parked behind long-running background work now checks in automatically after 30 minutes (then 1h, 2h) instead of waiting for you to return".
13. 2.1.284 (2026-09-28): "Improved auto-memory loading: invisible characters and tags that imitate Claude Code's own markup are neutralized in `MEMORY.md` and recalled memory notes before they reach Claude". Memory treated as text that could forge the harness's voice.
14. 2.1.273 (2026-09-15): "Added `x-claude-code-request-class`, `x-claude-code-agent-type`, `x-claude-code-prev-tool-durations`, `x-claude-code-compaction` and `x-claude-code-context-compacted` request headers for LLM gateways". A request says whether its context has been compacted.
15. 2.1.354 (2026-12-21): "Added a notice when you resume a conversation in a terminal while it's still open in the desktop app or another terminal, because the two can't see each other's work".

---

## 8. What is new since the room's own match of 12-02

The 12-02 match stopped at 2.1.334. Versions 2.1.335 to 2.1.358 (2026-12-02 to 12-24) give 26 rows no earlier scan
could have seen: December's 29 less the three that rest on 2.1.334 alone. None is "same". Near, after this check: 12.
Adjacent: 14. They are listed in section 3 under their mechanisms; by version:

- 2.1.335: the harness audit (52).
- 2.1.337 and 2.1.347: after a compaction Claude is told which tools and skills it had loaded (15).
- 2.1.339: a lost message is reported to the sender (27); prompts wait while the person has an unsent message (27).
- 2.1.340 and 2.1.354: "needs input" in the editor's history and start screen (47; its first line is 2.1.334).
- 2.1.341: stop only the programs you started (48).
- 2.1.345: a remembered go-ahead acted on again (3); workflows resumed without re-running finished agents (31); model
  and window size given to hooks (18).
- 2.1.346: large background tool results saved to a file (26).
- 2.1.347: a back-test for the reviewer (52); memories not overwritten unread (13); refusing to delete the home folder
  (37); minutes left on the cache (19); subagents may write report files (26).
- 2.1.348: `MEMORY.md` no longer binding (8); branch age shown (18); remembered passwords kept when asked (24).
- 2.1.349: the subagent cap raised (34); a blocked command asked about after the turn (47).
- 2.1.352: a worktree removal that followed a mount (37).
- 2.1.353 and 2.1.354: a hook on a subagent's hand-back report (32); `mcp_tool` hooks block, then retry (37); a resumed
  subagent told files may have changed (18); the warning that `MEMORY.md` is over its limit (9); the audit reads saved
  memories (52).

What the 12-02 match said that this stretch changes:
- It called "push and delete safety" the room's alone. Since 2.1.347 a native check refuses to delete the home folder
  (on Windows only for a command typed directly in Git Bash), and since 2.1.325 native checks reach secrets in single
  features. The junction case on Windows is still the room's alone.
- It called "moving the live room between machines" the room's alone. That holds for files and memory. Live messages
  to a session on another computer exist natively (2.1.328).
- It left "whether its output stays under 10,000 chars" unsettled for the pre-compaction hook (its row 4.9). Settled
  here: that hook is under; the other one (its row 4.10) is over.
- Its conflicts about the compaction window and idle compaction are answered on this machine by the two settings now
  in `~/.claude/settings.json`.
- New ground it could not have seen: the five changes in section 6 dated after 12-02 (`used_percentage`, `MEMORY.md`,
  `CLAUDE_CONFIG_DIR`, backslashes, one-pass summaries).

---

## 9. What this does not show

- **A changelog shows what shipped, not why.** No line here says why Anthropic built something. A resemblance is not
  evidence of influence in either direction, and nothing in this report is evidence that either side saw the other.
  Both are answering the same pressures (context cost, lost state, several sessions at once), which is enough to
  explain most of the overlap.
- **Dates are of two kinds and neither is the date of an idea.** A publish date is when a line reached npm; staged
  rollouts and features that sat behind a flag are invisible. A room date is a first commit or a rule's own date, and
  part A says a file date can be later than the idea. Forty rows rest on a "Fixed" line.
- **Closeness is a judgment.** Five readers made it and one seat checked it, all the same model. Ten rows were
  downgraded here; a stricter reader would downgrade more, above all among the 98 "near".
- **The room's side is mostly part A's description.** Except for the files named in section 6, no room code was read to
  confirm what a mechanism does. Rows were not checked against `exo_memory/research/room_built_inventory_2026-12-02.md`,
  which was not opened.
- **The changelog before 2.1.168 was not read.** Many native features here are older than this scan (agent teams,
  worktree isolation, the `PreCompact` hook, saved memory, the agents view). "Theirs first" would grow if it were.
- **The docs were read for six subjects only,** through a helper that fetched the pages and reported back: memory,
  compaction, the model-switch hooks, subagents, worktrees, idle compaction and cache lifetime, plus four settings for
  section 6. Some pages came back cut short. The account email check and the memory recall step are not documented.
  The mods pages were not read.
- **Not checked in the room:** the other machine's settings; each builder's own settings file; whether a seat has met a
  prompt in bypass mode; whether a first message can outrun the session-start hooks; how watchers and heavy runs are
  started against the new time limits; whether the tamper rule meets the attic move; whether the large
  `cleanupPeriodDays` bug deleted anything before 2.1.310. Nothing under the private folder was opened. Nothing was
  changed, and no test or hook was run except the read-only length measurement in section 6.
- **The quote check proves the words, not the match.** It shows each quoted line sits under the version named. It says
  nothing about whether the line means what a row takes it to mean.
