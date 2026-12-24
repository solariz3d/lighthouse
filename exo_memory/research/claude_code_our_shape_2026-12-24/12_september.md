# September 2026: the changelog read for our shape

Read: `~/.claude/cache/changelog.md` lines 6217 to 8122, every line, with the Read tool in five chunks. Versions
2.1.257 (2026-09-01) to 2.1.286 (2026-09-30): 27 version headings (2.1.262, 2.1.264 and 2.1.279 do not exist).
Dates are from `exo_memory/research/claude_code_our_shape_2026-12-24/01_version_dates.md`. Mechanism numbers are
part A of `exo_memory/research/claude_code_our_shape_2026-12-24/00_our_shape.md`. Also read: the head of
`exo_memory/research/room_vs_native_match_2026-12-02.md` (lines 1 to 120). No web source. No room source file was
opened, so every statement about what the room's version does is taken from part A, not checked against the code.

How to read the closeness word: **same** = the same idea for the same problem; **near** = the same problem, a
different answer; **adjacent** = a neighbouring problem. The default was no match.

A caution that applies to several rows: a changelog line that starts "Fixed" shows that a native mechanism exists,
not when it arrived. Where a row rests on a fix line, it says so, and "theirs first" then means "theirs existed by
this date".

---

## Rows

### 1. Archive in place of delete (2.1.257, 2026-09-01)

> [VSCode] Changed "Delete session" to "Archive session": archived sessions move to a collapsible "Archived sessions" group at the bottom of the list with an Unarchive action

With it, 2.1.265 (09-08): "[VSCode] Added automatic archiving of sessions inactive for a set period (new "Archive
inactive sessions" setting, default 14 days)".

- Room mechanism: **17, the attic and the retired seats.**
- Closeness: **near.**
- First: theirs, 2026-09-01. The room's is 2026-09-11 (file). Ten days apart.
- Theirs and not ours: it is automatic after a set idle period, and one click brings a session back.
- Ours and not theirs: the attic holds replaced seats as well as conversations, dated and listed in a file that
  travels with the repo. Theirs is a list state in one editor on one machine.

### 2. Why the cache missed (2.1.260, 2026-09-03)

> Added a likely cause for prompt-cache misses (e.g. tool definitions or system prompt changed, idle past the TTL) to `/cost` and the status line's `prompt_cache` field

