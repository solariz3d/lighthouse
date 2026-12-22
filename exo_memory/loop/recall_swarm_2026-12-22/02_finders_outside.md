# The finder, researched from outside (recall swarm, 2026-12-22)

Marks: **[read]** opened the source and found the words or numbers. **[summary]** an abstract, a search summary, or a page read for
me by a tool. **[inferred]** my own inference. **[room]** read in this repo. Papers were read by searching their text for the
relevant sections and tables, not end to end.

## The short answer

1. **The room's failure has a published name and size.** InMind (July 2026) gives six memory systems a stored fact, then a message
   that needs the fact but shares no cue with it. The fact reached the model's context in 0.8-5.6% of runs with a small
   embedder and 2.4-12.0% with a much larger one. With the fact in context, the same model used it 84.0% of the time [read].
   This is a harder gap than the room's (no shared cue, against two or three shared words), but the same shape.
2. **A bigger embedder, a graph, or more searching did not fix it there.** The best query-time setup reached 16.0%. An agent that
   searched in up to fifteen rounds got 4.8% and 7.2% [read].
3. **Two things did move it, in two different papers.** One removes the retriever, so a model sees the memory and the message
   together (68.8%) [read]. The other writes, at filing time, the future situations in which each note would matter (removing
   those lines cost 12.47 points) [read].
4. **Both can be done with plain files and one hosted-model call.** A model reads a one-line-per-file index next to the message, and
   each index line says when that file should come back. I found no published test of that exact combination.
   The room's pilot tonight is the nearest evidence (Sonnet 5.6: 6 of 8 positives, 5 of 5 quiet) [room].

## Candidate 1: a mid-size model picks from a cached index, then a reader pulls the lines

**What it is.** The message hook sends the index, the last few turns and the message to a hosted model. It returns up to three paths
or NONE. The existing extractive reader then takes 2-3 lines verbatim from the chosen file, and those lines go in as added context.

**Mechanism.** A retriever judges relevance before anything that can reason has seen the note. InMind says "the model is the only
component of the system that could recognize the connection" [read]. An index in the prompt lets a model make that judgment.

**Evidence**
- *InMind.* One markdown file, at most 200 lines, always in the prompt: 68.8% on indirect queries, against at most 16.0% for any
  query-time configuration [read]. Limits: 125 tasks; the authors call it "diagnostic" and "not a controlled ablation"; and the
  model reading the file was the answering model, not a separate picker. Carrying it over to a picker is [inferred].
- *LATTICE* (a model walks a tree of summaries, no embeddings). On BRIGHT, where matches need reasoning, 46.7 nDCG@10 zero-shot,
  level with the best tuned ensembles (46.4 and 46.8). Against a reranker using the same model and prompt, reranking wins at low
  token budgets, then "plateaus once its retrieval ceiling is hit" [read]. Its authors say it suits uses that can afford "tens of
  seconds of latency per query" [read]. That is for a many-step walk; one flat call should be faster [inferred].
- *Model size matters a great deal.* In LATTICE, a 2B model scored 10.7, a 4B model 43.6 and a 27B model 56.7 [read]. The pilot has the
  same direction: Haiku 5.5 hit 3 or 4 of 8, Sonnet 5.6 hit 6 of 8 [room].
- *LIMIT.* On a 46-document set, a long-context model given all documents solved 1000 of 1000 queries, which the best embedding
  models could not do [read]. That task is simple by design.
- *LOFT.* With a 128k-token corpus in the prompt, average text retrieval was 0.77, 0.67 and 0.65 for three 2024 models, against 0.76 for a
  specialised retriever [read]. So a model with everything in view is about level on ordinary search.
- *Legal documents.* Navigating a compact index was judged tied with putting everything in the prompt on 18 of 18 questions, at 25%
  lower dollar cost [read, abstract]. Small, and by the system's own builders.
- *Against it, NoLiMa.* When question and target share few words, 11 of 13 models fell to half their short-context score or less at
  32k tokens; reasoning helped but did not "fully mitigate" it [read]. Those are 2024-25 models. A shorter index is safer [inferred].

