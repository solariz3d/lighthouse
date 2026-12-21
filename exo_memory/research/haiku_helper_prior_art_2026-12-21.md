# Small helper model beside a big model in coding agents: prior art (2026-12-21)

Marks: [read] = I opened the source and the quote or figure is from it. [snippet] = search snippet only, not opened. Note: page reads went through the fetch tool's own summariser, so a quote is only as exact as that pass; the arXiv tables and Anthropic pricing tables were returned as tables and read as such.

Budget check (ours, from the price table below): 1,900 calls/day x 30K in = 57M input tokens/day x $0.10/MTok = $5.70; x 1K out = 1.9M x $0.50/MTok = $0.95; about $6.65/day, about $200/month, with no caching and every prompt under 100K. Haiku 5.5 uses about 30% more tokens than Haiku 4.5 for the same text, so count tokens with the Haiku 5.5 tokenizer, not an old estimate.

## 1. Claude Code's own use of Haiku

- [read] Env var names. `ANTHROPIC_DEFAULT_HAIKU_MODEL`: "Model ID that the `haiku` alias resolves to, also used for background functionality." `ANTHROPIC_SMALL_FAST_MODEL`: "[DEPRECATED] Name of Haiku-class model for background tasks." On Bedrock, background tasks otherwise run on the default Sonnet or the primary model. https://code.claude.com/docs/en/env-vars
- [read] Official page does not list the background tasks by name. It names "session recap and idle compaction" as background token use. Prompt suggestions are sent "to the model your session is using", not to Haiku. https://code.claude.com/docs/en/costs
- [read] Built-in subagents on Haiku: `claude-code-guide` and `web-fetch` ("or on the model of the conversation that starts it when it can't use Haiku"). Explore inherits the parent's model; to run Explore on Haiku, define your own subagent named `Explore` with `model: haiku`. https://code.claude.com/docs/en/sub-agents
- [read] Anthropic's own advice for verbose work: "Delegate these to subagents so the verbose output stays in the subagent's context"; example prompt "report only the failing tests with their error messages". "For simple subagent tasks, specify `model: haiku`." https://code.claude.com/docs/en/costs and https://code.claude.com/docs/en/sub-agents
- [read] `CLAUDE_CODE_SUBAGENT_MODEL` is named in the docs as the switch to run every subagent on one model (the sub-agents page links "run every subagent on one model"); I did not open the env-var row itself. Prompt-cache doc lists "session titles" and compaction among the requests outside the main conversation. https://code.claude.com/docs/en/prompt-caching
- [snippet] A third-party mirror says titles and topic detection run on Haiku. It cites no Anthropic source, so treat as unconfirmed. https://docs.apiyi.com/en/faq/claude-code-haiku-background-model.md

## 2. Other harnesses' cheap-model roles

- [snippet] Aider weak model: cheap model for commit messages and chat-history summaries; third-party notes say commit messages fall back to the main model on failure. Official Aider settings page lists `weak_model_name` (e.g. `gpt-4o-mini` for GPT-4o) but does not describe the role. Verify in `aider/history.py` and `aider/repo.py` before relying. https://aider.chat/docs/config/adv-model-settings.html (read, role not described); https://openoxide.pages.dev/features/ai/multi-model/ (snippet)
- [read] Aider architect/editor: "An architect model will propose changes and an editor model will translate that proposal into specific file edits"; costs two requests. https://aider.chat/docs/usage/modes.html
- [snippet] Cursor Fast Apply: custom fine-tuned (Llama-3-70b) model for full-file edits, "speculative edits", about 1000 tokens/s, up to 9x faster than full rewrite. A third-party post says Cursor later dropped it; unverified. https://cursor.com/blog/instant-apply
- [snippet] Windsurf Fast Context: SWE-grep and SWE-grep-mini, RL-trained retrieval subagents, "up to 8 parallel tool calls per turn for a maximum of 4 turns", tools limited to grep, read, glob; speed figures are the vendor's own and Cognition calls its benchmark "not meant to be extremely rigorous". https://cognition.ai/blog/swe-grep and https://docs.windsurf.com/context-awareness/fast-context
- [read] OpenHands condenser: "Up to 2x per-turn API cost reduction"; 54% vs 53% solved on an unspecified SWE-bench Verified subset; "The only trade-off is with respect to the number of turns". The page does not say which model summarises. https://openhands.dev/blog/openhands-context-condensensation-for-more-efficient-ai-agents
- [snippet] Amp: Oracle (read-only, stronger model) and Finder/Librarian search subagents. I found no confirmation Finder runs a smaller model. https://ampcode.com/news/oracle
- [read] Cognition on Haiku 5.5: "With Haiku 5.5 as the sidekick, Fusion holds a top-tier FrontierCode score of 66.2 while cutting cost and latency." Vendor quote on Anthropic's launch page. https://www.anthropic.com/claude-haiku-5-5
- Not reached: Cline/Roo, Codex CLI small-model roles, Devin, SWE-agent (no source found or opened).

