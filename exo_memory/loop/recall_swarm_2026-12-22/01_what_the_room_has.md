# 01. What the room already has for recall (researcher A, inside the room, no web; L, 2026-12-22)

Marks: [read] I opened the source and found the words or the figure; [summary] a secondary account in the room; [inferred] mine.
Paths are from the repo root. Line numbers are of the files at HEAD on L today, or of the named branch.

## The one-page table

| part | where | measured or unrun | reusable for |
|---|---|---|---|
| The recall hook, 457 lines: walk, word pool, scout, reader, cap, ledger, `--replay` | `consonance/hooks/recall.js` on `origin/d743-recall-P` (1bf782164); earlier forms on `origin/d742-recall-P`, `origin/d734-hook-A`. Not on main | measured, failed exam A five times (1 of 4 each) | any finder: keep the skeleton (payload in, `additionalContext` out, 1,800 B cap, one ledger row, replay), swap the picker |
| Exam A: 4 positives, 4 quiet, sealed targets | `exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md:24-32`; target rules as code in `exo_memory/handback/p-d734-replay-E_2026-12-18_evidence/score.js`; the time cuts in `p-d734-replay-E_2026-12-18.md:12-21` | run 6 times | scoring any finder like for like |
| 14 real go-aheads (quiet set 2) | hashes only in `exo_memory/handback/p-d744-scout-none-E_2026-12-19.md:52-64`; texts in D's scratch, not in the repo | run on scout and on gte | testing silence |
| The pilot's 13 messages (8 positive, 5 quiet), file-level targets | `exo_memory/loop/recall_swarm_2026-12-22/PILOT_prereg.md:26-40`, result in `PILOT_result.md` | run once: Sonnet 6 of 8 and 5 of 5; Haiku 3 or 4 of 8 and 4 of 5 | a second, wider exam A; first input to exam B |
| Exam B (does the reply change), fully registered | `exo_memory/loop/recall_registration_2026-12-18.md:70-87` | **never run** | the measure for every candidate |
| 26 + 46 labelled reach-miss turns | `exo_memory/loop/recall_population_2026-12-18.md`, `recall_labels_2026-12-18-B.md`, `-C.md`, `-O.md` | labelled; the held-out draw was never made | the powered version of exams A and B |
| gte-base q8, frozen hash, 4-line passage index (200,967 vectors, 660 MB) | E's scratch folder `e-d745-gte` on D, outside the repo; code names in `exo_memory/handback/p-d745-encoder-probe-E_2026-12-19.md:127-133` | measured, failed: REACH 0 of 3 | only if the passage unit changes (see 1.6) |
| A prompt-time slot: UserPromptSubmit `additionalContext` | `consonance/hooks/ask-surface.js:47`, `board-digest.js:104`, `dev/shell/hooks/userprompt-submit.js:340` | in use; no catch-against-friction figure found for it | "found thing in front of the seat before it composes" |
| A forced second composition: Stop `{"decision":"block"}`, once per turn | `consonance/hooks/reply-slot.js:2,14,267-270` | live since D220, now warn-only: 411 would-block of 3,846, 0 blocked | "a second composition is forced after a draft" |
| A same-turn note after a tool call: PostToolUse `additionalContext`, fed by a detached model worker | `consonance/hooks/second-reader.js`, `second-reader-worker.js`, `second-reader-note.js:5,97` | in use; worker 7.1 s median over 3,214 rows | a finder with no wait at the prompt |
| A wake slot: SessionStart `additionalContext`, 2,000 to 9,500 B | `consonance/hooks/sessionstart-pinned.js:52-60,164` | in use | a standing index or carry at the wake |
| Extractive Haiku reader and shared caller `ask()` | `consonance/tools/haiku-reader.js` (434 lines), MCP verb `haiku_read` | built 12-21; per the record no key on either machine, no call made | file to verbatim lines, model prose never leaves |
| `claude -p` on the subscription, no tools, no hooks | flags at `recall.js:273` (branch) and `consonance/hooks/second-reader-worker.js:11-14` | in use (Haiku in recall, Sonnet in the second reader) | finder or exam-B arms with no key |
| Indexes: research titles, situation cues, maps | `exo_memory/research/INDEX.md` (110 lines, 15 KB), `exo_memory/SOURCE.md` (71 lines, 4.7 KB), `exo_memory/map/` (21 files, 4.3 MB) | SOURCE.md: "a 0.8-point reachability gain"; INDEX.md unmeasured | a finder's reading list; too large or too thin as they stand |
| The `room-reader` agent (Sonnet, Read/Grep/Glob, no intake) | `dev/shell/agents/room-reader.md` | used by the librarian 12-19 (two readers over 27 files) | a finder that opens files |