**How it meets the five**
1. Before composing: yes. The hook's added context lands "alongside the submitted prompt" [summary, Claude Code docs].
2. Dependency: none. A `fetch` call plus files. It needs an API key in the environment, as the Haiku reader already does.
3. Ceremony: none for the seat. NONE is the default.
4. Tokens: 2-3 lines in the seat's context. The index never enters it.
5. Without him: yes.

**Cost per message** [inferred from published prices; tokens not counted]. The pilot's index is 216,418 B, which I put at 70-90k
tokens. At 80k:

| model | cache write (1 hour) | cached read, per message | output, 200 tokens |
|---|---|---|---|
| Haiku 5.5 | $0.016 | $0.0008 | $0.0001 |
| Sonnet 5.6 | $0.32 | $0.008 | $0.002 |

- Prices per million tokens [read]: Haiku $0.10 in, $0.20 one-hour write, $0.01 cached read, $0.50 out. Sonnet $2, $4, $0.10, $10.
- **Haiku has a cliff.** A prompt over 100,000 tokens, cached tokens included, pays five times as much [read]. The index is near it.
- Any edit to the index breaks the cache from that point on. Rebuild it on a schedule, not on every commit [inferred].
- The cache expires an hour after its last use, so each long gap costs a fresh write.
- Hidden thinking tokens, if left on, bill as output and add delay.

**Delay.** Not published for this shape, and not measured. The room's small Haiku calls took 2.2-3.2 s [room]. The hook's default limit
is 30 s; on timeout its output is dropped and the message still goes through [summary, docs].

**What would show it does not work.** On a fresh set whose targets someone else wrote: 3 or fewer of 8 found, or more than one quiet
message in ten answered. Or files are found and exam B shows no change in the replies.

**Smallest test.** Exam A's four messages, which this pilot only partly used, plus D745's 14 go-aheads as the quiet set, run through one
cached Sonnet call each. Log delay and the usage fields. About $0.50 [inferred].

## Candidate 2: write "when this should come back" into the index

**What it is.** Once per file, a model writes two or three short lines: the situations, and the kind of thing he might say, in which the
file would matter. These replace bare headings in the index. It improves Candidate 1 and is not a separate finder.

**Mechanism.** It moves the bridging to filing time, when the model has the whole note in view and no one is waiting.

**Evidence**
- *T-Mem* (June 2026) does this with write-time "triggers", including forward-looking ones. On LoCoMo-Plus, whose test messages were
  filtered to have low word and meaning overlap with their targets, it scored 74.81. Others there: HyperMem 48.63, MemOS 32.67, A-Mem 17.20, Mem0 15.80
  [read].
- Its ablation is the strongest single result I found for this. Without the forward-looking trigger, LoCoMo-Plus fell 12.47 points; without both
  scene triggers, 22.19. Ordinary LoCoMo moved under half a point [read]. So the lines matter exactly where overlap is low.
- Limits: the authors' own system and run, a synthetic benchmark, several baselines copied from another paper, and matching by
  embeddings plus words rather than by a picking model.
- *LongMemEval:* adding extracted facts to the search key raised recall@k by 9.4% [read].
- *Pilot:* files with a one-line description (the cards) were found, and the essay, indexed by title and one date heading, was
  not [room].

**How it meets the five.** As Candidate 1. No new dependency.

**Cost.** One pass over the 524 indexed files, then only changed files. All 5,960 `.md` files are 79.8 MB, roughly 27M tokens, so
about $3 of Haiku input at the under-100k price, half in batch [inferred]. The indexed subset costs less. No added delay per
message, but longer lines push the index toward the 100k cliff.

**What would show it does not work.** The same picker on the same messages finds no more with the lines than with headings.

**Smallest test.** Write lines for the 524 files without showing the writer any exam message. Rerun the pilot's 13 messages on both
indexes, then a fresh set. The 13 are now seen, so they are a check and not proof.

## Candidate 3: key the search on the exchange, not the message

**What it is.** Send the last three to six turns with the message. An add-on to Candidate 1.

**Evidence**
- Conversational search has long found the bare last utterance a weak query. On CAsT-19 and CAsT-20, a dense retriever without rewriting
  scored 36.5 and 20.1 nDCG@3; model rewriting from the dialogue scored 51.5 and 45.5 [summary; different systems, so not a clean
  comparison].
- Rewriting can also hurt, and a retriever that read the whole dialogue beat one run on rewrites [summary]. So pass
  the turns to the picker; do not add a separate rewrite call [inferred].
