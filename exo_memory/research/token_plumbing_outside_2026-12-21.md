# Token plumbing from outside: what efficient harnesses do (reader 1, 2026-12-21)

Reader 1, a research subagent of the librarian seat. Written 2026-12-21. Outside sources only.

**How "read" is meant here.** Every page was opened with WebFetch. WebFetch runs a small model over the page text and returns its answer, so even a "full" read is that model's extraction from the whole text, not my own eyes on every line. Labels used:
- **FULL**: every chunk of the page text went through WebFetch (long pages were read in 100k-character chunks, all of them).
- **PARTIAL**: only some chunks were read; the range is named.
- **ABSTRACT**: only the arXiv abstract page.
- **SECONDARY**: known only from a search snippet or another site's write-up.

The problem being solved: a builder pane's context grows from about 31k to about 350-400k tokens inside one job. Every request re-reads the whole prefix from cache, so total cost grows roughly with the square of the job length. OpenHands says this outright: "Baseline context management without condensation scales quadratically over time, while our condensed approach scales linearly" (https://openhands.dev/blog/openhands-context-condensensation-for-more-efficient-ai-agents, FULL).

---

## 0. The fact to check first (Claude Code's own default, which matches our ceiling)

- **What it is:** For current models with a native 1M window, which includes Opus 4.7 and later and so Opus 5.5, Claude Code's default auto-compact window `auto` is 400K. "On `auto` at 400K, compaction runs at about 367K tokens." It is set with `/autocompact <n>`, `autoCompactWindow` (settings), per model under `modelSettings`, `--autocompact`, or `CLAUDE_CODE_AUTO_COMPACT_WINDOW`. The minimum is 100K. A subagent can set its own window with the `autoCompactWindow` frontmatter field (v2.1.296+).
- **Source:** https://code.claude.com/docs/en/model-config.md, PARTIAL (chars 100000-144987, the section that holds the auto-compact text). Per-subagent field: https://code.claude.com/docs/en/sub-agents.md, PARTIAL (0-100000 of 113698).
- **Mapping (inferred, not checked against our logs):** our measured 350-400k ceiling is very likely just this default compaction point. Builders are not running away without bound; they run to the default and then compact. A lower window alone is NOT a clean win. See Against, A1.
- The docs add: if a session sends "more than about 180K tokens of system prompt, tools, and instruction files with each request", the window is raised for that conversation.

---

## 1. Turn count is the main cost driver under caching, not observation size

- **What:** Under prompt caching, the number of turns explains most of the cost, because every turn re-reads the whole prefix. The size of each tool output explains little.
- **Measured:** 600 public coding-agent trajectories. "98.6% of input tokens" were served from the prefix cache. Turn count explains **84%** of the variance in log trajectory cost, against **4%** for mean observation size. Median observations are **118-286 tokens**; large build logs sit near the 99th percentile. Pricing input flat, with no cache discount, overstates loop cost by about **7.1×** (4.0× at a 90% hit rate, 2.4× at 75%, 1.45× at 50%). The authors "explicitly do not show that turns can be removed without reducing task success." They advise a truncation policy that "should therefore indicate that content was removed and provide a way to retrieve it". With guided truncation the agent narrowed its query **76.9%** of the time, against **44.0%** after a bare truncation.
- **Source:** TurnCost (Kumar & Pandey, arXiv 2610.15093, 10 Oct 2026). https://arxiv.org/abs/2610.15093 (ABSTRACT) and https://arxiv.org/html/2610.15093v1 (FULL by WebFetch; no truncation note was returned).
- **Corroboration:** In the Shandong study via VentureBeat (SECONDARY; arXiv 2610.04433 not opened), 96-99% of input tokens hit the cache, and "the three harnesses returned roughly the same amount of text from tool calls, so it did not drive the cost gap". The step count and the fixed first-call context did.
- **Mapping:** Each pane turn re-reads the 31k→400k prefix. To cut cost, cut turns first. Several levers follow:
  - packets precise enough that the pane does not explore;
  - batched or parallel tool calls in one turn;
  - fewer "check on it" turns;
  - no idle check-ins (see §9).
  The quadratic term scales with turns², so halving turns cuts the cache-read bill by roughly 4× on a long job. That is arithmetic, not a measured figure.

## 2. Observation masking: drop old tool outputs and keep the reasoning (cheap, and as good as summarising)

