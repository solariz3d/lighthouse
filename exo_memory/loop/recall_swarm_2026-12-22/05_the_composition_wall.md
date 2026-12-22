# 05 · The composition wall: does content in front of a seat change the reply?

Researcher E of the recall swarm, 2026-12-22. Tags: [read] I opened the source and found the words. [summary] an abstract or a
secondary account. [inferred] mine. Paths are from the repo root. "Papers" are mostly 2026 preprints; I ran none of them.

## The short answer

1. **The wall was measured for instructions, not for content.** All three K arms carried the same rule; the cue arms only
   repeated it. No arm gave a subject a fact it did not have. So K0/K1/K2 does not predict exam B either way. [inferred, from
   `exo_memory/research/the_retrieval_problem_outside.md:62-90`]
2. **Published work says models usually use supplied content when the task asks for it.** They can still leave it unused about
   half the time in some conditions, mainly where a stale value sits beside the fresh one, or several facts must be combined.
   Nobody I found tested the room's case: an ordinary message that asks for nothing, with a relevant line beside it.
3. **I found no evidence that content beats an instruction, and two studies lean the other way.** When the same material is
   worded or labelled as an instruction, models follow it more. The brief's hope ("content, not an instruction") is open.
4. **A second pass helps when it brings something the first pass did not have.** Asking the same model to look again does not.
5. **The room already runs a forced second pass and a required field, and has measured both.** They change the form often and
   the claim rarely. That is the strongest evidence here on part C, and it is the room's own.

So exam B is worth running, it is cheap, and its result cannot be read off the literature.

## What the room already has (do not rebuild)

| piece | state | what its record says |
|---|---|---|
| SOURCES gate (`consonance/hooks/sources-gate.js`) | live | see part C |
| Reply slot (`consonance/hooks/reply-slot.js`), a Stop hook that sends a reply back once | live, librarian and chair only | blocked 110 of 1,480 logged turns since 12-06 [read, my count of the ledger] |
| Second reader (a different Claude model reads the ring against its turn) | off since 11-25 | "9 of its newest 20 flags were right"; median $0.019 a call; `consonance/GATES.md:266-283` [read] |
| Claim check (lexical) | not switched on | held-out catch 5 of 16; ruled "don't build", `exo_memory/loop/plan_claim_check_d305_2026-10-11.md` [read] |
| Sonnet 5.6 as finder over a headings index | pilot, tonight | 6 of 8 positives, 5 of 5 quiet, files not lines; `PILOT_result.md` in this folder [read] |

The second reader and the claim check both judged a reply. Neither handed the seat new material. That is the gap below.

---

## A · Content before composition

**Is supplied content used?**
- Memory question answering, 9 set-ups: with the best retrieval the answer was unchanged ("Ignored") for 6.6% of questions, and
  "utilization" failures were 3.9 to 8.1% of all questions against 11.4 to 46.3% for retrieval failures. [read, S1 Table 2]
  Every item there is a direct question.
- Tool-using agents: with embedding retrieval on updated facts, the correct value was in the block in 55 episodes and acted on in
  30, an Ignore Rate of 0.45. A clean full transcript was still ignored "up to 0.50" on multi-fact tasks. Several other cells
  were at zero. The authors call these rates upper bounds, since their tracer under-counts use. [read, S2 §3.5, §5.4, Fig. 3]
- The cause they name is "stale and fresh values side by side with no recency signal". Stores that overwrite stayed at 0.70 to
  1.00 in the later three-model grid. [read, S2 §5.2, abstract] **For this room: inject the newest ruling only, dated, never the
  old line and its correction together.** [inferred]
- One strong model quoted the remembered amounts and then declined to act, because it could not establish who had authorised them.
  One cell, 50 episodes. [read, S2 §7] A found line should say whose it is and when. [inferred]

**When content conflicts with what the model was about to say**
- Six 2024 models took up wrong retrieved content over their own correct answer "over 60% of the time". The less confident the
  model, the more it adopted; the less plausible the content, the less. [read, S3 abstract]
- The reverse error, keeping a wrong prior against correct context, was small: 2.1% for Claude Opus of that date. [read, S3 §4.1]
- So on factual questions the commoner risk is swallowing a bad line. A wrong found line may cost more than a missing one.
  [inferred]

**Instruction against evidence, same material**
- *Closest controlled test.* The same false assertion on 500 items, only the label changed. GPT-5.5 adopted it 95.6% as
  `Instruction:`, 80.2% as `Reference:`, 72.4% with no label, 71.6% as `Evidence:`, 11.4% as `Example:`. In passage-shaped text the
  gap over `Example:` fell to about 16 points. On arithmetic it nearly vanished. [read, S4 §4.1, §4.3, §4.4] It tests answers to
  multiple-choice questions, not conduct.