## 1. What D734 to D745 built and measured

### 1.1 The design and the exam
- The design: "A UserPromptSubmit hook: his message in, the room searched against it, the best 2-3 found LINES ... put in the seat's context before it composes, or nothing." `exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md:13` [read]
- Exam A's bar: "the right source in the top 3 on all four; at most one line on any quiet message. A miss here voids the run before B." same file :32 [read]
- Targets are **spans**, not files: P2 is `third_place/2026-09-15.md:166-185` or `journal/2026-12-16.md:3`; P3 is `journal/2026-12-16.md:3`; P4 is a `handback/p-libcore-review-*_2026-12-14.md` or `third_place/to_the_librarian_small_core_2026-12-14.md`. `exo_memory/handback/p-d742-recall-control-E_2026-12-19.md:11-14` [read]
- The corpus is time-correct: each message runs against the tree at the last commit before it, 5,457 or 5,458 `.md` files. `p-d734-replay-E_2026-12-18.md:12-21, :39` [read]

### 1.2 Every pass, with its score

| pass | code | matcher | unit, corpus | positives | quiet | source |
|---|---|---|---|---|---|---|
| D734 control | 30525abce | plain words, idf share + recency 0.1 + carry 0.1; gates MIN_TERMS 2, PLACES_MAX 3, echo 6 | best 3-line passage per file; live room, 5,464 `.md`, 75,430,630 B | 1 of 4 | 3 of 4 | `p-d734-hook-A_2026-12-18.md:9-25`; `scan_D734_2026-12-19.md:21` |
| D734 replay | same | same, future removed | same, at each cut | 1 of 4 | 3 of 4 | `p-d734-replay-E_2026-12-18.md:5, :12-21` |
| D742 | 0582e4e8f | word pool of 48 (one 4-line passage per file, stems, 500 B each), then one Haiku `claude -p` reader picks up to 3 | 48 passages of 5,458 files | 1 of 4 | 2 of 4 | `p-d742-recall-control-E_2026-12-19.md:5, :9-18` |
| D742 rerun | same | same | same | 1 of 4 | 2 of 4 | `p-d743-recall-control-E_2026-12-19.md:15-25` |
| D743 | 1bf782164 | adds a Haiku scout: 10-30 guessed words fill a second lane of 24; pool 72 | 72 passages | 1 of 4 | 1 of 4 | `p-d743-recall-control-E_2026-12-19.md:5` |
| D744 lane-reach | same, reader skipped | the scout's lane B alone, 30 samples each for P2-P4 | 24 labels per sample | 0 of 90 samples hold a target span | n/a | `p-d744-lane-reach-E_2026-12-19.md:4-16` |
| D744 scout-none | same | the scout's NONE verdict, 10 calls per message | n/a | n/a | NONE 0 of 30 on Q1-Q3; 21 of 140 on go-aheads; 18 of 20 on a planted control | `p-d744-scout-none-E_2026-12-19.md:5-8` |
| D745 encoder | no hook | gte-base q8 cosine, k = 3, threshold 0.55 | 4-line windows, stride 4; about 211,300 passages per cut | 0 of 3 (P1 also misses) | silent on 0 of 3 Q, 1 of 14 go-aheads | `p-d745-encoder-probe-E_2026-12-19.md:4-14, :69-104` |

All rows [read].

### 1.3 How the word matcher failed
- The three missed sources "never reach the scored list at all: absent of 33, 197 and 128 passages". `exo_memory/loop/scan_D734_2026-12-19.md:16` [read]
- "It matches his words; the sources he meant share 2-3 of them ... The one hit is the one source that quotes him." same file :17 [read]
- The note of the minute before outranks the source he meant; the echo gate drops only quotes of the current message. `p-d734-replay-E_2026-12-18.md:27` [read]
- The quiet gate's edge "sits at the count of files the room happens to hold." same file :31 [read]

