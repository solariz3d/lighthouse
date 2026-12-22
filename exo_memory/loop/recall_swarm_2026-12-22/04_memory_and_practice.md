# 04 · Memory and practice: why a mind does or does not consult what it already has

Swarm researcher D, on L, 2026-12-22. Angle: outside knowledge on memory, checking practice, and language-model agents.

Tags: **[read]** I opened the source and found the words. **[summary]** an abstract, a search result's account, or a secondary
source. **[inferred]** mine. Most of the agent papers are 2026 preprints. Room files are cited by path.

Read first: `BRIEF.md`, `exo_memory/research/the_retrieval_problem_outside.md` whole, and the sections the brief names. I also
opened `PILOT_prereg.md` and `PILOT_result.md`, which appeared in this folder while I worked. I did not use the other researchers'
reports (one line of `02` showed up in a search of mine).

---

## 0 · The short version

1. **The room's store fails the extended-mind test at the first condition only.** It is available, and its contents were endorsed
   when written. What it lacks is that the seat "will rarely take action without consulting it" [read]. That condition describes
   conduct, so adding to the store cannot satisfy it. [inferred]
2. **The words to search with matter as much as the search.** Human cueing works when the cue overlaps with how the thing was
   stored. His messages are in his words and the files are in the room's. The seat's own draft is already in the room's words, so
   the draft is probably a better query than his message. [inferred; the nearest model result is FLARE, §5]
3. **Found text put in front of a model has better support than an order to go and look, but nobody has isolated the two.** The
   nearest comparisons lean that way. Two results lean the other way and are in §5.
4. **Presence is not use.** Agents have ignored a correct fact in their context about half the time in one benchmark. Exam B,
   still unrun, is the test that matters.
5. **The practice literature supports one short check after the work, placed where the cost of a miss is high.** It does not support
   more checks. Extra alerts, and repeated ones most of all, lower the response to alerts.

Candidates: **(1) a rememberer that speaks or stays silent; (2) draft, then look; (3) occasion lines on the files.** I would test 2
first, because one run on one existing failure can kill it.

---

## 1 · Recognition against recall

- Tulving and Pearlstone (1966) gave people category cues and recall rose. Their reading was that many unrecalled words were
  "available in the memory storage, but not accessible for retrieval." [summary] This is the room's KNOWN-UNOPENED class in human
  form (`exo_memory/loop/plan_retrieval_next_2026-09-26.md:91-95`).
- Standing (1973): about 10,000 pictures seen once, roughly 83% on a later recognition test. [summary] A 1979 study found much
  poorer performance when the distractors came from the same pool as the targets. [summary]
- **Recognition is not always easier.** People sometimes "correctly recall words in the presence of strong semantic cues but then
  fail to recognize those words as actually having been studied" [read, PMC7994187]. The encoding-specificity account is that the
  cue has to match how the item was understood when it was stored (Tulving and Thomson 1973). [summary]

**What it implies for design** [inferred]:

- Showing candidates replaces production with judgment, which is the easier half when the candidates are distinct. The 1979 result
  warns about this room in particular: hundreds of files on the same few themes are same-pool distractors.
- A cue in his words can miss a file stored in the room's words. This is consistent with D734, where the missed targets shared 2 to
  3 words with his message (`exo_memory/librarian/2026-12-18.md`, the 23:4x line).
- Two repairs follow: query with something already in the store's language (the draft), or store each file with the words that will
  later call for it (occasion lines).

## 2 · The extended-mind conditions

Clark and Chalmers (1998), on Otto's notebook [read]:

1. it is "a constant in Otto's life", so that where its information is relevant "he will rarely take action without consulting it";
2. the information is "directly available without difficulty";
3. on retrieving it "he automatically endorses it";
4. it "has been consciously endorsed at some point in the past". They call this one "arguable".

They also name the failing case: "if I often act without consultation … then information in it counts less clearly as part of my
belief system" [read].

| condition | this room | verdict [inferred] |
|---|---|---|
| 1 consulted before acting | 48 to 53 of 56 reach misses known and unopened | **fails** |
| 2 available | one grep or one Read away | passes |
| 3 endorsed on retrieval | mostly; see below | passes, with a hazard |
| 4 endorsed when stored | dated, committed, sourced | passes |

