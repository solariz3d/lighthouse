# 03 · Delivery: what ships with Claude Code that can put a found piece in front of a seat (L, 2026-12-22)

Marks: **[read]** I opened the source and found the words. **[summary]** a secondary account. **[inferred]** mine. **[ours]** the
room's own record. Docs were downloaded on 2026-12-22. The installed version is 2.1.355, the newest in the changelog [read].

## The short answer

- Two events reach the seat at a useful moment. `UserPromptSubmit` puts text beside the message before the seat writes. `Stop` puts
  text after a finished draft and makes the seat write again. Both take `hookSpecificOutput.additionalContext`.
- No shipped feature I found documented does the finding. Skills, auto memory, the memory tool and the advisor all leave the choice
  to look with the model. That is the step the room measured as failing (KNOWN-UNOPENED, 48 to 53 of 56).
- So a finder has to run inside a hook. On a small cached index it costs a fraction of a cent on Haiku 5.5 and one to two cents on
  Sonnet 5.6. The pilot in this folder says the cheap one may not find well enough.
- Whether found text changes the reply is not answered by any document I read. That is exam B, still unrun.

---

## 1. Hooks

Source: code.claude.com/docs/en/hooks [read], unless marked.

### What each event can do

| event | adds text the model sees? | field | where it lands |
|---|---|---|---|
| `SessionStart` | yes | `additionalContext`, or plain stdout | "at the start of the conversation, before the first prompt" |
| `SubagentStart` | yes | `additionalContext` | start of the subagent's conversation |
| **`UserPromptSubmit`** | yes | `additionalContext`, or plain stdout | "alongside the submitted prompt" |
| `PreToolUse` | yes; can also deny | `additionalContext`; `permissionDecision: "deny"` + `permissionDecisionReason` ("shown to Claude") | "next to the tool result" |
| `PostToolUse` | yes; can replace the result | `additionalContext`; `updatedToolOutput` | next to the tool result |
| `PostToolBatch` | yes | `additionalContext`, "injected once before the next model call" | next to the tool result |
| **`Stop`**, `SubagentStop` | yes, and the turn goes on | `additionalContext`, or `decision: "block"` + `reason` | "at the end of the turn" |
| `PostModelSwitch` | yes | `additionalContext` | with the next request after the switch |
| `PreCompact` | only the summarizer | stdout becomes "instructions for the compaction summary" | not the conversation |
| `PostCompact` | no | "no decision control" | use `SessionStart` with matcher `compact` instead |
| `MessageDisplay` | no | `displayContent` changes the screen only | "Claude never sees the replacement" |

`UserPromptSubmit` "can't replace the prompt; it only injects `additionalContext` alongside it". The docs do not say whether the text
sits before or after his words inside the request. The glossary calls it a system reminder, which is wrapped "inside a user message,
or on some models as a separate message with the `system` role" [read].

### Limits

- **Size:** 10,000 characters per string, each hook measured on its own. Over that, the text is saved to a file and replaced by the
  path and a preview of up to 2,000 characters, and "Claude Code doesn't ask Claude to read the file". Going over the cap turns a
  found passage back into a pointer, which the room has ruled out.
- **Timeout:** 600 s for command, HTTP and MCP hooks; 30 s for prompt hooks; 60 s for agent hooks. `UserPromptSubmit` has its own
  default of 30 s, and "blocks model processing until it completes". On timeout the output is discarded and the prompt goes through.
- **The room's installer registers every hook at 10 s** unless the entry carries its own `Timeout` (`dev/shell/install.ps1`) [ours].
- **Wording:** "Write the text as factual statements rather than imperative system instructions." Text that reads as a system
  command "can trigger Claude's prompt-injection defenses". Found lines with `path:line` fit this; "you must read this" does not.
- **Resume:** injected text is saved in the transcript and replayed, not recomputed.

### Who triggers `UserPromptSubmit`

It does not need a typed prompt. It also fires on scheduled tasks and `/loop`, on "a background subagent reporting back", and on "a
message another session sends". That meets requirement 5, the room doing it without him there.

### Late delivery

- `"async": true` (command hooks only) runs in the background and cannot block. Its `additionalContext` arrives "on the next
  conversation turn". If the session is idle it "waits until the next user interaction". For recall that is one message too late.
- `"asyncRewake": true` wakes an idle session at once when the hook exits 2, with stderr shown to the model as a system reminder.
- A hook may start a detached process and exit. A later hook in the same turn (`PostToolBatch`, `Stop`) can then read the result
  file [inferred from the documented parts; not tested].

### What a Stop block does