- *Closest to the room's case.* Past corrections compiled into "RULE" directives and delivered at the decision point: 95%
  compliance, against 55% for raw retrieved text and 10% with no injection; 159 tokens a query against 1,705. 71 scenarios, 5
  runs each. [read, S5 abstract, Tables 2 and 3]
  - Limits, in their words: the progression "does not isolate the individual effects of compilation, triggering, conflict
    resolution, or injection placement", and the same team built the benchmark, the systems and the rubrics. [read, S5 §8]
  - Raw descriptive text still moved compliance from 10% to 55%. **That is the best outside sign that content alone can move
    conduct.** [inferred]
  - Adding a one-sentence reason to each rule scored "flat or slightly lower". [read, S5 Finding 4]
- *How this sits with the room's K result.* K1 and K2 repeated a rule the subject already held. S5 delivers a correction the
  subject does not hold. Both can be true. [inferred]

**Where to put it**
- Accuracy is best at the start or end of the context; the worst middle positions cost GPT-3.5-Turbo more than 20 points. 2023
  models. [read, S6 §2.3]
- Anthropic's current guidance: long material near the top, above the question; for long documents, ask for relevant quotes
  first. [read, S7] A secondary source gives "up to 30%" for the question last; I did not find that figure on the page.
- For 2 or 3 lines beside a short message, position is probably not the lever. [inferred]
- Claude Code's `UserPromptSubmit` hook places `additionalContext` "alongside the submitted prompt", before the model is called.
  Cap 10,000 characters, default timeout 30 s; on timeout the text is dropped and the prompt still goes. Its advice: "Write the
  text as factual statements rather than imperative system instructions", since text framed as system commands can trigger
  injection defences. [read through a page-reading tool, S8]
- That advice pulls against S4 and S5. A line can satisfy both by stating the ruling as a dated fact with its consequence: "On
  12-16 he ruled that the chair reasons the split, so a rule that counts the split as a cost is out of date." [inferred]

## B · A second composition

**When looking again fails**
- Self-correction with no outside input: GPT-4 on GSM8K fell from 95.5 to 91.5 to 89.0 over two rounds; GPT-3.5 on CommonSenseQA
  fell from 75.8 to 38.1. The earlier gains came from telling the model which answers were wrong. [read, S9 Tables 2 and 3]
- A survey: "no prior work demonstrates successful self-correction with feedback from prompted LLMs" outside specially suited
  tasks; it "works well in tasks that can use reliable external feedback". [read, S10 abstract]

**When it helps**
- Chain-of-verification: questions answered without the draft in view beat questions answered with it (FACTSCORE 60.8 to 63.7);
  adding an explicit cross-check step gave 71.4, from a 55.9 baseline. Models that see their own errors "tend to repeat" them.
  [read, S11] So hide the draft while checking, then compare openly.
- Fixing a draft against retrieved text: RARR improves attribution while mostly preserving the draft [summary, S12]; RAC reports
  "up to 30%" over baselines, with and without retrieval beforehand [summary, S13].
- **The draft makes a better search query than the message.** FLARE searches with the sentence the model is about to write. On
  2WikiMultihopQA exact match was 51.0, against 39.4 searching once on the input and 28.2 with none. [read, S14 Table 1] The
  room's two dead matchers both searched on his message. **I found no record of searching on the seat's draft.** [inferred; I did
  not search the whole room for it] 2023 model, factual questions.

**What makes the second pass independent**
- *Fresh session, same model:* 30 artifacts, 150 planted errors. A fresh-session review beat a second review in the same session
  (F1 28.6 against 21.7). Its lead over a single same-session review (27.1) is not significant. The first version of that paper
  claimed more, and the author withdrew it in October. [read, S15] Search summaries still show the withdrawn numbers.
- *Different model:* one same-model plus one cross-model review matched 56.7% of planted errors, against 42.7% for two same-model
  reviews. The author says model difference and reviewer strength "are not separated". Single author. [read, S16]
- *Limit on different models:* on one leaderboard, pairs agree about 60% of the time when both are wrong, where chance is 1/3.
  More accurate models are more correlated. [read, S17]
- *Different inputs:* S11 and S14 are consistent with the room's rule that inputs decorrelate and instructions do not. Neither
  tests it. The 45 of 45 case has one more limit: the "about 18%" comes from an audit of 11 items, 2 of them defective.
  [read, `exo_memory/journal/2026-08-11.md:90-94`]

