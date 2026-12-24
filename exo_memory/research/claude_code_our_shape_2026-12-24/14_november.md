# November 2026: the Claude Code changelog read for our shape

Read: `~/.claude/cache/changelog.md` lines 1967 to 4389, every line, with the Read tool in seven chunks. Versions 2.1.333
down to 2.1.317: fifteen headings (2.1.333, 332, 331, 330, 329, 328, 327, 326, 325, 323, 322, 321, 319, 318, 317; npm's
2.1.324 has no heading). Dates are from `exo_memory/research/claude_code_our_shape_2026-12-24/01_version_dates.md`.
Mechanism numbers are from part A of `00_our_shape.md` in the same folder. No web source was used.

Four room dates were checked, because part A gives only a rule date or none for them
(`git log --diff-filter=A --format=%as -- <path> | tail -1`, and the same with `--follow`):
`consonance/hooks/address-gate.js` 2026-12-22, `consonance/hooks/reread-guard.js` 2026-12-21,
`consonance/src-tauri/src/waiting.rs` 2026-12-22, `consonance/hooks/push-gate.js` 2026-10-06. The header comments of the
first two were read. Nothing else of the room's code was opened, so "what the room's does" below is from part A unless
it says otherwise.

How to read "who was first": a version's date is its npm publish date. Several November lines extend a feature that
arrived earlier (held messages 2.1.224 on 2026-08-07, `onFailure: "block"` 2.1.295 on 2026-10-08, OSC 7501 2.1.295). Where
that matters the row says so, since the November date alone would give the room a lead it does not have.

## Counts

- Versions read: 15.
- Entries read: 2,378 (lines that start with `- `).
- Plain fixes: 1,520 (entries whose verb is "Fixed", with or without a `[VSCode]`-style prefix). The rest: 211 Added, 341
  Changed, 286 Improved, 20 other (Removed, Reverted, Updated, Deprecated, one "Bug fixes and reliability improvements").
- Rows recorded: 47. Same 3, near 26, adjacent 18. Three of the 47 are fixes kept because the fix is the only place the
  mechanism shows; each is marked. The three "same" rows are one mechanism (the email check) over three releases.
- The other way: 7 items. New shapes: 13 lines.

## Rows

### Same

| Version, date | Changelog line | Room mechanism | Who was first | Theirs has, ours has |
|---|---|---|---|---|
| 2.1.317, 2026-11-02 | "Added a check that asks before a web or shell tool call sends your account email address to the network" | 24, private against public (the address gate, `consonance/hooks/address-gate.js`) | Theirs, by seven weeks: the room's hook was first committed 2026-12-22. The room's wider private/public rule is 2026-10-26; the address rule's own date is not in part A. | Theirs covers web tool calls as well as shell. Ours refuses outright (theirs asked, at first), looks through quoting, escapes and joined strings, refuses any address when the account file cannot be read, and keeps a ledger row with no part of the command in it. |
| 2.1.321, 2026-11-09 | "Changed the account email check to refuse only a shell command that holds your email and names a User-Agent, without asking, so other commands and scheduled runs no longer stop at its prompt" | 24, the same gate | Theirs (as above). | Theirs narrowed to the address used as a client's identity, and moved from asking to refusing so unattended runs do not stall. Ours refuses the address anywhere in a command, header or not. |
| 2.1.325, 2026-11-13 | "Improved the account email check: it now also refuses your email as a client's identity in scripts a command runs, file writes, web fetches and MCP calls" | 24, the same gate | Theirs. | Theirs now reaches scripts a command runs, file writes and MCP calls. Ours names "what a script it starts sends" as not caught, and matches only the tools that run a command. |

### Near

