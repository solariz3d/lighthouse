# Map: token plumbing for Consonance (librarian, L, 2026-12-21 03:5x)

Lap id: the chair's next free one at dispatch (L394 is owed to the readfirst/register_graph map). **Opens only after L393 stage 1 lands** (his park order, below). Lighthouse work: no T-180 file is touched.

## READ FIRST (his words, then the research, with lines)
His, 2026-12-21, verbatim:
- 03:2x "but wait arent we supposed to be saving like more than half our usage with how we changed things?"
- 03:3x "i wonder if we could some how save even more, lmfao bro we just need to look at hugging face and see the metrics for the best harnesses and then research what they do that saves them tokens to see if we can just STEAL their plumbing instead of our goofy ass shit if it is better of course"
- 03:3x "either way, when it completes its forward motion to harmonia, it should still auto compact after handing off, if it doesnt its bugged, every seat and builder doing the graph needs to compact after"
- 03:38 "yes, once current hub work lands park it and move back to lighthouse work. We have more to do, take the three things to steal and effectively plan out how to execute the build into consonance to help its efficiency. As well, before you do, read into it again even more to find things we missed, spawn in reader agents to help."

Research (all four filed 2026-12-21; every pane opens the ones its piece names, and its hand-back names what it opened):
- `research/token_plumbing_measured_2026-12-21.md` — where a builder job's context goes, measured from per-response usage. Totals :32-40; by source :42-57; ten largest single results :75-87.
- `research/token_plumbing_outside_2026-12-21.md` — what efficient harnesses do. Turn count drives cost :24-28; observation masking :37-54; output caps :56-62; fixed prefix :64-67; sub-agents cost more in total :77-85; execution ledger :94-96; stop-stuck :102-105; AGAINST, lower compaction on Claude Code + Opus 5.5 :162-166; the three candidates in one place :209-212.
- `research/token_plumbing_claude_code_2026-12-21.md` — Claude Code's documented knobs. Window precedence :9-17; compaction :18-35; sub-agents and forks :36-52; output caps :53-63; hooks :73-80; effort :92-99; /context and /usage :100-108.
- `research/token_plumbing_prior_2026-12-21.md` — what the room already tried. The ledger :15-46; sub-agents :49-58; mid-job point :59-66; stop-stuck :67-72; setup now :73-80; misses :81-90; never built :91-106.

## The finding, from the files (checked 03:3x-03:4x)
- Fresh at hand-back fires every time: board chair rows A 06:58/08:39/09:17Z, C 06:58/08:20/08:52, O 07:41/08:54 (`C:\Consonance\data\board.jsonl`). Not a bug.
- The cost is growth INSIDE one job: A 31k -> 396k in 52 min (testpiece), 31k -> 353k in 25 min (drivetest). Each request re-reads all of it.
- A drivetest's 321k growth: tool output 184k (Read 104k in 17 calls, Bash 72k), thinking 73k (23%), tool inputs 61k (7 Writes ~32k), hooks 2.6k (measured :42-57). Three whole-file reads in the first 90 s cost 53k (:81-83). C's job: room documents 54k, the map read 5 times; re-reads 12k (A) and 29k (C).
- Every wake starts at ~31k fixed (instructions + tool/skill/MCP listings; measured). Stock Claude Code + Opus 5.5 is 25,336; Pi is 2,553 (outside :67).

## What the evidence did to the three candidates
1. **Big reads to a throwaway helper: mostly NO as a default.** Sub-agents cost more in total (Codex 3.0x, up to 24.1x; outside :77-85); they pay only when the output is large, the summary small and the parent has many turns left. The room's `room-reader` exists since L214 and was never measured (prior :49-58). Kept only for one case: a big read whose result is a short answer. The real fix for the 104k of reads is READ LESS (pieces 2 and 3).
2. **Mid-job cut point: NO to a lower summarising compaction.** On our exact stack, lowering compaction from 167K to 100.8K/64.8K cost 1.47-1.70x and lost 13-24% success (outside :162-166). Stock default is 400K, compacting near 367K; builders are 600K. My lean: keep 600K (a mid-job summary is the expensive kind) and cut by masking old tool output instead, IF Claude Code exposes it (piece 5). The number stays his.
3. **Stop when stuck: LATER.** No-op turns were 1 (A) and 5 (C), about 2-3k total (measured). A blunt cap loses quality; a signal-based stop saves 32% (outside :102-105). Built only if the instrument shows stuck runs.
**Found instead (what we missed):** turn count explains 84% of cost variance under caching (outside :24-28), so fewer turns and fewer rings matter more than smaller outputs; whole-file reads and repeat reads; hand-backs that cost twice (written 26k chars, read whole by the next pane); the fixed ~31k start paid on every request; thinking 23-30% (effort is his).