- **What:** Old environment observations (tool results) are replaced with a placeholder. The agent's own actions and reasoning stay. Only the last M turns keep their full outputs.
- **Measured:** SWE-agent on SWE-bench Verified, M = 10. Cost (Table 1):

  | Model | Raw agent | Masking | LLM summary |
  |---|---|---|---|
  | Qwen3-Coder 480B | $1.29 | $0.61 (−52.7%) | $0.64 |
  | Gemini 2.5 Flash | $0.41 | $0.18 (−56.1%) | $0.24 |
  | Qwen3-32B | $1.12 | $0.55 (−50.9%) | $0.50 |

  Solve rate held or rose under masking (Qwen3-Coder 53.4→54.8, Gemini Flash 32.8→35.6). The exception was Gemini 2.5 Flash thinking (40.4→36.4), which dropped for both strategies. The hybrid (mask first, summarise late) came in 7% below masking alone and 11% below summary alone. Summary calls cost up to 7.20% of instance cost.
- **Source:** "The Complexity Trap" (Lindenbauer et al., arXiv 2508.21433). https://arxiv.org/html/2508.21433v3, PARTIAL (chars 0-100000 of 135226; Table 1, Table 2 and the windows were in range).
- **Also:** The SWE-agent ACI ablation (Table 3, SWE-bench Lite). Context "Last 5 observations" scored **18.0%** against **15.0%** for "Full history". https://arxiv.org/html/2405.15793v3, PARTIAL (0-100000 of 204413).
- **Also:** In science-discovery coding tasks, "masking tool-call outputs produced net savings of 8.6 percent" while LLM condensers raised cost (arXiv 2605.18854, ABSTRACT).
- **Also (Anthropic):** Context editing "automatically clears stale tool calls and results from within the context window when approaching token limits". In a 100-turn web-search test it cut token use by **84%**, and "combining the memory tool with context editing improved performance by 39% over baseline" (29% from context editing alone). https://claude.com/blog/context-management, FULL. Anthropic calls tool-result clearing "the lightest form" of compaction (https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents, FULL).
- **HarnessTax agrees:** trimming earlier context, such as masking old tool outputs or summarising prior turns, "target[s] more of the cost" (Section 8.3).
- **Mapping:** This is the mechanism most directly aimed at our quadratic growth. Claude Code's `/usage` line shows "expected rebuild (compaction or tool-result clearing)", so Claude Code does clear tool results in some form (https://code.claude.com/docs/en/costs, FULL). I did NOT find a setting that controls when it clears, or a threshold. That is open and needs a lookup in the docs or settings reference. Caution: masking rewrites history, so it costs one cache rebuild each time it fires. TurnCost notes that append-only keeps the cache, and AgentDiet keeps the cache by editing only one fixed recent step (§6).

## 3. Cap and window tool output at the source

- **Tool-output cap:** A 2,000-token cap in Codex cut cost by **26%** with Luna (95% CI −36% to −12%) and **14%** with Sol (−21% to −6%). Tool-output tokens per call fell 44% and 30%, with call counts nearly unchanged. Success showed no statistically detectable change (none of the 24 Codex component comparisons did). Source: HarnessTax, Table 31 / B.3.6.
- **Where tool-output cost comes from:** "Shell commands and file reads produce at least 90.7% of tool-output cost. File edits produce at most 5.1%" (HarnessTax B.2.7). On TB4 each Claude Code call adds 2.9-3.5K tokens to the accumulated context; on SWE-bench Lite it adds 0.8-1.0K (B.2.6).
- **File-read window:** SWE-agent's ablation measured the viewer size. 100 lines: **18.0%**. 30 lines: 14.3%. Full file: **12.7%**. "Either too little content (30 lines…) or too much (entire file…) lowers performance." Summarised search (18.0%) beat iterative search (12.0%) and no search (15.7%). https://arxiv.org/html/2405.15793v3, PARTIAL.
- **Claude Code's own lever:** a PreToolUse hook can rewrite test commands to `| tail -n 100`. A hook can grep a 10,000-line log for ERROR, "reducing context from tens of thousands of tokens to hundreds". https://code.claude.com/docs/en/costs, FULL. Code-intelligence (LSP) plugins: "A single 'go to definition' call replaces what might otherwise be a grep followed by reading multiple candidate files" (same page).
- **Mapping:** A PreToolUse hook on Bash in the builder panes could trim test, build and cargo output to the tail plus the error lines, and tell the agent that content was cut and how to get it (the TurnCost advice). A Read discipline of offset/limit windows of about 100-2,000 lines would also help. Both are cheap and use what Claude Code already has.

