# 07 · Critique of the recall swarm (critic, L, 2026-12-22)

Read whole: `BRIEF.md`, both pilot files, reports 01 to 05. Not opened: `06_synthesis.md`.

## What matters most

- **The outside citations are real.** 12 checked at source: 11 confirmed, 1 not found. [checked: fetched each]
- **Report 01's gate row describes the other machine.** It says the reply slot is "now warn-only ... 0 blocked" and SOURCES has "0 denies". On L since 12-06 the reply slot blocked 110 of 1,489 turns and SOURCES denied 250 of 1,433. L holds about 360 forced second compositions that nobody proposed reading. [checked: tallied both ledgers' decision fields; no text read]
- **The pilot's 6 of 8 leaves out the two cases the swarm exists for.** Sonnet missed row 4 (tonight's essay) and row 1 (exam A's quantize message). On the two sealed exam A messages in the pilot it scored 1 of 2. [checked: `PILOT_result.md` against `loop/map_recall_lighthouse_2026-12-18-D.md:24-32`]
- **All five reports cite the 6 of 8**, not two. Only 02 says its ranking is not blind. [checked: read]

## 1. Outside claims

- InMind (2607.24368): CONFIRMED. "0.8–5.6% of MiniLM runs and 2.4–12.0% of emb3-large runs"; "no query-time configuration exceeding 16.0%"; "68.8% on indirect queries". [checked: arXiv HTML]
- **The 68.8% is the answering model holding the file in its own prompt.** The room already runs that design (core plus memory index), and it failed tonight "on the full page and on the small core alike". It is not evidence for a separate picker. [checked: paper §5.2; `BRIEF.md`]
- T-Mem (2606.15405): CONFIRMED, 74.81 and "w/o HT ... −12.47". It matches with BM25 plus embeddings, so it is no picker result either. [checked: HTML tables 3, 4]
- NapMem (2607.05794, 62.74 against 54.08, a trained model) and MERIT (2609.05441, "acted on it in 30" of 55): CONFIRMED. [checked: HTML]
- Label study (2606.04109): CONFIRMED, 95.6 to 11.4. Multiple-choice answers, not conduct. [checked: HTML]
- Decision Context (2611.08644): CONFIRMED, 10 / 55 / 95%. Its 55% arm retrieves stored corrections, which are instructions in content form. [checked: HTML]
- FLARE: CONFIRMED, 51.0 / 42.4 / 39.4 / 28.2. It also searches many times per answer, which confounds "the draft is the better query". [checked: PDF table]
- Hooks: CONFIRMED. "alongside the submitted prompt"; `reason` "Tells Claude why it should continue"; "8-consecutive-continuation cap"; 10,000 characters; 30 s. Whether the first draft stays on screen: not in the docs. [checked: hooks page, three parts]
- Advisor end date ("January 5, 2027 UTC"), prices and cache rates: CONFIRMED, including Haiku's five-fold rise over 100,000 tokens. [checked: advisor, pricing, caching pages]
- "2.5M Unicode characters" per million tokens (03): COULD NOT FIND. The index's token count is unmeasured. [checked: pricing and context-window pages]

## 2. Room numbers

- 38.3% / 13.9% / 4.0% of 201: CONFIRMED. [checked: `loop/loop_friction_measure_2026-10-09.md:33,55-57`]
- 4 of 346: CONFIRMED; none from a form check. [checked: `handback/p-d748-gates-E_2026-12-20.md:6,30,44`]
- Passage 179 to 2,003, file 125 to 341 of 5,458: CONFIRMED. Not "half-support" for file-first, as 01 has it: scaled to 524 files that is rank 12 to 33. [checked: `handback/p-d745-encoder-probe-E_2026-12-19.md:11,80`; arithmetic mine]
- Exam B unrun: CONFIRMED by search. [checked: grep of 12-18 to 12-22 files]
- No reader key on L: CONFIRMED; variable unset, credit switch absent. [checked: names only]

## 3. The candidates against the record

- **Lines beside the message.** The record predicts "recited, then not used". 48 to 53 of 56 misses were sources the seat already knew. Two or three lines from an unopened file act as a pointer with a preview, and pointers are ruled out. [checked: `research/the_retrieval_problem_outside.md:43-110`; `loop/plan_retrieval_next_2026-09-26.md:83-124`]
- **Second pass at Stop.** The record predicts a deletion or an added citation: 4.0% of re-sends fixed a claim. It runs a finder after every turn and may show him two answers, against the 12-21 ruling on default gates. [checked: friction file; `loop/map_suite_speed_2026-12-21-D.md:1-45`]
- **Occasion lines.** Their support is two files in one pilot. [checked: `PILOT_result.md`]
- **"Run exam B first"** is the choice that cannot be accused of anything, and every report makes it. 05's version (64 turns, two blind scorers, a kappa rule, a placebo stage) is the heaviest thing proposed. By its own text a null "rules out a large, reliable effect and nothing smaller". [checked: `05:265`]
- Exam B uses fresh seats, and the K write-up says such runs show nothing about "the seat under live load". [checked: same research file `:102`]

## 4. The pilot

- It does beat plain words. My crude word-overlap ranker on the same index and messages scored 1 of 8 in the top three. [checked: ran it; one ranker, weak stemming]
- No hit file quotes his message, so the hits are not echo. [checked: `git grep` of eleven phrases at 1821a56e2]
- The same seat chose messages and targets, so every positive is a message it already knew a file for. Three things changed at once: span to file, 5,458 files to 524, sealed targets to wider lists. Two targets are "any file under `essay/`", about 50 of 524 files. [checked: prereg; 01's table]
- 5 of 5 quiet bounds false fires only below 45%. [checked: arithmetic]
- **Cheapest fair rerun:** exam A's eight messages under their sealed FILE rules, plus 20 consecutive real messages nobody selected, labelled by a pane that has not seen the pilot. One Sonnet call each. [not checked: not run]

## 5. What the swarm missed

- **The base rate.** Nobody counted how many real messages need recall. [not checked: no count exists]
- **The cold cache.** A Sonnet call is 1.4 cents warm and 15 to 32 cents cold. Where he pauses over five minutes, cold is the usual case. [checked: 02 and 03's tables against the price page]
- **The second reply.** A 1,500-token rewrite on the seat's own model costs 3 to 6 cents of output, more than the finder. [checked: price page; arithmetic]
- **Accumulation.** Injected text is "saved in the transcript and replayed". Six 1,800 B blocks add about 3,000 tokens to a 40,000-token wake, re-read on every later request. [checked: 03's quote; arithmetic]
- **The 10 s hook default**, against a Sonnet worker at 7.1 s median. [checked: `dev/shell/install.ps1:1264`]
- **This seat's design.** The Third Place core leaves out `journal/`, `loop/` and `map/` on purpose, to look fresh. The pilot index includes `journal/` and `map/`. [checked: the served core]
- **A fix nobody proposed:** make the store single-valued. MERIT blames stale beside fresh, the room's confirmed fix is strike in place, and a finder cannot know which line is current. [checked: SPINE §3]

## 6. The one step I would defend

Replay tonight's one found bug, as the 12-21 ruling asks ("write the test that shows it"). Take the row 4 message with its preceding exchange: three runs bare, three with the essay's lines placed by hand. Read the six by hand: did the map change in substance, or only gain a citation? Then read twenty of L's 110 blocked replies beside their re-sends.

**I would drop the finder line** if none of the three with-lines replies changes in substance. Then the wall is composition.

This is a safe choice too: one bug proves little.
