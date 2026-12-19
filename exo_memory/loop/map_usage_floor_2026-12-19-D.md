# Map: where a pass's usage goes (librarian, D, 2026-12-19 02:5x)

HIS, 02:47 D: "lets fix that, but also, why does each seat start with so much context? We still need to fix the core mds? Or llike wtf is the problem, i think we are using too much usage"
("that" = the fresh chair not opening the next pass on its own, scan_D735 :25 "The fresh chair reads the scan".)

## Measured (one run each, 08:4x Z)
- `node consonance/tools/usage-median.js --since 2026-12-19T06:11:37Z` (pass 1 plus the minutes after it): 758 requests, mean 115,288 → about 87.4M context tokens read in total (requests × mean, per seat).
  - pane O: 239 × 153,972 = 36.8M (**42%**). pane R 14.4M (16%), B 9.4M (11%), A 7.8M, P 4.7M, C 4.4M. LIBRARIAN 5.0M + MAIN 4.6M = 11%.
- First request of each seat's newest transcript (`message.usage`, input + cache read + cache create): panes 40,327 / 40,744, Harmonia 41,247, MAIN 45,989, LIBRARIAN 63,720.
- The room's own text in a pane's first request: global `~/.claude/CLAUDE.md` 14,633 chars; the seat core `instances/sibling-*/CLAUDE.md` 12,184 chars; SessionStart hook context about 10,900 chars; MEMORY.md 2-4k chars. About 40k chars, so about 10k tokens (inferred at ~4 chars a token). The other ~30k is Claude Code's own: tool schemas, the skills list, the agent list (12,343 chars on its own), the MCP instructions. Inferred, not measured apart.

## So: the core .md files are not the main cost
1. **The biggest cost is a pane's growth during its work, not its starting size.** The fresh line (`retire.rs:142`, 150,000) applies only to the fixed seats (`main.rs` `start_fixed_seat_lap_close_watch`, chair and librarian). No pane has one. O ran at a mean of 154k over 239 requests. Each request re-reads the whole context, so one long Rust piece costs more than all the other seats together.
2. **The ~40k floor is in every request.** 758 × ~40k ≈ 30M, about a third of the pass (inferred: it assumes every request carries the starting floor). Three quarters of the floor is Claude Code's own, not ours. Candidates to cut: the skills and plugins a pane never uses (phone widgets, docs, pptx, xlsx, the browsers), and the agent list. The settings key that turns them off for one instance: look up the current Claude Code docs. I have not checked it.
3. **The librarian's floor is 64k, not 40k:** its SessionStart context is about 32k chars (a list of 48 dreams, 32 handoff-check OWED rows, of which 20 or more are archived branches, digests) plus its 11.8k MEMORY.md.
4. **Large CLAUDE.md files on instances:** `instances/third-place/CLAUDE.md` is 126,157 chars (about 31k tokens on every Third Place request), and six `sibling-*` folders are 114-123k (181f513d, 906f757a, a80a1c20, afa12c33, eeb329ed, 07b8a48f.created-by-test). Whether those siblings are live seats: not checked.