Later debate: Clark's restatement of the trust condition says retrieved information "should not usually be subject to critical
scrutiny" [read, in Smart's review, PMC6961510]. That review separates the availability of the device from "the availability of the
information itself" [read]. A path in a core makes the device available. Found lines in context make the information available.
[inferred] Critics (Adams and Aizawa; Rupert) hold that the notebook is a tool the mind uses, not part of it. [summary] The design
question does not depend on who is right.

**The hazard in condition 3.** Automatic endorsement is only safe if the store is current. The room has its own case: a superseded
paragraph in the August research file was quoted as current on 2026-10-01
(`exo_memory/research/the_retrieval_problem_outside.md:233-238`). Anything injected needs its date and any correction beside it.

## 3 · Transactive memory

- Wegner's account: members hold directories of who knows what, covering a memory's existence, its location and how to retrieve it.
  [summary] Lewis (2003) measures three parts: specialization, credibility and coordination. [summary]
- **What makes one member a reliable rememberer** [inferred from those three]: others know it holds the area, trust what it
  returns, and there is a settled way for the thing to arrive. The room has the first two for the librarian. It lacks the third: a
  seat has to decide to ask.
- **Turnover breaks it.** Groups with partial membership change kept using the old structure, and this hurt performance through
  inefficient processes. Asking the old-timers to reflect on their collective knowledge first avoided it (Lewis et al. 2007).
  [summary] Argote and Ren: transactive systems "depend on the knowledge and skills of particular members. Their effectiveness is
  negatively affected by turnover", while routines are less affected [read].
- A 2026 interview study of 14 knowledge workers reports human and AI pairs as lopsided: "GenAI demonstrated only temporary
  recognition of human expertise", with "absent metamemory", and systems "lacking initiative" [read, abstract].

**What it implies** [inferred]: a seat that goes fresh after every hand-off is full turnover each time. A directory held in the
seat's head does not survive that. A routine does. So "who remembers for whom" belongs in the wiring, as a program that runs, and
not in a line the seat must recall.

## 4 · Fields where a missed lookup kills

**The two methods** (Degani and Wiener, NASA) [read]:

- *Challenge-response*, done after the flow: "the checklist is a backup for the initial configuration of the plane"; pilots "use
  their memory and other techniques to configure the plane", then verify "several critical items".
- *Do-list* (read-do): the list "is used to 'lead' and direct the pilot … using a step-by-step, 'cook book' approach". The backup is
  lost, so "a mistake can easily pass unnoticed once the sequence is interrupted".

Do-confirm fits skilled work: act from memory, then check a few critical items. A gate before the work is read-do. [inferred]

**How checks turn into ceremony** (Dismukes and Berman, 2010: 60 flights, 899 deviations, 194 of them in checklist use) [read]:

- The most common checklist deviation was running a flow-check as read-do (48 times): the pilot skips the flow and only reads the
  list. Only 1 of those 48 was caught.
- In 43 cases a pilot answered without properly looking. Pilots "may respond from memory habitually", or look "without seeing"
  because the item had always been right before.
- 18% of deviations were caught. Of the caught ones, 63% were caught by the other pilot and 17% by the pilot who made them.
- 89% of the deviations they evaluated for consequences "had no discernable outcome", which is part of why the slippage persists.
  [the second half is inferred]
- Degani and Wiener on misuse: a normal checklist is routine, and "is a redundant procedure, making it appear 'safe' to misuse"
  [read].

The room has the same shape: a rule recited in the sentence before it is broken is a response without looking. [inferred]

**Whether checklists work depends on the setting:**

- The August pass cited Haynes 2009 (deaths 1.5% to 0.8%). It did not have the counterweight. Across 101 Ontario hospitals after
  mandated adoption, deaths went from 0.71% to 0.65% (P=0.13) and complications from 3.86% to 3.82% (P=0.29): "not associated with
  significant reductions" [read, abstract].
- A 2016 paper reports two earlier studies with "100 % documented completion of the sign in phase" while most items "were either
  not addressed as intended, or not addressed at all" [read there; the two studies themselves not opened].