| Version, date | Changelog line | Room mechanism | Who was first | Theirs has, ours has |
|---|---|---|---|---|
| 2.1.333, 2026-11-30 | "Changed compaction so that uploaded files, downloads and saved tool results are no longer re-attached afterwards; Claude can read them again when it needs them" | 10, the tiered shelf ("An indexed file is not a lost file; it is a path you cite and open"); also 9, by path, not carried | Room, 2026-08-24. | Theirs applies it to what comes back after a compaction, automatically. Ours applies it to the standing record and the wake, and carries a line against the known failure (a seat sees the path and answers from its head anyway). Theirs says nothing about that failure. |
| 2.1.333, 2026-11-30 | "Added `lasts: "transcript"` to `$.state.set`, so a mod's value comes back on resume and fork, follows a rewind and survives compaction" | 14, the pinned page put back after every compaction and resume | Theirs by two days: the room's file is 2026-12-02. | Theirs is a value store for plugin code, tied to the transcript, and it follows rewind and fork. It is not text placed in front of the model; a mod would have to do that. Ours is a page the seat writes for itself, re-injected word for word, and it outlives the transcript. |
| 2.1.333, 2026-11-30 | "Added `$.session.load` for mods to resume, clear, branch or rewind the conversation between turns" (with "Added a `session.load` event for `/resume`, `/clear`, `/branch` and `/rewind` that a mod can veto; hooks on `*` or `session.*` now hear it") | 16, going fresh at a task boundary | Room for the earlier form (cut at the hand-back, 2026-11-21); theirs before the fresh-start rule (2026-12-14). | Theirs is the verb only: a program can clear a session between turns, and another can veto it. Ours is the policy: when (hand-back, lap close, 150k), what the seat wakes from (core, map, hand-back), and the old transcript kept in an attic. |
| 2.1.333, 2026-11-30 | "Added a `session.state` event for mods (busy, waiting, idle), with `state` on `$.session.info()`; existing `*` and `session.*` hooks start hearing it" | 27, the inbox that waits for an idle prompt (the readiness half) | Room date unknown for the readiness check (part A dates the baton 2026-09-02 and the send gate 2026-12-05; `waiting.rs` is 2026-12-22). | Theirs is an event from inside the session, three states. Ours decides readiness from outside and also needs the prompt line empty, then confirms delivery from the target's transcript. |
| 2.1.333, 2026-11-30 | "Added a notice when a held message from another session expires unanswered" | 27, a message leaves the queue only when the target's transcript shows it arrived | Room for the baton (2026-09-02); the arrival check's date is not in part A. Their hold itself is 2.1.224, 2026-08-07, before the baton. | Theirs tells the sender's side a message died waiting for a person's yes. Ours has no person in the path: a ring is refused at once by the table or queued until it lands, and it is never dropped by a timer. |
| 2.1.332, 2026-11-24 | "Added "Always deliver" to the prompt for held messages from other sessions" | 27, the fixed table of who may ring whom | Room, 2026-09-02, for the table. Their accept, hold or refuse switch is 2026-08-07. | Theirs is a standing allow that the receiving person grants one sender at a time. Ours is fixed by design for all seats, with one baton holder while a lap is open; no seat or person grants it case by case. |
| 2.1.323, 2026-11-12 | "Changed split-pane agent teammates to check that requests come from their team lead: one that outlives its lead has its asks refused, and plan approvals must be re-sent after `/clear` or `/resume`" | 27, who may ring whom; 3, the chair routes | Room, 2026-09-02. | Theirs authenticates one edge (lead to teammate) and voids approvals across a clear. Ours is a whole table plus a baton, and a builder cannot ring the hub at all except by a raised hand (28). |
| 2.1.327, 2026-11-17 (a fix) | "Fixed messages sent from another session with "later" priority joining the running turn, instead of waiting for it to end, in Remote Control and Claude Desktop sessions" | 27, the inbox waits for an idle prompt | Not decidable from this line: it shows a "later" priority already existed. | Theirs lets the sender choose between now and at the turn's end. Ours has one rule (wait for idle and an empty prompt line) and no sender choice. |
| 2.1.318, 2026-11-03 | "Changed background subagents to move a shell command to the background after 3 minutes on all providers, so the prompt cache doesn't expire while it runs" | 19, keep-warm | Room, 2026-09-21. | Same cause named (an idle wait outlasting the cache). Theirs avoids the wait for a subagent on the 5-minute cache. Ours sends a small message to a long-lived seat at 45 to 52 minutes on the one-hour cache. Theirs has nothing for an idle main session except idle compaction. |
| 2.1.331, 2026-11-23 | "Added `gen_ai.usage.*`, `gen_ai.response.model` and `gen_ai.operation.name` to `claude_code.llm_request` trace spans; `gen_ai.usage.input_tokens` includes prompt cache tokens" | 21, the usage ledger | Room by two days, 2026-11-21. | Theirs is per request, with the model named, sent to a collector. Ours is one row per turn per seat in a local file, read against the weekly limit, and it knows which seat. |
| 2.1.321, 2026-11-09 | "Improved sessions with more images than fit in one request: Claude is told whether it has already seen a dropped image, and repeat reads of an unchanged image are limited" | 21, the reread guard (`consonance/hooks/reread-guard.js`) | Theirs: the room's guard is 2026-12-21. | Theirs limits repeat reads of an unchanged image only. Ours refuses a builder pane's second whole read of an unchanged text file, checked by size, mtime and the transcript. See "The other way": a week earlier they removed their own text version. |
| 2.1.317, 2026-11-02 | "Added `onFailure: "block"` for Agent SDK hook callbacks, so a callback that fails blocks the action instead of letting it run" | 37, rules that matter are hooks that refuse (a gate that fails closed) | Theirs for the option (2.1.295, 2026-10-08). The room's fail-closed verdict gate is 2026-12-19; its hooks' stance varies and is not dated in part A. | Theirs is a per-hook switch on the platform. Ours decides gate by gate and writes the reason down (the reread guard's header says it fails open on purpose: "A wrong refusal stalls a build"). |
| 2.1.328, 2026-11-18 | "Added `"onFailure": "block"` for `mcp_tool` hooks, as for command and HTTP hooks: a hook whose call fails blocks the action" | 37, the same | As above. | As above. |
| 2.1.326, 2026-11-16 | "Changed subagents isolated in a worktree to refuse, in any repository, some git commands in Bash that can rewrite branches shared with your checkout; sessions are not affected" | 5, one lander; 33, a worktree per builder | Room, 2026-08-26 (worktrees), 2026-10-17 (landings go to one pane). | Theirs refuses a list of commands for isolated subagents only. Ours is a role: a builder commits by named path in its own tree and never merges or pushes, and one seat does every landing. |
| 2.1.323, 2026-11-12 | "Changed the sandbox on macOS and Linux: `git worktree add`, `move` and `remove` now fail read-only, as do commits in a worktree the session wasn't started in or given, even one inside the project" | 33, two panes never edit the same file | Room, 2026-08-26. | Theirs is enforced by the sandbox, on macOS and Linux only. Ours is a rule in the briefs plus named paths per packet, on Windows, and it also says which files inside the tree a packet may touch. |
| 2.1.328, 2026-11-18 | "Improved resumed self-hosted runner sessions: Claude now checks whether its earlier work is still there, and says what is missing" | 22, handoffs between machines ("accounting for each item the other machine left") | Room, 2026-11-04. | Theirs checks the session's own earlier work after a move to a new runner. Ours is a written handoff both ways, pulled and verified at launch, with a tool that prints what this machine owes the other. |
| 2.1.333, 2026-11-30 | "Self-hosted runner: Added a one-time notice to a subagent resumed by a new Claude Code process, on any runner, that earlier unpushed file changes may be gone" | 22, "a handoff that is not committed and pushed is not a handoff" | Room, 2026-11-04. | Theirs is a warning after the loss may have happened. Ours is a rule and a check before leaving, so the loss does not happen. |
| 2.1.325, 2026-11-13 | "Changed Esc on a background MCP task's question to "answer later": nothing is sent to the server, and the question stays in `/tasks`" | 47, the ask channel (questions only the person can answer wait in one place) | Room, 2026-08-28. | Theirs holds a tool's question open in a list. Ours holds a seat's question, names the waiting seat on the status line, and puts a decision as one yes or no with its list. |
| 2.1.325, 2026-11-13 | "Improved MCP tasks: Claude is now told when a task is waiting for your answer, and can point you to `/tasks`" | 47, the same | Room, 2026-08-28. | Theirs tells the model so it can point the person there. Ours tells the person directly. |
| 2.1.326, 2026-11-16 | "Improved Program Status Protocol (OSC 7501) reports: background commands, monitors and MCP tasks are listed, and a session waiting on them shows as working instead of done" | 47, the status line names which seat is waiting on the person | Room, 2026-08-28. Their protocol is 2.1.295, 2026-10-08. | Theirs is a standard any terminal can read, per session. Ours is one line across all seats in one window. |
| 2.1.325, 2026-11-13 | "Improved subagents cut off at the output token limit: they are now asked for the whole answer again, more briefly, instead of returning only its end" | 32, the hand-back written to be stopped early | Theirs by part A's dates (the room's rules D734 and D735 are 2026-12-19 to 12-22). | Theirs repairs a cut report after the fact by asking again. Ours shapes the report beforehand: summary and verdict in the first 15 lines, refused over 16,000 bytes, and it is a file, not text returned into the parent. |
| 2.1.327, 2026-11-17 | "Improved subagent answers that hit the output token limit twice: they now more often come back whole or say up front that they are partial" | 32, the same | As above. | "Say up front that they are partial" is the same instinct as the hand-back's first block. Ours has a gate that reads the first block and fails closed; theirs is a prompt-level improvement. |
| 2.1.327, 2026-11-17 | "Improved the reminder about a completed subagent after compaction: if Claude can't read the agent's output file, it is now told to ask the agent with `SendMessage`" | 26, a ring is a pointer, never the content | Room, 2026-09-01. | Theirs shows that a finished subagent's result is kept as a file and that a pointer to it survives compaction, with a fallback of asking the agent. Ours makes the pointer the only thing sent, committed first, with SOURCES and NEXT lines; there is no asking the sender again, since sending retires it. |
| 2.1.327, 2026-11-17 | "Improved commits on newer models and in PowerShell: Claude is now told not to commit files that likely contain secrets" | 24, credentials kept out of pushes (`consonance/hooks/push-gate.js`) | Room, 2026-10-06. | Theirs is an instruction to the model at commit time. Ours is a hook that scans and refuses at push time. |
| 2.1.323, 2026-11-12 | "Changed claude.ai chats and Cowork tasks to check a plugin file for secret keys before sending it, and to ask first if it may hold one" | 24, the same | Room, 2026-10-06. | Theirs scans a file before it leaves and asks. Ours scans before a push and refuses. Different door, same check. |
| 2.1.333, 2026-11-30 (a fix) | "Fixed the spinner staying on "Running SessionStart hooks…" until the turn ended after a mod's `session.compact` hook replaced an auto-compaction (anthropics/claude-code#106462)" | 15, telling the compaction what to keep | Room, 2026-08-18. The line that introduced `session.compact` is not in this range. | Theirs lets a mod replace the compaction outright. Ours shapes the built-in summary through PreCompact and puts state back through SessionStart, because PostCompact could not inject. The fix also confirms SessionStart hooks run after a compaction, which ours depends on. |