## Must do (each a test)
- M1. A per-job context meter exists in `consonance/tools/` and, on a recorded transcript fixture, attributes growth by source (Read, Bash, other tools, thinking, tool inputs, hooks, start) with the totals summing to the last request's context within 1%.
- M2. A Read of a file already read whole this session, unchanged since (same size and mtime), and not compacted since, is refused with a reason naming when it was read and telling the seat to read a line range. A changed file, a ranged read, or a read after compaction passes.
- M3. Bash output into a builder seat over the cap is trimmed to the head, the tail and every error/fail line, with a line saying how much was cut and where the full log is. The existing log-trim hook is extended, not duplicated.
- M4. A hand-back over a size bar is refused at hand_on with the bar named; a hand-back's first block is a summary the next pane can stop at.
- M5. A packet names the line ranges a pane needs from each room document (map, research, hand-back), not "read the map"; the packet gate warns on a room-doc pointer with no range.
- M6. Each builder seat's first request after a fresh wake is measured before and after the trim (piece 4), and the after figure is lower; no tool a builder used in the last 7 days of transcripts is removed.
- M7. The two usage-ledger faults are fixed: `--transcripts` survives a transcript over 512 MB (stream it), and the per-seat moved column sums to the window's real move.

## Standard way (looked up)
- Masking old tool output, not summarising: Complexity Trap and Anthropic context editing (outside :37-54).
- Cap and window tool output; a PreToolUse hook trimming test output is Claude Code's own documented example (outside :56-62; claude_code :53-63).
- Execution ledger, no LLM: skip repeats (outside :94-96).
- Smaller fixed prefix: drop never-called tools (outside :64-67); Claude Code: CLAUDE.md under ~200 lines, skills load on demand (claude_code :109-118).

## Pieces (the chair splits; no panes named here)
1. **Instrument first.** Promote reader 3's meter (`C:\Users\zackn\AppData\Local\Temp\claude\0d67fc0e125090b2\0c0c0c0b-0000-4000-8000-00000000115b\scratchpad\ctxmeter.js`, scratch; copy it before the scratchpad is cleared) to `consonance/tools/job-context.js` with fixture tests (M1). Fix the two usage-ledger faults (M7). TIER: check it — seen at once: yes; cheap to undo: yes.
2. **Read discipline.** The re-read guard hook (M2) and the extended Bash trim (M3). Hooks in `consonance/hooks/`, registered for builder seats, with the install check updated. TIER: check it — the hook's own test file only; a wrong refusal shows in the first job that hits it and is fixed by the next pass (his 04:13: forward passes are fast builds).
3. **Room documents cost once.** Hand-back size bar at hand_on (M4) and ranged pointers in packets (M5); BUILDING.md's hand-back and packet sections amended to match. TIER: check it — seen at once: yes; cheap to undo: yes.
4. **The fixed start.** With `/context` in one builder seat, list what the ~31k is; propose per-builder denials of skills/MCP/tools never used (from 7 days of transcripts) and a builder-only instructions slice; measure (M6). Changes to seat settings are named for his word before they land. TIER: check it.
5. **Spike, no build: masking.** Find whether Claude Code exposes tool-result clearing as a setting (claude_code :18-35 says it exists, setting not found). Report with doc URL; if it exists, propose a one-seat trial. TIER: just do it.