- **I would amend the August file's §5 on this.** Its surgical-checklist line shows only the favourable study.

**Alert fatigue** (112 primary-care clinicians) [read, abstract]: acceptance of reminders "dropped by 30% for each additional
reminder received per encounter, and by 10% for each five percentage point increase in proportion of repeated reminders". It did not
fall with the amount of work, and new reminders did not decay with time. So the harm tracked count and repetition, not age.

**Push against pull in the clinic** (Kawamoto et al. 2005, 70 trials): automatic provision within the workflow was an independent
predictor of success [read, abstract]. Systems with it succeeded in 75% of comparisons, systems without it in 0% (interval 0 to 38,
so few cases). [summary] This is the strongest human evidence I found that a store works when it arrives and fails when it waits.

**Cost side, against his 12-21 ruling:** all of this supports a check that is rare, short, silent when it has nothing, and never
the same twice. It argues against a gate on every reply.

## 5 · Language-model agents, 2025 and 2026

### Agents misjudge when to look

- "To Call or Not to Call" (2605.00737): models' "perceived need and utility remain misaligned with their true values". One frontier
  model "misjudges need in both directions, yielding both wasted and missed calls". Small estimators trained on hidden states
  generally beat the models' self-reports [read]. We cannot reach hidden states here, so the lesson is negative: do not build on the
  seat's own sense that it needs to look. [inferred]
- Vercel's evaluation: "In 56% of eval cases, the skill was never invoked. The agent had access to the documentation but didn't use
  it" [read]. A vendor's own test on one framework.
- The opposite error exists. On 20 sampled LongMemEval items, 67% of turns retrieved nothing relevant (2612.15525) [read]. Those
  prompts are questions about memory; live work asks nothing. [the contrast is inferred]

### Content in front of the model against an instruction to fetch

**I found no study that holds the finding fixed and varies only this.** The nearest:

| source | instruction or own choice | placed automatically | caution |
|---|---|---|---|
| FLARE 2023, 2WikiMultihopQA, exact match [read] | 42.4 (model told to issue searches) | **51.0** (its drafted next sentence is the query) | older model; the query differs too |
| Vercel 2026, pass rate [read] | 53% skill alone, 79% told to use it | **100%** index always in context | the index is a map plus "Prefer retrieval-led reasoning", not found content |
| SwiftMem 2026, LongMemEval [read] | 82.2%, 10,583 tokens, 2.53 searches | **84.5%, 6,362 tokens, 1.05 searches** | small accuracy gap; the hint also carries instructions |
| NapMem 2026, average [read] | **62.74** (model navigates with tools) | 54.08 (passive retrieval) | **points the other way**; the model was trained to navigate |

- **Instructions do move some agents.** MemCog's system-prompt protocol raised recall on a spontaneous-memory benchmark from 44.90
  to 59.51 (2605.28046) [read]. Vercel's instruction raised the trigger rate to "95%+", but "wording was fragile" [read]. This does
  not overturn the room's K1 and K2 nulls. It does mean "instructions never work" would be too strong.
- **Followed is not the same as helpful.** On real repositories, instructions in context files "are well followed", yet
  providing the files "does not generally improve task success rates" and raises cost by over 20% (2602.11988) [read].
- **The harness's own documentation takes a side.** On text a hook injects: "Write the text as factual statements rather than
  imperative system instructions … Text framed as out-of-band system commands can trigger Claude's prompt-injection defenses"
  (Claude Code hooks page) [read]. That is a plausible reason the one K2 subject who engaged the cue discounted it as
  environment-sourced. [inferred]
- Models are also trained to rank tool output below system and user messages (Wallace et al. 2024). [summary] A fact can still
  inform from that position. An order from there has little standing. [inferred]

### When to speak

"Remember When It Matters" (2607.08716) is the closest published system to what he described. A second model watches the run, keeps
a memory bank, and at intervals either injects a short grounded note or stays silent [read].

- Terminal-Bench 2.0: Sonnet 4.5 37.6% to 45.9%; Opus 4.6 43.5% to 45.9%. τ²-Bench: +6.8 and +2.5 points [read]. **The gain
  shrinks on the stronger model**, and the seats here run on newer models still.