### Adjacent

| Version, date | Changelog line | Room mechanism | Who was first | Theirs has, ours has |
|---|---|---|---|---|
| 2.1.333, 2026-11-30 | "Added `promptCache` to a mod's `$.session.usage()` and `session.measure`: whether the prompt cache is warm, when it expires and why it last missed" | 19, keep-warm; 21, the ledger | Room, 2026-09-21. | Theirs reports the cache's real state and expiry. Ours works from a timer and has no reading of the cache itself. It is an instrument for keep-warm, not a keep-warm. |
| 2.1.318, 2026-11-03 | "Changed subagent progress summaries on Bedrock, Vertex, Foundry, or with telemetry off: on a cold prompt cache, one can now wait up to 5 minutes for the subagent's pending response" | 19, keep-warm | Room, 2026-09-21. | Theirs times a side request around the cache. Ours keeps a seat's cache alive. |
| 2.1.333, 2026-11-30 | "Added reading another saved session of the project with `$.session.messages({ id })`, for mods in terminal sessions" | 7, the parts of the app that read a seat, kept apart from the part that types | Room, 2026-06-29. | Theirs gives plugin code a read of another session's transcript. Ours reads other seats too, and adds a test that fails if a reading file names the typing part. Theirs has no such separation. |
| 2.1.333, 2026-11-30 | "Added compare-and-set for files in mods: `$.fs.stat` returns a `version`, and `$.fs.write` and `$.fs.remove` accept `ifVersion`" (and the same for `$.store`) | 13, one writer per file | Room, 2026-07-31. | Two answers to two writers on one file. Theirs lets several write and rejects the stale one. Ours gives each file one writer, so there is no race to settle. |
| 2.1.333, 2026-11-30 | "Added REVIEW.md support to `/code-review`: local reviews now follow the root REVIEW.md on your repository's default branch" | 40, second readers and how they are briefed | Room, 2026-10-01. | Theirs takes the reviewer's standing brief from the default branch, so the branch under review cannot rewrite it (that reason is inferred: the line does not give it). Ours tells the reader "default to refuted" and holds the planners' guesses back by a hook. |
| 2.1.333, 2026-11-30 (a fix) | "Fixed an `asyncRewake` hook that keeps exiting quickly with code 2 waking Claude in an endless loop; wakes now stop after 8 in a row (`CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` changes it)" | 38, the reply slot (a Stop hook that sends a reply back, with a retry cap) | Room, 2026-10-03. | Theirs caps any blocking Stop or rewake hook at 8. Ours caps its own hook. |
| 2.1.332, 2026-11-24 | "Improved resuming a session in Code Mode: Claude is now told up front that its earlier script variables are gone" | 18, a line of body facts at wake | Room, 2026-11-13. | Theirs names one thing that did not survive the resume. Ours states model, effort, context and the age of the seat's picture of the remote at every wake. |
| 2.1.327, 2026-11-17 | "Added a line when a resumed session's earlier messages can't be loaded" | 18, body facts at wake; 49, saying what did not come back | Room, 2026-11-13. | Theirs says a loss happened. The line does not say whether the model is told or only the person. Ours is addressed to the seat. |
| 2.1.330, 2026-11-20 | "Changed more `rm` commands aimed at the root, home, a top-level folder or the working folder to ask for approval; where nobody can answer, they're refused" | 37, the delete gate (junctions before a recursive delete) | Room: part A gives the range 2026-08-24 to 2026-11-13 for its gates, no date for this one. | Theirs guards the target (roots and home). Ours guards what is inside the target (a junction that leads elsewhere). |
| 2.1.327, 2026-11-17 | "Added a list in `/status` of broken agent, skill, command and output style files, keybinding errors, an unavailable sandbox, ignored permission settings and hook matchers that never match" | 37, the room counted what its gates caught and removed the ones that caught nothing | Room date unknown for the count. | Theirs finds a matcher that can never match. Ours counts catches of working gates and retires the idle ones. Theirs finds broken gates; ours finds useless ones. |
| 2.1.327, 2026-11-17 | "Changed `ExitWorktree` to ask before removing a worktree that may hold unsaved work; refused in don't-ask mode or with nobody to answer, unless an allow rule, auto or bypass permissions mode allows it" | 33, a worktree per builder; 17, nothing is deleted | Room, 2026-08-26. | Theirs protects a worktree at removal. Ours keeps a builder's tree for the life of the letter. |
| 2.1.319, 2026-11-06 | "Added `permissions.denyInsteadOfPrompting` setting: a tool call that would wait on a permission prompt is denied and the turn continues, in terminal sessions, subagents and teammates" | 47, the person is never the thing a seat waits on by accident; 3, the chair rules from the record instead of stopping to ask | Room, 2026-08-28. | Theirs turns an unanswerable prompt into a refusal so work goes on. Ours runs the fixed seats with prompts skipped and puts the real questions on a channel. |
| 2.1.319, 2026-11-06 | "Added an "Earlier in this session" row to `/tasks` that lists finished subagents, so you can reopen one and message it even after it leaves the list or you restart" | 17, the attic and the retired seats | Room, 2026-09-11. | Theirs keeps a finished helper reachable and resumable. Ours keeps the old conversation and does not resume it, on purpose: the seat wakes from its record instead. |
| 2.1.323, 2026-11-12 | "Changed `claude rm` and the agents view to say a session is removed from the list, not deleted; `claude rm` help says the conversation is kept and `claude --resume` lists it" | 17, "A retired seat is not gone; it is carried" | Room, 2026-09-11. | Theirs is wording that makes an existing behaviour plain. Ours is a dated, listed attic. |
| 2.1.319, 2026-11-06 | "Changed what Claude is told after safeguards stop a subagent: retry with a narrower prompt or tell you, instead of doing the work itself" (2.1.323, 2026-11-12, says the same for a forked skill or a workflow agent) | 3, the chair does not build | Room, 2026-08-23. | Theirs covers one case (a helper stopped by a safeguard). Ours is the chair's standing rule inside a lap. |
| 2.1.328, 2026-11-18 | "Improved cross-session messaging: Claude now explains that Remote Control is off when a cloud session or another computer is not listed" | 22, handoffs between machines | Room, 2026-11-04. | Theirs can send a live message to a session on another computer. Ours sends nothing live between machines by choice: a written handoff goes through the repo. The 2026-12-02 match called cross-machine work "ours alone"; this line shows the messaging half exists natively. |
| 2.1.327, 2026-11-17 | "Changed subagent progress summaries in terminal sessions on Amazon Bedrock, Google Vertex AI and Microsoft Foundry to be written from short notes, not the whole conversation, using far fewer tokens" (2.1.328 and 2.1.330 extend it to the Anthropic API and gateways) | 21, token plumbing | Room, 2026-11-21, four days after the first of these. | Theirs cuts the cost of a status summary. Ours cuts rereads, hand-back size and pointer width. Same family, different leaks. |
| 2.1.321, 2026-11-09 | "Changed background command notifications and TaskStop results to show Claude only the start and end of a command over 1,000 characters, which saves context" | 21, token plumbing (the room trims long shell output too, by the commit subject of 2026-12-21) | Theirs. | Theirs trims the echoed command. Ours trims output and hand-backs. |