- Pilot message 4 ("this pattern you see here") missed for both models and names nothing without its exchange [room].

**How it meets the five.** As Candidate 1: same call, no new dependency, nothing extra in the seat's context.

**Cost.** A few thousand uncached tokens: under $0.01 on Sonnet. No extra call. The hook's input includes `transcript_path` [summary, docs].
I did not check whether that file is up to date when the hook fires.

**Risk.** The turns can pull the picker toward what the seat already has in view, the known echo problem here [inferred].

**What would show it does not work.** Message 4 still misses, or quiet messages start drawing files.

**Smallest test.** The pilot's messages with and without their preceding turns, same picker.

## What I would not build

| approach | what was found | new dependency? |
|---|---|---|
| **HyDE** (search with a model-written fake answer) | Helped a weak encoder: 44.5 to 61.3 nDCG@10 on TREC DL19 [read]. The fake answer comes from general knowledge, so it may hold no words from a private corpus [summary]. The room's scout was close to this with word search: 0 target spans in 90 samples [room]. HyDE on the gte index is untested here. | no (gte approved) |
| **Query expansion by a model** | On BRIGHT, up to 12.2 points better [read]. Across 24 retrievers it "improves scores for weaker models, but generally harms stronger models" [read]. | no |
| **Reranking a shortlist** | Cannot find what the shortlist lacks. The room's targets ranked 179th to 2,003rd, so a top-150 list holds none of them [inferred from room]. On BRIGHT a small cross-encoder made results worse (14.3 to 8.3 at depth 100); GPT-4 improved them (14.3 to 17.0) [read]. | cross-encoder yes; model no |
| **Contextual retrieval** (add context to each chunk) | Top-20 failures fell from 5.7% to 3.7%, to 2.9% with word search, to 1.9% with reranking [summary, vendor]. Its baseline already finds 94%, a much easier problem. | no for the context; reranker maybe |
| **RAPTOR** (summary trees) | 62.4% on QuALITY, 2 points over DPR and 5.1 over BM25; 18.5-57% of retrieved nodes were summaries [read]. The idea is useful; matching still runs on embeddings. | clustering code |
| **Late interaction** (ColBERT type) | On LIMIT, "significantly better than single-vector models (although far from solving the task)" [read]. | yes |
| **Memory graphs** (A-Mem, Zep/Graphiti, HippoRAG 2) | On InMind, A-Mem 6.4-9.6% and HippoRAG 2 5.6-8.8% [read]. A preregistered LoCoMo run: whole conversation 79.9%, plain vector search 60.7%, Graphiti 52.1%, Mem0 45.8% [summary]. In MemCog, removing the links cost 4.19 points of proactive recall, removing the "think first" protocol 14.63 [read]. | yes for the products; links in files no |

## When to stay silent

- **Eagerness and false alarms trade off.** On TriggerBench, GPT-5.2 at high reasoning caught 98.16% of clean cases but got only 43.94%
  of the no-reminder cases right. GPT-4o was the reverse: 62.91% and 82.70% [read].
- **Telling it to be careful is a blunt fix.** A conservative prompt gave GPT-5.2 +13.3 points on false alarms and -4.0 on clean
  cases, but -35 when another request was present [read].
- **Extra memory has a cost.** On OP-Bench, all memory-equipped agents did worse than the memory-free one, by 26.2% to 61.1% [read].
- **Self-RAG and FLARE do not transfer directly.** Self-RAG is a trained model, FLARE needs token probabilities, and MemGen's trigger
  is a trained adapter reading hidden states [read for Self-RAG and MemGen; summary for FLARE]. None is available through a hosted chat call
  [inferred]. On one timing benchmark, FLARE scored about 57 and Self-RAG about 60; small trained classifiers scored 85 [read]. A
  study of 35 methods found simple uncertainty measures often beat complex pipelines on efficiency [read].
- **Small talk itself:** I found no published false-positive rate for it.
- **Here:** the scout, which saw only the message, said NONE on 0 of 30 quiet samples [room]. The pilot's pickers, which saw the index, were
  clean on 4 of 5 and 5 of 5 [room]. Different messages, so this is suggestive only. A cosine threshold already failed (16 of 17 quiet
  messages were over 0.55) [room].

## Systems that claim proactive recall

