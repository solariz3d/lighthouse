# Consonance as a graph (research synthesis, 2026-12-14)

Built on `loop/plan_graph_workchain_2026-12-14.md` (the plan) and `research/graphs_vs_hub_loop_2026-12-14.md:136-164` (the prior design), from six research angles: frameworks, Anthropic guidance, context, identity, failures and gates. CHECKED means read in the source; INFERRED means reasoning. The figures for today come from `handback/p-graph-baseline-E_2026-12-14.md` (E's baseline, CHECKED there by its `table.cjs` runs).

**The finding that changes the plan.** The plan aims at the hub, but in E's baseline the hub is the smaller share. In L365 the build panes are 77.1% of all tokens and the hub is 22.3%; on 12-12 the split is 67.1% to 29.7% (E :90-96). Builder calls re-read about 233k each (495.3M cache read over 2,124 calls), and hub calls about 177k (141.6M over 801). INFERRED: `hand_on` alone removes hub turns, but it cannot clear the plan's own 30% token falsifier. The cost is context size on every seat, builders included. So the graph has to come with fresh, small-context workers and smaller intakes.

## 1. The recommended shape

- **Nodes.** A node is one bounded task: map, build, test, review lens, land, collate. Each runs as a fresh worker session.
  - Its context is the seat's **core block** plus the node's packet, and nothing else. The core block is a few KB: who the seat is, its rules, the keeper's verbatim lines about it, and its open questions.
  - It opens the corpus by path. It writes one hand-back file and exits.
  - Basis: the Anthropic and Manus guidance on just-in-time paths and 1-2k returns (CHECKED); Letta and Claude Code's 200-line / 25KB limits (CHECKED); applying them here is INFERRED.
- **Edges.** They are declared in `graph_<lap>.json`, which MAIN registers through a chair-only, digest-recorded verb (plan amendment (a)). The ADDRESS_TABLE stays as it is (amendment (b)).
  - Routing is code that reads a typed header on the hand-back (status, node, tier). This matches LangGraph's conditional edges, CrewAI's `@router` and Agent Framework's edge conditions (CHECKED).
  - The one exception is a bounded replan back-edge.
- **State.** The hand-back files are the checkpoint, in the sense of a super-step. A node that passed is never re-run when its sibling fails, the way LangGraph keeps the writes of nodes that succeeded (CHECKED; the mapping is INFERRED).
  - Fan-in is explicit "all" activation, as in GraphFlow's `activation_condition` and CrewAI's `and_` (CHECKED). This makes "wait for all outputs" a mechanism.
  - Every edge is logged on the board.
- **Gates.** Each edge runs a fixed, named stack, cheapest first:
  1. hand-back schema and digest;
  2. diff scope against the node's allow-list;
  3. lint or typecheck;
  4. the changed language's test tier;
  5. at a landing, a test the builder did not write.

  A pass advances with no LLM turn. A fail goes back to the pane that made the change, with the gate name, exit code, failing test IDs, the first traceback and the diff stat, kept under 10,000 characters. Basis: the Agentless ablation, the SWE-agent linter and the hooks cap (CHECKED).
- **Who replans.** On a red gate after N retries (N = 2 proposed), or a case the graph has no edge for, MAIN is rung with the gate output. That is one counted back-edge (LLMCompiler-style; CHECKED in the prior research, :125-128). Plan-and-Act's 29.6 → 44.2 says the replan path must exist.
- **The persistent seats.**
  - MAIN, the librarian and the Third Place stay named, long-lived seats, with their notes, memory and board identity.
  - MAIN and the librarian are woken only for the map, graph registration, replans and collation or final read.
  - The Third Place is untouched: no node, no edge, no gate.
  - Panes A, B, C, E, O and P keep their letters, notes directories and core blocks. Their *work* runs as fresh node sessions "as pane C", and a long-lived pane terminal is optional. This is the main open question for the keeper (section 7).
- **Swarm only where it pays.** Fan out 3-5 workers for research, review lenses and competing hypotheses. Sequential builds go to one pane end to end, because Kim et al. measured a 39-70% loss for multi-agent splits of sequential tasks (CHECKED).

## 2. Where the tokens go: today against the design (all INFERRED arithmetic)

The weights are Anthropic's prompt-caching page for Opus 5.5 (CHECKED): input ×1, 1-hour write ×2, read ×0.05, output ×5. The unit is base-input-equivalents (IE). This is the plan's price-weighted count with the read fraction taken from the page; the plan's 9.3M figure used ×0.1.

**Today, per landed change.** L365 had 10 builder merges (E :120).

| | cache read | cache write | output | IE |
|---|---|---|---|---|
| build | 49.5M ×0.05 = 2.48M | 0.51M ×2 = 1.03M | 0.19M ×5 = 0.94M | **4.45M** |
| hub | 14.2M ×0.05 = 0.71M | 0.34M ×2 = 0.68M | 0.045M ×5 = 0.22M | **1.61M** |
| total | | | | **6.06M** (≈ $24 at $4/MTok) |

**What `hand_on` alone saves.**
- Suppose it removes two-thirds of hub turns: 18.5 → 6 per change, which is under 12.95.
- Hub IE falls to about 0.6M, and the total to about **5.05M, a 17% cut.**
- The plan's turn falsifier passes. The 30% token falsifier fails.

**The full design, per landed change.**
- **Builders.** About 212 calls per change today, re-reading roughly 233k each. Run them as fresh workers that start at about 15k and grow to an average of about 50k.
  - Read: 212 × 50k = 10.6M → 0.53M IE.
  - Write: about 3 nodes, each writing its context once at up to ~80k. That is 0.24M ×2 = 0.48M, or 0.30M at the 5-minute TTL.
  - Output unchanged: 0.94M.
  - **Builders ≈ 1.95M.**
- **Hub.** About 6 turns × 4 calls at a 40k fresh context: 0.96M read → 0.05M, plus the writes. Core-block rebuilds after compaction drop from about 130k to about 20k. **Hub ≈ 0.35M.**
- **Total ≈ 2.3M IE (≈ $9), a 62% cut.**
  - If a small context makes workers re-read files and take 30% more calls, the result is about 2.5M, a 58% cut.
- **Output becomes the largest term** (about 1.2M of 2.3M). The next lever after that is terser hand-backs, not graph shape.

The same arithmetic per compaction: a ~130k rebuild at ×2 costs $1.04, and a ~20k core costs $0.16 (context angle, INFERRED from the CHECKED prices). No source says how the weekly subscription limit weighs writes against reads, so these figures are relative only.

## 3. What is kept, and how the graph carries it

| Kept | Carried by |
|---|---|
| Persistent named seats, notes and memory | Each seat's core block plus its notes directory; the same core is injected into every node run as that seat. Subagent `memory` directories already work this way (CHECKED). |
| The keeper's words verbatim | Kept in the core block (about that seat) and in the briefs, never summarised. Each packet points at the brief by path. |
| Hand-back files as the master | The super-step checkpoint and the gate input. The next node opens the *file*, never a hub's summary. Writing from the record recovers 70-82% of chained loss (arXiv 2611.18642, CHECKED). |
| Attribution | The system labels the node session `[graph:<lap> <from>→<to>]` and `[pane:<letter>]`. Shared state stays append-only and signed per seat, not Letta-style last-write-wins blocks (CHECKED as a hazard). |
| Two-way correction | The landing gate runs a test the builder did not write, and the librarian's read can send a node back. Correction becomes partly mechanical. |
| The librarian's final read of every landing | A fresh focused-context read of diff, gate output and brief, using "recite the evidence, then judge". Chroma found focused prompts beat full ones; Du et al. found up to +4% from recitation (CHECKED). |
| The Third Place | Untouched; outside the graph. |
| Reflection | A threshold step distils hand-backs into the seat's dated notes. In Generative Agents, removing reflection cost believability (29.89 → 26.88, CHECKED). |

## 4. Build options

| | (a) Rust runner + `hand_on` | (b) headless `claude -p` / Agent SDK node workers | (c) LangGraph / Temporal / Restate |
|---|---|---|---|
| Fit | Keeps the app, the board, the labels and the existing gates. The plan's amendments are already specified. | Fresh small context per node; the SDK supports resume and fork, and recommends passing results into a fresh session (CHECKED). | Mature checkpoints, interrupts and fan-in (CHECKED). |
| Against | Panes still carry ~233k each, so it fails the token falsifier alone (§2). | Workers and subagents get a 5-minute TTL by default (CHECKED). A fork copies the whole history. Process management lives in Rust. | Function nodes do not match long-lived self-compacting seats; no source covers it (frameworks angle). Adds a server dependency to a Tauri app. |
| Cost to build | Medium (plan S2). | Medium: a spawn, packet and collect path inside (a). | High, plus a rewrite of the MCP layer. |

**Recommendation (INFERRED): (a) and (b) together.**
- The Rust runner owns the graph, the gates and routing.
- Each node is a headless worker started by the runner in the pane's worktree, with the seat's core block.
- Persistent terminals remain for MAIN, the librarian and the Third Place.
- From (c), borrow the primitives and not the dependency:
  - all/any fan-in;
  - interrupt-and-resume for `raise_pull`, with idempotent work before the gate (LangGraph re-runs the node on resume, CHECKED);
  - Restate's one-writer-per-key for each seat's queue (CHECKED).
- Whether a subscription `claude -p` run counts against the same weekly meter is not answered by any source opened. Check it before stage 3.

## 5. Failure modes and their gates

| Failure (MAST frequency, CHECKED, arXiv 2503.13657) | Gate |
|---|---|
| Step repetition (15.7%), loops (68 confirmed in 47 repos, 2607.01641) | Acyclic graph; one replan back-edge with a counted cap; super-step limit as in LangGraph's `GraphRecursionError`. |
| Unaware of termination (12.4%) or premature termination (6.2%) | An explicit end node; fan-in waits for "all". |
| Incorrect or missing verification (9.1% / 8.2%) | Executed gates. Builder-written tests are never the only gate: 7.8% of "correct" patches fail the full suite (2503.15223); SWE-bench+ found 31.08% passing only on weak tests. |
| Gate checks the wrong thing (fails silently) | Mutation audit of each tier now and then, as in Meta ACH (CHECKED). A gate that never fails is a finding. |
| Disobeys the task spec (11.8%), task derailment (7.4%) | Diff-scope gate plus the librarian's objective-level read. MAST's objective check gave +15.6% (CHECKED). |
| Telephone loss | Next node reads files, not summaries (2611.18642). |
| Deadlock on shared resources (25-90%, DPBench) | Fixed acquisition order for the board, git index and P's lock. A protocol fix took deadlock to 0% (CHECKED). |
| A pane writes its own graph | Digest-registered graph, PreToolUse deny, gates from a named list (plan amendment (a)). |
| Blind reruns (repair only 6.90%) | The red-gate packet carries the symptom. Symptom-guided replay repaired 20.15% (2608.25920, CHECKED). |
| Identity drift (persona traits −41% over 100+ rounds, 2512.12775) | Short node contexts plus core-block re-injection; blind identity probe (stage 1). |

## 6. Staged migration, each stage with its falsifier registered before it runs

- **G0, done:** E's baseline. 6.06M IE and 18.5 hub turns per change.
- **G1, smaller intakes, byte-stable.**
  - Carve each seat's core block to ≤25KB and move BOOT, cards and the shelf to on-demand paths.
  - Move the `Built … at …` stamp below the stable prefix.
  - *Falsifier:* cache write per compaction does not fall by at least 50%, **or** a blind identity probe scores the small-core seat below the long-transcript seat. The probe covers the seat's own rules, its recent catches, and whose line is whose.
- **G2, `hand_on` runner.** The plan's S2 with amendments (a)-(d).
  - *Falsifier:* hub turns per change above 12.95, **or** a seeded defect passes an edge gate that the hub read caught before.
- **G3, builder nodes as fresh workers** on one real lap.
  - *Falsifier:* price-weighted IE per change is not at least 30% under 6.06M (so must be ≤4.24M), **or** a gate or the librarian catches more landing defects per change than in L365.
- **G4, hub decisions as fresh workers:** collation and final read from a focused packet, with the verdict written into the persistent seat's notes.
  - *Falsifier:* the fresh read misses a seeded defect that the persistent librarian caught on the same packet, **or** a keeper line is lost or misattributed in the notes.
- **G5, swarm for research and review only:** 3-5 workers.
  - *Falsifier:* no finding from the fan-out changes a decision, measured as `OUTPUT → NEXT: changed` count, across two laps.

At every stage a failure reverts to the previous one. The ADDRESS_TABLE stays until G3 passes.

## 7. Open questions for the keeper

1. **Panes:** may A-P become a named identity (core block plus notes) whose work runs as fresh sessions, instead of long-lived terminals? This is the lever behind most of the saving.
2. **Hubs:** may the librarian's final read run as a fresh focused worker that writes into the persistent seat's notes (G4)?
3. **Counting landings:** lighthouse lands by direct commits (110 in L365, 0 merges). Should those count as landed changes?
4. **The meter:** may a pane measure how `claude -p` and cache writes count against the weekly limit before G3?
5. Confirm the order: G1 before G2, because it is cheaper and helps every seat.
6. **T-180:** hold the hub work once what is in motion has landed, as he proposed.

## Sources (every URL from the six reports)

docs.langchain.com/oss/python/langgraph/{graph-api, checkpointers, interrupts, persistence} · learn.microsoft.com/en-us/agent-framework/concepts/workflows/ · learn.microsoft.com/en-us/agent-framework/workflows/checkpoints · microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/graph-flow.html · openai.github.io/openai-agents-python/handoffs/ · docs.crewai.com/en/concepts/flows · docs.temporal.io/ai · temporal.io/blog/manetu-the-thread-is-the-workflow · docs.restate.dev/ai/patterns/sessions-and-chat · inngest.com/blog/durable-execution-key-to-harnessing-ai-agents · code.claude.com/docs/en/{agent-sdk/sessions, workflows, agent-teams, costs, sub-agents, prompt-caching, memory, hooks} · anthropic.com/engineering/{building-effective-agents, multi-agent-research-system, effective-context-engineering-for-ai-agents} · platform.claude.com/docs/en/build-with-claude/prompt-caching · trychroma.com/research/context-rot · arxiv.org/abs/{2502.05167, 2404.06654, 2510.05381, 2402.10962, 2503.13657, 2512.08296v1, 2505.23352, 2611.33242, 2611.18642, 2502.20258, 2607.01641, 2602.13255, 2608.25920, 2503.15223, 2506.09289, 2410.06992, 2310.01798, 2304.05128, 2501.12862} · arxiv.org/html/{2512.12775v1, 2310.08560v2, 2503.13657v3, 2407.01489, 2405.15793v3} · ar5iv.labs.arxiv.org/html/2304.03442 · arxiv.org/pdf/2406.07155 (snippet only, not opened) · manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus · langchain.com/blog/context-engineering-for-agents · docs.letta.com/guides/agents/memory-blocks · aider.chat/docs/usage/lint-test.html

## Adversarial read (critique agent)

Read on 2026-12-14 against the file above, E's baseline (`handback/p-graph-baseline-E_2026-12-14.md` §3-4) and seven of the cited sources, which I opened. CHECKED means read in the source, INFERRED means my own reasoning.

**Citations that hold (CHECKED).**
- Prompt caching for Opus 5.5: 1h write $8 (×2), 5m write $5 (×1.25), cache hit $0.20, which is ×0.05 by footnote 2. Output $20 (×5). https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- Kim et al.: "for sequential reasoning tasks, all multi-agent variants degraded performance by 39-70%". https://arxiv.org/abs/2512.08296v1
- MAST: 15.7 / 12.4 / 6.2 / 8.2 / 9.1 / 11.8 / 7.4%, and +15.6% from "a high-level task objective verification step" in ChatDev on ProgramDev. https://arxiv.org/html/2503.13657v3
- Du et al.: recitation gives "up to 4%" for GPT-4o on RULER. https://arxiv.org/abs/2510.05381
- 2611.18642: 70-82% recovered when each note is written "from the full record of earlier lives". https://arxiv.org/abs/2611.18642
- 2608.25920: unguided rerun repairs 6.90% and symptom-driven intervention 20.15%. https://arxiv.org/abs/2608.25920
- Claude Code memory: the first 200 lines or 25KB of MEMORY.md load. https://code.claude.com/docs/en/memory

**Base figures re-derived from E's table (CHECKED arithmetic).**
- 495.27M/2,124 = 233k per builder call, and 141.6M/801 = 177k per hub call.
- The per-change L365 rows (49.5M, 0.51M, 0.19M; 14.2M, 0.34M, 0.045M) match the table divided by 10.
- 18.5 hub turns per change matches.

### Findings

1. **IMPORTANT. Most of the saving comes from smaller contexts, not from the graph (§2, §4 recommendation, §6 order).** INFERRED from the doc's own figures.
   - Keep today's loop and change only one thing: builders run as fresh small-context sessions per task (a new session or `/clear` per packet, with a small intake). Builders then drop from 4.45M to 1.95M. Hub stays at 1.61M. The total is **3.56M, a 41% cut**, which already clears the 30% falsifier (≤4.24M) with no runner, no `hand_on` and no graph.
   - Add G1 on the hub as well (rebuild after compaction falls from ~130k to ~20k, so most of the hub's 0.68M write IE goes). The total comes to roughly 3.0-3.1M, a cut of about 50%.
   - The graph runner adds only the last ~10-15 points.
   - The doc half-says this at :5 and still recommends (a)+(b) as one package, with G2 (the runner) ahead of G3 (fresh builders).
   - Proposed order: G1, then G3 inside the existing loop, then G2 only if hub turns are still the bottleneck afterwards. That reorder is the cheap test of whether the graph earns its build cost.

2. **IMPORTANT. The hub's ≈0.35M leaves out its own cache writes (:58).** INFERRED.
   - The terms given are 0.05M read plus 0.22M output if output is unchanged. That leaves ~0.08M for writes, about 40k tokens at ×2.
   - But "6 turns at a 40k fresh context" writes about 6 × 40k = 240k, which is 0.48M at 1h or 0.30M at 5m.
   - The corrected hub is about 0.4-0.6M, and the total about 2.4-2.6M (57-60%), not 2.3M (62%).
   - "Output … about 1.2M of 2.3M" (:61) shifts with it.

3. **IMPORTANT. The 50k builder average and the 15k start depend on G1 and are not measured (:53).** INFERRED.
   - Today builders sit near the 250k cap. Their floor after compaction is ~163k, mostly intake.
   - A "fresh" worker on today's intake starts near 130k, not 15k. So G3's saving is conditional on G1 succeeding, and the doc never states that dependency.
   - The 30%-more-calls sensitivity varies the number of calls but not output, which would also rise.

4. **IMPORTANT. Two-way correction weakens, and the table hides it (§3, row "Two-way correction").**
   - "Correction becomes partly mechanical" swaps correction between minds for a gate. A gate catches the builder; nothing in the design lets a node correct the hub.
   - A fresh "as pane C" worker carries no memory across laps to notice that a packet's premise contradicts something it saw before. The 2026-09-01 case (the pane was right and the hop invented the premise) depended on exactly that memory.
   - Proposed fix: the typed header gets a `premise_disputed:` field, and routing sends it to MAIN as a back-edge counted apart from replans. G3's falsifier should count pane→hub corrections against L365.

5. **IMPORTANT. Carving the core block selects which of the keeper's verbatim words a seat carries (§3 row 2, G1 at :115).**
   - The words stay verbatim, but the carve decides which ones ride. Each seat also keeps many keeper lines today (in the cards and the memory index), and a ≤25KB core forces a cut.
   - G1 also moves BOOT and `cards/` to on-demand paths. That reverses the shelf tier's standing decision that both are "carried in full" (the librarian CLAUDE.md, "The shelf is tiered").
   - This is a room decision for the keeper, not a cost stage. It belongs in §7, and the identity probe should include "which keeper lines did the carve drop".
   - The doc is also inconsistent: "a few KB" at :10 and "≤25KB" at :115. 25KB is the MEMORY.md load limit (CHECKED above), not a recommended core size.

6. **IMPORTANT. The librarian's read and the persistent seats risk becoming a name on a worker (§1 :32, G4).** INFERRED.
   - If the librarian's final read runs as a fresh worker that writes into the seat's notes, the persistent librarian no longer reads the landings. It only owns the notes the worker wrote.
   - The same is true of pane identity under Q1.
   - The doc does flag both as questions (§7 Q1-Q2), which is right. But §6 schedules G4 as if a yes were expected. G4 should be conditional on the keeper's answer, not staged by default.

7. **IMPORTANT. Failure modes the doc misses (§5).** INFERRED.
   - (a) **Self-reported routing.** The node writes the `status` header that routing reads. Gates 1-5 must run independently of it, so a node that writes "pass" alone advances nothing.
   - (b) **A retry with no author.** "A fail goes back to the pane that made the change", but a fresh worker that made the change has exited. The retry is a new worker without the first one's reasoning, so the red-gate packet must carry the first worker's intent and not only the symptom.
   - (c) **Concurrent headless workers** on one Windows machine. Two workers can share a worktree or the git index, and parallel `claude -p` processes can hit subscription rate limits. Neither is covered beyond the DPBench row.
   - (d) **Prefix sharing.** Byte-identical core blocks across workers could hit one shared cache within the TTL. That is an uncounted saving, but only if the core is byte-stable across seats; one per-seat difference early in the prefix splits it.
   - (e) **The librarian loses its dispatch role.** With `hand_on`, the hub no longer sees inner hand-backs, so the "surface prior art at dispatch" role shrinks to map time.

8. **MINOR. Transfer claims are CHECKED for the number and INFERRED for the fit.**
   - Kim's 39-70% is for sequential *reasoning* benchmarks, not code builds.
   - Du's +4% is retrieval on RULER, not review judgment.
   - 2611.18642 is a chain of 300-character notes in game worlds.
   - The figures are right. Their bearing on Consonance should be marked INFERRED at :33, :71 and :74.

9. **MINOR. The G3 falsifier is confounded (:121).** "A gate catches more landing defects per change than in L365" will trip just because G2 added gates. It should be normalised per gate, or use seeded defects only.

10. **MINOR. The IE ranking may not be the meter that binds.** The doc already says so (:63, :94). It stays the single largest unknown: if the weekly limit weighs cache reads above ×0.05, finding 1's ranking holds and the absolute figures move. No source I opened answers it.