6. **Spike: a Haiku reader inside Consonance (his 05:08: "would it be better if we some how, sourced your reading to haiku ... I was thinking like plumbing inside of consonance itself, not sub agents").** A consonance MCP tool takes a path and a question, Haiku picks the line ranges that answer it, and the tool returns THOSE LINES VERBATIM with their numbers (extractive: Haiku chooses, code quotes; never a Haiku summary, so "cite, do not recollect" holds). Measured on this seat 08:44-11:08Z (reader 3's ctxmeter on 0c0c0c0b, 218 requests, context 49k -> 210k): tool results were the largest share, Bash output ~111k calibrated, the map read 9 times. Open before building: it calls the API, billed apart from the subscription's weekly meter (his call); Haiku 5.5 costs more on prompts over 100K (claude_code research); the cheap half (piece 2's output trim and re-read guard) may take most of it with no model. Spike: one night with piece 2 alone, measure, then decide. TIER: just do it.
   - **Funding found (his 05:1x: "remember we get monthly 200 credits, we still forgot to put that into the lighthouse work, is that something we can utilize"; his billing page, pasted: linked Oct 29, monthly $200, next credit Dec 27).** It is the plan's monthly API credit, not the one-time cloud-session credit of 09-23 (librarian/2026-10-18.md:1426). Official terms (platform.claude.com/docs/en/about-claude/api-credits-for-subscribers, read 12-21): covers the Claude API, Managed Agents, the Agent SDK and the Playground; Claude Code is NOT covered; usage never touches the plan's limits; unused credit expires each cycle (nothing carries). So piece 6 runs on money already paid and off the weekly meter, and the open billing question above is settled. Still owed: a credential on L and D for that Console org (his to make: `ant auth login` or a key in an env var, never in the repo), and the price per call checked before the spike (Haiku 5.5 costs more past 100K prompts, claude_code research :46). **Rule (his 05:1x: "its free, we get it every month ... where do you see we MUST capitalize off the api credits with consonance, its literally free shit"): API-shaped work goes to the credit first; what is left on the 27th is lost.** Prices (third-party, cited from Anthropic; confirm on platform.claude.com pricing before the spike): Haiku 5.5 $0.10/$0.50 per MTok under 100K prompt, $0.50/$2.50 over; Sonnet 5.5 $2/$10; Opus 5.5 $4/$20; batch half. $200 is about 2B Haiku input tokens, 100M Sonnet, 50M Opus (input only). Where it goes, in order: (a) piece 6, the Haiku reader for every seat; (b) the room's readers (research, adversarial reads, map readers) moved from Claude Code subagents to the Agent SDK on the credit, batch when overnight; tonight's four came off the weekly meter; (c) picture checks (stills compares) as vision calls. Not the panes: Claude Code is excluded. **Measured (his 05:15: "wouldnnt the api creds spent on big agent hunts be exponentially more expensive than simply using haiku as a passive ambient reader? I feel like a small swarm of agents reading will take up like 50+ usd at a time"):** tonight's four token readers, priced from their own usage rows at API rates (cache write 1.25x, read 0.1x): R1 Opus $2.33, R3 Opus $3.09, R4 Opus $1.99, R2 on Haiku about $0.03; about $7.40 the swarm. The largest subagent this session has run: 98 requests, 29.7M cache-read tokens, $8.45 at Sonnet, $16.90 at Opus. A hunt's cost is turns x context (each turn re-reads it all), so long hunts balloon; a Haiku extractive read is cents. Order stands: the reader first; swarms second, capped per run. **Model per job (his 05:18: "so would you say sonnet reader would be cheaper than haiku on bigger reads?"):** per token Haiku stays 4x under Sonnet even past 100K ($0.50/$2.50 vs $2/$10), so the one-call reader is Haiku, chunking a big file so each call stays under 100K (5x cheaper again). Multi-turn hunts go to Sonnet: in Toloka's Harbor runs Haiku took 40 turns to Sonnet's 14 and 70 of 150 Haiku trials hit the 250-turn cap (outside :107-108), and turns x context erases the per-token gain.

## His calls (numbers are his; my leans, each weighed against a figure)
- Builder compaction window: keep 600K. Lean, weighed: HarnessTax :162-166 (lower summarising compaction costs more on this stack).
- O and P have no window of their own and fall back to 250K (prior :73-80). Lean: give them the builders' 600K if they build; leave if they only read.
- Bash cap and Read cap numbers (piece 2/M3). Lean: trim at 2,000 tokens per result, weighed: outside :56-62 (14-26% saved).
- Builder effort level: thinking is 23-30% of growth (measured :40). No lean yet: effort also buys quality, and no figure here weighs that.

## Falsifier (registered before dispatch)
- Over the first full night after landing, builder seats' median context per request (`node consonance/tools/usage-median.js`) must fall at least 30% against tonight's (A 223,046; C 89,674; E 196,107; B 115,620 — window 2026-12-21T06:15Z-09:21Z), AND weekly % per hour of work must fall against tonight's 1.85%/h, AND Harmonia's green rate on first hand-back must not fall. If the context falls and the %/h does not, the cost is in turns and output, not size, and the next lap goes after turns.

## Run first
`node consonance/tools/job-context.js` (piece 1) on C's L393 transcript once C hands on, so the baseline is a whole job, not a snapshot.

## Prior attempts (prior :15-46)
L294 slim seats, L367 core probe, L368 cores and fresh sessions (−35 to −40%, short of half), D737/D738 launch floors, the log-trim hook (28,943 -> 6,621 bytes), D739 fresh after every hand-off. Dropped: MCP alwaysLoad, per-packet USAGE lines; the refusal brake and pausing budget ruled not worth it 12-06 (L304).

## Absent, said plainly
- A's testpiece transcript: the attic keeps only the newest per session id by design (`sync_launch.rs:503-509`), so only the ledger totals of that job survive.
- Arena's HarnessTax blog returned only its title; Thoughtworks known from snippets only (outside :219+).
- No measure yet of keep-warm visits' cost; each is a full-context turn (turn count, outside :24-28). Lean: the instrument counts them first.
- D not checked: these figures are L's.