- **Generative Agents:** ranks notes by recency, importance and embedding relevance [read]. The relevance part has the same blind spot
  [inferred].
- **Letta / MemGPT:** a simplified Letta was the best memory system on TriggerBench (62.29 overall; Mem0 53.20, plain retrieval 51.62, A-Mem
  41.42) and beat the bare model, 60.00 [read]. Its clean-negative score was lower than the bare model's, 54.67 against 76.82 [read].
  Letta's own 74.0% on LoCoMo with plain files is [summary]; the page refused my fetch.
- **MemCog** (May 2026): proactive Recall@5 59.51, against 56.52 for simply giving the full context [read]. Its own benchmark, small gain.
- **Plain files with tools:** a June 2026 comparison of eight memory systems found an agent managing flat text files had the best
  cross-task ranking [read]. On LoCoMo that agent scored 45.0, below the 61.5 of long context [read].
- **LoCoMo and LongMemEval mostly ask direct questions,** so high scores there say little about this problem. InMind, LoCoMo-Plus,
  TriggerBench and ProactiveMemBench are the closer tests [inferred].

## One tension to keep

The papers disagree about whether seeing the note is enough. InMind says mostly yes (84.0% with the fact in context). LoCoMo-Plus says no
for full histories: GPT-4o 21.05% and Gemini 2.5 Pro 26.06% with everything in the prompt [read, as reported in T-Mem]. TriggerBench
agrees: asked directly, GPT-4o stays at 98% or better up to 100K tokens; unprompted, it falls from over 90% to under 40% [read]. One reading
is that a found line works when it is short and close to the message, and is lost when buried [inferred]. That favours 2-3 lines beside
the message, and it is also the room's "retrieved, then not acted on". **Only exam B can settle it here.** No finder result can.

## Could not verify

- Delay of one cached call over an 80k-token index, and the index's true token count.
- Any published test of a model picking from a flat index of file descriptions on low-overlap messages.
- Accuracy on a corpus like this one: one person's allusive messages to notes about shared history.
- PageIndex's 98.7% on FinanceBench: the project's own claim, and I found no independent run.
- Who is behind the preregistered LoCoMo run. Its page says it "sells no memory system" and names no authors.
- LongMemEval-V2: one search, nothing found.
- Whether index lines written by a model drift toward what the work already concluded.
- I read `PILOT_result.md` before writing this, so my ranking is not blind to it.

## Sources

Papers (arXiv): InMind 2607.24368 · T-Mem 2606.15405 · LATTICE 2510.13217 · TriggerBench 2606.23459 · OP-Bench 2601.13722 ·
MemCog 2605.28046 · LoCoMo-Plus 2602.10715 · cross-scenario memory comparison 2606.04315 · legal index navigation 2607.05764 ·
BRIGHT 2407.12883 · LIMIT 2508.21038 · LOFT 2406.13121 · NoLiMa 2502.05167 · HyDE 2212.10496 · expansion failures 2309.08541 ·
RAPTOR 2401.18059 · LongMemEval 2410.10813 · Self-RAG 2310.11511 · active retrieval (UAR) 2406.12534 · adaptive retrieval study
2501.12835 · MemGen 2509.24704 · Generative Agents 2304.03442.
Search summary only: CeQe 2608.00452 (HyDE vocabulary) · contextual conversational retrieval 2509.19700 (CAsT figures).

Documentation and web: platform.claude.com/docs/en/about-claude/pricing · platform.claude.com/docs/en/build-with-claude/prompt-caching ·
code.claude.com/docs/en/hooks · anthropic.com/engineering/contextual-retrieval ·
github.com/Hagraeso/narva-memory-bench (README) · letta.com/blog/benchmarking-ai-agent-memory (refused; search summary only).

Room: `exo_memory/loop/scan_D744_2026-12-19.md` · `exo_memory/loop/scan_D745_2026-12-20.md` ·
`exo_memory/handback/p-d743-recall-P_2026-12-19.md` · `exo_memory/handback/p-d745-encoder-probe-E_2026-12-19.md` ·
`exo_memory/handback/p-d745-probe-review-C_2026-12-19.md` · `exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md` ·
`exo_memory/loop/recall_swarm_2026-12-22/PILOT_prereg.md` and `PILOT_result.md`.