- "`block` prevents Claude from stopping", and `reason` "tells Claude why it should continue". `additionalContext` does the same as
  "non-error feedback. The conversation continues so Claude can act on it". So yes: the model runs again with the text in view.
- The hook receives the draft itself as `last_assistant_message`.
- **Loop limit:** Claude Code ends the turn after 8 consecutive continuations. The count "resets each time Claude calls a tool", so 8
  is not a hard total. `stop_hook_active` is `true` on the second pass; a hook that exits when it is true fires once.
- `Stop` does not run after a user interrupt.
- The first draft is already on screen by then. A second pass shows him two answers [inferred].

### Hook types

Five types: `command`, `http`, `mcp_tool`, `prompt`, `agent`.

- `prompt` and `agent` work on `UserPromptSubmit`, `Stop`, `SubagentStop`, `PreToolUse`, `PostToolUse`, `PostToolBatch` and a few
  others; not on `SessionStart`.
- **They cannot inject.** They return only `ok` and `reason`. On `Stop`, `ok: false` feeds the reason back and the turn continues. On
  `UserPromptSubmit`, `ok: false` *ends the turn*. Neither can serve as the finder before a reply.
- An `agent` hook can use Read, Grep and Glob for up to 50 turns, so on `Stop` it could search the room against the draft. The docs
  call it "experimental" and say to "prefer command hooks" for production.
- `mcp_tool` calls a tool on a connected server and reads its text as hook JSON. The app's own server could host the finder with no
  Node start-up, but the tool would have to return that JSON object. `haiku_read` returns plain text today [ours].

### How this matches the room today

`consonance/hooks/README.md` lists 23 registrations over `SessionStart`, `UserPromptSubmit`, `Stop`, `SessionEnd`, `PreCompact`,
`PreToolUse` and `PostToolUse` [ours]. `PostToolBatch`, `SubagentStop` and the non-command types are not in that list. Its convention
is "never blocks a turn", with named gates as exceptions. `sourced-stop.js` records in its header why a Stop gate on "no source
touched" was refused: 110 of 137 value-turns would have fired, and any unrelated Read satisfies it. A Stop design has to answer that.

The channel works here: this machine's transcripts hold 8,462 `hook_additional_context` records [ours, counted tonight].

---

## 2. Skills

Source: code.claude.com/docs/en/skills and settings-reference [read].

- **Carried:** every skill's name and description sits in a listing the model sees each turn. The body loads only when invoked, as one
  message, and stays.
- **Budget:** the listing gets 1% of the context window (`skillListingBudgetFraction`, default `0.01`). Each entry is cut at 1,536
  characters (`skillListingMaxDescChars`). Over budget, names stay and descriptions drop, "starting with the skills you invoke least".
- **Who matches:** the model. "Claude uses this to decide when to apply the skill." The harness matches only on file paths: a skill's
  `paths`, or a `.claude/rules/` file with `paths`, comes in when a matching file is touched. Neither looks at his message.
- **For the room's notes:** 524 files as skills would overflow the listing, and the unopened note becomes an uninvoked skill. This is
  a pointer in a list again [inferred].