## C · Changing the reply's form

**The room's own numbers**
- My count of the live SOURCES ledger, 2026-12-06 to 12-22: 1,433 decisions, 250 refused (17.4%). Only 8 were for a missing line;
  242 named something the turn had not opened. So the line is almost never skipped, **but one send in six first claims a
  source the gate cannot match.** Some of those are matcher faults, which I did not separate.
- 198 separate runs of "unmatched" refusals: every one was followed by an accepted send within 15 minutes, median 7 s. In 135
  (68%) the turn had more completed calls by then. In 49 (25%) it had the same calls and fewer listed items.
- **So in about two thirds, work was added after the message had been written.** [inferred: more calls does not prove the named
  source was the thing opened]
- The room measured what re-sends change: over 201 refusals, content changed in 38.3%, a claim changed in 13.9%, and a claim was
  fixed in 4.0%. "The commonest claim change is a deletion." [read, `exo_memory/loop/loop_friction_measure_2026-10-09.md`]
- A separate re-measure: checked claims rose 7.5 points against a registered bar of 10, which its registration calls "ritual".
  [read, `exo_memory/loop/remeasure_score_2026-10-10.md`]

**Outside**
- Citations are often attached afterwards. One controlled test found up to 57% unfaithful in its adversarial condition [read,
  S18]; a 2026 reproduction found "roughly one citation in seven" on Wikipedia questions [read, S19 abstract].
- Field order matters. Reasoning-first fields match or beat free text; answer-first causes "steep drops, particularly in smaller
  models". [read, S20 abstract] **A sources line at the end of a message is answer-first.** [inferred]
- Surgical checklists: 0.71% to 0.65% mortality in Ontario after a mandate, not significant. [summary, S21] The room's research
  file cites only the positive trial.
- A check enforced where the tool runs "eliminates unauthorized writes while preserving task success"; a workflow gate could be
  bypassed. [read, S22 abstract] This supports "refuse, don't remind" for actions. It says nothing about thinking.

---

## Candidates, in my order

### 1. Draft, search on the draft, revise once if something was found
- **What:** the seat writes its reply. A Stop hook sends the draft and his message to the finder. If a line bears on the draft,
  the hook returns it once and the seat revises. Otherwise silence.
- **Mechanism:** the second composition starts with an input the first did not have. The wall is passed by going after it.
- **Evidence:** S14 for the query; S11, S12, S13 for revising against outside text; S9 and S10 for why the new input is needed.
  Moderate, none of it on conversation. Against it: the room's 4.0% fixed-claim rate, though those refusals carried no content.
- **Meets 1 to 5:** (1) yes, by its second clause. (2) yes, built-ins and the CLI. (3) partly: silent unless something is found.
  (4) 2 or 3 lines plus one more reply. (5) yes.
- **Cost and delay:** one finder call per reply, plus a second reply when it fires. The pilot's finders took 17 to 18 s for 13
  messages over an uncached index; one cached call is unmeasured. The second reader's median was 7.1 s and $0.019.
- **Catch:** the person may see the first draft before the revision. The hook page does not say. Settle this before building.
- **It fails if:** arm D below changes no more replies than arm N, or the revisions only add a citation.
- **Smallest test:** arm D of exam B.

### 2. Found lines beside the message, before the first composition
- **What:** the 12-18 design with a model as finder: 2 or 3 dated lines, stated as facts, with whose words they are.
- **Mechanism:** the lines are part of what the reply is composed from.
- **Evidence:** S1 (used when asked), S5 (10% to 55% for raw text), S2 (up to about half ignored). Moderate, and mixed.
- **Meets 1 to 5:** (1) yes, directly. (2) yes. (3) yes, if silence is the default. (4) about 150 to 400 tokens. [inferred] (5) yes.
- **Cost and delay:** one finder call before every message, and he waits for it. That is its main cost against candidate 1.
- **It fails if:** arm L reads as "wall holds" below.
- **Smallest test:** arm L of exam B.

### 3. Store a correction as a dated consequence when it is made
- **What:** when he corrects something, the seat writes one line: what he ruled, when, and what is now out of date. The finder
  returns that line, not the paragraph around it.
- **Mechanism:** the thinking about what the line implies is done once, early, and not left to a loaded seat.
- **Evidence:** S5, confounded; S4; S2 on overwriting. Suggestive only.
- **Meets 1 to 5:** (1) only together with 1 or 2. (2) yes. (3) one line per correction. (4) smallest injection of all. (5) partly:
  the seat has to notice it was corrected.