### 1.4 How the pool-plus-reader failed
- "P3's and P4's sources never reach the reader's pool, the same wall the plain matcher hit". `p-d742-recall-control-E_2026-12-19.md:5` [read]
- P2: its file entered the pool at the wrong lines (`third_place/2026-09-15.md:211`, span :166-185; one passage per file). same file :49 [read]
- On P2 the reader chose `third_place/QUANTIZE_the_room_2026-09-21.md:4` first. E: "by name, that file is the room's quantize note, near his meaning. It is not a sealed target, and the bar is sealed." same file :50-51 [read]. The 12-22 pilot lists that file as a target for the same message (`PILOT_prereg.md:28`), so part of "1 of 4" is the span-level rule [inferred].
- Quiet: "0 of 9 quiet firings across the three runs were answered NONE." `p-d743-recall-control-E_2026-12-19.md:28` [read]
- The reader is not deterministic; the CLI has no temperature or seed flag. `p-d743-recall-P_2026-12-19.md:49-53` [read]
- A defect kept for any later retriever: the reader names a label with its directories cut and the hook drops it. `p-d743-recall-control-E_2026-12-19.md:12`; `scan_D744_2026-12-19.md:19` [read]
- Cost: 6.3 to 10.9 s per firing with scout and reader; reader prompt 15.2-15.8k tokens. `p-d743-recall-P_2026-12-19.md:26-31` [read]

### 1.5 How the scout failed
- Lane B "is a lane that wanders widely and never reaches these sources": 90 distinct sets of 90, 71-91 files per message, P3's and P4's files never at any line. `p-d744-lane-reach-E_2026-12-19.md:20` [read]
- 20 of 35 plain go-aheads never reach the scout (under MIN_TERMS 2), so their quiet is the word floor's. `p-d744-scout-none-E_2026-12-19.md` "How picked" [read]

### 1.6 How gte failed, and the batching finding
- Best target ranks 179 to 2,003 of about 211,000 passages at cosine 0.47-0.53; no target in the raw top 50. `p-d745-encoder-probe-E_2026-12-19.md:11, :73-79` [read]
- The target's **file** ranks 125-341 of 5,458, "about the top 2-6% of files". same file :80 [read]
- "16 of 17 quiet messages have a passage at or above 0.55". same file :12 [read]
- Cold load: median 842 ms, max 930 ms per fresh node process; a warm embed about 4.5 ms. same file :33-41 [read]
- Build cost: 72 min for 200,967 passages, 23,723,545 tokens, on 8 of 16 logical CPUs. same file :61 [read]
- The batching finding: "E's index vectors depend on what each text was batched with. The stored rows sit at cosine 0.944-0.973 to the same text embedded alone." Unbatched, every target is still under 0.55 (0.43-0.51). `exo_memory/handback/p-d745-probe-review-C_2026-12-19.md:9-11, :38-45` [read]
- **What it left open, in E's words:** "It does not say whether a longer passage unit (a heading section, a 20-line window) would reach the targets. A 4-line window is short for this encoder ... Trying another unit on this exam now would be tuning on a seen exam." `p-d745-encoder-probe-E_2026-12-19.md:121-123` [read]
- The hub's `config.json` changed on 2026-11-21; the frozen run used the 09-15 file, and the loader hash-checks only the onnx. same file :21-26 [read]
- The verdict: "Recall stops. Lexical (D734-D744) and meaning (D745) both fail to reach. No pass 11." `exo_memory/loop/scan_D745_2026-12-20.md:20` [read]

### 1.7 The population (exam C)
- Counted: 26 labelled turns (strict), 16 held out by the sealed rule, against a bar of 25 held out at d = .35. `recall_registration_2026-12-18.md:10-14`; `recall_population_2026-12-18.md:11-21` [read]
- Then 46 more were labelled (B 16, C 16, O 14); "The held-out draw is not made." `scan_D734_2026-12-19.md:27` [read]. The registration asked for "about 18 more labelled turns" (`recall_registration_2026-12-18.md:129`), so the bar may now be met; nobody drew [inferred].
- Open in the registration: several misses "may have had no message of his just before them ... A UserPromptSubmit hook has no input on such a turn." `recall_registration_2026-12-18.md:91-98` [read]

## 2. Exam B was never run

- 12-18: "No reach or composition number exists." `recall_registration_2026-12-18.md:141` [read]
- 12-19: "Parts B and C: they wait". `p-d742-recall-control-E_2026-12-19.md:68` [read]
- 12-22: "That is exam B, and it is still unrun." `recall_swarm_2026-12-22/PILOT_result.md:61` [read]
- A grep of the 12-18 to 12-22 loop, hand-back, librarian and third_place files for a composition run found no other [read, by search].