## 3. Measured context compression for agents

- [read] JetBrains "The Complexity Trap" (SWE-agent, SWE-bench Verified, 500 tasks per model). Observation masking (window M=10) vs LLM summary vs raw. Qwen3-Coder 480B: raw 53.4% / $1.29; masking 54.8% / $0.61 (-52.7%); summary 53.8% / $0.64 (-50.4%). Gemini 2.5 Flash: raw 32.8% / $0.41; masking 35.6% / $0.18; summary 36.0% / $0.24. Gemini 2.5 Flash thinking: raw 40.4%; masking 36.4% (-9.9%); summary 31.4% (-22.3%). Qwen3-32B: raw 17.0%; masking 15.0%; summary 16.0%. So both halve cost, quality is mixed and model-dependent, and one config lost 22%. https://arxiv.org/html/2508.21433v3
- [read] Same paper: summary trajectories run longer (Gemini Flash 52 turns vs 44 masking, +15%; Qwen3-Coder +15% vs raw). The summariser call itself cost 0.65% to 7.2% of run cost. Masking window tuned on SWE-agent (M=10) degraded on OpenHands (needed M=58). Hybrid (summary N=43 + mask W=10): +2.6 points over raw, 7% cheaper than masking, 11% cheaper than summary; an untuned N=21 hybrid lost the saving. https://arxiv.org/html/2508.21433v3
- [read] SWE-Pruner (0.6B-parameter skimmer; agent writes a goal hint, pruner keeps matching lines). Full 500 tasks: Claude Sonnet 4.5 70.6% -> 70.2%, tokens -23.1%, cost -26.8%; GLM 4.6 55.4% -> 54.8%, tokens -38.3%. 50-task table: base 62.0%; +LLMLingua2 54.0%; +RAG 50.0%; +LLM Summarize 56.0%; +SWE-Pruner 64.0%. LongCodeQA at about 14x compression: 59.46 vs 54.05 full context. Limits: Python only; on SWE-QA GLM rounds rose 29-41%; code-completion exact match fell 40.5 -> 31.0 at 8x; AST correctness 76.8% vs 89.3% for LongCodeZip. https://arxiv.org/html/2601.16746v1
- [read] ACON (ICML 2026, KAIST/Microsoft): "reduces peak token usage by 26-54%" on AppWorld, OfficeBench, multi-objective QA; compressor guideline is optimised from failure pairs and can be distilled to a smaller model. Abstract gives no per-benchmark accuracy, and the "preserves over 95% when distilled" claim is from a search snippet only. https://arxiv.org/abs/2510.00615
- [snippet] SWE-Pruner Pro (arXiv 2607.18213): prunes inside the agent, "up to 39% tokens saved". https://arxiv.org/pdf/2607.18213
- [snippet] Provence / XProvence / LooComp / EnComp: sentence-level RAG pruners reporting little or no QA drop; all QA, none on agent tool output. https://arxiv.org/pdf/2501.16214
- [snippet] Not opened: "Evaluating Memory Condensation Strategies for Coding Agents" (arXiv 2605.18854); only the title was readable. https://arxiv.org/pdf/2605.18854

## 4. Extractive vs abstractive

