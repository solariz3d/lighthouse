# December 2026: Claude Code's changelog against the room's shape

Read: `~/.claude/cache/changelog.md`, lines 3 to 1966, every line, with the Read tool in six chunks. Versions 2.1.358
down to 2.1.334 (21 versions, published 2026-12-01 to 2026-12-24; dates from `01_version_dates.md` in this folder).
Five of the 21 are one-line stubs ("Bug fixes and reliability improvements": 2.1.357, 2.1.356, 2.1.355, 2.1.351,
2.1.350). 2.1.334 was already read by the 12-02 scan (`exo_memory/research/room_vs_native_match_2026-12-02.md`); it is
read again here and its rows say where that scan already had them.

Mechanism numbers are from part A of `00_our_shape.md`. Closeness is one of: **same** (the same idea for the same
problem), **near** (the same problem, a different answer), **adjacent** (a neighbouring problem). The default was no
match. "Room first" and "theirs first" compare the room's date in part A with the publish date of the entry; where the
entry only improves or fixes something older, the row says so, because then the entry's date is not the idea's date.

Four room dates were checked with `git log --diff-filter=A --format=%as -- <path> | tail -1` because part A does not
give them one by one: `consonance/hooks/delete-gate.js` 2026-10-06, `consonance/hooks/push-gate.js` 2026-10-06,
`consonance/hooks/address-gate.js` 2026-12-22, `consonance/src-tauri/src/waiting.rs` 2026-12-22. A file date can be
later than the idea (part A says the same).

---

## Rows

### Same (1)