## The other way

1. **2.1.317, 2026-11-02:** "Removed the Read tool's "file unchanged since your last Read" stub: reading an unchanged file
   again returns its content". The room's reread guard (21) exists to refuse exactly that second whole read. They had a
   softer form of it and took it out; the room built the hard form seven weeks later. Since the removal a repeat read
   costs full price, which is what the guard's header describes. (They kept the idea for images only, 2.1.321.)
2. **2.1.323, 2026-11-12:** "Changed how many messages each of your sessions on the same machine can send the others
   without a prompt from you, from about 20 to 100,000" (and the Desktop limit: 10 to 20 in 2.1.321, then 20 to 100,000
   in 2.1.323). A cap on unattended traffic between sessions was in effect removed. The room goes the other way: one
   baton, a fixed table, and native messaging closed by a hook (27).
3. **2.1.317, 2026-11-02:** "Changed SendMessage so a message to a running background agent arrives earlier: its running
   command moves to the background, without being stopped". And **2.1.333, 2026-11-30:** "Added `wait: false` to
   `$.prompt.submit` for mods: the prompt enters the running turn at its next step instead of waiting for the turn to
   end". Both move delivery into a running turn. The room's inbox waits for an idle seat with an empty prompt line (27).
4. **2.1.326, 2026-11-16:** "Changed some tool calls in bypass permissions mode to ask for approval, or be denied where
   no one can be asked", and "Changed the PowerShell tool to ask about some more commands, even in bypass permissions
   mode, and to refuse some of them" (2.1.327 adds one more PowerShell case; 2.1.323 makes an MCP sign-in ask "even in
   bypass and auto modes"). The room's fixed seats run with prompts skipped, on Windows, so a prompt can now appear on a
   seat's screen where the room assumed none. Not checked here: which commands, and whether a seat has met one.