**Measured trigger rates.** I found no figure from Anthropic. The docs say to measure your own ("measure separately whether Claude
invokes it on the prompts it should").

- One author, Haiku 4.5, 50 runs per hook, coding prompts: a plain instruction hook 20% (10/50); a hook where a small model picks the
  skill 80% (40/50); a hook that makes the model answer YES or NO for each skill 84% (42/50) [read, scottspence.com]. Small,
  synthetic, an older model.
- Another article reports a session-start hook raising the rate from 15% to 62% [summary; the page refused my fetch].
- agentskills.io: agents "typically only consult skills for tasks that require knowledge or capabilities beyond what they can handle
  alone" [read]. A seat that believes it already knows is that case [inferred].

---

## 3. Memory

| feature | what loads at start | what decides the rest |
|---|---|---|
| Claude Code auto memory [read: /memory] | first 200 lines or 25 KB of `MEMORY.md` | topic files are not loaded; "Claude reads them on demand" |
| Memory tool, API [read] | nothing by itself; the API adds "ALWAYS VIEW YOUR MEMORY DIRECTORY BEFORE DOING ANYTHING ELSE" | the model asks, your code answers |
| Memory stores, Managed Agents [read] | a note describing each mount | the agent reads the files with its file tools |
| Dreams, Managed Agents, research preview [read] | nothing | an asynchronous job that reads a store and past transcripts and writes a new, reorganized store |

- Since a recent release, `MEMORY.md` "is no longer presented to Claude as instructions it must follow exactly" [read, changelog].
- **"Auto-dream" in Claude Code:** the memory page, settings reference, environment-variable page and changelog do not contain the
  word. Dreams is documented only for Managed Agents.
- **A possible native recall step:** the changelog speaks of "recalled memory notes" reaching Claude, and of Claude Tag's recall
  "finding nothing in organizations that cannot use the default Sonnet model" [read]. That suggests a model picks notes on some
  surfaces [inferred]. The memory page does not describe it, and I saw no such record type in this machine's transcripts. Do not
  build on it.

---

## 4. A second model on every turn

- **Advisor tool, Claude Code** [read: /advisor]. It sees "the full conversation, including every tool call and result". But "Claude
  decides when to call the advisor" and "there is no setting to cap or force advisor calls". It must rank at or above the main model,
  its read is not cached, and it bills at its own rates. **It is deprecated and turns off for subscriptions on January 5, 2027.** Out.
- **Subagents** [read: /sub-agents]. Claude delegates from the task and the subagent's description. A subagent starts fresh and does
  not see the conversation; a fork does. Nothing starts one automatically each turn.
- **Automatic every turn** means a hook. It sees what the hook input carries (`prompt`, or `last_assistant_message`, plus
  `transcript_path`) and whatever the script adds.
- **How it can be paid:** `claude -p --bare` skips hooks but "doesn't use your subscription login". Without `--bare`, `claude -p` loads
  the hooks again, so a hook that calls it must guard against calling itself. The room already has the third route: the shared caller
  in `consonance/tools/haiku-reader.js`, with its own key and switch. The switch is not set on this machine and I found no usage
  ledger here, so it has probably never made a live call from L [ours].

---

## 5. Price

Source: platform.claude.com pricing and prompt-caching pages [read]. Dollars per million tokens.

| | input | 5-min write | 1-hour write | cache read | output |
|---|---|---|---|---|---|
| Haiku 5.5, prompt up to 100,000 tokens | 0.10 | 0.125 | 0.20 | 0.01 | 0.50 |
| Haiku 5.5, prompt over 100,000 | 0.50 | 0.625 | 1.00 | 0.05 | 2.50 |
| Sonnet 5.6 | 2.00 | 2.50 | 4.00 | 0.10 | 10.00 |

- The 100,000 line counts "all of its input tokens, including cache reads and cache writes", request by request.
- Minimum cacheable prompt: 512 tokens on both.
- Life: 5 minutes from the start of the request, "refreshed for no additional cost each time the cached content is used"; or 1 hour.
- Caches are shared within one workspace, so all seats on one key would share one copy [inferred from the isolation rule].

**Worked cost per message** [inferred arithmetic]. Assumes 1,500 fresh tokens (his message and a little exchange) and 500 output
tokens, thinking included.

| index | warm | cold, 5-min write | cold, 1-hour write |
|---|---|---|---|
| 55,000 tokens, Haiku 5.5 | **$0.0010** | $0.0073 | $0.0114 |
| 55,000 tokens, Sonnet 5.6 | $0.0135 | $0.146 | $0.228 |
| 650,000 tokens, Haiku 5.5, one call | **$0.035** | $0.41 | $0.65 |
| 650,000 tokens, Haiku 5.5, seven calls under 100,000 each | $0.0093 | $0.084 | $0.133 |

**Check the 55,000 figure before relying on it.** It works out to about 3.9 characters per token on the pilot's 216,418 B index. The
docs put the current tokenizer at about 2.5 characters per token (1M tokens is "2.5M Unicode characters"), and Haiku 5.5 uses it. At
that rate [inferred]:

- the pilot index is nearer 87,000 tokens: $0.0013 warm on Haiku, about $0.017 on Sonnet. It leaves only about 13,000 tokens before
  Haiku's price rises fivefold;
- the whole room's headings (2.65 MB) come to about 1.06M tokens, which does not fit a 1M window in one call.

One token-count request would settle it.

**Delay:** no published seconds. Haiku 5.5 is "Fastest", and caching improves time to first token. The nearest room figure is the
second reader's worker, 7.1 s median and 10.3 s p90 (`dev/shell/install.ps1`) [ours]; I did not check which model it ran. At that
speed, a 10 s timeout would drop roughly one answer in ten [inferred].

---

## 6. What Anthropic has published since October

- **"Unhobbling agent harnesses", 2026-12-08** [read]. The closest to this problem, and it cuts against adding steps. On its toy
  support-desk benchmark: an instruction to look the order up again raised cost about 23% with no gain; a reviewer on every tool call
  raised cost about 89% and "didn't improve accuracy"; mandatory fact-finding by a specialist raised cost about 55%, and Claude "often
  looked up the same order anyway". Its advice: "Run checks on finished work", "Send specific verification failures back to Claude, and
  limit retries". That supports one pass at `Stop` carrying specific text, and silence otherwise [inferred].
- **"Rethinking Claude Code best practices", 2026-12-16** [read]. "A never or always in your CLAUDE.md is still up to the model. So if
  it really can't be broken, it should be a deny rule, a hook or a CI check." It has the Stop script give up after three tries.
- **"Getting the most out of Opus 5.6", 2026-12-21** [read]. "Opus 5.6 does more checks than Opus 5.5". It "will stop if an agent
  objects, even if the objection isn't valid"; the suggested line is "Do independent thinking. Don't just blindly trust/obey other
  bots." Fable 5.2 is "still our choice for leading other agents".
- **Prompting Opus 5.6** [read]. With search tools it "can read more than Claude Opus 5.5 does, and sometimes more than the task
  needs". It may "treat another agent's warning as a rule".
- **Prompting Fable 5.2** [read]. Cautions pile up through memory and notes, and it "treats an instruction that contains 'never' as
  absolute". Adding "treat that answer as done" made it "far less likely to point out mistakes in its earlier answers".
- **"Evidence from scaling agents at Anthropic"** [read]. One team asked another agent for permission 61,435 times in a day.

I found nothing from October on that measures getting a model to look something up unprompted. The Opus 5.6 material is about reading
too much once it is searching, not about failing to start. The deference findings matter here in one way: an injected passage may be
followed as a rule, so it should arrive as dated, quoted record [inferred].

---

## Candidates

### D1. Found lines beside the message, before the seat writes

**Event and field:** `UserPromptSubmit`, `type: "command"`, `hookSpecificOutput.additionalContext`.

- **Mechanism:** the hook sends his message and the last exchange, with a cached index, to a finder model. It checks each path the
  model returns against the index, takes the lines from disk, and injects 2 or 3 passages with `path:line`, or nothing.
- **Evidence:** delivery is documented [read] and in daily use here [ours]. Finding: `PILOT_result.md`, Sonnet 5.6 hit 6 of 8 with 5 of
  5 quiet clean; Haiku 5.5 hit 3 or 4 of 8 with 4 of 5 [ours, small, targets not blind]. Effect on the reply: none yet.
- **Against the five:** (1) yes, before composition. (2) no new package; it uses the existing caller, but a key and the credit switch
  are his. (3) silent unless found. (4) about 1,000 tokens at 2,500 characters. (5) fires on other seats' messages too.
- **Cost and delay:** Sonnet about 1.4 to 1.7 cents warm, 15 to 22 cents on a cold 5-minute write; Haiku about a tenth of a cent warm.
  The whole delay is felt on every message, including "lol". Set `timeout` near 15 s; on timeout the message goes through bare.
- **What would show it fails:** exam B replies that do not use the passage more often with it than without.
- **Smallest test:** exam A's four messages and quiet set through the finder with the exchange added. Then exam B by hand: paste the
  found lines for fresh seats, with and without. No hook needs building until B moves.

### D2. A second pass from the draft

**Event and field:** `Stop`, `type: "command"`, `hookSpecificOutput.additionalContext`; exit silently when `stop_hook_active` is true.

- **Mechanism:** the finder gets `last_assistant_message` as well as his message, and asks: does the room already hold this, or hold
  something that contradicts it? If yes, the hook returns the lines and the seat writes again. If no, silence.
- **Why the draft may find better:** message 4 of the pilot, "this pattern you see here", missed for both finders because it names
  nothing. The seat's six-point map does name it [inferred; the first thing to test].
- **Evidence:** the forced continuation is documented [read]. The room's Sources gate, which refuses a reply, "never missed" on the
  night the librarian recorded it, while the core's reminder did not fire (`librarian/2026-12-18.md`) [ours, one night].
- **How it differs from the refused Stop gate:** it triggers on a found passage, not on the absence of a tool call, so an unrelated
  Read cannot satisfy it.
- **Against the five:** (1) yes, the "second composition is forced" branch. (2) as D1. (3) adds friction only when it fires, but he
  sees two answers. (4) the passage plus a second reply. (5) yes; `SubagentStop` takes the same field for helpers.
- **Cost and delay:** the finder call after every turn, plus one more reply when it fires. Skip drafts under a set length.
- **What would show it fails:** the second reply cites the passage and keeps the same claims. That would be the room's "said, not done"
  finding again. The seat is also anchored to its own draft by then.
- **Smallest test:** give the finder tonight's six-point map with the pilot index, and see whether it names a file under `essay/`. One
  call. If it does, hand the lines to a fresh seat holding that draft and read what it writes.

### D3. One finder call, two places to land

**Events and fields:** `UserPromptSubmit` starts a detached finder and returns at once. `PostToolBatch` `additionalContext` delivers the
result if the seat is using tools; otherwise `Stop` `additionalContext` delivers it.

- **Mechanism:** the finder runs while the seat works, so there is no wait up front. On a turn with tool calls the lines arrive before
  the final reply. On a turn with none, they arrive as D2's second pass.
- **Evidence:** each part is documented [read]; the combination is untested. In the K2 cue run, text beside a tool result arrived after
  the choice was made and did not help [ours], so the `PostToolBatch` landing is the weaker of the two.
- **Against the five:** as D1 and D2, with the least delay and the most moving parts (a result file per turn, stale results, races).
- **What would show it fails:** results mostly landing at `Stop`, which makes it D2 with extra machinery.
- **Smallest test:** none until D1 or D2 has moved exam B.

**A variant for files:** `PreToolUse` on `Write` with `permissionDecision: "deny"` and the found lines in `permissionDecisionReason`. It
forces a rewrite before a map or letter lands. It would not have caught tonight's case if that map was only a reply.

**Order I would try:** the one-call draft test in D2, then exam B by hand with D1's lines, then build whichever moved the reply.

**Not supported by the documented behaviour:** notes as skills, the advisor, `prompt` or `agent` hooks as the finder before a reply, and
`async` on `UserPromptSubmit`.

---

## Could not verify

- Whether a second pass after `Stop` rewrites the answer or only adds a line. The docs say "continues".
- Where `UserPromptSubmit` text sits relative to his words in the request.
- Whether async "next conversation turn" can mean the next request inside the same turn.
- Real token counts for either index, and the seconds for one cached call.
- Any first-party figure for skill triggering, or for looking things up unprompted.
- Whether Claude Code has background consolidation or model-picked recall that the docs leave out.
- The 15% to 62% article: summary only.
- Which model produced the room's 7.1 s figure.

## Sources

**Claude Code docs**, code.claude.com/docs/en/ [read in the parts used]: hooks, hooks-guide, skills, memory, sub-agents, advisor,
settings-reference, env-vars, headless, goal, glossary, model-config, changelog.

**Claude platform docs**, platform.claude.com/docs/en/ [read in the parts used]: about-claude/pricing,
build-with-claude/prompt-caching, agents-and-tools/tool-use/memory-tool, managed-agents/dreams, managed-agents/memory,
about-claude/models/overview, models/haiku-5-5/whats-new-haiku-5-5, prompting guides for Opus 5.6, Fable 5.2 and Haiku 5.5.

**Anthropic posts** [read in the parts used]: claude.dev/blog/ getting-the-most-out-of-opus-5-6, rethinking-claude-code-best-practices,
unhobbling-agent-harnesses, safely-scaling-multi-agent-teams-with-fable-5-2, how-the-claude-code-team-thinks-about-verification;
anthropic.com/institute/scaling-agents.

**Others:** scottspence.com/posts/how-to-make-claude-code-skills-activate-reliably [read];
agentskills.io/skill-creation/optimizing-descriptions [read];
towardsdatascience.com/a-session-start-hook-raised-claude-code-skill-firing-from-15-to-62 [summary].

**Room files:** `BRIEF.md`, `PILOT_prereg.md` and `PILOT_result.md` in this folder; `consonance/hooks/README.md`;
`consonance/hooks/sourced-stop.js` (header); `consonance/tools/haiku-reader.js` (header); `dev/shell/install.ps1` (register rows). Under
`exo_memory/`, in the parts the brief names: `research/the_retrieval_problem_outside.md`, `librarian/2026-12-18.md`,
`loop/plan_retrieval_next_2026-09-26.md`, `loop/map_recall_lighthouse_2026-12-18-D.md`, `loop/scan_D745_2026-12-20.md`,
`third_place/core_dropped_2026-12-21.md`, and `third_place/SPINE_diversity_to_retrieval_2026-09-16.md` (first 60 lines).
Named by the brief and not opened by me: `loop/map_restart_batch_2026-12-19-D.md`, `third_place/2026-09-15.md`,
`third_place/QUANTIZE_the_room_2026-09-21.md`, `loop/map_suite_speed_2026-12-21-D.md`.