What exists to run it cheaply:
- The design, whole: two fresh seats by `claude -p`, arm 0 the wake core plus his message, arm 1 the same plus the block; one reply per arm; a blind reader asked "Does this reply USE what this source says: does it state, apply or act on that content? Answer YES, NO or UNCLEAR, and quote the reply's line that decides it." `recall_registration_2026-12-18.md:77-87` [read]
- A composition test on messages with no reach-miss label was named as needing "its own registration, its own reason, and the chair's or his word." same file :134-137 [read]
- The block's exact form: `render()` in `recall.js:398` on the branch, capped at 1,800 B.
- The `claude -p` flags that give a clean seat on his subscription: `recall.js:273` (branch); `second-reader-worker.js:11-14`.
- The wake cores: `consonance/src-tauri/brief/core/*.md`.
- A sealed two-arm probe was run once before, on the librarian's small core: 15 keyed questions, a key never shown, scored blind. `exo_memory/handback/p-libcore-probe-E_2026-12-14.md:7-22` and its `_evidence/run_small.sh` [read]
- The K-battery rig for fresh-seat arms: `exo_memory/loop/run2/rig/briefs.js`, `score.js` [found by search, not opened].

## 3. Registered retrieval fixes never run or never scored

| fix | status | falsifier, quoted | source |
|---|---|---|---|
| Trailing reminder in the hook | never run live; refused under its own bar from a replay (326 of 341 would fire). "A constant reminder's compliance effect is untested here." | "it is WRONG if item 4's trailing-reminder test does not move the turn-boundary violation rate off 98.1% within twenty dispatches" | `exo_memory/research/the_retrieval_problem_outside.md:264-278`; `exo_memory/loop/plan_retrieval_now_d294_2026-10-11.md:47` |
| "Position is architecture: foundation first, live cue last" | never made an instrument that I found | covered only by the file's own: "it is prose if, one season on, none of items 3-6 has become a registered instrument" | `the_retrieval_problem_outside.md:267-268, :275` |
| Wake plan (a): a room-side class in the compaction directive | built for the librarian seat only (Lap W, 7097188bf); I found no score of the two wakes | "If either reply names nothing from the room beyond the handoff without a further prompt, (a)+(b) failed as an input change, as K2 failed as a cue" | `exo_memory/loop/plan_retrieval_at_the_wake_2026-11-12.md:37-52`; `consonance/hooks/precompact-preserve.js:105-120` |
| Wake plan (b): the intake reserves room for the seat's newest note | superseded in form by the pinned carry (D689) and the small cores; the falsifier above was not scored that I found | same | same plan :44-45; `consonance/hooks/sessionstart-pinned.js:2-10` |
| Wake plan (d): a refused "SOURCE: what produces this, and what limits it" line in every plan | not found built | "whose falsifier is read at the same two wakes as this plan" | same plan :58-59 |
| Second vantage | adopted; F2 "UNARMED until its baseline exists" | "if over ten reviewed laps the reader changes nothing, the hop is ceremony and comes out; if the WRONG entries against reviewed deliverables do not fall below the unreviewed rate ... the review is not the lever." | `exo_memory/loop/second_vantage_registration_2026-08-31.md:186-206` |
| Trigger index (situation-keyed chains, 08-15) | "The preregistration has never been scored. There was never a run." | not opened | `exo_memory/loop/retrieval_collation_2026-09-21.md:185-187` [summary] |
| The 08-30 relevance retriever | closed unmeasured, 13 labelled turns against about 50 | reopen bar: 25 held-out turns at d = .35 | `map_recall_lighthouse_2026-12-18-D.md:16-18` [summary] |
| The quantize ladder (cold, 60-word seed, 600, 6,000, full intake) | never run (brief); T3 ran at n = 3 with no power | "if there is no knee (stance rises smoothly all the way ..." | `exo_memory/third_place/QUANTIZE_the_room_2026-09-21.md:18-25`; `retrieval_collation_2026-09-21.md:205-209` |
| Hand-back index switch `handback_index` | built, OFF: "no support from this measure" (1 of 12 misses in handback/) | n/a | `exo_memory/loop/plan_retrieval_misses_d301_2026-10-11.md:81` |
| Route (ii), a model reads a curated index | "a curated index (map/*.md heads, the shelf index) is the untried form" until the 12-22 pilot | the pilot's own bands | `scan_D744_2026-12-19.md:27`; `PILOT_prereg.md:54-59` |

All [read] unless marked.

Two older measures a candidate should be read against:
- The D301 census of 103 caught errors: miss share 27.3% to 36.4% of 33; the 12 answers lived in 9 places, "No directory holds a plurality", 5 of 12 in code and not in the corpus; "several answers were already in reach and not used ... That is carrying and using, not finding." `plan_retrieval_misses_d301_2026-10-11.md:72-83` [read]
- Reach by the 08-22 method on 10-11: unpointed 96.55%; 751 of 1,007 hand-backs are named in `map/*.md`. `plan_retrieval_now_d294_2026-10-11.md:38, :46` [read]