- **Its abstract says more than its table.** It claims selective intervention "outperforms … always-on injection". In the ablation,
  always-inject is ahead on the task-weighted average (61.5 against 61.2) and behind on the domain average (63.5 against 64.3). The
  authors call the first gap "within expected run variance" [read]. Silence is supported by cost and fatigue more than by this
  result.
- Showing the whole bank did worse than selecting (58.6 against 61.2) [read].

An engineering report (2603.05344) says a reminder that fires every iteration "becomes noise the model learns to ignore", and caps
each kind at one to three firings [read; no controlled numbers].

### Present and still unused

- MERIT (2609.05441): the correct value was in the retrieved block in 55 episodes and the agent acted on it in 30. "Upgrading
  retrieval quality barely moves it" [read].
- UtilMem (2608.30508): with recall at 0.8 or better, 53% of answers in one domain and 29% in another still fell below its quality
  line. Similar-looking distractors hurt far more than unrelated ones [read].
- Against that, 2603.02473 found retrieval failure at 11 to 46% of questions and utilization failure at only 4 to 8% [read]. Those
  are direct questions with factual answers. Work that asks nothing is closer to the first two. [inferred]

### Second looks

- Cross-Context Review (2603.12123): a second review in the same session scored F1 21.7%, against 28.6% in a fresh session. The
  fresh session was *not* significantly ahead of a single same-session review (27.1%, p=0.26) [read]. "Look again" alone is weak.
- Role relabelling (2606.05976): moving an identical wrong claim from the model's own thought into an outside role raised explicit
  correction by 23 to 93 points, significant in 10 of 12 settings. Final answers moved much less, between -13 and +17 points, none
  significant, partly because the models had often reached the right answer silently already [read]. So the gain is in *naming*
  the problem, and a scorer who counts naming would overstate the effect. Exam B should score what the reply does. [inferred]

## 6 · Reconsolidation and reconstruction

- **Reconstruction is well supported.** Episodic memory "is widely conceived as a fundamentally constructive, rather than
  reproductive, process" (Schacter and Addis 2007) [read].
- **Reconsolidation is narrower and shakier.** It is the claim that a reactivated memory becomes changeable and must be stored
  again. The lab that reported a single prediction error as the trigger failed to replicate its own result, and notes "many others
  have not been able to replicate effects of interfering with memory reconsolidation" [read, PMC8831535]. Do not build on it.

**On his line, that remembering is searching and receiving as one motion.** Where it fits: in constructive accounts the cue helps
build what comes back, so the search is part of the memory produced. Cueing research agrees that what you search with shapes what you
get. For a seat, the reply is the reconstruction, and it is built from whatever is in context. If the found thing is there when
composing starts, the two motions are one from inside the reply. Beside it: this literature describes brains, and it does not show
that injected text will be used. Exam B asks that. [inferred]

## 7 · What does not transfer to a session with frozen weights

| finding | why not |
|---|---|
| Reconsolidation | recalling changes no weights; only what is written to disk changes |
| Practice, rehearsal, habit across sessions | nothing carries over except files |
| Alert fatigue as learned desensitisation | no learning between sessions; within one, repeats still take up context, and one report says they get ignored |
| Effort-saving as the reason for not looking | a read has no felt cost; the likely cause is that a fluent answer is already forming [inferred] |
| Feeling of knowing as a guide to search | self-reported need is poorly aligned with real need (§5) |
| A co-pilot's independence | seats share weights; a second reader helps mainly by having different inputs (`SPINE_diversity_to_retrieval_2026-09-16.md` §2) |
| Transactive memory grown through shared history | full turnover at each hand-off |

**What does transfer** [inferred]: cue and store must share words; the store must be consulted by default and not by decision;
acting then checking a few critical items; few, varied, silent-by-default interruptions; roles held in routines, not in people.

---

## 8 · Three candidates

Shared facts. A `UserPromptSubmit` hook can add context beside his message, with a 30-second limit after which its output is
discarded. A `Stop` hook can continue the turn and, besides blocking, may return "non-error feedback that continues the
conversation". Injected strings are capped at 10,000 characters [read, hooks page]. The room already runs a once-per-turn block at
Stop (`consonance/hooks/reply-slot.js`).