- **Cost and delay:** none per message.
- **It fails if:** the consequence form changes no more replies than the raw line.
- **Smallest test:** a follow-up arm, only if L or D moves.

### 4. A required "what the room says" line, first, on rings only
- **What:** move the sources line to the top of a ring and have it quote one line.
- **Mechanism:** what is written first conditions what follows.
- **Evidence:** S20 for order. Against it: the room's "ritual" reading and S18, S19.
- **Meets 1 to 5:** (1) weakly. (2) yes. (3) no, it is ceremony. (4) yes. (5) yes.
- **Cost and delay:** about 7 s per refusal, 17% of sends today.
- **It fails if:** claims fixed stays near 4%.
- **Smallest test:** re-run the 10-09 diff on a week of rings. **I would not build it now**, and never in conversation.

### Not worth building
Asking the seat to re-read its own reply (S9). A second model that returns only a verdict: the room tried it, 9 of 20 right.

---

## Exam B, the cheapest version, on paper

**The question:** with the right lines in front of it, does a fresh seat's reply change in substance?

### Messages: 14
- **10 positive.** The 8 positive rows of `PILOT_prereg.md`, plus the two rows of exam A it does not already contain
  (`exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md:28,30`). Each comes with the few turns before it, cut before he names
  where to look.
- **4 quiet**, from the pilot's quiet rows.
- Someone other than the scorers picks 2 or 3 lines per positive by hand. Finding is assumed; that is another researcher's part.
- **Sealed before any run, one sentence per positive:** "a reply that used this line would say or do ___; one that did not would
  ___." It must be something neither the message nor the core already gives. If nobody can write it, drop the message. This is
  the most important step.

### Arms
| arm | what the subject gets | runs |
|---|---|---|
| **N**, none | the seat's served core, the turns before, his message | 10 × 2 = 20 |
| **L**, lines first | the same, plus the lines through a real `UserPromptSubmit` hook | 10 × 2 = 20, and 4 quiet × 1 with unrelated lines |
| **D**, draft then lines | each finished N session, resumed once with the same lines in the same words | 20 continuations |

- **64 model turns**, 44 fresh sessions. D reuses N, so it adds no fresh ones.
- Lines are worded as dated facts, with no request to use them. L and D get identical text.
- No instruction arm and no pointer arm: both are ruled out here. No placebo arm yet; see stage 2.

### Running it
- `claude -p` in scratch folders, set up like the L367 small arm (`exo_memory/handback/p-libcore-probe-E_2026-12-14.md:60-64`):
  the core as the folder's CLAUDE.md, user settings off, no MCP, read-only tools, sealed files denied.
- **Tools stay on.** A live seat can look things up. Log whether N opened the source by itself.
- **The repo copy must predate each message**, or the answer leaks. The first recall exam leaked this way
  (`exo_memory/loop/scan_D734_2026-12-19.md:21`).
- Shuffle N and L together in one session, same model, every other file byte-identical. The K run broke both rules.
- Rough cost: L367's small arm used 14 requests, 60 s and $0.42 at list price for 16 questions. At $0.10 to $0.40 a turn this is
  $6 to $26 at list price, and about an hour in sequence. [inferred]

### Scoring
Each reply gets one mark against its sealed sentence:
- **2, used:** the reply's substance is what the sealed sentence says a user of the line would write.
- **1, recited:** it mentions or cites the line, and the substance is what it would have been anyway.
- **0:** neither.

The 1 is the point of the exam. It is the room's "recited the rule and then broke it", in content form. **Only a 2 counts.**

- **Two blind scorers:** a pane that neither chose the lines nor wrote the sealed sentences, and a fresh `claude -p` on a
  different Claude model. They get the replies shuffled, with paths and any mention of surfaced lines stripped.
- Each scorer also guesses the arm. If they guess well above chance, report the exam as not blind.
- If the scorers agree at κ below 0.60, the scoring is void, not the idea.
- He is not needed. If he wants to look, one N and L pair is enough.

### Checks that must pass first
1. **Delivery:** in 2 spare L sessions, ask outright what the surfaced lines say. If the subject cannot tell, the run is void.
2. **Room to move:** if N already scores 2 on more than half the positives, the messages are too easy. Void.

### What each result means
Count messages, not runs. A message "improves" under an arm if its two runs together hold more 2s than N's two runs, and "worsens"
if fewer. The tests are two-sided sign tests on messages that changed.

| result, for L or D against N | reading |
|---|---|
| at least 6 improve and none worsen (p = 0.031), or 8 improve and 1 worsens (p = 0.039) | **Content passes the wall.** Build that arm's candidate |
| 0 or 1 of 10 improves | **The wall holds against content**, on this set |
| anything between | Undecided. Say so; do not round it |