5. **2.1.329, 2026-11-19:** "Changed Code Mode so a PreToolUse hook that errors no longer refuses a script's tool call,
   as outside Code Mode; set `"onFailure": "block"` on a command, HTTP or MCP tool hook that must refuse". The default
   everywhere is now that a broken gate lets the call through. The room's gates that are meant to hold (37) need the
   switch set, or they fail open. Only bites if a gate errors.
6. **2.1.329, 2026-11-19:** "Improved the automatic clean-up of old sessions on computers with managed settings" (and
   2.1.317 "Fixed old transcripts not being cleaned up on machines where some runs skip cleanup"). Their default is that
   old conversations are deleted, and November made the deleting more thorough. The room keeps every transcript (17) and
   relies on a long `cleanupPeriodDays` (3650 on one machine, per `exo_memory/research/room_vs_native_match_2026-12-02.md`).
7. **2.1.326, 2026-11-16 (weak):** "Removed the spinner tip that suggested `/clear` 30 minutes into a running turn". A
   nudge toward going fresh was removed. It fired mid-turn, not at a task boundary, so it was never the room's rule (16).

Checked and not an item: 2.1.323 "Removed the `subagentStatusLine` setting". `git grep subagentStatusLine` outside
`exo_memory/research` finds nothing, so the room does not use it.