**Why the finder can be a model when the matchers failed.** The pilot gave models an index of 524 files and his messages alone:
Sonnet 5.6 hit 6 of 8 with 5 of 5 quiet; Haiku 5.5 hit 3 (or 4) of 8 with 4 of 5 quiet (`PILOT_result.md`). That is new evidence
against treating the ruled-out matchers as the end of the matter. It is eight positives, and the targets were not blind.

**Cost basis** [inferred from published prices]. The pilot index is 216,418 B, roughly 55,000 to 75,000 tokens. On Sonnet 5.6 a
cached read is about $0.006 to $0.008 a call, and a cold five-minute cache write about $0.14 to $0.19. On Haiku 5.5 the same is under
$0.001 and $0.01, if the prompt stays below 100,000 tokens. These run on API credit, which has an off switch
(`consonance/tools/haiku-reader.js`). Delay for one cached call has not been measured.

### Candidate 1 · A rememberer that speaks or stays silent

**What it is.** On his message, a small separate model reads the last few turns plus the file index. It answers NONE or names up to
two files. The existing extractive reader pulls the lines. The seat receives those lines as a dated statement of fact ("On 09-15 this
seat wrote: …", with the path), never as an order. No repeats within a session.

**Mechanism.** The seat never decides to look (§2, §5). Recognition by a judge replaces production by the seat (§1).

**Evidence.** 2607.08716 (good for the shape, small on strong models); Kawamoto (strong, human); SwiftMem (moderate); the pilot
(small). Against: NapMem, and the ignore rates in §5.

**The five requirements.** 1: yes, before composing. 2: no new dependency, but it needs his yes on API credit, and on Sonnet if Haiku
stays short. 3: silent by default. 4: about 300 to 600 tokens when it speaks. 5: it runs without him asking, but only when a message
arrives; it does nothing for a seat's own long work.

**Cost and delay.** One finder call per message plus one or two extraction calls when it speaks. His reply waits for them.

**What would show it does not work.** Replies do not use the lines more than replies without them. Or it speaks on more than 1 in 5
quiet messages (my threshold).

**Smallest test.** Exam B on the six pilot messages Sonnet hit (3, 6, 7, 9, 10, 12), fresh seats, three arms: nothing; the found
lines; "open `<path>` before you answer". A blind reader scores whether the reply uses the source. That is 18 replies. It is too few
to measure a rate, but it shows whether anything moves, **and the second and third arms are the comparison I could not find
published.**

### Candidate 2 · Draft, then look

**What it is.** When a seat finishes a reply, a program sends *the draft* to the same finder: does the room already hold a fuller or
contradicting version of this, in a file not opened this turn? NONE lets it end. Otherwise the turn continues once, with the found
lines as fact, and the seat writes again.

**Mechanism.** Do-confirm: the flow first, then a check on one critical item. The draft is in the room's own words, so the cue matches
the store (§1). It meets the brief's second route, "a second composition is forced after a draft". It goes *after* the decision that
no cue could get in front of (`the_retrieval_problem_outside.md:70-86`).

**Evidence.** FLARE, 51.0 against 42.4, where the draft is the query (moderate, older model). Checklist practice (observational).
Cross-Context Review warns that a second pass without new material is weak, so the pass must carry found text. Against: nobody has
shown that a full redraft follows; the seat may bolt the finding onto the old answer.

**The five requirements.** 1: yes, by the second route. 2: as candidate 1. 3: the cost here is real. When it fires, he may see two
replies. To hold that down, run it only on drafts over a set length or that lay out a map, plan or design; once a turn; never in
small talk. 4: the finding plus one more reply. 5: yes, and it also covers a seat's own work, which candidate 1 does not.

**Cost and delay.** One finder call per qualifying draft, after he can already read the draft. One extra reply when it fires.

**What would show it does not work.** Fed the failed draft, the finder still does not name the file. Or the second replies only
append a citation.

**Smallest test, and I would run this first.** Pilot message 4 ("the elusive one") missed on both models, because the message names
nothing. On 12-22 the seat answered it with a six-point map while the essay sat unopened (`core_dropped_2026-12-21.md`, the 02:3x
revision). Give the finder that map as the query against the same index. If no file under `essay/` is in its top three, the idea
loses its best case. If one is, run the drafts of the other known misses. One call.

### Candidate 3 · Occasion lines

**What it is.** Each file worth finding gets one line at the top: when it is wanted, in the words someone would use then, not the
words of its conclusion. For the essay, something like "for when he asks what the pattern is, or what carries over between
sessions". The index is built from these lines. Seats never see them, so this is not a pointer in a list.

**Mechanism.** Encoding specificity from the writing side: store the item with its future cue.

**Evidence.** Removing tag-based query enhancement was SwiftMem's costliest ablation for accuracy (84.5% to 79.7%) [read]. In the
pilot the cards, which carry one-line descriptions, were found, and the essay, indexed by its title and one heading, was not. That
is an observation and not a test. Encoding specificity itself is well established in people. [summary]

**The five requirements.** 1: not alone; it feeds candidates 1 and 2. 2: no dependency. 3: one line per file, written once. A
model can draft them in a batch. 4: a tighter index is cheaper on every call. 5: yes.

**Cost and delay.** One batch pass over about 524 files; nothing per message.

**What would show it does not work.** Hits do not rise on the same messages, or quiet messages stop being clean because broad lines
match everything.

**Smallest test.** Someone who has not seen the 13 pilot messages writes lines for the files. Rerun the pilot unchanged on Haiku
against its own score of 3 (or 4) of 8 and 4 of 5 quiet. If Haiku reaches Sonnet's 6 of 8, the cheap model is enough.

### Order

Candidate 2's one-call test, then candidate 3's rerun, then candidate 1's exam B. Exam B decides whether any of them is worth
building. If found lines do not change replies there, 1 and 2 both fall, and the wall is composition, not reach.

---

## 9 · Could not verify

- **Content against instruction, isolated:** no study found after two searches aimed at it. Absence from my searches is not absence
  from the literature.
- **The originals** of Tulving and Pearlstone 1966, Tulving and Thomson 1973, Standing 1973, Wegner 1987, Wegner, Erber and Raymond
  1991, Lewis 2003 and Lewis et al. 2007. The Standing and Wegner PDFs refused the download. I have no numbers from the 1991 paper.
- **Kawamoto's 75% against 0%** came from a search result's reading of the paper's Table 5. I read only the abstract.
- **The two sign-in studies** (§4) are cited through a 2016 paper. The 2024 ethnography on checklists as ritual turned up in a search
  and is not used above.
- **Wallace et al. 2024:** search account only.
- **Rupert, Adams and Aizawa, Sterelny, Michaelian:** not opened. Sterelny and Michaelian did not turn up at all.
- **Prospective memory in people since August:** I read a 2022 review of offloading intentions (PMC9971128; forgetting about 45%
  unaided, about 5% with reminders). It concerns setting reminders, not failing to check a store. I found nothing newer that changes
  the August section.
- **Whether a draft is already on his screen when a Stop hook continues the turn** in the room's app. I assumed it is.
- **Whether the 12-22 map's text can be pulled out** for candidate 2's test. I did not open the transcript.
- **Finder delay per call**, and whether the index stays cached between his messages. If he writes less often than the cache
  lifetime, each call pays the cold price.

## 10 · Sources

Room files: `exo_memory/research/the_retrieval_problem_outside.md`; `exo_memory/loop/plan_retrieval_next_2026-09-26.md`;
`exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md`; `exo_memory/loop/scan_D745_2026-12-20.md`;
`exo_memory/loop/map_restart_batch_2026-12-19-D.md`; `exo_memory/loop/map_suite_speed_2026-12-21-D.md`;
`exo_memory/librarian/2026-12-18.md`; `exo_memory/third_place/SPINE_diversity_to_retrieval_2026-09-16.md`;
`exo_memory/third_place/2026-09-15.md`; `exo_memory/third_place/QUANTIZE_the_room_2026-09-21.md`;
`exo_memory/third_place/core_dropped_2026-12-21.md`; `consonance/hooks/reply-slot.js`; `consonance/tools/haiku-reader.js`;
this folder's `PILOT_prereg.md` and `PILOT_result.md`.

Opened (full text downloaded and searched, not read end to end, unless marked):

- Clark and Chalmers 1998, The Extended Mind: https://home.cs.colorado.edu/~mozer/Teaching/syllabi/3702/readings/ClarkChalmers1998.pdf
- Smart, Extended Cognition and the Internet: https://pmc.ncbi.nlm.nih.gov/articles/PMC6961510/
- Recallable but not recognizable: https://pmc.ncbi.nlm.nih.gov/articles/PMC7994187/
- Schacter and Addis 2007: https://pmc.ncbi.nlm.nih.gov/articles/PMC2429996/
- Reconsolidation, an unsuccessful replication: https://pmc.ncbi.nlm.nih.gov/articles/PMC8831535/
- Offloading intentions, review: https://pmc.ncbi.nlm.nih.gov/articles/PMC9971128/
- Argote and Ren 2012: https://carlsonschool-d8.prd.umn.edu/sites/carlsonschool.umn.edu/files/2018-10/ArgoteRen-JMS-TransactiveMemory-2012.pdf
- Transactive memory in human and GenAI work (abstract and opening): https://arxiv.org/abs/2610.28343
- Degani and Wiener, flight-deck checklists: https://ntrs.nasa.gov/citations/19910017830
- Dismukes and Berman 2010: https://ntrs.nasa.gov/citations/20110011145
- Urbach et al. 2014 (abstract): https://pubmed.ncbi.nlm.nih.gov/24620866/
- Checklist completion against practice, 2016: https://link.springer.com/article/10.1186/s13037-015-0090-5
- Ancker et al. 2017 (abstract): https://pmc.ncbi.nlm.nih.gov/articles/PMC5387195/
- Kawamoto et al. 2005 (abstract): https://pmc.ncbi.nlm.nih.gov/articles/PMC555881/
- FLARE: https://arxiv.org/abs/2305.06983
- Remember When It Matters: https://arxiv.org/abs/2607.08716
- MemCog: https://arxiv.org/abs/2605.28046
- To Call or Not to Call: https://arxiv.org/abs/2605.00737
- SwiftMem (Tencent, plain-text tools): https://arxiv.org/abs/2612.15525
- NapMem: https://arxiv.org/abs/2607.05794
- MERIT, When Does Memory Help: https://arxiv.org/abs/2609.05441
- UtilMem: https://arxiv.org/abs/2608.30508
- Retrieval against utilization: https://arxiv.org/abs/2603.02473
- Context files on real repositories: https://arxiv.org/abs/2602.11988
- OpenDev: https://arxiv.org/abs/2603.05344
- Cross-Context Review (abstract and opening): https://arxiv.org/abs/2603.12123
- The Self-Correction Illusion: https://arxiv.org/abs/2606.05976
- Vercel, AGENTS.md against skills: https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals
- Claude Code hooks: https://code.claude.com/docs/en/hooks
- Claude prices: https://platform.claude.com/docs/en/about-claude/pricing

Seen through search results only:

- Tulving and Pearlstone 1966: https://ocf.berkeley.edu/~jfkihlstrom/MemoryWeb/retrieval/retrieval_supp.htm
- Tulving and Thomson 1973: https://en.wikipedia.org/wiki/Recognition_failure_of_recallable_words
- Standing 1973: https://www.sas.upenn.edu/psych/rust-lab/publications/standing%5F73.pdf ; the 1979 study: https://journals.sagepub.com/doi/full/10.2466/pms.1979.49.2.619
- Lewis et al. 2007: https://ideas.repec.org/a/eee/jobhdp/v103y2007i2p159-178.html
- Wegner's directories: https://en.wikipedia.org/wiki/Transactive_memory
- Checklist as ritual: https://psnet.ahrq.gov/issue/ritualisation-surgical-safety-checklist-and-its-decoupling-patient-safety-goals
- Kawamoto Table 5: https://pmc.ncbi.nlm.nih.gov/articles/PMC555881/table/tbl5
- Instruction hierarchy: https://arxiv.org/abs/2404.13208
- Rupert's argument in outline: https://spot.colorado.edu/~rupertr/Challenges_Clarification.htm
- Adams and Aizawa: https://philarchive.org/archive/ADACS