## His order for pass 3, and the quality bar
HIS, 02:51 D: "yes lets use what we seen to optimize our token usage so it was as good as it should be, while not comprimising our quality"
- What a cut may touch: what a seat loads and never uses (skills and agent listings, the librarian's dreams list and its archived-branch OWED rows), and a pane's growth during work (fresh at a line, with its hand-back as the restore point).
- What a cut must not touch: the packet, the tier line, the briefs a seat reads by path, the tests a tier asks for, the verdict gate. Pass 3's own checks have to come out as they do now: P- and B-style reviews still HOLD what they would HOLD, and the full suite runs at landing.
- Wrong if: a pass-3 pane misses a rule or fact that the cut removed from its context (read the hand-backs for it), or a review that should HOLD comes back GREEN.

HIS, 02:51 D: "we can also research if this has already been done, should be one of the first things we do here". Correction, mine: my "no prior lap" line below rested on one narrow rg. Prior art (outside and in the room) is being searched now; this map is not ready for pass 3 until both are folded in.

## Checked since (02:5x)
- The six sibling folders with a 114-123k CLAUDE.md have no transcript under `~/.claude/projects/` (181f513d, 906f757a, a80a1c20, afa12c33, eeb329ed, 07b8a48f.created-by-test). They are dead copies and cost nothing per request. Leave them out of pass 3.
- `instances/third-place/CLAUDE.md` is live (newest transcript 12-18 22:48), 950 lines, 126,157 chars, and is its seat's own brief. Trimming it is his call and the Third Place's, not a pane's.

## The docs (a claude-code-guide read, 02:5x; each line names its page, not re-opened here)
- Skills per project: `skillOverrides` in `.claude/settings.local.json`, `{ "<skill>": "off" | "name-only" | "user-invocable-only" | "on" }` (code.claude.com/docs/en/skills.md#override-skill-visibility-from-settings). It does not reach marketplace-plugin skills; for those, `enabledPlugins: { "<plugin>@<marketplace>": false }` per project (plugins/install.md#choose-an-install-scope). Whether `anthropic-skills:*` is a plugin here: not checked.
- Agent types: `permissions.deny: ["Agent(Explore)"]`; `CLAUDE_CODE_DISABLE_EXPLORE_PLAN_AGENTS=1` drops Explore and Plan (sub-agents.md). Whether a denied agent leaves the listing: not documented.
- Built-in tools: a bare-name deny "removes the tool from Claude's context" (permissions.md); with tool search on, the cache survives (prompt-caching.md#denying-an-entire-tool). Scoped denies only block calls.
- Compaction: `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` (1-100, the share of the window), the window from `autoCompactWindow` / `CLAUDE_CODE_AUTO_COMPACT_WINDOW` (≥100000) (env-vars.md; model-config.md#set-the-auto-compact-window). A per-pane `env` block can set it. Quality risk: compaction summarises, so a pane may lose a packet line. The room's own fresh line restarts from files instead.
- Cache reads against plan limits: not documented (costs.md#why-usage-climbs-in-a-long-session says only that a long session "still draws usage for the whole conversation"). Plan sessions get a 1 h cache TTL.
- Cost of that one read: 151,551 subagent tokens. A docs read is not free either.

## Prior art outside (a researcher read, 02:5x; URLs as it gave them, not re-opened here)
- Measured: clearing old tool results cut tokens 84% in a 100-turn agent eval, task performance +29% (anthropic.com/news/context-management; API feature). Deferred tool loading cut 85% of a 72k tool floor, accuracy up (anthropic.com/engineering/advanced-tool-use); Claude Code already defers MCP tools.
- Advice, no figure, and the one closest to O's 239 requests: keep build and test output out of the pane's context, through a hook that trims it (the docs' example keeps the last 100 lines) or a subagent that runs the noisy step (code.claude.com/docs/en/costs). A cargo build or test log re-read on every later request is exactly O's growth (inferred; O's transcript not opened).
- CLAUDE.md under ~200 lines; workflow detail moves into skills that load on use (costs; advice).
- Quality: long inputs get less reliable (Chroma, 18 models; vendor with a stake). After compaction, the project-root CLAUDE.md and auto memory reload from disk, but hook-added context and nested files are summarised away (code.claude.com/docs/en/context-window). Several issues report instructions lost after compaction (anthropics/claude-code#22085 and others). For this room that argues for the fresh line (restart from files) over compaction for panes.
- Cache reads against plan limits: not documented; users' reports disagree.
- Not found anywhere: a measured quality effect of trimming CLAUDE.md or the skill and agent lists; fresh-with-a-file against compaction.
- Cost of that read: 71,563 subagent tokens.

## Prior art in the room (an Explore read, 02:5x; three claims re-opened here: cut_at_handback.rs:1-24, memory no-cut-without-his-word.md, p-l368-median-E:39-48)
This has been worked at least nine times since 11-21. Pass 3 builds on it, not beside it.
- Already done: the seat cores under 12 KB (L294 12-05, L368 12-14); the builders', MAIN's and Harmonia's floor (skillListingBudgetFraction 0.001, --disallowedTools Artifact; main.rs:5889-5910, p-l379-floor-C_2026-12-15.md:6-8); cut_at_handback for listed panes at 100k, only at a hand-back or before the next dispatch (cut_at_handback.rs:16-21); the fresh line 150k for the chair and librarian only (retire.rs:142).
- **It has already worked:** the median context per request across all seats was 187,583 on 12-14 (p-l368-median-E:48); pass 1's is 102,799, against L368's halving bar of 93,792. What is left is in-lap growth (O) and the librarian's own floor.
- **The standing rule (his, 11-03):** no seat's conversation is compacted or cut without his word for that seat; never recommend a compaction on cost alone (memory no-cut-without-his-word.md; the rule cut_at_handback.rs:9-11 serves). So a pane fresh line mid-lap needs his word per pane. The route that needs no cut: keep build and test output out of the context (trim hook or subagent), then measure.
- The D731 lesson: smaller requests can mean more of them (MAIN 28 → 62 requests at ~40% size; p-d731-rule4-C_2026-12-16.md). So the falsifier counts total tokens per landed piece, not the median.
- Not done before: (c) the librarian's SessionStart output (dreams list, archived OWED rows); the librarian's own floor (left out at L379); plugins off per instance (proposed in S1, plan_small_start_2026-12-14-D.md, parked).

## Absent, said plainly
- How the subscription's weekly limit weighs a cache read against a fresh input token: not in anything I opened. His usage page is the source (memory: cloud-sessions-and-credits).
- (Struck: "no prior lap turned up" rested on one narrow rg and was wrong; see Prior art in the room.)

## What to run first
`usage-median.js` again over pass 3's window (the pass that carries the cut), read against these figures and against pass 2 as the baseline. Wrong if: pass 3 reads as many context tokens per landed piece as the baseline, or more. Then the cut did not hold.
- Correction, 02:5x, the chair's catch (carry fa2ec37d8): this section first said pass 2. Pass 2 lands no usage cut, so it would have measured the baseline, not the cut. The chair ruled this map pass 3's vector, folded into scan_D736.

## The 18k control, 09:1x D. HIS: "thats what I mean, the 18k!!! Where is the rest of the starting context coming from for each pane, that was my yesterdays "16k" figure came from, the rooms should start at 18k!!!!!!!!!???????"
- L367's small arm averaged 18,425 context per request (`handback/p-libcore-probe-E_2026-12-14.md:72`, :162). CORRECTED 09:1x: it was a stripped, read-only probe and never a seat's config. L's live seats started at ~38-40k too (bar 40k, MAIN ~37.9k, Harmonia ~38.4k: `librarian/2026-12-15.laptop.md:98`). The 12-15 "27k→18k" (16k for C) is price-weighted cost per request, a different number (:97; answered once already at `librarian/2026-12-18.md:17`). Its flags (`..._evidence/run_small.sh`): `--setting-sources project,local` (no global CLAUDE.md, no hooks so no SessionStart text, no user plugins), `--strict-mcp-config` (no MCP tools or instructions), only Read/Grep/Glob allowed, with Bash, PowerShell, Write, Edit, Agent, Skill and Workflow disallowed (no agent list, no skills list, no big shell schemas). Intake: core.md 9,306 B.
- So the ~22k between it and a pane's ~40k is those layers. Inferred, not measured apart. The layers it dropped that a builder needs: Bash/PowerShell/Edit/Write, and the consonance MCP (hand_on). The ones nobody may need: the agent list (12,343 chars), the skills list, plugins.
- The measure, for E's D737 probe (packet :58, at most 4 `claude -p`): run it as a ladder from run_small.sh's flags upward, (1) the 18k control, (2) plus the builder tools, (3) plus the consonance MCP, (4) plus user settings and hooks, all on Opus, first-request `message.usage`. Each step's delta is one layer's cost, and the cut is set from that.