| # | Version, date | Changelog line | Room mechanism | Who was first | Theirs has, ours has |
|---|---|---|---|---|---|
| 1 | 2.1.334, 2026-12-01 | "Improved the account email check: it now also refuses your git email as a client's identity, and runs with an API key, Bedrock or Google Cloud's Agent Platform; disable the Privacy plugin to stop it" | 24. Private against public records (the address gate, `consonance/hooks/address-gate.js`) | Theirs, as a running check: the entry improves a check that already existed before 12-01 (its first version is outside this range). The room's rule is 2026-10-26; its gate file is 2026-12-22. | Theirs covers the git email as well as the account's, and ships as a plugin anyone has. It is described only for one case (the address given as a client's identity). Ours reads every command for the address, undoing quotes, escapes and percent codes, refuses before the command runs, and says what it cannot catch. Ours does not look for the git email. |

### Near (16)

| # | Version, date | Changelog line | Room mechanism | Who was first | Theirs has, ours has |
|---|---|---|---|---|---|
| 2 | 2.1.334, 2026-12-01 | "Changed `--system-prompt` with a `__SYSTEM_PROMPT_DYNAMIC_BOUNDARY__` line on Bedrock, Agent Platform, Foundry, gateways or with experimental betas off: the text above it gets its own cache breakpoint" | 9. A small core always loaded (the shared block at byte 0, "a byte-stable prefix") | Theirs: 12-01, and the marker is older than this entry, which only widens where it works. Room: 2026-12-14. | Theirs is a marker inside one session's system prompt: stable text above, changing text below, each cached apart. Ours puts one shared block first in three different seats' cores so the seats share a prefix. Ours has no marker and relies on byte order; theirs says nothing about sharing between sessions. Not "same" because the room's point is the small core, and the prefix is a side effect of it. |
| 3 | 2.1.334, 2026-12-01 | "Changed auto-compact's per-model auto setting to near 400K on most current 1M models, `-p` and SDK runs too (rolling out; on now with third-party providers or telemetry off); see `/autocompact`" (also "Added an Auto-compact window row to `/config`…") | 16. Going fresh at a task boundary (and at 150k) | Theirs first on a lower threshold (12-01; room's 150k rule is 2026-12-14, its cut at the hand-back 2026-11-21). Already matched on 12-02 as "Watch out" items 1 and 2. | Theirs shortens the conversation by summarising it at a size. Ours ends the conversation at a task boundary and starts again from files. Theirs has no task boundary; ours trusts no summary. |
| 4 | 2.1.335, 2026-12-02 | "Added `/claude-api harness-audit` to find agent harness code written for older models (loop limits, sub-agents, context management, injected reminders, session-start code) and propose fixes as a diff" | 52. Parts are retired by measurement | Room: 2026-09-01. Theirs: 12-02. | Theirs is a skill that reads a harness and judges which parts a newer model no longer needs. Ours counts what each part caught, publishes the null, and switches the part off but keeps it. Theirs measures nothing and proposes deletion; ours has no tool that looks for stale scaffolding unprompted. See also "The other way". |
| 5 | 2.1.337, 2026-12-04 and 2.1.347, 2026-12-14 | "Improved MCP tool calls after compaction on third-party providers or with telemetry or feature flags turned off: Claude now knows which tools it had loaded and can load them again"; "Improved compaction on Bedrock, Vertex and Foundry, and with telemetry off: Claude is told which skills were cut short, so that it can load them again" | 15. Telling the compaction what to keep, and putting state back after it | Room: 2026-08-18. Theirs: these two entries bring it to more providers; when it first arrived is outside this range. | Theirs carries a list of what was loaded across the compaction and lets the model reopen each one. Ours puts the state itself back, word for word, by a SessionStart hook. Theirs is a pointer and costs nothing until used; ours does not depend on the model choosing to reopen (the room's own finding is that it often does not). |
| 6 | 2.1.339, 2026-12-07 | "Fixed Claude not being told when a message it sent to another session on the same computer was lost because that session ended before reading it" | 27. One baton, a fixed table, and an inbox (a message "leaves the queue only when the target's own transcript shows it arrived") | Room: baton 2026-09-02, send gate 2026-12-05; `waiting.rs` first committed 2026-12-22. Theirs: 12-07. Within days of each other. | Theirs tells the sender after a loss. Ours keeps the message queued until arrival is seen, so nothing is lost to report. Theirs has no queue to hold it; ours tells the sender nothing unless asked. |
| 7 | 2.1.339, 2026-12-07 | "Changed permission prompts and questions to wait while you have an unsent message: send, clear or stash it (Ctrl+S) to answer" | 27. An inbox that waits for an idle prompt ("queued until the target is ready with an empty prompt line") | Room first: the wait for an empty prompt line is already in the 12-02 match (its rows 2.12 to 2.14). Theirs: 12-07. | The same rule (nothing arrives on top of half-typed text) for a different arrival: theirs holds a dialog, ours holds a message from another seat. Ours exists because it types into the terminal; theirs has no such need and still chose to wait. |
| 8 | 2.1.345, 2026-12-10 | "Changed auto memory: Claude can again act on a go-ahead that you asked it to remember, such as "always push after you commit", without asking each time" | 3 and 47. The chair "rules from the keeper's earlier words on disk instead of stopping to ask"; the person is asked for decisions only | Room: 2026-08-23. Theirs: 12-10 ("again": it worked this way before 2.1.341). | Theirs stores the go-ahead as a memory entry the model wrote. Ours keeps the person's words verbatim, with their date, and one seat rules from them. Theirs has no record of what was actually said; ours has no automatic capture. |
| 9 | 2.1.347, 2026-12-14 | "Added `/eval-builder` (beta on paid Claude plans) to test `/code-review` on your past pull requests and see if a `REVIEW.md` change helps" | 52 and 40. Parts retired by measurement; the second reader "was scored, dropped by its own rule, and turned off" | Room: 2026-09-01 (first published null); second reader scored 2026-10-01 to 11-25. Theirs: 12-14. | Theirs replays the reviewer over past pull requests, so a rule change can be tested before it is adopted. Ours scores a part on live work and registers the falsifier first. Theirs has a ready-made back-test; ours has the rule that a part which fails is switched off, and the published record of the ones that were. |
| 10 | 2.1.347, 2026-12-14 | "Fixed Claude overwriting saved memories that it hadn't read, or lines that another session had added to `MEMORY.md`" | 13 and 12. One writer per file; grow by appending | Room: 2026-07-31 (maps), 2026-06-24 (the law). Theirs: 12-14, as a fix. | Theirs lets several sessions write one memory file and now guards the write (read first, keep the other's lines). Ours never has two writers on a file and never rewrites. Theirs still allows a rewrite once the file is read; ours cannot merge two seats' notes into one file at all. |
| 11 | 2.1.347, 2026-12-14 (also 2.1.348, 12-15; 2.1.358, 12-24) | "Added a check on macOS, Linux and WSL that refuses to `rm` your home folder, the whole disk or a top-level system folder, even in a script; not on self-hosted runners or with a temporary config folder"; "Windows: Added a check that refuses an `rm` of your home folder typed directly in a Git Bash command, though not one in a script, `bash -c` or PowerShell" | 37. Hooks that refuse (the delete gate, `consonance/hooks/delete-gate.js`) | Room: 2026-10-06. Theirs: 12-14. | Theirs protects a fixed list of targets and, off Windows, sees inside scripts. Ours looks for a junction under a recursive delete, which theirs does not, and carries a reason and an off switch. On Windows theirs covers only a command typed directly in Git Bash. |
| 12 | 2.1.352, 2026-12-17 | "Fixed removing a worktree deleting the files of a disk or folder mounted inside it (Linux and WSL)" | 37. The delete gate ("junctions before a recursive delete") | Room: 2026-10-06. Theirs: 12-17, as a fix. | The same accident (a recursive delete follows a link into other data). Theirs closes it in its own worktree removal, on Linux and WSL. Ours is a gate on shell deletes on Windows. The 12-02 match noted that a worktree native code removes "is not a shell command, so the delete gate would not see a junction inside it"; this entry does not say Windows junctions are covered. |
| 13 | 2.1.347, 2026-12-14 | "[VSCode] Added to the new look: a Delete button in a chat's session history (anthropics/claude-code#91945), and the minutes left on the prompt cache (anthropics/claude-code#115157)" | 19. Keep-warm | Room: 2026-09-21. Theirs: 12-14 (cache meters in `/cost` are older, 2.1.251). Note 2.1.335, 12-02, had removed a countdown: "Changed the prompt cache clock in the new look to show only once the cache has likely expired or after a compaction, without a countdown". | Theirs shows the person the time left and leaves the choice to them. Ours spends a small message to keep the cache. Theirs costs nothing; ours works while nobody is looking. |
| 14 | 2.1.348, 2026-12-15 | "Changed auto memory so that `MEMORY.md` is no longer presented to Claude as instructions it must follow exactly; put strict rules in `CLAUDE.md`" | 8. A wake page that refuses to tell the reader who it is ("an instrument you run, or an honest trace you re-cue from") | Room: 2026-06-24. Theirs: 12-15. | Both lower the authority of text carried over from an earlier session: it is a trace to weigh, not a command. Theirs is about instructions only. Ours is about verdicts on the self, which theirs does not touch, and the room puts its strict rules in hooks (37), not in a second file. |
| 15 | 2.1.353, 2026-12-18 | "Fixed `SubagentStop` hooks being unable to block a subagent that reports through `SubagentHandback` (up to `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` times); `last_assistant_message` now holds that report" | 32. The hand-back (a `VERDICT:` line "that a gate reads and fails closed on") | Theirs: 12-18 as a fix, so the report tool and the hook are older. Room: 2026-12-19 to 12-22. Theirs first, by days at least. | Theirs lets a hook read a subagent's final report and send it back, a capped number of times. Ours reads a file, not a message, checks named lines, refuses over 16,000 bytes, and retires the builder on sending. Theirs has a retry cap built in; ours has the form. Part of this was taken back three days later: see "The other way". |
| 16 | 2.1.354, 2026-12-21 | "Added a start-up warning and a `/status` line when auto memory's `MEMORY.md` is over its 200-line or 25KB load limit" | 9 and 10. A small core, the rest by path; "curate below capacity" | Room: tiered shelf 2026-08-24, core under 12 KB 2026-12-14. Theirs: the warning 12-21; the limit and the index-of-files layout are older. | Theirs warns when the always-loaded index outgrows its limit and loads only the first part. Ours builds the core to a size, stamps what it was built from, and names what was left to a path. Theirs says nothing about what was cut; ours has no warning at run time. Also 2.1.335, 12-02: "Improved the "Autocompact is thrashing" error to name instruction files such as CLAUDE.md when they take up more of the context than anything else". |
| 17 | 2.1.334, 2026-12-01 (also 2.1.340, 12-08; 2.1.354, 12-21) | "[VSCode] Added a dot on the Session history button and a "Needs input" label in the history, in the new look, for a session you switched away from that is waiting for you"; "[VSCode] Improved the start screen in the new look: recent sessions now show which one needs your input" | 47. The status line "names which seat is waiting on them" | Theirs first as an idea: the agents view has shown "needs input" since 2.1.139 (part C), before the room's ask channel of 2026-08-28. These entries carry it into the editor. | Theirs marks any session that is waiting. Ours also separates a question only the person can answer from one a seat can rule on, and puts a decision as one page. Theirs has no ask channel; ours has no mark outside its own window. |

### Adjacent (12)

| # | Version, date | Changelog line | Room mechanism | Who was first | Theirs has, ours has |
|---|---|---|---|---|---|
| 18 | 2.1.345, 2026-12-10 | "Added a way to resume workflows that failed or that you stopped: press `p` in `/workflows`. Agents that had finished don't run again" (also 2.1.353: "…a resumed one no longer reruns agents that had finished out of order") | 31. The work graph | Room: 2026-12-14. Theirs: 12-10 (workflows themselves 2.1.154). | Theirs remembers which nodes finished and skips them on resume. Ours registers nodes, gates and allowed paths and cannot be edited after. Part A does not say the room's graph resumes; theirs has no gates between nodes. |
| 19 | 2.1.345, 2026-12-10 | "Added `model` and `context_window.context_window_size` to what tool, permission and Stop hooks receive" | 18. The body line (which model, how much context) | Room: 2026-11-13. Theirs: 12-10. | Theirs gives the facts to hooks. Ours gives them to the seat, in a line at wake. Theirs is the supply; what is done with it is ours. |
| 20 | 2.1.346, 2026-12-11 | "Changed results of background MCP tools over 50,000 characters to be saved to a file, to use less context; a tool can raise this with `anthropic/maxResultSizeChars`" | 26. A ring is a pointer, never the content | Room: 2026-09-01. Theirs: 12-11 for this case (large Bash output went to a file earlier, 2.1.265). | Theirs sends a path only past a size, and only for tool output. Ours sends a path always, by rule, for what one seat says to another. |
| 21 | 2.1.347, 2026-12-14 | "Fixed subagents being unable to write `.md` files whose names start with report, summary, findings or analysis (anthropics/claude-code#44657, anthropics/claude-code#81475)" | 26 and 32. The hand-back as a file | Room: 2026-09-01. Theirs: 12-14, as a fix. | Theirs removes a block that stopped a subagent writing its report to a file. It still returns the report as text to the parent by default. Ours makes the file the report and sends only its path. |
| 22 | 2.1.348, 2026-12-15 | "Improved Remote Control and cloud sessions on desktop and web: they now show how far the branch is behind its base, and when its pull request has new commits to pull" | 18 and 22. "How old the seat's picture of the remote is"; pull and verify at launch | Room: launch sync 2026-09-09, body line 2026-11-13. Theirs: 12-15. | Theirs shows the person. Ours tells the seat, and pulls before it starts. |
| 23 | 2.1.348, 2026-12-15 | "Fixed Claude removing passwords and codes from auto memory after you had asked it to remember them, in conversations started on 2.1.341 through 2.1.346" | 24. Private against public (credentials kept out) | Room: 2026-10-26. Theirs: the keeping-out began unannounced in 2.1.341, 12-09; this entry limits it. | Theirs kept secrets out of memory by the model's own judgment and now yields when the person asked for them to be kept. Ours is a hook on pushes and a rule about which folder a sentence goes in. Theirs is about what is stored; ours is about what travels. |
| 24 | 2.1.349, 2026-12-16 | "Changed the default limit on subagents running at once in a session from 20 to 64, or 32 with 4 GB of memory or less; set `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` to choose another" | 34. A lock for heavy runs | Room: 2026-09-23. Theirs: a cap since 2.1.217; this value 12-16. | Theirs caps agents per session and now sizes the cap by the machine's memory. Ours caps heavy test and build runs per tree and per machine, across sessions. Theirs does not see what the agents run. See "The other way". |
| 25 | 2.1.349, 2026-12-16 | "Improved auto mode, when connected to Anthropic directly, to also ask you about a command it blocked in a subagent, once the subagent has finished"; "Changed the sandbox's network prompt: a command to a site you haven't allowed now fails at once; a card asks after the turn. [trimmed]" | 47 and 7. A request "waits as a card for the person"; work is not stopped to ask | Room: 2026-06-29 (cards), 2026-08-28 (ask channel). Theirs: 12-16. | Theirs moves a permission question to the end of the turn so the work does not stall. Ours does the same for requests between seats and for decisions. Theirs is about permissions only. |
| 26 | 2.1.353, 2026-12-18 and 2.1.354, 2026-12-21 | "Changed `mcp_tool` hooks to block the action they guard in some cases when their server's connection or session is lost; set `"onFailure": "continue"` on the hook to let the action go ahead"; then "Changed `mcp_tool` hooks to retry, so they may run twice, instead of blocking when their server restarts or its connection keeps dropping; set `"onFailure": "block"` to block if the retry fails" | 37 and 32. Gates that refuse; "fails closed" | Room: gates 2026-08-24 on; fail-closed verdict 2026-12-19. Theirs: 12-18, softened 12-21. | Theirs made a guard that cannot be reached block by default, then stepped back to retry within three days. Ours chooses per gate, and one setting runs them strict or light. The room's hooks are command hooks, so neither change reaches them. |
| 27 | 2.1.354, 2026-12-21 | "Improved subagents resumed after your plan's usage limit: they're now told that files may have changed, so they're less likely to overwrite edits you made during the wait" | 18. A witnessed interval | Room: 2026-07-18. Theirs: 12-21. | Theirs tells a resumed helper that the world moved while it waited, in one case. Ours stamps every turn with the time and the gap. Theirs gives no time; ours does not say which files moved. |
| 28 | 2.1.341, 2026-12-09 | "Changed auto mode to tell Claude to stop only the programs it started, unless you ask it to stop another" | 48. Leave the machine as you found it | Room: 2026-10-24. Theirs: 12-09. | Theirs is one instruction about processes. Ours hides its runs, lowers their priority, cleans up and counts what was left. |
| 29 | 2.1.354, 2026-12-21 | "Improved `/doctor prompt-audit` to check saved memories and find writing-style rules, such as "sacrifice grammar", that make Claude's writing worse" (also 2.1.335: "Improved `/claude-api prompt-audit`: it now flags broad ask-first rules, always-delegate instructions and "treat earlier answers as done" lines [trimmed]") | 52 and 44. Retiring parts; tracking a withdrawn claim to the files that still carry it | Room: 2026-08-24 (carriers), 2026-09-01. Theirs: 12-02 and 12-21 (the audit itself 2.1.283). | Theirs reads standing instructions and memories for rules that now do harm. Ours registers a withdrawn claim and goes red while a file still asserts it. Theirs finds harm nobody registered; ours proves the fix reached every copy. |

---

## The other way

Entries where Anthropic removed, limited or went against something the room relies on. None of these removes a
feature the room uses. Three change a number or a default the room reads, and two state a direction.

1. **A number the usage ledger reads changed meaning.** 2.1.336, 2026-12-03: "Fixed the status line's
   `used_percentage` and `remaining_percentage` to count against the auto-compact window, like `/context`; for the full
   window, use `total_input_tokens / context_window_size`". `consonance/hooks/usage-ledger.js:47` stores
   `context_window.used_percentage` as `ctx_pct`. Since 12-03 that figure is a share of the auto-compact window (near
   400K on 1M models), not of the full window, so rows before and after that date are not on one scale. The same row
   also stores `total_in` and `ctx_size`, which the entry says give the full-window figure. Not checked: whether any
   room rule (the 150k fresh start, the body line) reads `ctx_pct` and not the token count.
2. **The hand-back gate's native counterpart was partly taken back.** 2.1.354, 2026-12-21: "Reverted letting
   `SubagentStop` hooks block structured output or read it in `last_assistant_message` (added in 2.1.353); use a
   `PreToolUse` hook on `StructuredOutput`". A hook that reads a helper's final report and refuses it (row 15) lasted
   three days for structured output. The room's gate reads a file, so it is not affected; anything built on reading a
   swarm worker's structured result in `SubagentStop` would be.
3. **A stated direction against harness scaffolding.** 2.1.335, 2026-12-02, `/claude-api harness-audit` (row 4) names
   "injected reminders, session-start code" and "context management" as things written for older models. Mechanisms 14,
   15 and 18 are exactly that kind of code. The room agrees on the question and retired its own timed reminders by
   measurement (52); it disagrees on the default answer, since the pinned page (14) was built on a measured loss of 15
   of 37 items on a current model.
4. **Windows Bash backslashes.** 2.1.340, 2026-12-08: "Windows: Changed how Bash commands treat backslashes, to match
   Git Bash; check skills and instructions for commands with two backslashes in a row". 2.1.341, 2026-12-09: "Windows:
   Changed Bash to refuse most commands whose backslashes a `PreToolUse` hook doubled. Remove such a hook: since 2.1.340
   it isn't needed, and it can make `rm` delete the wrong files". The room runs on Windows and writes Windows paths in
   briefs and packets. Not checked: whether any room hook rewrites a command's backslashes.
5. **`CLAUDE_CONFIG_DIR` now cuts off user-level instructions.** 2.1.347, 2026-12-14: "Changed (breaking)
   `CLAUDE_CONFIG_DIR`: when it's set, `~/.claude` instructions stop loading. To keep them, add
   `@~/.claude/CLAUDE.md` to its `CLAUDE.md` and link its `rules` to `~/.claude/rules`". Two room hooks read that
   variable (`consonance/hooks/address-gate.js`, `consonance/hooks/send-gate.js`), which means the room allows for it
   being set. If a seat is ever launched with it, the user-level file stops loading without a word.
6. **More agents at once, where the room limits heavy work.** 2.1.349, 2026-12-16, the subagent cap raised from 20 to
   64 (row 24). The room's lock exists because concurrent suites hung every seat's rings for 8 to 16 minutes. The
   native cap does not see what the agents run, so the room's lock is still the only limit on heavy runs.
7. **Memory demoted, then a remembered go-ahead restored.** 2.1.348 (row 14) and 2.1.345 (row 8) pull opposite ways
   inside five days: a remembered go-ahead is acted on without asking, and `MEMORY.md` is no longer to be followed
   exactly. The seats' own memory folders (the host loads the index) are on the weaker side of that since 12-15: a line
   in a seat's memory index is now presented as something to weigh.
8. **Compaction summaries are written without a draft.** 2.1.341, 2026-12-09: "Improved compaction speed: `/compact`,
   auto-compact and `/rewind` now write the summary directly, without a draft first". The room's PreCompact hook (15)
   shapes that summary. Not measured: whether a summary written in one pass keeps more or less of what the hook asks for.

Fixes that move toward the room and are worth knowing, though they are plain fixes:
- 2.1.349: "Fixed Claude replacing a long conversation with a summary on your return after you had turned idle
  compaction off (anthropics/claude-code#108089)". Keep-warm (19) assumes that switch holds.
- 2.1.347: "Fixed Claude being told to carry on with its last task and ask you nothing after `/compact`, or when a
  compaction runs just before your new prompt"; and "Fixed `SessionStart` hook messages not showing after `/clear`
  [trimmed]". Both sit under mechanisms 14 to 16.
- 2.1.354: "Fixed subagents limited to Read, Grep and Glob receiving your recent messages in auto mode (regression in
  2.1.347)". That tool list is the room-reader's (45). From 12-14 to 12-21 a reader meant to arrive with no intake
  could be handed the person's recent messages, in auto mode.
- 2.1.353: "Fixed Claude writing made-up tool calls and test results when all tools are turned off with `--tools ""`".
  A dream (25) is a headless run "with no task and no tools".
- 2.1.352: "Fixed a plan approved with "clear context" starting without Claude being told its working directory,
  model, tools, agents and skills". The native form of going fresh on a written plan woke without its body facts.

---

## New shapes

Same family as the room's work, with no counterpart in part A. One line each.

- **Hooks.** 2.1.335: "Added an `Interrupt` hook event that fires when a turn is interrupted and says whether a
  person, another session or the system stopped it". (The 12-02 match notes the room's ready stamp does not fire on an
  interrupt.)
- **Hooks.** 2.1.335: "Added `source` and `via` to the `session.stop` mod event, saying who sent the Stop and how it arrived".
- **Hooks.** 2.1.348: "Added `attachments` to the input of `UserPromptSubmit` hooks: the images and documents sent
  with the prompt, with a file path for each image". (It would let a hook file the person's pictures in the turn they
  arrive, which 23 asks a seat to do by hand.)
- **Hooks.** 2.1.346: "Changed auto mode to check Claude's edits to scripts that your `PreToolUse` and
  `PermissionRequest` hooks run". A guard on the agent editing its own gates.
- **Messages into a session.** 2.1.349: "Added subscribing to events from MCP servers (opt-in beta on Pro, Max and
  Ultra). [trimmed]".
- **Messages.** 2.1.345: "[Claude Code on the web] Added a message box to a running subagent's panel in most new cloud
  and Remote Control sessions [trimmed]". The person writes to a helper directly.
- **Continuity.** 2.1.354: "Added a notice when you resume a conversation in a terminal while it's still open in the
  desktop app or another terminal, because the two can't see each other's work".
- **Continuity.** 2.1.341: "[Claude Code on the web] Added automatic resuming of subagents after a cloud session
  restarts; you can still answer their permission prompts".
- **Several agents.** 2.1.339: "Mods: Added messages, tools and a `from` option to `$.model.complete` and
  `$.model.stream`; `from` continues a conversation from its cached prefix". A side call that rides the main
  conversation's cache.
- **Several agents.** 2.1.339: "[VSCode] Added suggested tasks in the new look: Claude can suggest a follow-up, and
  one click starts it in a new session". A follow-up begins in a fresh session; the entry does not say what it carries.
- **Review.** 2.1.352: "Added `/code-review --stack` to review a branch and those it is stacked on in one run, with
  findings grouped by branch. [trimmed]".
- **Review.** 2.1.353: "[Code Review] Changed Code Review to stop looking for errors your compiler or type checker
  would catch, so its comments focus on bugs that show up when the code runs".
- **Review.** 2.1.354: "[Code Review] Added optional monthly spend limits per repository in Code Review admin
  settings [trimmed]".
- **Goals.** 2.1.354: "Improved `/goal`: it takes up to 8,000 characters, up from 4,000, Claude stops sooner once the
  goal is met, and it says when only a limit such as "or stop after 20 turns" ended the goal".
- **Scheduling.** 2.1.334: "[Claude Code on the web] Added One-time and Custom to the frequency menu in the New
  scheduled task dialog, so a cloud Claude Code task can run once or on a cron schedule".
- **Scheduling.** 2.1.353: "[Claude Code on the web] Improved scheduled task notifications: you can now also be told
  when a run starts but then fails (usage limits aside), usually once until a run works again".

---

## Counts

- Versions read: 21 (2.1.334 to 2.1.358). Five are one-line stubs.
- Entries read: 1,901 (every line that starts with `- ` in lines 3 to 1966).
- Plain fixes: 1,209 entries that begin with "Fixed" (after any platform or product prefix), plus the 5 stub lines.
  The remaining 687 are added, changed, improved, removed, updated, deprecated or reverted (2).
- Rows recorded: 29. Same 1, near 16, adjacent 12. Six of the 29 are fixes (rows 6, 10, 12, 15, 21, 23), kept because the
  fix shows the mechanism.
- "The other way": 8 items. "New shapes": 16 lines.

The entry counts were made with `grep -c` over the range after the reading; the rows come from the reading, not from
the grep.

## What was not done

- No web source and no docs page was read, so where a row says an idea is "older than this entry" the first version is
  not given unless part C of `00_our_shape.md` has it.
- Not opened: `exo_memory/research/room_built_inventory_2026-12-02.md`. The room side of each row rests on part A, the
  head of the 12-02 match, the header of `consonance/hooks/address-gate.js`, and three lines of
  `consonance/hooks/usage-ledger.js`.
- "You should know" (2.1.341: "Changed the "You should know" plugin to show notes less often"; 2.1.340: "…to ask why
  you dismissed a note only about one time in five") may bear on 43 (recall at the moment of the message). No row,
  because nothing read here says what the plugin does.
- The three "not checked" items under "The other way" (1, 4, 5) need one grep each in the room's source.