## 4. Smaller fixed prefix: tool definitions and instructions that are never used

- **Measured (HarnessTax, arXiv 2612.05657, Pan, Yang, Arabzadeh, Chiang, Stoica, Zaharia; submitted 3 Dec 2026):**
  - Claude Code's first request with **Opus 5.5 (CC 2.1.280) is 25,336 tokens and declares 19 tools**. With Opus 4.8 (2.1.224) it is 32,176 tokens and 23 tools. Pi's first request is **2,553 tokens**.
  - "The 18 tools it never calls take 24.4K of the 33.5K tokens of each first request" (Fable 5, SWE-bench Lite).
  - Never-called tool definitions take **9-31%** of Claude Code's cost on SWE-bench Lite and **3-12%** on TB4.
  - Tool definitions plus the rest of the prefix are 88-94% of Claude Code's extra cost over Pi on SWE-bench Lite. On the long-horizon TB4 they are only 15-49%, and there the "accumulated context accounts for 51%" of the extra (Fable 5).
  - Swapping the Codex tool set for Pi's 4 tools cut cost 63% on TB4 with Sol, the only saving that survived Holm correction. Without one outlier task the saving was 23%.
  - Shorter tool *descriptions* (−492 tokens) changed cost by +2%, i.e. no saving.
- **Source:** https://arxiv.org/html/2612.05657v1, FULL (all three chunks, 0-239756).
- **Corroboration:** Shandong study via VentureBeat (SECONDARY): fixed first-call context of about 16,581 tokens for Claude Code, about 7,025 for OpenCode and about 829 for mini-SWE-agent. Anthropic's Tool Search Tool: about 72K → about 500 tokens upfront, an 85% reduction in that example (https://www.anthropic.com/engineering/advanced-tool-use, FULL). Pi's author: Playwright MCP is 21 tools and 13.7k tokens; Chrome DevTools MCP is 26 tools and 18k tokens (https://www.mariozechner.at/posts/2025-11-30-pi-coding-agent/, FULL).
- **Mapping:** For long jobs like ours the prefix matters less than accumulated context (TB4 pattern), but it is paid on every turn. Builder panes could launch with only the tools a builder needs, by a launch-time tool allowlist or deny rules set before the session starts. Mid-session tool changes break the cache, though with tool search on, deny rules do not change the definitions (https://code.claude.com/docs/en/prompt-caching.md, FULL). Keep CLAUDE.md under 200 lines and move workflow detail to skills that load on demand (costs doc). Which of our instance CLAUDE.md files and MCP tools load per pane is an inferred cost; nobody has measured it with `/context`.

## 5. Sub-agents: they protect the parent's context but cost more in total

- **For:**
  - Anthropic: sub-agents explore with "tens of thousands of tokens or more" and return "often 1,000-2,000 tokens" (context-engineering post, FULL).
  - Claude Code docs: delegate tests, docs and logs so "only the relevant summary returns". Example session: 9,890 tokens spent in the sub-agent against a 420-token summary returned (https://code.claude.com/docs/en/context-window.md, FULL; the numbers are labelled "illustrative").
  - Anthropic's research system: multi-agent "outperformed single-agent Claude Opus 4 by 90.2%". Token use explained 80% of BrowseComp performance variance (https://www.anthropic.com/engineering/multi-agent-research-system, FULL).
  - TurnCost's break-even: delegating an observation pays off only when the remaining turns exceed about p_in(weak) / p_cache(strong). In their example that is 0.5 turns, so it pays off almost always when the parent has many turns left. It is an analytical formula; it was not tested on a harness.
- **Against: see A2.** The measured totals almost all go the other way.
- **Mapping:** Delegate a big read to a sub-agent only when (a) the output is large, (b) the parent has many turns left, and (c) the work does not need the parent's understanding. Give the sub-agent a cheaper model only if (d) the cache rebuild is not wasted; TurnCost found delegating to a cheaper model raised cost in half the settings. Never pull a sub-agent's full transcript back (see Fowler, A2). A **fork** reads the parent's cache on its first request; a fresh sub-agent does not (prompt-caching doc).

## 6. Trajectory reduction with an outside reflection step (AgentDiet)

- **What:** After each step, a separate cheap model (GPT-5 mini) rewrites the step two positions back. It removes useless, redundant and expired content: cache-file listings, echoed edit text, and search results no longer needed once the faulty file is found. Steps under 500 tokens are skipped. Because it edits only that fixed recent step, earlier cache entries stay valid.
- **Measured:** Input tokens −39.9% to −59.7%. Total cost −21.1% to −35.9% after the reflection overhead of about 5.5-11.8%. Pass% stayed within −1.0 to +2.0. Per instance, SWE-bench Verified with Claude 4 Sonnet went $0.535 → $0.422. The agent itself could not be prompted into reducing its own trajectory: "prompting it to do so failed in preliminary tests".
- **Source:** https://arxiv.org/html/2509.23586v2 (FSE 2026), FULL by WebFetch (no truncation note).
- **Mapping:** Claude Code has no built-in hook that rewrites a past message in place, so this needs harness work. The design point carries over: compress at a fixed lag so the cache survives, and have the harness trigger it, not the model.

## 7. Deterministic execution ledger: stop re-reading and re-running

- **What:** "Ledger" keeps what was observed, modified and attempted. It adds a compact state view before each step, and before a command runs it returns earlier results that are still valid instead of running the command again. It makes no LLM calls.
- **Measured:** Total cost −28.9% (GPT-5 mini), −31.8% (MiniMax M2.5) and −24.4% with OpenAI Codex, on all 500 SWE-bench Verified tasks. Pass@1 rose (GPT-5 mini 56.2→64.2; M2.5 75.8→81.0; Codex +3.4 pp).
- **Source:** arXiv 2608.00808, ABSTRACT only.
- **Related:** HarnessTax Table 25: "73% of Sol's subagent file reads re-read a file another agent had already read."
- **Mapping:** A PreToolUse hook on Read could note "already read at turn N, unchanged since" (mtime or hash) and block an exact re-read of an unchanged file. Across panes, a shared read-cache note fits our packet model: the librarian's map already names paths and lines, and could carry digests so panes don't re-orient. That is an inference with no measured figure of ours.

## 8. Stop stuck runs early, and cap turns

- **EET (Guo et al., ACL Findings 2026):** Cost −19.3% to −55.1% (31.8% on average). Input tokens −29.9% and output −25.1% on average. The worst resolution change was −0.2 pts (not significant) and the average was +2.7. Termination hit about 11.3% of issues. **Ablation:** early termination *without* the experience-retrieval part saved 30.7% more cost but lost **10.4 pts** of resolution. Source: https://arxiv.org/html/2601.05777, FULL by WebFetch.
- **Turn control (Gao & Peng, ICSE 2026), Table 3:** fixed caps at the 25th, 50th and 75th percentile of baseline turns. At the 75th percentile, Claude 4 Sonnet cost −23.62% and solve 75→71%. At the 25th, cost −46.53% and solve 75→60%. Dynamic extension (50→75) beat a fixed 75th-percentile cap by 13.42% in cost for Sonnet at −1.41% solve. A turns-left reminder after each tool result mattered: without it, Sonnet at the 25th percentile would have scored 24% instead of 60% (re-analysis). Source: https://arxiv.org/html/2510.16786v2, FULL by WebFetch.
- **Toloka (Harbor vs Forge, same models):**
  - Harbor ran 40 turns against 14 for Haiku, and up to 4.5× the tool calls.
  - 70 of 150 Harbor Haiku trials hit the 250-turn cap, and 74% of those turns produced no command.
  - Two capped Sonnet trials were 27% of that arm's $277 bill.
  - All 74 capped Harbor trials "returned with no error".
  - Forge stopped 17% of DeepSeek trials as stuck and 19% of Gemini trials on token budget.
  - Overall cost 1.22× ($1,731 vs $1,414); machine time 2.70×.
  - Source: https://toloka.ai/blog/same-model-same-tasks-4-times-the-cost-the-harness-nobody-reports/, FULL.
- **Scaffold Effect (Vats & Golev, arXiv 2607.22585, ABSTRACT):** up to a **40×** difference in tokens per solved task across harnesses. Costs tied to no-action turns and to idle-loop, MAX_TURNS and VERIFY failure patterns.
- **Claude Code levers:** sub-agent `maxTurns` returns output "marked as partial" and can be resumed. There is `--max-budget-usd`. (sub-agents doc PARTIAL; costs doc FULL.)
- **Mapping:**
  - Give packets a turn budget sized from our own distribution (75th percentile) with an extension on request, and put a "turns left" reminder in the pane's context.
  - Treat a run of no-action or repeat turns as a stall signal.
  - A capped or stalled run must report itself as such and never as success (the Toloka lesson).
  - Track cost per *landed* job, not per run.

## 9. Keep the cache warm and the prefix stable

- **Facts (Claude Code docs and team blog):**
  - The cache is a prefix match. Switching model, switching effort on older models, toggling fast mode, adding or removing MCP tools without tool search, and compaction all force a rebuild.
  - Sub-agents get a **5-minute TTL** even on a subscription unless `subagentPromptCacheTtl` / `CLAUDE_CODE_SUBAGENT_PROMPT_CACHE_TTL` says `1h`. The main conversation gets 1h on a subscription within plan.
  - "Two sessions in different directories therefore build different prefixes and miss each other's cache."
  - **"Cross-session messages: Claude Code delivers a message from another of your sessions as a new turn when this session sits idle, sending your full context each time."** Background-command check-ins and goal check-ins likewise each send the full context.
  - `/rewind` "truncates back to a prefix that is already cached, rather than building a new one as compaction does"; `/clear` costs nothing.
  - Sources: https://code.claude.com/docs/en/prompt-caching.md (FULL), https://code.claude.com/docs/en/costs (FULL).
- **The team blog:**
  - Claude Code alerts on cache hit rate and treats cache breaks "as incidents".
  - A forked compaction call costs "one tenth the price" of an uncached one.
  - "if you're 100k tokens into a conversation with Opus", switching to Haiku "would actually be more expensive".
  - Source: https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/, FULL.
- **Mapping:**
  - Every ring (`call_chair`, `hand_on`, board deliveries) that lands as a new turn in a big-context seat costs one full prefix read: about 350k cache-read tokens for a chair or pane near the cap. So fewer, batched rings matter. That is inferred from the doc and has not been measured on our board.
  - A pane idle for more than 5 minutes on API billing, or more than 1h on a subscription, pays a full uncached rebuild on its next turn.
  - Never switch a pane's model or effort mid-job. Abandoning a dead end with `/rewind` is cheaper than compacting it.

## 10. External memory, notes and one job per session (long-running agents)

- **Anthropic long-running harness:** An initializer writes `init.sh`, a progress file, a JSON feature list and a first git commit. Each later session works **one feature at a time**, and on startup reads `pwd`, the git log, the progress file and the feature list, then runs a smoke test. The post gives no token figures. https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents, FULL.
- **Research system:** The lead saves its plan to memory. Sub-agents write outputs to the filesystem and pass "lightweight references" back (multi-agent post, FULL).
- **Pi:** no plan mode or to-do tool; it uses PLAN.md / TODO.md files. Its author advises "gathering context up front in separate sessions" that produce an artifact (Zechner post, FULL).
- **Mapping:** This is our packet/hand-back model already. The added lever is to **split a long job into several sessions**, each starting fresh from the packet plus a progress file, rather than one 50-minute session climbing to 400k. Since cost ∝ turns², two half-jobs cost about half of one whole job in cache reads, plus one re-orientation. That is arithmetic and has not been measured.

## 11. Programmatic tool calling and filtering in code

- Anthropic: average tokens on complex research tasks went from 43,588 to 27,297 (−37%) (advanced-tool-use, FULL). In the code-execution-with-MCP example, 150,000 → 2,000 tokens (−98.7%), a single workflow example (https://www.anthropic.com/engineering/code-execution-with-mcp, FULL).
- **Mapping:** When a pane needs to scan logs, CSVs or many files, it should write a script that filters and returns only the result, instead of reading raw output into context. This is close to §3 and is a prompt rule in the packet.

## 12. Smaller per-call engineering (single sources, smaller effects)

- **FlowPlan** (arXiv 2611.13241, ABSTRACT): plan the repair as graph changes, then verify against the plan instead of re-reading and re-testing after each edit. Tokens 0.73-0.76× baseline with Sonnet 5, resolution not significantly changed.
- **MiniMax Code** (arXiv 2612.13801, ABSTRACT): "57% fewer tokens" than Claude Code at matched quality, by removing repeated re-reading of context. Across 8 harnesses with the same checkpoint, per-task token cost varied "nearly threefold". No per-mechanism breakdown.
- **"How Do AI Agents Waste Your Money?"** (arXiv 2611.07238, ABSTRACT): an LLM judge flagged removable spans; pruning them online removed 41-46% of reasoning while "largely preserving task performance". Waste varies more by task and harness than by model.
- **Model routing:** Claude Code's docs say to use `model: haiku` for simple sub-agents. TurnCost warns that delegating to a cheaper model raised cost in half its settings because of cache rebuild.

---

## Against

**A1. Compacting earlier cost MORE and hurt success, measured on our exact stack (Claude Code + Opus 5.5).** HarnessTax Table 34, 15 TB4 tasks:
- The default compaction threshold was 167K.
- Lowering it to 100.8K or 64.8K made runs about 1.6× as long. Cost rose **1.47-1.70×** (significant at 100.8K) and success fell **13-24%** (significant at 64.8K).
- Compaction triggered in 28% of TB4 runs, and in only 1 of 2,160 SWE-bench Lite runs.
- Main agents compacted in 31 of 45 runs with sub-agents on, against 8 of 45 without (B.3.4).
- Source: https://arxiv.org/html/2612.05657v1, FULL.
- The Claude Code docs also note "`/compact` reads the conversation it summarizes, so compacting a large context is itself a large request".
- **Reading:** summarising compaction as a mid-job lever is not supported. Masking old tool output (§2) and splitting jobs at natural seams (§10) are the supported alternatives.

**A2. Sub-agents usually cost more in total with no success gain.**
- **Codex, HarnessTax Table 31:**

  | Benchmark, effort | Cost per run | Ratio |
  |---|---|---|
  | TB2, high | $0.93 → $2.84 | **3.0×** (success 63.3% → 60.0%) |
  | SWE-bench Lite, max | $1.12 → $26.93 | **24.1×** |
  | TB-Science, max | $8.67 → $123.26 | **14.2×** |

  No success change was statistically detectable.
- **Claude Code + Luna, SWE-bench Lite:** sub-agent calls were **72%** of the extra cost over Pi. On TB4, Sol spawned 9.49 sub-agents per run for 62.4% of cost, while **Opus 5.5 spawned 0.10 per run, 1.8% of cost** (Table 24). Opus 5.5 rarely delegates on its own.
- **Anthropic:** multi-agent uses "about 15× more tokens than chats". Multi-agent is a poor fit where "most coding tasks involve fewer truly parallelizable tasks than research" (FULL).
- **Claude Code docs:** agent teams use "approximately 7x more tokens than standard sessions when teammates run in plan mode" (costs doc, FULL).
- **Thoughtworks Radar** (SECONDARY, search snippet only; the radar page was not opened): "subagents for better context management" is in **Trial** "because its benefit hasn't been measured systematically". Pulling a sub-agent's full transcript back "undoes the benefit". It advises 2-4 sub-agents at a time.
- **Fowler / Rahul Garg, "The Orchestrator's Tax"** (16 Jul 2026, https://martinfowler.com/articles/orchestrator-tax.html, FULL): status checks pulled "tens of thousands of tokens of JSONL" of sub-agent transcripts into the orchestrator, where they rode every later turn. Two agents split by task rebuilt the same understanding. The author says the framing is "a belief, though, not a measurement", calibrated on Sonnet 5. Fixes: 2-4 agents per wave, no polling, split work by shared knowledge ("cognitive locality").
- **Pi's author** calls sub-agents a black box with poor context transfer (FULL).
- **MindStudio** (https://www.mindstudio.ai/blog/claude-code-subagents-cost-tokens, FULL): its "7x" is cited from Anthropic's docs, not measured. Its 80-90% Haiku-routing saving is illustrative, not measured.

**A3. LLM summarisation costs more than plain masking.**
- Condensers raised token cost **24-94%** in 2605.18854 (ABSTRACT).
- LLM summary lengthened trajectories by about 13-15% over masking in the Complexity Trap (Gemini Flash 52 vs 44 turns; Qwen3-Coder +13% vs masking), and summary calls cost up to 7.2%.
- Naive reuse of window sizes in the hybrid made costs worse.

**A4. Early stopping can buy cost with quality.**
- EET without its experience part: −10.4 pts resolution.
- Fixed turn caps at the 25th percentile: Sonnet 75→60%, Gemini 63→26%.
- Toloka: Harbor's slow trials converged more often for DeepSeek (+18 pts), and Forge's early stops can make it "look cheaper". Track cost per solved task.

**A5. Truncation alone is not proven.** HarnessTax's "preview" Pi-style variant cut cost 24%, but outputs were shortened in only 10 of 89 runs, so the authors do not credit truncation. "Lowfat filters" changed 3 of 3,451 outputs. Pi itself had request-size-cap failures from untruncated images and bash without a timeout (Section 7).

**A6. A cheaper sub-model is not automatically cheaper.** TurnCost: delegating to a cheaper model raised cost in half the evaluated settings. The Claude Code team: switching to Haiku 100k tokens into an Opus conversation "would actually be more expensive".

**A7. HAL's cost column is disputed.** HAL (arXiv 2510.11977, ABSTRACT): 21,730 rollouts, about $40,000, 2.5B tokens, and "higher reasoning effort reducing accuracy in the majority of runs". A third-party preprint (2611.04399, SECONDARY, not opened) says 44 of 94 matched leaderboard rows carry a doubled cost. The abstract gives no cost ratios usable here.

---

## Evidence on our three candidates, in one place

1. **Big reads to a throwaway sub-agent:** a **conditional yes**. It protects the parent's context (Anthropic: 1-2k returned for tens of thousands spent), but measured totals rise when sub-agents are used freely (3-24× in Codex; 72% of Claude Code + Luna's extra). It pays only for large outputs, many remaining parent turns, a summary-only return, and no transcript pulls. A fork reuses the parent's cache; a fresh sub-agent does not.
2. **Cutting or compacting mid-job:** **summarising compaction at a lower threshold is measured AGAINST on Claude Code + Opus 5.5** (cost 1.47-1.70×, success −13-24%). **Masking old tool outputs is measured FOR** (about −50% cost at equal solve rate; context editing −84% tokens; last-5 observations beat full history by 3 pts). Fresh sessions at natural seams (§10) and `/rewind` over compacting are supported by mechanism, not by a measured study.
3. **Stopping stuck runs early:** **yes, with a smart signal.** EET −32% cost at no resolution loss, but −10.4 pts with a dumb stop. Turn caps at the 75th percentile with a turns-left reminder and dynamic extension. Toloka: no-action turns and silent caps are the waste.

**What we were missing (ranked by evidence strength):** (a) turns, not output size, drive cached cost; (b) masking old tool output; (c) capping and trimming tool output at the source with a hook, saying what was cut; (d) a smaller fixed prefix (unused tools, CLAUDE.md, MCP); (e) dedupe of repeated reads and commands (Ledger, the 73% re-read figure); (f) cache-warmth discipline, where each ring into a big seat is a full prefix read; (g) one job per fresh session with a progress file.

---

## Not reached

- **arena.ai/blog/coding-agents-harness-tax/**: WebFetch returned only the page title, no body. Nothing from it is cited. The HarnessTax paper HTML was read instead.
- **HarnessTax PDF** (arxiv.org/pdf/2612.05657): binary and unreadable. The HTML version (2612.05657v1) was used, all three chunks.
- **SWE-agent PDF** (arxiv.org/pdf/2405.15793): binary. The HTML v3 was used, first 100k of 204k characters only.
- **Thoughtworks Radar** entry "subagents for better context management": known from search snippets only; the page was not opened.
- **Weinberger & Hozez (2026)**, the "12-15× larger fixed prompt prefix" claim cited inside HarnessTax: not found by search, not read.
- **Shandong study, arXiv 2610.04433**: known only via the VentureBeat write-up; the paper was not opened.
- **HAL**, arXiv 2510.11977: abstract only; the ICLR PDF was not opened. Its cost-doubling critic, 2611.04399: not opened.
- **Partial reads:** Complexity Trap HTML (0-100k of 135k); Claude Code sub-agents doc (0-100k of 114k; the fork section and the size of what a sub-agent returns were not reached); model-config doc (only 100k-145k read).
- **Abstract only:** MiniMax Code 2612.13801, Scaffold Effect 2607.22585, "How Do AI Agents Waste Your Money?" 2611.07238, 2605.18854, FlowPlan 2611.13241, Ledger 2608.00808.
- **Not found:** a Claude Code setting or threshold for its own tool-result clearing. The `/usage` text proves the feature exists, but I did not find how it is configured.