## New shapes (same family, no counterpart in the room)

- **Scripted tool use.** 2.1.323: "Added Code Mode, an experimental opt-in in which Claude writes JavaScript to call its tools; see https://code.claude.com/docs/en/code-mode to turn it on, or to turn it off for an organization"
- **Long tool calls as background tasks.** 2.1.319: "Added support for MCP tasks in the terminal: when an MCP server runs a tool call as a task, Claude Code moves it to the background right away and tells Claude the result when it finishes"
- **Stopping one worker of a running workflow.** 2.1.333: "Added the ability for Claude to stop one running agent of a workflow while the others continue"
- **A workflow that pauses at the usage limit and carries on.** 2.1.323: "Changed workflows in the desktop app's Code tab to pause at a usage limit and continue after it resets" (2.1.318 fixes its resume so finished agents are not re-run)
- **A hook on a skill's inline shell.** 2.1.332: "Added a `PreSkillShellCommand` hook event that can refuse a skill or command's inline shell commands as it loads; on 2.1.331 and older, a settings file naming it opens a dialog at start"
- **A tool call a hook deferred, run on resume.** 2.1.328: "Added `CLAUDE_CODE_DISABLE_DEFERRED_TOOL_RESUME`, which lets a host stop `claude -p --resume` and `--continue` from running a tool call that a hook deferred"
- **Marking who typed a prompt.** 2.1.333: "Added `consent` to `$.prompt.submit` and `next.origin.isByPerson` for mods: a prompt sent in answer to your press, typed command or answer counts as a turn you started". 2.1.328: "Changed pasted text to be marked for Claude as pasted, on third-party providers or with telemetry or feature flags turned off". 2.1.323: "Changed workflows so that a prompt an app marks as not typed no longer reaches their agents as your request". 2.1.332 adds `isSynthetic: true` for relayed text. The room has this as a habit ("whose line is whose") and a label on rings, not as one of the 52 mechanisms.
- **A nested run gets its own session.** 2.1.317: "Added `CLAUDE_CODE_DISABLE_NESTED_SESSION_ID`: set it to `1` on a self-hosted runner to have `claude -p` run inside a session use that session's ID and transcript, as in earlier versions"
- **Longer-lived timers.** 2.1.330: "Changed recurring scheduled tasks and `/loop` to run up to 30 days instead of 7 while their session keeps running, and say when they end; tasks made before this release still end at 7 days"
- **One list of everything pending.** 2.1.329: "Added this session's scheduled tasks, `/loop` wakeups, the goal and this conversation's forks to `/tasks`; x stops one after asking"
- **Skills served by a tool server.** 2.1.332: "Added skills from MCP servers (beta). They show as `server:skill` in the `/` menu; other skills keep their names"
- **A heartbeat while hooks run.** 2.1.323: "Added a progress heartbeat every 30 seconds while hooks run long in `claude -p` and SDK sessions, so a host such as Claude Desktop won't end the turn as hung (once it includes this version)"
- **Not judged.** 2.1.333: "Changed the You should know plugin: a topic from an earlier session can come up again in different words, though exact repeats are still dropped". It carries something across sessions and may sit near the room's recall work (43). What the plugin does was not looked up, so it gets no row.