- [read] "Extractive is not Faithful" (human review of 1,600 summaries from 16 extractive systems): "30% of the summaries have at least one of the five issues" (dangling references, broken discourse, misleading content). Extraction removes invented facts but not mis-framing. News summarisation, not tool output. https://arxiv.org/abs/2209.03549
- [snippet] A dialogue-summary study reported 22% hallucinated statements for an abstractive model vs 5% for an extractive one; a survey notes abstractive is more hallucination-prone. Not agent data. https://arxiv.org/pdf/2108.13684 (related) and https://arxiv.org/pdf/2304.04193
- [read] In agent work the extractive path scored best: SWE-Pruner (line-keeping) 64.0% vs LLM Summarize 56.0% on the same 50 tasks (see 3). One small table, one backbone unnamed.
- Gap: I found no measured omission rate for LLM-written summaries of tool output. This is our open question.

## 5. Cascades and routing

- [read] FrugalGPT: "can match the performance of the best individual LLM (e.g. GPT-4) with up to 98% cost reduction". Best case, QA-style tasks. https://arxiv.org/abs/2305.05176
- [read] RouteLLM abstract: cuts costs "by over 2 times in certain cases" without hurting quality. https://arxiv.org/abs/2406.18665
- [snippet] RouteLLM secondary figures: 85% cost cut at 95% of GPT-4 quality on MT-Bench, but only about 45% on MMLU and 35% on GSM8K. Savings depend on the task mix. https://lmsys.org/blog/2024-07-01-routellm
- Gap: no source found that measures cascades on multi-turn coding agents. These figures are single-query benchmarks.
- [read] Anthropic's own split: Haiku 5.5 Terminal-Bench 4.0 39.2% vs Sonnet 5.5 70.6%; FrontierCode 1.1 46.4% vs 52.1%. Haiku is not a drop-in main agent. https://www.anthropic.com/claude-haiku-5-5

## 6. Failure reports

- [read] Claude Code docs: "Each model has its own cache. Switching with /model means the next request reads the entire conversation history with no cache hits, even though the content is identical." A subagent "doesn't read the parent's cache" but "the parent's cache is unaffected". So a helper call on a separate model does not break our main seat's cache; switching the main seat's model does. https://code.claude.com/docs/en/prompt-caching
- [read] JFrog: model switching mid-session and compression calls on a different model or prompt cause misses; "a cache miss on a 20,000-token session can cost more than the savings"; fix is fresh subagents with fixed system, tools and model. The "resets the main session cache on return" claim conflicts with Anthropic's page above for separate subagent calls; Anthropic's page is the one to trust. https://jfrog.com/blog/why-model-routing-backfires
- [read] Haiku 5.5 own behaviours (Anthropic): at `low` effort on long agent prompts "more likely to skip a search, stop early, or skip a check"; "sometimes reports a code change as done without running a check"; reasoning-like text can leak into replies at low effort or thinking off; with thinking off plus JSON output it "might skip a tool call it needs". Moving low -> medium "roughly halved early stopping" but "more than doubled the output tokens". https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-haiku-5-5
- [read] Third-party role advice: Haiku for explorer, log/CI triage, summarising, classification where the parent checks output; not for unsupervised code edits; above 100K tokens the price edge shrinks to about 4x. https://startdebugging.net/2026/10/claude-haiku-5-5-vs-sonnet-5-5-vs-opus-5-5-for-coding-agent-subagents/
- [read] Summaries cost turns: Complexity Trap (+15% trajectory length) and OpenHands ("occasionally needs a turn to condense"). SWE-Pruner raised rounds on one backbone (see 3).
- [snippet] LangChain forum: a summariser returned an empty summary when one tool result exceeded its input budget; another thread reports a wrong answer from a summarised JSON result. https://forum.langchain.com/t/deepagents-summarization-can-produce-an-empty-summary-when-a-single-tool-result-exceeds-trimtokenstosummarize/4751
- [snippet] Practitioner opinion (not measured): keep raw output as an artifact and keep failure-relevant lines. https://negiadventures.github.io/blog/tool-output-reduction-ai-agents.html

## 7. Haiku 5.5 specifics