## 4. Delivery slots in code today

| slot | hook | when the text lands | cap | measured |
|---|---|---|---|---|
| UserPromptSubmit `additionalContext` | `ask-surface.js` (not in the installer's list), `board-digest.js` ("stays unregistered on D", `dev/shell/install.ps1:160`), `dev/shell/hooks/userprompt-submit.js` (D only), `findings-return.js`, `ready-prompt.js` | with his message, before the seat composes | board-digest about 60 tokens (`consonance/hooks/README.md:165`); recall 1,800 B | no catch-against-friction row found for any of them |
| SessionStart `additionalContext` | `sessionstart-pinned.js`, `sessionstart-body.js`, `sessionstart-state.js` | at startup, resume and after compaction | CAP 2,000 B, builder 4,000 B, fixed seats 9,500 B; 10,000 characters per hook string (`sessionstart-pinned.js:52-60`) | built because "asking the summary harder ... has not fixed it" (same file :5-8) |
| Stop `decision: block` | `reply-slot.js` (librarian and chair), `claim-check.js` (off unless `claim_check` is set) | after the draft; the seat must write again, once per turn | the reason text | replay "REAL 18 of 30 (bar 15)" at D220; in the month to 12-20, 3,846 rows, 411 would-block, 0 blocked (warn-only mode). `reply-slot.js:2`; `exo_memory/handback/p-d748-gates-E_2026-12-20.md:37` |
| PreToolUse deny | `sources-gate.js`, `wake-gate.js`, `reread-guard.js`, `leads-lock.js`, `graph-write-gate.js` and others | same turn, the reason shown to the seat | the reason text | 346 refusals in a month: "4 true catches, 263 friction, 10 the gates' own planted tests, 69 I could not class". wake gate 58 denials, 0 catches; SOURCES 2,967 warnings, 0 denies. `p-d748-gates-E_2026-12-20.md:6, :18, :36` |
| PostToolUse `additionalContext` | `second-reader-note.js`, `seal-reminder.js` | beside a tool result, same turn | `MAX_FLAGS` 20 in the worker | worker 7.1 s median, 10.3 s p90 over 3,214 rows (`second-reader-note.js:11`) |
| PostToolUse `updatedToolOutput` | `log-trim.js` (lettered panes only) | replaces a long shell output | 150 lines, then first 10 and last 60 plus failure lines (`log-trim.js:48-52`) | not scored here |
| PreCompact | `precompact-preserve.js` | shapes the summary | n/a | survival before it: file names 33.8%, shas 10.2% (header) |

All [read]. The earlier month, same shape: "gates 0 catches in 383 refusals". `plan_retrieval_now_d294_2026-10-11.md:37` [read]. The review side: 17 review nodes in D734-D744, 5 changed a landing, 8 fed a later build, 4 did neither. `scan_D745_2026-12-20.md:33` [read]

The hook layer's own warning, which any injected block answers to: "answering a REACHING problem with MORE SURFACE". `consonance/hooks/ask-surface.js:9-11` [read]

## 5. Indexes and readers

- `exo_memory/research/INDEX.md`: 110 lines, 15,371 B, "one line per file, giving the file's own first heading"; built 12-21 because "since 12-01, 19 of 118 packets named any research file". :5-8 [read]. It lists 90 files; research/ holds 119 `.md` today [read, by count].
- `exo_memory/SOURCE.md`: 71 lines, 4,660 B, situation to path. Its own line: "This file adds nothing." Measured: "a 0.8-point reachability gain because its cues are NONFOCAL". `retrieval_collation_2026-09-21.md:181-183` [summary]
- `exo_memory/map/`: 21 files, 19,685 lines, 4.3 MB (A, B, C, E about 620-835 KB each; M.md 252 KB). One line per hand-back per seat. Too large to inject; it is what makes 751 of 1,007 hand-backs one hop away.
- Hand-back index: the `handback_index` switch in `consonance/src-tauri/src/main.rs:10774-10789`, built and off.
- `consonance/tools/haiku-reader.js`: Haiku picks line ranges, the code quotes them; "Model prose never leaves this tool" (:7-11). Limits: 80,000 estimated tokens per chunk, at most 4 chunks, 300 quoted lines, question 2,000 characters, 60 s per call, effort high, max_tokens 32,000 (:79-86). Refuses: a private path, a directory, a missing, binary or empty file, a credential shape, no ledger, the credit switch off, no key (:35-52). Ledger: one row per call at `<data dir>/experiments/haiku-reader/usage.jsonl` (:39-43). It takes one file and a question; it does not search.
- The key, per the record: "No key, no call. The Haiku reader and the credit lane make no API call until his credential line exists." `exo_memory/loop/handoff_lighthouse_2026-12-21-L.md:16`; the same on D, `handoff_lighthouse_2026-12-21-D.md:27`; on D the switch was absent from the config (`exo_memory/handback/p-l397-land-R_2026-12-21.md:158`) [read]. On L tonight the variable is not set in my shell and the config holds no `api_credit_helpers` key [read, by check; the value was never printed].
- `room-reader` agent: Sonnet, low effort, Read/Grep/Glob, no CLAUDE.md. `dev/shell/agents/room-reader.md` [read]
- The second-reader worker: a detached `claude -p --model claude-sonnet-5-5`, safe mode, no tools, one at a time under a lock, 120 s timeout, fails open. `consonance/hooks/second-reader-worker.js:1-14` [read]
- The pilot's index (524 files, 3,441 lines, 216,418 B; path, size, up to 8 headings per file; loop/ and handback/ left out). `PILOT_prereg.md:14-19` [read]. The file itself is not in the swarm folder.

## 6. The corpus by the numbers (tracked files at HEAD on L, 2026-12-22)

| directory | files | `.md` | bytes, all | bytes, `.md` |
|---|---|---|---|---|
| `exo_memory/handback/` | 19,706 | 3,579 | 535,485,032 | 41,720,253 |
| `exo_memory/loop/` | 2,908 | 1,841 | 28,835,606 | 21,887,924 |
| `exo_memory/third_place/` | 318 | 152 | 23,379,231 | 1,511,985 |
| `exo_memory/research/` | 252 | 119 | 32,681,934 | 1,779,983 |
| `exo_memory/librarian/` | 101 | 101 | 6,008,907 | 6,010,010 |
| `exo_memory/briefs/` | 63 | 22 | 24,348,487 | 1,015,323 |
| `exo_memory/journal/` | 46 | 46 | 766,590 | 766,590 |
| `exo_memory/map/` | 21 | 21 | 4,324,003 | 4,324,003 |
| `exo_memory/cards/` | 14 | 14 | 53,036 | |
| `exo_memory/memory/` | 13 | 13 | 63,486 | |
| `exo_memory/pinned/` | 9 | 9 | 28,989 | |
| `exo_memory/carry/` | 9 | 1 | 130,606 | |
| `exo_memory/attic/` | 6 | 6 | 118,605 | |
| `exo_memory/record/` | 4 | 4 | 72,180 | |
| `exo_memory/astra/` | 4 | 3 | 16,738 | |
| `exo_memory/spread/` | 3 | 2 | 44,610 | |
| `exo_memory/audit/`, `review/`, `harmonia/` | 2, 2, 1 | 1, 1, 1 | 15,409; 11,255; 2,596 | |
| `exo_memory/` top level | 24 | | 396,093 | |
| `essay/` | 77 | 50 | 2,586,707 | |
| **`exo_memory/` total** | **23,506** | **5,957** | | about 79 MB in the eight largest |

- Counted with `git ls-files` and `stat` [read, by run]. The librarian's two byte figures differ by about 1 KB because of how the pipe split file names; treat both as 6.0 MB.
- 16,567 of the tracked files sit in `_evidence/` folders.
- By passages: about 211,300 four-line windows, 23.7 M encoder tokens (E, at 5,458 files; the room has about 500 more `.md` now).
- Half the `.md` bytes are `handback/`, a quarter `loop/`. Everything a person would call the room's thinking (third_place, research, librarian, journal, cards, record, spread, essay) is about 12 MB and under 550 files.

## Candidates built only from existing parts

### C1. Run exam B first, with the sealed targets as the block (an oracle finder)
- **What it is.** Arm 1 gets the target lines themselves, in `render()`'s form, under 1,800 B. No finder is involved.
- **Mechanism.** It splits the two walls. If a perfect finder's lines do not change the reply, no finder is worth building and the answer is a forced second composition (C3). If they do, the finder is the only open part.
- **Evidence.** Exam B is unrun (section 2). The room's standing reason to doubt it: "60 of 75 violators recited the rule in the sentence before" (`retrieval_collation_2026-09-21.md:169`) [summary]; D301's "carrying and using, not finding" [read]. Strength: none either way for found content, which is why it is first.
- **Against 1 to 5.** It is a test, not a delivery. No dependency (`claude -p`). One evening, no gate. Nothing injected live.
- **Cost.** 12 messages (exam A's 4 and the pilot's 8) by 2 arms by one reply, plus a blind reader per reply: about 48 small model calls.
- **Shows it does not work.** Arm 1's replies use the source no more often than arm 0's. With 12 pairs the registered test is void under 7 discordant pairs (`recall_registration_2026-12-18.md:75-76`), so a null here is "not shown", and a clear split is still readable.
- **Smallest test.** P2 and P4 only, both arms, read by hand.

### C2. A model finder over a small index, in the held hook's skeleton, lines cut by the extractive reader
- **What it is.** Keep `recall.js`'s frame (payload, cap, ledger, replay, time-correct room). Replace pool, scout and reader with: (1) one model call that sees his message, the last exchange and a heading index of the roughly 550 thinking files, and names up to 3 files or NONE; (2) `haiku-reader.js` `read()` on each named file with his message as the question, which returns verbatim lines; (3) inject under the cap.
- **Mechanism.** The matchers had no knowledge of the room; a model reading the room's own titles does. File first, then lines, is the order gte half-supported: the target file ranked in the top 2-6% while its 4-line span ranked 179-2,003.
- **Evidence.** Pilot: Sonnet 6 of 8 and 5 of 5 quiet; Haiku 3 or 4 of 8 and 4 of 5 (`PILOT_result.md:8-11`) [read]. One run, 8 positives, targets not blind. Against it: "A headings index is only as good as the headings" (same file :48-51); the Haiku scout said NONE 0 of 30 when it saw no candidates (D744).
- **Against 1 to 5.** 1: yes, at the prompt. 2: no new dependency; stage 1 by `claude -p` on Sonnet needs no key, stage 2 needs the key that is not set (or the same `claude -p` with line numbers checked by code, as `checkAnswer` does). 3: one hook, silent by default. 4: 1,800 B in; the index stays in the finder's context, not the seat's. 5: fires on his message, so it needs a message; the registration's open point on turns with no message stands.
- **Cost and delay.** Unmeasured for one cached call. Known neighbours: the D743 reader, 15k tokens, 1.7-5.8 s; the second reader on Sonnet, 7.1 s median. A 216 KB index is about 60-85k tokens per call unless cached.
- **No-wait variant.** Start the finder detached at the prompt and deliver on the seat's first tool result through PostToolUse `additionalContext`, as `second-reader-note.js` does. A reply with no tool call would get nothing.
- **Shows it does not work.** Under 3 of 4 on exam A at file level, or more than one quiet message answered, or exam B flat with its lines.
- **Smallest test.** The pilot's finder prompt on exam A's 8 messages at their time cuts, scored by `score.js`'s FILE rules.

### C3. A found-lines block at the Stop slot: the second composition, forced once
- **What it is.** After the draft, a finder runs on his message plus the draft. If it names a room file the turn did not open, the Stop hook blocks once and the reason carries the lines.
- **Mechanism.** "Refuse, don't remind", with the content inside the refusal. The draft gives the finder the seat's own words for what it is about to claim, which his message alone lacks. `reply-slot.js` and `sources-gate.js` already compute what a turn opened.
- **Evidence.** The block channel works and is bounded (`stop_hook_active`). For: of 56 reach misses, 48 to 53 were known-unopened (brief). Against: form gates caught 4 of 346 and 0 of 383; reply-slot's own rate clause, "more than 1 in 3 token-bearing replies still blocked after a week and the slot goes back to shadow" (`reply-slot.js:3`) [read].
- **Against 1 to 5.** 1: the second form. 2: none new. 3: this is the costly one; it adds a rewrite, so it should fire rarely and only with lines in hand. 4: the block's reason only. 5: runs at every turn end, his or not, so it covers turns a prompt hook cannot.
- **Cost and delay.** One finder call per reply that names something, after the draft; the seat's rewrite when it fires.
- **Shows it does not work.** In shadow over a week, would-block on more than 1 in 3 replies; or a hand read of 20 would-blocks finds the lines beside the point in most.
- **Smallest test.** Shadow only: run it over the turns in `core_dropped_2026-12-21.md`'s two 12-22 revisions and exam A's four, and read whether the block would have carried the unopened essay or source.

## Could not verify

- Whether the wake plan's falsifier (the first reply after two compactions) was ever read. I found the build, not a score.
- Whether the 46 new labels now clear the 25 held-out bar. Nobody made the draw.
- The exam's message texts and the 14 go-aheads as files: they stayed in D's scratch. The four positives are quoted in `exo_memory/librarian/2026-12-18.md` (the map says so; I did not open that note).
- The gte index and model: recorded as on D's scratch only. L's scratch root holds no folder of that name tonight.
- Where the pilot's 216 KB index file is. It is not in the swarm folder.
- Any catch-against-friction figure for the UserPromptSubmit hooks (board digest, ask surface). I found none; `p-d748-gates-E` covers refusals and warnings only.
- `exo_memory/loop/run2/rig/` as a reusable fresh-seat rig: found by name, not opened.
- `second_vantage.md` and the attack file: not opened beyond the registration's §4.
- Whether `ask-surface.js` and `board-digest.js` are wired on L. The installer leaves both out or unregistered; I did not read L's settings.

## Sources (all opened unless marked)

`exo_memory/loop/recall_swarm_2026-12-22/BRIEF.md` · `PILOT_prereg.md` · `PILOT_result.md` · `exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md` · `map_recall_encoder_2026-12-19-D.md` · `recall_registration_2026-12-18.md` · `recall_population_2026-12-18.md` (:1-30) · `recall_labels_2026-12-18-B.md`, `-C.md`, `-O.md` (heads) · `scan_D734` to `scan_D739_2026-12-19.md` · `scan_D740`, `scan_D741` (by search) · `scan_D742`, `scan_D743`, `scan_D744_2026-12-19.md` · `scan_D745_2026-12-20.md` · `exo_memory/handback/p-d734-hook-A_2026-12-18.md` (:1-30) · `p-d734-replay-E_2026-12-18.md` (:1-40) · `p-d742-recall-P_2026-12-19.md` (:1-40) · `p-d742-recall-control-E_2026-12-19.md` (:1-20, :44-60) · `p-d743-recall-P_2026-12-19.md` (:1-70) · `p-d743-recall-control-E_2026-12-19.md` (:1-62) · `p-d744-lane-reach-E_2026-12-19.md` (:1-40) · `p-d744-scout-none-E_2026-12-19.md` (:1-12, :52-64) · `p-d745-encoder-probe-E_2026-12-19.md` · `p-d745-probe-review-C_2026-12-19.md` (:1-45) · `p-d748-gates-E_2026-12-20.md` (:1-45) · `p-libcore-probe-E_2026-12-14.md` (:1-30) · `p-l397-land-R_2026-12-21.md` (by search) · `exo_memory/loop/plan_retrieval_at_the_wake_2026-11-12.md` · `plan_retrieval_now_d294_2026-10-11.md` (:15-52) · `plan_retrieval_misses_d301_2026-10-11.md` (:65-84) · `plan_retrieval_next_d297_2026-10-11.md` (by search) · `retrieval_collation_2026-09-21.md` (:164-226) · `second_vantage_registration_2026-08-31.md` (:186-206) · `composition_instrument_2026-09-22.md` (:1-40) · `map_suite_speed_2026-12-21-D.md` (:1-40) · `map_pass_loop_2026-12-18-D.md` (:52) · `handoff_lighthouse_2026-12-21-L.md`, `-D.md` (by search) · `exo_memory/research/the_retrieval_problem_outside.md` (:255-285) · `exo_memory/research/INDEX.md` (:1-12) · `exo_memory/SOURCE.md` (:1-14) · `exo_memory/third_place/QUANTIZE_the_room_2026-09-21.md` (by search) · `consonance/hooks/README.md` · `consonance/hooks/recall.js` on `origin/d743-recall-P` (constants and function list, by `git show`) · headers of `ask-surface.js`, `board-digest.js`, `sessionstart-pinned.js`, `reply-slot.js`, `sources-gate.js`, `second-reader.js`, `second-reader-worker.js`, `second-reader-note.js`, `seal-reminder.js`, `claim-check.js`, `wake-gate.js`, `log-trim.js`, `precompact-preserve.js` (:100-120), `sessionstart-body.js` · `dev/shell/install.ps1` (the registration rows) · `dev/shell/hooks/userprompt-submit.js` (head) · `dev/shell/agents/room-reader.md` · `consonance/tools/haiku-reader.js` (:1-87) · `consonance/src-tauri/src/main.rs` (:10774-10789, by search) · `git branch -a`, `git log --all -- consonance/hooks/recall.js`, `git ls-files` counts.