## Fixes that bear on the room's premises (not rows)

The room built 14 and 15 on the measurement that a compaction summary loses things. November's fixes say the same from
their side: "Fixed very long conversations losing their earlier summary when compaction had to shorten its own request"
(2.1.317); "Fixed idle compaction replacing a conversation with a reply that was not a summary" (2.1.318); "Fixed auto
mode losing a background subagent's report that had started a turn when the conversation was compacted before Claude
answered it" (2.1.321); "Fixed running `/compact` again, or after a command such as `/context`, summarizing away a message
that Claude had not answered yet" (2.1.323); "Fixed compaction on Bedrock, Vertex and Foundry, and with telemetry turned
off, sometimes replying to one of your messages instead of summarizing, or leaving Claude's last reply out of the summary"
(2.1.326); "Fixed a compaction right after a reply cut at the output token limit losing that reply's tool call and its
result" (2.1.327); "Fixed /compact and auto-compact sometimes losing part of the conversation summary when the summary
quoted certain XML tags" (2.1.331).

Three more touch hook points the room stands on: "Fixed `PreCompact`, `PostCompact` and post-compaction `SessionStart`
hooks not receiving `agent_id` and `agent_type` when a subagent compacts" (2.1.323); "Fixed automatic compaction reusing
the session's earlier system prompt instead of rebuilding it the way `/compact` does" (2.1.328); "Fixed idle compaction
being skipped for subscribers still well under their weekly limit" (2.1.332, which means idle compaction may now fire on
a seat where it did not before; the 2026-12-02 match already flags this against keep-warm).

## Where nothing was found

No November entry resembles: the wake page that refuses to say who the reader is (8), cards (11), the time and gap line
on every turn (18, the time half), visits (20), dreams (25), letters (29), laps and the lap ledger (30), the heavy-run
lock (34), the landing train (35), tiers (36), checked or inferred (38), registered predictions (39), agreement between
copies counting for nothing (41), withdrawn claims tracked to carriers (44), or anything under "Continuity of a self"
(49 to 52). A seat with no work (6) has no counterpart.

## What was not done

- The docs were not read, so each row rests on the changelog line alone. Where a row says what theirs "does not" do, it
  means the line does not say it.
- The room's side was taken from part A, plus the two hook headers and four first-commit dates named at the top.
- Mod API entries in 2.1.333 (about 45 "Added" lines) were read and mostly left out: they are plumbing for plugin code,
  and only the six with a room counterpart got rows.