- Room mechanism: **21, the usage ledger** (it reads the status line), and beside it **19, keep-warm** (the "idle
  past the TTL" cause is the event keep-warm exists to prevent).
- Closeness: **adjacent.** It names a cause for one miss; it keeps no row per turn per seat and it keeps nothing warm.
- First: theirs, 2026-09-03. The ledger is 2026-11-21 (file); keep-warm is 2026-09-21 (plan).
- Theirs and not ours: the cause comes from inside the client, which can see what changed in the request.
- Ours and not theirs: the ledger is across seats and over time, so it can say which seat moves the weekly limit.
- Scan 1 listed this line as a feature. It is here for the shape.

### 3. A stub in place of a second read (2.1.260, 2026-09-03; a fix line)

> Fixed `/rewind` leaving stale file-read tracking from the rewound-away turns, which caused "File unchanged since last read" stubs and full-file re-injection after external edits

- Room mechanism: **21, the reread guard** ("a guard that refuses a builder's second whole read of a file already
  in its context").
- Closeness: **near.** Same problem, the cost of reading again what is already in context.
- First: theirs existed by 2026-09-03 (the arrival version is outside this range). The room's is 2026-11-21 (file).
- Theirs and not ours: it answers the second read with a short stub and tracks whether the file changed on disk.
- Ours and not theirs: it refuses, with a reason, and it is aimed at builders only.

### 4. An agent's output checked for form, and sent back on a form failure (2.1.260, 2026-09-03)

> Improved structured output: Workflow `agent({schema})` rejects a JSON Schema that can never be satisfied up front, and retry-cap errors now include the last validation failure

- Room mechanism: **32, the hand-back** (the `VERDICT:` line a gate reads and fails closed on), with **31**
  ("a form-only red goes back to the pane").
- Closeness: **near.**
- First: theirs, 2026-09-03 at the latest. The room's gates are 2026-12-14 (graph) and 2026-12-19 to 12-22 (verdict).
- Theirs and not ours: a full schema, validated by the harness, with a retry cap.
- Ours and not theirs: the hand-back is a file written to be stopped early (a summary of at most 15 lines, a size
  bar), and it carries `BRIEF: held` or `BRIEF: wrong`, the builder's own judgment of the packet. A schema has no
  place for "the brief was wrong".

### 5. Counting what goes unused, so it can be pruned (2.1.261, 2026-09-04)

> Added `/skill-doctor` to show which loaded skills go unused and what they cost in context, so you can prune them

- Room mechanism: **52, parts are retired by measurement**, and the line in **37**: "The room also counted what
  its gates caught, and removed the ones that caught nothing."
- Closeness: **near.**
- First: the room, 2026-09-01 (the first published null). Theirs is 2026-09-04. Three days apart.
- Theirs and not ours: it puts a context cost beside each unused part, and it runs on demand.
- Ours and not theirs: the numbers are published and the part is kept on disk ("change how often, never delete").
  Theirs counts use; ours counted whether the part helped, which is a different question.

### 6. Which session is waiting on the person (2.1.259, 2026-09-02)

> [VSCode] Added an Active quick filter and a status filter menu (Needs input, Working, Completed) to the session list sidebar

With it, 2.1.269 (09-11): "Fixed remote and headless sessions reporting "waiting for your input" while background
agents were still running".

- Room mechanism: **47, the person is asked for decisions** (the status line names which seat is waiting on them).
- Closeness: **near.**
- First: the room, 2026-08-28 (file). Theirs is 2026-09-02 for this filter.
- Theirs and not ours: the state comes from the harness for every session with no work by the agent.
- Ours and not theirs: a seat puts the question itself on an ask channel, as one yes or no with its list. Theirs
  says a session is waiting; it does not say what for.

### 7. A long-lived session replaced by a fresh one, and only when it is quiet (2.1.268, 2026-09-10; a fix line)

> [Claude Tag] Fixed a channel's long-running session being replaced with a fresh one mid-conversation; the scheduled refresh now waits until the channel and its threads are quiet

With it, 2.1.271 (09-14): "[Claude Tag] Fixed Claude in a channel where it stays active losing its working context
about once an hour when the conversation is mostly in threads; thread activity now keeps it from being reset".

- Room mechanism: **16, going fresh at a task boundary instead of riding a long conversation.**
- Closeness: **near.** Both replace a long conversation with a fresh session on purpose, and both learned not to do
  it in the middle of work.
- First: theirs existed by 2026-09-10. The room's rule is 2026-12-14; its earlier cut at the hand-back is 2026-11-21.
- Theirs and not ours: the trigger is a schedule plus quiet, with no signal from the work.
- Ours and not theirs: the boundary is the work's own (a hand-back, a lap close, 150k tokens); the fresh seat wakes
  from a core, a map and the hand-back; the old transcript goes to an attic. The line does not say what a refreshed
  Claude Tag session wakes from, apart from the per-channel memory in row 8.

### 8. Notes kept per channel, with a shared layer above (2.1.268, 2026-09-10)

> [Claude Tag] Changed memory in public channels: each channel now keeps its own notes, and Claude no longer recalls notes it saved in other public channels; workspace notes stay shared

- Room mechanism: **13, a map per seat, one writer per file.**
- Closeness: **adjacent.** Theirs separates by place to stop notes leaking across audiences. Ours separates by
  writer so that findings cross between panes without the chair's summary.
- First: the room, 2026-07-31 (file).
- Theirs and not ours: an admin page where a person can open, edit and delete that memory (2.1.273).
- Ours and not theirs: append only, never rewritten, and any seat can read any other seat's map.

### 9. Putting the current state back after a compaction (2.1.269, 2026-09-11; a fix line)

> Fixed the git status Claude is told after a compaction: it is now the current status, not the one from the start of the session

With it, three more fixes on what must survive a compaction: 2.1.271 "Fixed Claude starting a second copy of a
background command (such as a watch task or dev server) that was still running after the conversation was
compacted"; 2.1.274 "Fixed an active `/goal` being lost when resuming (`--continue` / `--resume`) a session that
had compacted"; 2.1.280 "Fixed a finished subagent's report being lost when the conversation that launched it was
compacted before the report was read".

- Room mechanism: **15, telling the compaction what to keep, and putting state back after it.**
- Closeness: **near.** The same finding, that a summary carries stale or missing state, and the same answer in
  kind: re-inject the live value after the cut.
- First: the room, 2026-08-18 (files).
- Theirs and not ours: it is inside the client, so it knows the client's own state (running commands, goals,
  pending reports) with no hook.
- Ours and not theirs: the state put back is the room's (the lap, the baton, who is waiting), and the PreCompact
  hook shapes the summary itself. Nothing in this month lets a user say what a summary must keep.

### 10. A helper that runs without the project's instructions (2.1.271, 2026-09-14)

> Added `omitClaudeMd` to agent frontmatter and `--agents` JSON, letting custom and plugin subagents run without user, project and local CLAUDE.md files; managed policy files still load

- Room mechanism: **45, subagents for errands** (the "read-only reader with no room intake").
- Closeness: **same**, for the one part it covers: a reader that does not carry the session's assembled startup
  text. The earlier match already records that the room's reader is built on this setting (its row 4.28).
- First: theirs, 2026-09-14. The room's reader is 2026-11-21 (file).
- Theirs and not ours: nothing beyond the switch.
- Ours and not theirs: the rules around the helper. It reports paths and lines, the seat opens the cited line
  itself, and it is never told the seat's own guess before its answer is in.

### 11. A dedicated call for handing a result back (2.1.271, 2026-09-14)

> Changed auto mode so a subagent reports back to its caller through a dedicated hand-back call that the safety classifier reviews, instead of its last message being reviewed after the fact

- Room mechanism: **31, the work graph** (a pane's one verb, `hand_on`, after which the app runs the gates), with **32**.
- Closeness: **near.** Both make the hand-back an explicit act with its own verb, so a check can run at that
  moment instead of on whatever the last message happened to be.
- First: theirs, 2026-09-14. The room's verb is 2026-12-14 (file).
- Theirs and not ours: the check is a safety classifier on the content.
- Ours and not theirs: the verb carries only a path, the content stays in a committed file, and the gates read form
  and verdict. Theirs still returns the report into the caller's context.
- A word to note: the changelog calls this a "hand-back" (also 2.1.280 and 2.1.286, "subagent hand-back messages").
  It is the room's word as well. I did not check which came first.

### 12. Delivered is not read (2.1.271, 2026-09-14; a fix line)

> Fixed cross-session messages held by the receiving session's permission-mode policy leaving no trace: headless senders now get a delivery notice, and `SendMessage` results no longer imply it was read

With it: 2.1.261 "Fixed `SendMessage` to an offline Remote Control session on another machine reading as delivered;
the result now says delivery is queued until that machine reconnects"; 2.1.285 "Fixed Remote Control marking a
message as read as soon as it arrived instead of when Claude started on it, and losing a message still queued when
the terminal quit (it now arrives on the next resume)"; 2.1.286 "Fixed a Remote Control message that arrived while
Claude Code was exiting being marked delivered and then never answered; it now stays queued for the session's next run".

- Room mechanism: **27, the inbox** ("it leaves the queue only when the target's own transcript shows it arrived").
- Closeness: **near.** Four fixes in one month walk to the room's rule: sent, queued, delivered and taken up are
  different states and a sender must not be told one for another.
- First: room date unknown for the arrival check (the baton is 2026-09-02, the send gate 2026-12-05). Theirs
  reaches it across 2026-09-04 to 09-30.
- Theirs and not ours: a queue that survives the receiver quitting and delivers on its next run, across machines.
- Ours and not theirs: the proof is the receiver's own transcript, and the queue sits under a baton and a fixed
  table of who may send to whom. Native messaging stays open between sessions.

### 13. Stable text first, so the prefix is shared (2.1.275, 2026-09-17)

> Improved prompt caching for a `--system-prompt` that contains a `__SYSTEM_PROMPT_DYNAMIC_BOUNDARY__` line: the text above it is now cached globally, as the SDK's array form already is

With it: 2.1.267 "Improved prompt-cache stability: subagents and sessions started with `--system-prompt` or
`--append-system-prompt` now record the system prompt and tool definitions once instead of re-rendering them";
2.1.268 "Changed Bedrock, Vertex and Foundry sessions to keep the tool list byte-stable across a conversation
(late-connecting tools load deferred instead of rewriting it), matching first-party sessions"; 2.1.257 "Improved
`/fork` to keep the original conversation's prompt cache in the new background session: its worktree briefing now
arrives as a message instead of a system-prompt change".

- Room mechanism: **9, the small core** (the shared block at byte 0 of three seats' cores, "so it is a byte-stable prefix").
- Closeness: **near.** The same idea of ordering: what is common and fixed goes first, what varies goes after.
- First: theirs, 2026-09-17 (and "byte-stable" is their word on 09-10). The room's is 2026-12-14 (file).
- Theirs and not ours: an explicit marker line, and a cache shared beyond one conversation.
- Ours and not theirs: nothing on the caching side. Whether three seats' cores do share a cache entry was not
  checked here, and the room's cores reach the model as CLAUDE.md text, not as `--system-prompt`, so this marker may
  not apply to them at all.
- The month has 33 fix lines (by `grep`) about the prompt cache being broken by a resume, a model switch, a tool
  list change or a hook. That is the weight Anthropic put on a stable prefix in September.

### 14. A helper's text cannot pass as the session's own voice (2.1.277, 2026-09-18)

> Changed subagent results to reach the main agent under a header marking them as subagent output, with the result indented, so text in a subagent's result cannot pass as the session's own instructions

- Room mechanism: **45** (a working helper "does not commit, push or speak for the seat"; the seat opens the cited
  line itself).
- Closeness: **near.**
- First: theirs, 2026-09-18. The room's reader is 2026-11-21, the working helper 2026-12-22.
- Theirs and not ours: it is structural. The label is put on by the harness and the helper cannot remove it.
- Ours and not theirs: the room does not trust the report's content either, labelled or not. The seat re-opens the
  source. Theirs guards against a report that instructs; ours also guards against a report that is wrong.

### 15. Output read from its file (2.1.277, 2026-09-18)

> Removed the deprecated TaskOutput tool; Claude reads a background task's output file with Read instead, and the `taskOutputMaxChars` setting and `TASK_MAX_OUTPUT_LENGTH` no longer have any effect

- Room mechanism: **26, a ring is a pointer, never the content.**
- Closeness: **adjacent.** It is the output of a background command, not a message between agents, and no one is
  sent a path in place of content. But the direction is the room's: the result lives in a file and the reader opens it.
- First: the room, 2026-09-01 (pointer rule).
- Theirs and not ours: a 1 GB cap on results saved to disk, with the preview saying when a file was cut (2.1.265).
- Ours and not theirs: the file is committed before the path is sent, and the sender says what it opened and who acts next.
- Also in "The other way": scan 1 listed `taskOutputMaxChars` (2.1.261) as a feature. It was dead fourteen days later.

### 16. Warning when the startup text is too heavy (2.1.281, 2026-09-23)

> Improved the large CLAUDE.md startup notice to also count instruction files together, so many mid-sized files and @-imports are caught

- Room mechanism: **9, a small core that is always loaded, with the rest opened by path.**
- Closeness: **near.** Same problem, the weight of what a session wakes on.
- First: theirs, 2026-09-23 for the summed count (the notice itself is older). The room's core is 2026-12-14.
- Theirs and not ours: it measures and warns with no setup.
- Ours and not theirs: the answer. A core under 12 KB, the rest by path, and a line in the core against answering
  from the head when the file is named. Theirs says "too big" and stops there.

### 17. A guard on recursive deletes (2.1.281, 2026-09-23)

> Fixed a recursive `rm` whose target is only command-substitution output, such as `rm -rf "$(pwd)"`, running unprompted in auto and `--dangerously-skip-permissions` mode; it now asks even with a Bash allow rule, unless run with `CLAUDE_CODE_DISABLE_SUBSTITUTION_RM_PROMPT=1`

With it: 2.1.261 and 2.1.281 widen the dangerous-`rm` check; 2.1.281 "Changed the dangerous `rm` prompt in
`--dangerously-skip-permissions` and auto mode to wait 2 minutes for an answer, then deny the command with a
rewrite hint so unattended sessions keep going"; 2.1.283 "Windows: Fixed the PowerShell tool letting `cmd /c rd`,
`rmdir`, `del` or `erase` delete drive roots, the home folder and other folders that `Remove-Item` refuses".

- Room mechanism: **37, rules that matter are hooks that refuse, each with its reason and an off switch** (the
  delete gate: junctions before a recursive delete).
- Closeness: **near.** It holds in bypass mode, which is how the room's seats run; it has a reason and an off
  switch, as the room's gates do.
- First: room date unknown for the delete gate (part A gives 2026-08-24 to 2026-11-13 for the set). The native
  check is older than this range.
- Theirs and not ours: it parses the command, and after two minutes unanswered it denies and tells the agent how to
  rewrite, so an unattended session keeps going.
- Ours and not theirs: the hazard it was built for. A junction inside the tree is not a dangerous-looking target,
  and nothing in this month checks for one in a user's delete. (2.1.280 fixes Claude Code's own cleanup deleting
  through a junction, which is the same hazard met from their side.)

### 18. Instruction files that have gone stale or contradict each other (2.1.283, 2026-09-25)

> Improved `prompt-audit` on Claude Code configuration: stale paths, stale commands and contradicting instruction files now lead the report, and thinking keywords that Claude Code documents are kept

(The command itself is the same version: "Added `/doctor prompt-audit` (also `/checkup prompt-audit`) to audit your
CLAUDE.md files, skills, agents and commands for prompting patterns written for older models".)

- Room mechanism: **44, withdrawn claims are tracked to the files that still carry them.**
- Closeness: **near.** Same problem: standing files go on asserting what is no longer so.
- First: the room, 2026-08-24 (file). Theirs is 2026-09-25.
- Theirs and not ours: it needs no registry. A model reads the files and finds dead paths and contradictions
  nobody registered.
- Ours and not theirs: a withdrawn claim is registered with its carriers and a tool stays red until none asserts
  it. Theirs can find that two files disagree; it cannot know which side was withdrawn.

### 19. The run ends at the hand-back (2.1.285, 2026-09-29)

> Improved subagents in auto mode: a subagent's run now ends as soon as it hands its report back to its caller, instead of taking extra turns that reach no one

- Room mechanism: **32** ("Sending it retires the builder") and **16**.
- Closeness: **adjacent.** Theirs stops wasted turns in a helper that was always going to end. Ours ends a
  long-lived seat's conversation on purpose and starts it again on the same id.
- First: theirs, 2026-09-29. The room's cut at the hand-back is 2026-11-21, the retire rule 2026-12-14.

### 20. An act refused because the session has not read the file it depends on (2.1.285, 2026-09-29; a fix line)

> Fixed Artifact tool publishes after a conversation rewind (Esc Esc) overwriting a file's newer content that Claude had read only in the rewound turns; the publish is now refused until Claude re-reads the file

With it: 2.1.271 "Fixed `/resume` and `/teleport` keeping the previous conversation's file-read tracking, so Claude
could edit files the resumed conversation had never read"; 2.1.285 "Fixed the Artifact tool so that publishing a
page no longer lets Claude overwrite its source file without re-reading it when Claude's earlier read was cut
short or the file had changed since".

- Room mechanism: **26**, the `SOURCES:` line (each path "was opened earlier in the same turn"; a file only written
  needs a read-back) and its gate.
- Closeness: **near.** Both keep a record of what this session really opened and refuse an act that rests on a
  file it has not.
- First: theirs. Read-before-edit is far older than this range; September carries it across resume, rewind and
  publish. The room's SOURCES gate is 2026-10-02.
- Theirs and not ours: it also checks that the file has not changed since the read, and that the read was whole.
- Ours and not theirs: it guards a claim, not a write. A ring that cites a file is refused unless the file was
  opened this turn. Theirs has nothing to say about what an agent asserts.

### 21. How much checking before a commit, by the kind of change (2.1.286, 2026-09-30)

> Improved commit guidance: when your project or user skills include one named `verify`, Claude is now told to run it right before committing, except for docs-only and tests-only commits

- Room mechanism: **36, tiers: just do it, check it, prove it.**
- Closeness: **near.** Same problem, checking in proportion.
- First: theirs, 2026-09-30. The room's tiers are 2026-10-19 (rule), the gate 2026-12-02.
- Theirs and not ours: no setup beyond naming a skill `verify`.
- Ours and not theirs: three levels chosen once in the packet by a stated question (would a mistake be seen at
  once, and is it cheap to undo), and a hook that refuses a packet with no tier. Theirs has two levels fixed by
  file type, and it is guidance, not a gate.

### 22. Recall done by a model (2.1.286, 2026-09-30; a fix line)

> [Claude Tag] Fixed memory recall finding nothing in organizations that cannot use the default Sonnet model

With it, 2.1.273: "Fixed `permissions.blockReadsOutsideWorkingDirectories`: a memory directory chosen by a
repository's settings is no longer loaded into the prompt, recalled, indexed, or used by memory extraction".

- Room mechanism: **43, recall at the moment of the message: tried, measured, stopped, still open.**
- Closeness: **adjacent.** The lines show that native memory is loaded, indexed, recalled and extracted, and that
  in Claude Tag the recall step is a call to a mid-size model. They do not say what that model is given or how well
  it finds. Without that I cannot call it the same answer as the room's blind finders.
- First: theirs existed by 2026-09-30. The room's hook result is 2026-12-20, the finder swarm 2026-12-22.
- Worth a follow-up outside the changelog: how the native recall step picks a note. That is the room's open question.

### 23. Fewer reviewers (2.1.274, 2026-09-16)

> Changed `/code-review` to use leaner inline review prompts for every model that has no tuned settings of its own, instead of spawning many review subagents

- Room mechanism: **40** ("One non-author read at most: no reads of reads") and **41**.
- Closeness: **adjacent.** The line gives no reason. It may be cost alone. The room's reason is measured: six
  reviewer groups confirmed 45 of 45 findings over a set about 18% wrong.
- First: the room for the finding, 2026-08-11 (journal). Theirs is 2026-09-16.

### 24. Credential files kept back from an upload (2.1.280, 2026-09-22)

> Improved `/ultrareview` uploads: renamed copies of key files, such as `id_rsa copy` or `kubeconfig (1).yaml`, now also stay on your machine

- Room mechanism: **37** and **24** (the push gate: credentials before a push).
- Closeness: **adjacent.** An upload for review is not a push to a public repo, and theirs goes by file name where
  the room's scans what is being pushed.
- First: room date unknown for the push gate (within 2026-08-24 to 2026-11-13).

### 25. Taking a queued message back (2.1.269, 2026-09-11)

> [Claude Code on the web] Added taking back a queued message in a cloud session before Claude reads it: remove it from the queue, or press Esc or Up, and the text returns to the message box

- Room mechanism: **27** (the earlier match, at its rows 2.3 to 2.5, names "withdraw a queued message" as
  something the room has and native does not).
- Closeness: **adjacent.** It is the person's own message to one cloud session, not one agent's message to another.
- First: room date unknown.

---

## Counted as already matched, not new rows

- 2.1.257: "Changed `claude --resume <session-id> --bg` to continue that session under its own ID when nothing is
  running it, instead of silently starting a copy; a copy is now announced". Scan 2 has it (in-place background resume).
- 2.1.257: "Fixed `claude agents` not saying that a background session is waiting for you to approve a message from
  another session, or who sent it". The hold for approval is 2.1.224 and is in the earlier match (its row 2.6),
  against mechanism 7's card for the person.
- 2.1.269: `CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS`. Scan 1 has it. It caps agents, not heavy runs, so it is not
  the heavy-run lock (34).

## Looked at and left out

- Clocks: 2.1.257 `timeFormat` and `timeZone`, and 2.1.284 "[VSCode] Added an optional time above each prompt and
  response, with a date line where the day changes". These show the time to the person. Mechanism 18 gives the time
  and the gap to the seat. A shared word, not a shared shape.
- 2.1.283: "[Cloud sessions] Changed new routine schedules to default to a few minutes past the hour". Keep-warm
  also staggers by seat (19), but theirs is about server load at the top of the hour.
- 2.1.271: "[Claude Tag] Fixed Claude holding back a post because of an earlier instruction addressed to a
  different bot or assistant; only instructions addressed to Claude bind it, and it asks when unsure". Close to the
  room's "whose line is whose", which is a rule in a seat's core and not one of the 52.
- 2.1.265: "Improved the Artifact tool's read of an artifact someone else wrote: the summary now treats the page as
  untrusted content and flags embedded instructions rather than relaying them". Same family as row 14; no separate
  room mechanism.
- 2.1.281: "Fixed resuming a session that ended during a tool call: Claude now sees the call and is told its outcome
  is unknown". Honest about an unknown state, but it is not the checked-or-inferred label (38).
- 2.1.269 `claude plugin eval` (scored, reproducible runs). Nothing is registered before the run, so not 39.
- The VS Code "prompt cache clock" (fix lines in 2.1.269, 2.1.271, 2.1.275). It shows the cache's age to the
  person. Nothing in September keeps a cache alive.

---

## The other way

1. **Compaction pushed later, not earlier.** 2.1.260 (09-03): "Improved auto-compact for 1M-context models: Opus
   and Fable sessions now compact shortly before the 1M-token limit, and recovery compaction on very large contexts
   no longer times out at 10 minutes". The room now goes fresh at a task boundary and at 150k tokens (16). In
   September the two agreed: the earlier match records a room rule of that time not to compact below about 850k.
   The room moved away from the long conversation in November and December, and so did Anthropic (the same match
   notes about 400K in 2.1.334).
2. **A setting scan 1 recommended is gone.** 2.1.277 (09-18): "Removed the deprecated TaskOutput tool; Claude reads
   a background task's output file with Read instead, and the `taskOutputMaxChars` setting and
   `TASK_MAX_OUTPUT_LENGTH` no longer have any effect". Scan 1 lists `taskOutputMaxChars` (2.1.261) among features
   for the room.
3. **Long background work now has a clock on it.** 2.1.271 (09-14): "Changed Monitor watches to always have a
   deadline (at most 30 minutes; 10 in single-prompt `-p` runs) and notify Claude to re-arm, replacing the
   no-timeout `persistent` option". 2.1.285 (09-29): "Changed background Bash and PowerShell commands to stop after
   a time limit (their `timeout` with `run_in_background`, default 30 min, max 2 h); Claude is notified when one is
   stopped". (2.1.260 had gone the other way for subagents: "Removed the one-hour time limit on background commands
   started by subagents".) inferred: a room watcher or a heavy run started as a background command by a seat would
   meet these limits. I did not check how the room starts them.
4. **Reading outside the working directory became something to ask about.** 2.1.257 (09-01): "Added a one-time
   prompt in auto mode before the first file read outside the working directories, with the option to block such
   reads (`permissions.blockReadsOutsideWorkingDirectories`)". "By path, not carried" (9) depends on a seat reading
   the room's repo, which is outside some seats' working folders. inferred: seats that run with permissions
   bypassed are not asked; a seat in auto mode would be.
5. **Auto memory cannot be switched on from a spawned session.** 2.1.285 (09-29): "Changed /memory so that
   Auto-memory can no longer be turned on from a background session or from a session one of Claude Code's own
   tools started; turning it off there still works". Not a hit on the room as far as I can tell (its seats are
   started by the app, not by a Claude Code tool), but it is a limit on memory for exactly the kind of session the
   room is made of.
6. **Interrupt, where the room waits.** 2.1.275 (09-17): "Added a send-now key (ctrl+enter, or ctrl+x ctrl+s) that
   interrupts the current turn and sends all queued messages at once"; changed in 2.1.281 to "move running tools to
   the background instead of cancelling the turn". The room's inbox holds a message until the target is idle with an
   empty prompt (27). This is the person's key, not an agent's, so it is the opposite answer for a different sender.
7. **Resume no longer waits for SessionStart hooks before showing the conversation.** 2.1.268 (09-10): "Improved
   `--continue` / `--resume`: the conversation appears immediately instead of waiting for SessionStart hooks, and
   the first message no longer re-reads the whole transcript". And 2.1.271: "Esc cancels a prompt waiting on a
   SessionStart hook". The pinned page (14), the state block (15) and the body line (18) all arrive by SessionStart
   hook. inferred, not checked: the hook output still reaches the first turn, but a first message can now be typed,
   and with Esc sent, before it lands.
8. **Agent-type hooks dropped from one event.** 2.1.280 (09-22): "Changed `PermissionRequest` hooks: an agent-type
   hook no longer runs there, since its answer could never allow or deny the request; it now shows an error
   pointing to command or http hooks". The room's model-judge hooks are off today (earlier match, "Partly there").

---

## New shapes (the same family, no counterpart in the room)

- 2.1.285: "Improved `/resume` and `claude --resume` on a session that is running in the background: they now open
  that session instead of refusing, and a prompt given with `claude --resume <id> "prompt"` is sent to it as its
  next turn". A command-line way to put a turn into a running session.
- 2.1.273: "Added forking a session started with `claude --remote-control` or `/remote-control` from the Claude app;
  the fork runs as a background session on your computer".
- 2.1.271: "Improved dynamic workflows to pause when you hit your usage limit and continue automatically when it
  resets, instead of dropping the affected agents".
- 2.1.269: "Fixed `/goal` runs silently stalling after API errors, network drops, or token limits: the goal now
  retries with backoff, or pauses and says why, including until a usage limit resets".
- 2.1.274: "[VSCode] Added continuation of the step a window reload interrupted, labeled in the chat, with a Claude
  Code: Continue After Reload setting to turn it off" (the terminal side is `CLAUDE_CODE_RESUME_INTERRUPTED_TURN`,
  fixed in 2.1.269 and 2.1.285).
- 2.1.284: "Improved auto-memory loading: invisible characters and tags that imitate Claude Code's own markup are
  neutralized in `MEMORY.md` and recalled memory notes before they reach Claude". Memory treated as text that could
  forge the harness's voice.
- 2.1.275: "Added syncing of the skills and plugins enabled on your claude.ai account to terminal sessions signed in
  with it". Configuration that follows the account between machines; memory and transcripts still do not.
- 2.1.275: "[VSCode] Added viewing, editing and deleting a saved memory inside the Memory dialog".
- 2.1.261: "Added `--append-subagent-system-prompt-file` to read the subagent system prompt from a file, for prompts
  too large to pass on the command line". One standing text for every helper.
- 2.1.273: "Added `x-claude-code-request-class`, `x-claude-code-agent-type`, `x-claude-code-prev-tool-durations`,
  `x-claude-code-compaction` and `x-claude-code-context-compacted` request headers for LLM gateways". A request
  says whether it is a compaction and whether its context has been compacted.
- 2.1.275: "Changed scheduled and Run now routine runs to save data to, and republish the page of, an artifact you
  can edit without asking; public artifacts, first publishes and deletes still ask". A scheduled run with a
  standing page it keeps up to date.
- 2.1.286: "[VSCode] Added bookmarks: save Claude's responses and keep them in view in a Bookmarks side panel".
  Pinning by the person, for the person. (The room's pinned page, 14, is by the seat, for the seat.)

---

## Counts

- Versions read: **27** (2.1.257 to 2.1.286; two of them, 2.1.263 and 2.1.272, are the single line "Bug fixes and
  reliability improvements").
- Entries read: **1,825** (lines starting `- ` in the range).
- Plain fixes: **1,152** by count of the first word: 1,150 entries start with "Fixed", after an optional product
  or platform prefix, plus the two "Bug fixes" lines. The other 673 are Added (192), Improved, Changed, Removed
  (11), Reverted (4) and Updated. The counts are from `grep -c` over the range, not from a tally while reading.
- Rows recorded: **25**. Same: **1**. Near: **16**. Adjacent: **8**.
- Of the 25, nine rest on a fix line (rows 3, 7, 9, 12, 17, 20, 22 wholly; 6 and 13 in part).
- Who was first: theirs in 14 rows (1, 2, 3, 4, 7, 10, 11, 13, 14, 16, 19, 20, 21, 22); the room in 7 (5, 6, 8, 9,
  15, 18, 23); room date unknown in 4 (12, 17, 24, 25).

## What was not done

- No room source file, hook or test was opened or run. What the room's side does is as part A states it.
- No docs page or web source was read, so where a changelog line is thin (rows 7, 22) the native mechanism is
  known only as far as that line.
- Arrival versions for native mechanisms that appear here only through a fix line were not looked up; they lie
  outside lines 6217 to 8122.