- [read] Images: "Input -> output: Text and images -> text"; the models page says all current models "support text and image input ... vision, and tool use". https://platform.claude.com/docs/en/models/haiku-5-5/overview and https://platform.claude.com/docs/en/models/overview
- [read] Context 1M tokens, max output 128K, model ID `claude-haiku-5-5`, released October 7, 2026, retirement not sooner than October 7, 2027, "Comparative latency: Fastest". Adaptive thinking on by default, default effort `medium`; omit `temperature`/`top_p`/`top_k`; a Haiku 5.5 request with `budget_tokens` returns 400; `thinking: disabled` allowed at `high` effort or below. https://platform.claude.com/docs/en/models/haiku-5-5/overview
- [read] Price per MTok, prompts up to 100,000 tokens: input $0.10, output $0.50, 5m cache write $0.125, 1h cache write $0.20, cache read $0.01. Over 100,000 tokens: $0.50 / $2.50, cache write $0.625, read $0.05. Batch API 50% off ($0.05 / $0.25 up to 100K). "A request's prompt length counts all of its input tokens, including cache reads and cache writes", and a request over the line pays the higher price even if part is a cache hit. Haiku 4.5 is $1 / $5. https://platform.claude.com/docs/en/about-claude/pricing
- [read] Minimum cacheable prompt 512 tokens; changing top-level effort breaks the message cache unless the per-message effort beta is used. https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- [read] Speed: Asana "up to 2.5x faster inference per agent turn", Box "about half the latency of Haiku 4.5" (customer quotes on the launch page); no tokens-per-second figure from Anthropic. Anthropic: "It pairs well with Opus 5.5 and Sonnet 5.5 as a subagent on coding work." https://www.anthropic.com/claude-haiku-5-5
- [read] Safety classifiers can return `stop_reason: "refusal"` (categories cyber, bio, frontier_llm, reasoning_extraction, general_harms); there is no server-side fallback for Haiku 5.5, so the client must handle it. Prompts asking it to write out its reasoning can trigger `reasoning_extraction`. https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-haiku-5-5

## What worked, in one list

- Masking old tool output (keep the call, drop the bulk) halved cost on SWE-agent at equal or slightly better solve rate on most models; the summariser's own cost was 0.65-7% of the run.
- A goal-conditioned line keeper (SWE-Pruner): 23-38% fewer tokens for under 1 point lost on 500 tasks, and it beat LLM summarising on a 50-task table.
- Hybrid: masking first, LLM summary rarely and in big batches (N=43), 7-11% cheaper again.
- Anthropic's own pattern: noisy work (tests, logs, doc fetches) in a subagent that returns only the relevant lines; Haiku for read-only explorer, triage, classification, extraction where the parent checks.
- Separate-model helper calls with their own fixed prefix leave the main conversation's cache intact.
- Raw output kept on disk so the main model can reopen what the helper dropped (practitioner advice, not measured).

## What failed

- LLM summarising was not reliably better than masking and lost 22% on one config (Gemini 2.5 Flash thinking), with 15% longer runs.
- Masking tuned on one scaffold broke on another (M=10 vs M=58 on OpenHands); untuned hybrid lost its saving. Tune on our own seats.
- LLMLingua-2, RAG and LongCodeZip scored below no-compression on the SWE-Pruner 50-task table (54%, 50%, 54% vs 62%).
- Compression raised rounds for one backbone (+29-41% on SWE-QA); code-completion exact match fell at 8x.
- Haiku 5.5 at `low` effort: skips checks, stops early, claims done untested. At `medium` it halves early stopping but doubles output tokens.
- Switching the main model mid-session recomputes the whole history uncached.
- Prompts over 100K tokens pay 5x on input; keeping each helper call under 100K matters.
- Summarisers can return empty or wrong summaries when one tool result overflows their input (forum reports, snippet level).
- Extractive output is not automatically faithful (30% with at least one issue in human review), though it is the safer family in agent tests.

## Not reached

- Cline/Roo, Codex CLI, Devin, SWE-agent small-model roles; Amp Finder's model.
- Which tasks Claude Code actually sends to Haiku beyond "background functionality" (official page does not enumerate; the mirror is unsourced). I did not read the `CLAUDE_CODE_SUBAGENT_MODEL` env row or Claude Code source.
- Measured omission rate of LLM summaries of tool output; any measured cascade on multi-turn coding agents.
- Haiku 5.5 SWE-bench Verified score (Anthropic's page did not list one; a 64.8% SWE-bench Pro figure appeared only in a third-party snippet).
- Haiku 5.5 tokens per second; vision accuracy or image token cost for Haiku 5.5.
- Full text of ACON per-benchmark results, the Provence papers, arXiv 2605.18854, SWE-Pruner Pro, and the JetBrains blog (HTTP 403).
- LLMLingua (original) and Provence measured on agent tool output: no such source found.
