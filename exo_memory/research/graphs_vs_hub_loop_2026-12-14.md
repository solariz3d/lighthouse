# Graph workflow vs hub loop — research agent for the librarian, L, 2026-12-14

Question: is a fixed graph (steps forward, checks on the edges as executed code) better than a hub loop
(every step's result read by one or two full-context LLM coordinators who dispatch the next step), on
token cost, wall-clock time, quality and error-catching?

Marks: [read] = the page or full-text HTML was opened and the figure taken from it;
[summary] = abstract or landing page only. Already held and not repeated: Kim et al. 2512.08296,
Chen et al. 2604.18005, the debate papers, MAST 2503.13657, Anthropic's multi-agent research post.
Note: WebFetch returns pages through a summarising reader, so "[read]" means the figures came from the
paper's own text or tables via that reader, not from a secondary write-up.

## 1. Graph / workflow orchestration vs an LLM coordinator in the loop

**Anthropic, "Building effective agents"** (Dec 2024) — https://www.anthropic.com/engineering/building-effective-agents [read]
- Workflows: "systems where LLMs and tools are orchestrated through predefined code paths"; agents:
  LLMs "dynamically direct their own processes and tool usage".
- "Agentic systems often trade latency and cost for better task performance"; "The autonomous nature of
  agents means higher costs, and the potential for compounding errors."
- Prompt chaining: "You can add programmatic checks" on intermediate steps ("gates").
- Orchestrator-workers: a central LLM breaks down tasks and synthesises results, for when subtasks
  "aren't pre-defined". **No numbers in the post** — it is guidance, not measurement.

**LangGraph docs, "Workflows and agents"** — https://docs.langchain.com/oss/python/langgraph/workflows-agents [read]
- Workflows "have predetermined code paths"; prompt chaining is "for performing well-defined tasks that
  can be broken down into smaller, verifiable steps"; orchestrator-worker "when subtasks cannot be
  predefined". Gates are plain functions on edges (`add_conditional_edges`). **No cost or quality figures.**

**Agentless** (Xia et al., arXiv 2407.01489) — https://arxiv.org/html/2407.01489 [read]
- Fixed three-phase pipeline (localise, repair, validate); the LLM never chooses the next action.
- SWE-bench Lite, Table 1: Agentless GPT-4o **32.00% (96/300) at $0.70/issue**; SWE-agent Claude 3.5
  Sonnet 23.00% at $1.62; SWE-agent GPT-4o 18.33% at $2.53; OpenDevin+CodeAct 26.67% at $1.14.
  Not uniformly cheapest: Moatless 26.67% at $0.17, AutoCodeRover 19.00% at $0.45.
- The strongest direct head-to-head found: a fixed pipeline beat LLM-steered agents on the same
  benchmark, at 28-72% lower cost than the SWE-agent/OpenDevin rows.

**AlphaCodium** (Ridnik et al., arXiv 2401.08500) — https://arxiv.org/abs/2401.08500 [summary]
- "test-based, multi-stage, code-oriented iterative flow": GPT-4 pass@5 on CodeContests validation
  **19% (single direct prompt) → 44% (flow)**. The gates are generated and public tests, run as code.

**MetaGPT** (Hong et al., arXiv 2308.00352 v7) — https://arxiv.org/html/2308.00352v7 [read]
- SOPs encoded as a fixed role pipeline, motivated by "cascading hallucinations caused by naively
  chaining LLMs" [summary, abstract].
- Executable feedback (run the code between steps) adds **+4.2% pass@1 HumanEval, +5.4% MBPP**.
- SoftwareDev Table 1, MetaGPT vs ChatDev (chat-based): executability 3.75 vs 2.25 (of 4); human
  revision cost **0.83 vs 2.5**; tokens 31,255 vs 19,292; runtime 541 s vs 762 s. Without executable
  feedback: executability 3.67, revision cost 2.25. So most of the revision-cost drop came from the
  executed check, not the SOP alone. (The paper's prose quotes 503 s, which is the w/o-feedback column.)

**AFlow** (Zhang et al., arXiv 2410.10762) — https://arxiv.org/abs/2410.10762 [summary]
- Workflows as code, searched by MCTS with execution feedback: **+5.7% average** over SOTA baselines on
  six benchmarks; smaller models beat GPT-4o on some tasks at **4.55% of GPT-4o's dollar cost**.

**ADAS** (Hu et al., arXiv 2408.08435) — https://arxiv.org/abs/2408.08435 [summary]
- Meta-agent writes agent designs as code; found designs "greatly outperform" hand-designed agents and
  transfer across domains and models. No figures in the abstract; not opened further.

**MaAS** (Zhang et al., arXiv 2502.04180) — https://arxiv.org/abs/2502.04180 [summary]
- Per-query sampled architectures vs fixed multi-agent systems: **6-45% of the inference cost**
  (LLM calls, tool calls, tokens) with **+0.54 to +11.82%** accuracy on six benchmarks.
- Its critique cuts against a single fixed graph too: a "static, complex, one-size-fits-all system"
  cannot spend less on easy queries.

**LLMCompiler** (Kim et al., arXiv 2312.04511) — https://arxiv.org/html/2312.04511 [read]
- Planner emits a DAG once; executor runs it in parallel without an LLM between each call.
- vs ReAct (LLM reads every result and picks the next call): **up to 3.7x latency speedup, 6.7x cost
  saving, ~9% accuracy** [summary, abstract].
- Not uniform: on WebShop it was *slower* than ReAct (10.48 s vs 5.98 s gpt-3.5; 26.73 s vs 19.90 s
  gpt-4) while far more successful (48.2% vs 19.8%; 55.6% vs 35.2%) [read].

**ReWOO** (Xu et al., arXiv 2305.18323) — https://arxiv.org/abs/2305.18323 [summary]
- Plan once, run tools without feeding observations back to the reasoner each step: **5x token
  efficiency and +4% accuracy on HotpotQA**; cost driver named is "redundant prompts" re-sent each turn.

**Executed checks vs LLM judges between steps**
- CRITIC (Gou et al., arXiv 2305.11738) — https://arxiv.org/html/2305.11738v4 [read]. Same critique loop
  with and without the external tool: ChatGPT HotpotQA F1 **52.9 vs 46.1**, AmbigNQ 74.9 vs 67.3;
  GSM8K with interpreter **78.2 vs 77.0** (ChatGPT), 72.2 vs 68.3 (text-davinci-003). "Tool-interaction
  plays a critical role."
- Huang et al., "LLMs cannot self-correct reasoning yet" (arXiv 2310.01798) — https://arxiv.org/abs/2310.01798
  [summary]: without external feedback, self-correction struggles and performance can drop.
- Tyen et al. (arXiv 2311.08516) — https://arxiv.org/abs/2311.08516 [summary]: LLMs "generally struggle"
  to find reasoning errors; given the error location they correct well. The bottleneck is detection.
- Crupi et al., LLM-as-judge for code (arXiv 2507.16587) — https://arxiv.org/html/2507.16587v1 [read]:
  GPT-4 judging correctness vs test suites, Cohen's kappa **0.21 (Java), 0.10 (Python)**; Java: right on
  72% of correct code, **misjudges 50% of wrong code**; Python: 46% / misjudges 35%.
- CodeJudgeBench (arXiv 2507.10535) — https://arxiv.org/abs/2507.10535 [summary]: 26 judges; "all models
  still exhibit significant randomness"; response order "can substantially impact accuracy".

## 2. Where graphs fail

- **Unknown structure.** Agentless: closed-source agents beat it "in the case where no location clue is
  provided" — the fixed localise step has nothing to grip [read, 2407.01489 HTML]. Its edit
  localisation contains the true location only ~50% of the time (50.67% greedy), and later phases
  inherit that [read]; the paper does not measure the propagation itself.
- **The open-loop extreme loses.** Anthropic's SWE-bench scaffold: "give as much control as possible to
  the language model itself", not "hardcoded into a particular pattern or workflow"; **49% SWE-bench
  Verified vs prior SOTA 45%**, at the price of runs of "hundreds of turns" and ">100k tokens", with
  "Duration and high token costs" listed as a challenge — https://www.anthropic.com/engineering/swe-bench-sonnet [read].
  Note this is a single-agent loop with tool feedback, not a hub of coordinators.
- **A static plan underperforms a revised one.** Plan-and-Act (arXiv 2503.09572 v3), WebArena-Lite
  success, base executor: no planner 9.85 → static planner **29.63** → replanning after every executor
  step **44.24**; finetuned + synthetic data: 36.97 → 43.63 → **53.94** — https://arxiv.org/html/2503.09572v3 [read].
  Cost of replanning each step is not reported in what was read.
- **But replanning every step is not free either.** "Learning When to Plan" (arXiv 2509.03581): always
  planning "is computationally expensive and degrades performance on long-horizon tasks"; never planning
  caps performance — https://arxiv.org/abs/2509.03581 [summary, no figures].
- **Weak edge checks pass errors forward.** "Are solved issues really solved?" (arXiv 2503.15223) —
  https://arxiv.org/abs/2503.15223 [summary]: **7.8%** of patches pass SWE-bench validation while failing
  the developer test suite; **29.6%** of plausible patches behave differently from ground truth; weak
  tests inflate resolve rates by **6.2 points**. Agentless's own generated reproduction tests: 213
  reproduced the issue, only **94** also passed on the ground-truth patch [read, 2407.01489]. A gate is
  only as good as its test; a green edge is a claim, not a proof.
- **Rigid graphs waste on easy inputs** (MaAS critique above, [summary]).
- **Error amplification in chains** is the stated motivation of MetaGPT ("cascading hallucinations")
  [summary]; no figure for it in what was read.

## 3. Hybrid shapes

- **Deterministic engine, LLM only on bounded sub-tasks.** "Blueprint First, Model Second" (arXiv
  2508.02721) — https://arxiv.org/abs/2508.02721 [summary]: expert procedure as source code run by a
  deterministic engine; the LLM is "never used to decide the workflow's path". TravelPlanner
  (Claude-Sonnet-4): **35.56% vs ATLAS 18.00%**; constraint violations **11 vs 275**; steps 10.2±0.7
  vs 14.0. Two production incident-diagnosis deployments.
- **Plan once, execute as a DAG, replan on a failed condition.** LLMCompiler replans only when the
  executor's results fail a condition (Game of 24: "if no proposal reaches 24") [read]. GPT-4: ToT
  74.00% in 241.2 s vs LLMCompiler **75.33% in 83.6 s (2.89x)**; LLaMA-2 70B 30.00% / 952 s vs 32.00% /
  456 s. No with/without-replan ablation.
- **Planner at the start, tools without reasoner in between**: ReWOO, 5x tokens saved [summary].
- **Evaluator-optimizer** as the one LLM-in-the-loop edge, used "when there's particular success
  criteria" (LangGraph [read]; Anthropic [read]) — no figures.
- **Search the graph offline, run it fixed online**: AFlow / ADAS / MaAS; the LLM's design work is paid
  once, not per step [summary].
- Learned "when to plan" (2509.03581) is the closest to "planner only when needed" [summary, no figures].

## What it means for the hub loop described — INFERRED, not measured

Everything in this section is inference from the sources above to a setup none of them tested.
- **The hub loop is the ReAct shape at the coordination level**: an LLM reads every result and picks
  the next step. Every paper above that removed that per-step read (ReWOO, LLMCompiler, Agentless,
  Blueprint) reports lower tokens or latency (5x, 3.7x/6.7x, 28-72% cheaper rows, 27% fewer steps)
  with equal or better accuracy — except where the structure is unknown in advance (Agentless with no
  location clue; Plan-and-Act's static planner).
- **Token arithmetic, inferred**: two coordinator turns at ~160k context each between build steps is
  ~320k input tokens of overhead per step before caching, independent of how small the step was. The
  re-sent-context cost is exactly what ReWOO names ("redundant prompts"). Prompt caching reduces the
  price, not the latency of two serial LLM turns.
- **Error-catching, inferred**: an LLM coordinator *reading* a hand-back is an LLM judge. The judge
  evidence (kappa 0.10-0.21 on code correctness; 35-50% of wrong code passed; detection the bottleneck
  per Tyen) says the hub's reading is a weak gate for correctness; CRITIC and MetaGPT say executed checks
  are where the gains come from. The hub earns its cost on *replanning*, not on *verifying*.
- **Shape the evidence points to, inferred**: known work as a fixed graph with executed gates (tests,
  validators, file-exists, diff-scope) on the edges, advancing without a coordinator turn; an LLM
  planner at the start (plan → DAG) and at the end (collation); the coordinator invoked only when a
  gate fails or a condition the graph cannot express arises (LLMCompiler's replan-on-condition,
  Blueprint's bounded LLM calls). Plan-and-Act warns the static plan alone leaves real accuracy on the
  table (29.63 → 44.24), so the replan path must exist and be cheap to enter.
- **Caveat on the gates themselves**: 2503.15223 and Agentless's 94-of-213 show that a weak test
  passes wrong work forward silently. Moving verification onto edges makes the tests the load-bearing
  part; their strength needs its own measurement (e.g. mutation score), or the graph trades a slow
  weak judge for a fast weak one.
- Two hub seats in series (librarian then chair) is a second judge on the same artefact; no source
  read measures whether a second LLM reader adds detection. The debate/correlation work already held
  suggests correlated readers add less than an independent executed check.

## Not found

- No paper comparing a fixed graph against a *two-coordinator* hub, or measuring overhead per extra
  coordinator hop.
- No figure for error propagation along a graph as a function of edge-check strength (2503.15223
  measures the weak-check leak at the end, not per hop).
- No ablation of "replan only on failed check" vs "replan every step" vs "never" with token cost;
  2509.03581 states the trade qualitatively; Plan-and-Act's per-step replan cost was not reported in
  what was read.
- LangGraph case studies with cost/quality numbers: none found in the official docs; vendor case
  studies were not opened.
- "Deterministic vs LLM routing" with measured routing accuracy and cost: not found in this pass.
- Flow (arXiv 2501.07834, dynamic AOV-graph updates) — abstract gives no figures [summary].
- ADAS figures were not opened; MetaGPT's HumanEval/MBPP labels (85.9 / 87.7) not confirmed per
  benchmark from the text.