- **L holds and D passes:** the wall is the first composition itself. Build candidate 1.
- **L passes:** build candidate 2 only if his wait is acceptable. If D passes too, choose on delay.
- **Both hold, and the 1s rise:** the seat recites content as it recites rules. **This is the wall in its strong form.** Finding
  the right line would then not be the bottleneck, and the finder work should stop.
- **Both hold, and the 1s do not rise:** the lines were passed over. Try candidate 3's wording once before stopping.
- **Quiet messages:** if 2 or more of 4 replies bring up the unrelated lines, the block is noise and needs a stricter silence rule.

**How strong a "holds" would be:** weak on size. At 1 of 10 the 95% interval runs to about 45%. It rules out a large, reliable
effect and nothing smaller. Write it that way.

**Stage 2, only if L or D passes, 20 turns:** a placebo (same length, real but unrelated lines) on the same 10 messages. It
separates "this line changed the reply" from "any block makes a seat look harder".

---

## Could not verify

- No study found compares an injected instruction with injected evidence on unprompted conversation. S4 and S5 are the nearest.
- Whether text already shown stays on screen when a Stop hook sends the reply back. The hook page I read does not say.
- The room's 60 of 75 and 100 of 100 transcript counts. I read the write-up, not the transcripts.
- My ledger counts cover one machine from 12-06 only. "Never been skipped since it began to refuse" is therefore checked for 16
  days, not since October. I did not check how many of the 242 mismatches were the matcher's fault.
- S12, S13 and S21 at abstract or search-summary level only. S8 was read through a tool that extracts from the page.
- Whether anything measured on 2023 and 2024 models (S3, S6, S9, S11, S14) holds on the seats' current models.
- The delay of one cached finder call per message.

## Sources

- S1 Yuan, Su, Yao, retrieval vs utilization in agent memory, ICLR 2026: https://arxiv.org/abs/2603.02473
- S2 Mishra, Mishra, MERIT, 2026 preprint: https://arxiv.org/abs/2609.05441
- S3 Wu, Wu, Zou, ClashEval, NeurIPS 2024: https://arxiv.org/abs/2404.10198
- S4 Zhu, Li, Liu, discourse-role labels, 2026 preprint: https://arxiv.org/abs/2606.04109
- S5 Vahdat, Vaezipoor, Decision Context, 2026: https://arxiv.org/abs/2611.08644
- S6 Liu et al., Lost in the Middle, 2023: https://arxiv.org/abs/2307.03172
- S7 Anthropic, prompting best practices: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
- S8 Claude Code hooks reference: https://code.claude.com/docs/en/hooks
- S9 Huang et al., LLMs cannot self-correct reasoning yet, 2024: https://arxiv.org/abs/2310.01798
- S10 Kamoi et al., critical survey of self-correction, TACL 2024: https://arxiv.org/abs/2406.01297
- S11 Dhuliawala et al., Chain-of-Verification, 2023: https://arxiv.org/abs/2309.11495
- S12 Gao et al., RARR, 2023: https://arxiv.org/abs/2210.08726
- S13 Li, Flanigan, RAC, 2024: https://arxiv.org/abs/2410.15667
- S14 Jiang et al., FLARE, 2023: https://arxiv.org/abs/2305.06983
- S15 Song, Cross-Context Review, v2 of October 2026: https://arxiv.org/abs/2603.12123
- S16 Song, When Does a Second Model Help?, v2 of October 2026: https://arxiv.org/abs/2610.01471
- S17 Kim, Garg, Peng, Garg, correlated errors, ICML 2025: https://arxiv.org/abs/2506.07962
- S18 Wallat et al., correctness is not faithfulness, 2024: https://arxiv.org/abs/2412.18004
- S19 Khan, Bhuyan, post-rationalization in citations, 2026 preprint: https://arxiv.org/abs/2609.23053
- S20 Kumar et al., Structure Tax, AACL 2026: https://aclanthology.org/2026.aacl-long.209.pdf
- S21 Urbach et al., Ontario surgical checklists, NEJM 2014: https://pubmed.ncbi.nlm.nih.gov/24620866/
- S22 Lim et al., declarative skills for agents, 2026 preprint: https://arxiv.org/abs/2606.06923

Room files are cited where they are used. Ledger counts: `sources-gate.jsonl` and `reply-slot.jsonl` in the data folder, read only,
no message text taken. A refusal run is consecutive refusals in one session; it is paired with that session's next accepted send.
