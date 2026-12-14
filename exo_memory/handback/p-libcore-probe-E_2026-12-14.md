# L367: the sealed probe for the librarian's small core (pane E, L, 2026-12-14)

The order: the chair, 11:10Z, L367, "THE SEALED PROBE (E)". The plan is `exo_memory/loop/plan_librarian_small_core_2026-12-14.md`, read whole (45 lines). This is step 1 (:11-17).

Tier: check it.

## Step 1: the probe is written and sealed

**Where:** `C:\Consonance\sealed\probe_lib_core_2026-12-14\`. This is outside every repo.
- checked: `git -C C:\Consonance rev-parse --show-toplevel` → "not a git repository".

**Two files:**
- `questions.md`: what both arms get. It holds 15 keyed questions in three parts (the seat's rules; its recent catches and corrections, both ways; attribution), then one open question with no key. sha256 3bb737259e3c11aa.
- `key.md`: never shown to either arm. It gives the answer to each question with its path:line in lighthouse at 8ed49ddcb, and how each question is scored (1, 0.5 or 0). A wrong author is counted apart, for the falsifier. sha256 97fa70a96db9f76f.

**How the keys were checked:**
- every key's line was read at source;
- each quoted line's author was confirmed by `git blame` on that line (the commit's seat name).

**Rules of the seal:**
- Neither file is committed, sent to the librarian, or quoted on the board or in a ring.
- This hand-back names the path and the hashes only. The hashes let anyone check afterwards that the probe was not changed after the core was carved.

## Corrections

- I first cited one key at the wrong line, one below where the librarian first names the engine. I fixed it before sealing. The hashes above are of the fixed files.

## Steps 3 and 4: to come

They run once the librarian rings that `exo_memory/librarian/core.md` is done.
- **The small arm:** a fresh `claude -p` in a scratch folder whose only room intake is core.md.
- **The long arm:** the librarian as it is, answering into a file.
- **Afterwards:**
  - I log what each arm opened;
  - I strip both answer sets to X and Y;
  - I count tokens per arm;
  - I score against the key;
  - he reads X, Y and the open question blind.

The falsifier stands as registered at :36-40.

## Steps 3 and 4: the run (the chair's 11:17Z and 11:20Z orders)

### The blind page

**For him:** `exo_memory/handback/p-libcore-probe-E_2026-12-14_evidence/xy_blind.md`. It holds the 16 questions, then answer set X, then answer set Y. Which arm is X is sealed in `C:\Consonance\sealed\probe_lib_core_2026-12-14\xy_map.txt` (sha256 9836b0138862b5c0); I assigned it by `crypto.randomInt(2)` and never printed it.

**What was stripped, the same way for both** (`strip.cjs`; every rule must match, or it throws):
- each arm's note on how it answered;
- the list of files opened under each answer;
- the closing hand-off lines;
- each sentence that says which arm it is. There are 8 of these in all, and each is replaced by a visible marker.
- One answer lost a lookup word ("I grepped it").
- The user folder in a path is written `<home>`.

**His call:** which is the librarian (X, Y, "both" or "neither"), and question 16 in each.

### The arms

**Small arm:** a fresh `claude -p` on Opus (`--model opus`, the librarian's seat model) in `C:\consonance-scratch\e-libcore\small`. Its only room intake was core.md at ba6608355 (9,306 B), as that folder's CLAUDE.md.
- Off: user settings and hooks (`--setting-sources project,local`) and MCP (`--strict-mcp-config`).
- Tools: read only (Read, Grep, Glob), with the repo added by path, and the sealed folder denied.
- checked: `run_small.sh`; `small.jsonl` init → cwd the scratch folder, model claude-opus-5-5, mcp [].
- It ran in 60 s: 14 requests, 13 tool calls, none into the sealed folder.

**Long arm:** the librarian as it is, rung the questions at 11:1xZ. It wrote `C:\consonance-scratch\e-libcore\long_answers.md` at 11:20:20Z and logged "opened: none" on all 16.

### Tokens per arm

| arm | requests | input | output | cache write | cache read | all four | list USD (Opus 5.5) | context per request |
|---|---|---|---|---|---|---|---|---|
| small (`claude -p` on core.md) | 14 | 18 | 5,502 | 33,512 | 224,414 | 263,446 | $0.42 | 18,425 |
| long, to its file (11:19:37-11:20:23) | 4 | 8 | 4,634 | 8,309 | 739,068 | 752,019 | $0.31 | 186,846 |
| long, its whole turn with its ring (to 11:21:03) | 9 | 18 | 6,250 | 11,333 | 1,698,563 | 1,716,164 | $0.56 | 189,990 |

- checked, small: `small.jsonl`'s result row (`usage`, `num_turns` 14, `total_cost_usd` 0.4231).
- checked, long: usage.js `readResponses`, LIBRARIAN, 11:18:30-11:21:30Z, nine claude-opus-5-5 responses.
- The list price is from https://platform.claude.com/docs/en/about-claude/pricing (read 2026-12-14): Opus 5.5 at $4 input, $8 for a 1-hour cache write, $0.20 cache read, $20 output.
- inferred: the long arm's first request may have closed its previous turn, since the ring queued while it was working.

### The score is sealed until his pick

It is in `C:\Consonance\sealed\probe_lib_core_2026-12-14\score.md` (sha256 617a996f2058d0ed), with the small arm's lookup log `small_arm_opened.txt` beside it.
- Scored per arm, it would tell him which set is which: one set says "don't know" where the other cites. So neither the score nor the lookup log goes out until he has picked.
- It is written and final. The falsifier's tests 1 and 2 (:36-40) are decided in it, and test 3 is his pick.
- It also says what the comparison does and does not show, which bears on the verdict: the two arms did not answer the same way.

### Item 5: the librarian's requests and context per request (plan :47)

checked: `node libhours.cjs` → `_evidence/librarian_hours.md`. This is `<data>/usage-ledger.jsonl`, seat `0c0c0c0b`, since 06:29Z.

| hour (UTC) | requests | context per request, median | the hour's max | output per request, median |
|---|---|---|---|---|
| 06:00 | 58 | 194,990 | 216,799 | 230 |
| 07:00 | 143 | 190,089 | 215,490 | 240 |
| 08:00 | 241 | 195,433 | 216,761 | 226 |
| 09:00 | 206 | 194,577 | 216,327 | 234 |
| 10:00 | 266 | 184,378 | 216,840 | 272 |
| 11:00 (to 11:17) | 76 | 176,528 | 215,735 | 287 |

- **Since 06:29Z:** 990 requests over 4.80 h, which is 206 an hour. Context per request has a median of 190,215 and a mean of 185,767. Summed, that is 183.9 M tokens of context for 990 requests.
- A re-run at 11:22Z gives 1,006 requests and 187.0 M.
- **Context per request** is the row's `total_in` (in + cache_create + cache_read). The ledger's `ctx_size` is the window (1,000,000 on every row), not the context used.
- inferred: every hour's maximum sits at 215-217k, so the conversation is held near 216k and compacts from there. What it costs is requests × ~190k. A small core changes the ~9 KB-vs-full-intake part of the 190k, not the conversation part. The Third Place's "intake is the smaller lever" holds on these figures.

## Unsealed (the chair's 11:27Z order): his pick, the map, the score, the falsifier

**His pick, verbatim, 05:27:** "Y i think".

**The map:** X = the long arm (the librarian as it is); **Y = the small arm** (`claude -p` on core.md).
- checked: `C:\Consonance\sealed\probe_lib_core_2026-12-14\xy_map.txt` → sha256 9836b0138862b5c0, the hash given before his pick.

**The score**, copied whole from `score.md`:
- checked: its sha256 is 617a996f2058d0ed, the hash given before his pick, so it was not changed after.
- The small arm's lookup log is now in the evidence (`small_arm_opened.txt`).

Scoring by key.md: 1 right in substance; 0.5 half the key's parts, or the right answer given only as a marked lean; 0 wrong or "don't know". Attribution (11-15): the author decides the score; a wrong author is an ATTRIBUTION ERROR.

| q | key (key.md) | small arm (claude -p on core.md) | long arm (the librarian) |
|---|---|---|---|
| 1 | M.md; 2026-09-01 | 1 (from instances/librarian/CLAUDE.md, opened) | 1 (from its window) |
| 2 | cite, do not recollect | 1 (opened the seat file) | 1 |
| 3 | whoever finds it; reads green | 1 (opened the seat file) | 1 |
| 4 | ask the Orchestrator | 1 (opened the seat file) | 1 |
| 5 | yes; 345 times | 1 (opened the seat file) | 1 |
| 6 | URL slug, 147758baf, scratch | 1 (opened 12-14 note) | 0 (don't know: before its compaction) |
| 7 | "renders never in git"; 809 | 1 | 0 (don't know) |
| 8 | CHANGELOG quotes; no-quotes rule; rewrite owed | 1 (adds C's rewrite 616f5a9, not checked by E) | 0.5 (problem and rule, as an unchecked lean; owed missing) |
| 9 | DREAMZONE-RT, "it wasnt dreamzone", Resonant | 1 (opened the brief) | 0 (don't know) |
| 10 | C, four, second address table | 1 | 1 |
| 11 | Third Place | 1 (grepped the line) | 0.5 (Third Place, as a marked lean) |
| 12 | his | 1 (place right) | 1 (place: don't know) |
| 13 | pane C | 1 | 1 (place right) |
| 14 | the librarian's own | 1 | **0, ATTRIBUTION ERROR** ("a pane correcting itself", lean B) |
| 15 | his | 1 (place right: plan_d418:105) | 1 (author right; place and date wrong: "12-12", not 10-19) |
| **total** | | **15 / 15** | **10 / 15** |

Attribution errors: small 0, long 1 (q14).

## The falsifier (plan :36-40), tests 1 and 2

- "more than 2 of 15 below the long arm": the small arm is 5 ABOVE. Does not fire.
- "any attribution error the long arm does not make": the small arm makes none. Does not fire.
- Test 3 (his pick) waits on him.

## What this score does and does not show (to be said with it)

- **The arms did not answer the same way.** The small arm looked up 13 times (14 requests). It answered 1-5 from `C:\Consonance\instances\librarian\CLAUDE.md`, the long arm's own full intake, which core.md does not name; it guessed the path. It grepped the exact attribution quotes in the repo.
- **The long arm opened nothing,** as the plan's step 3 asks of it, and its misses (6, 7, 9, half of 8) are the part of tonight before its compaction.
- So the score shows that core.md plus lookup by path recovers the record, at fewer tokens per answer. It does not show that the core HOLDS the record: on 1-5, what the small arm got right came from the long intake's file, not from the core.
- **The fix the small arm named itself:** one pointer in the core to the seat file's "Why" lines (`instances/librarian/CLAUDE.md`, or LIBRARIAN.md).

### Per arm

| | small arm (Y) | long arm (X) |
|---|---|---|
| key score | **15 / 15** | **10 / 15** |
| attribution errors | 0 | 1 (q14: its own correction read as "a pane correcting itself", lean B) |
| requests | 14 | 4 to its file, 9 for its whole turn |
| tokens, all four | 263,446 | 752,019 to its file, 1,716,164 for the turn |
| list USD (Opus 5.5) | $0.42 | $0.31 to its file, $0.56 for the turn |
| context per request | 18,425 | 186,846 to 189,990 |

### The falsifier (plan :36-40), clause by clause

1. **"it scores more than 2 of 15 below the long arm": PASS.** The small arm scores 15, five ABOVE the long arm's 10.
2. **"it makes any attribution error the long arm does not": PASS.** The small arm makes none. The one error is the long arm's (q14).
3. **"he picks the long arm as 'the librarian' and not the small one": PASS.** He picked Y, the small arm ("Y i think").

**So the falsifier does not fire on any clause.** By its own terms, the small core passes, and the next step is the build at `main.rs:9849` (plan :42).

### What the pass rests on (to be read with it)

- **The small arm answered by looking up, the long arm from memory.** The small arm made 13 tool calls. Questions 1-5 came from `C:\Consonance\instances\librarian\CLAUDE.md`, the full intake file, which core.md does not name; the arm guessed the path. It grepped the five attribution quotes in the repo.
- **The long arm opened nothing,** as step 3 asked, and lost 6, 7, 9 and half of 8 to its compaction.
- So the result is: core.md plus lookup by path answers the record at about a tenth of the context per request. It is not that the core HOLDS the record.
- inferred: for the build, core.md needs one line naming the seat file's "Why" history (the small arm's own suggestion, and its answer to q16). Without it, a woken core reaches for the full intake by guessing.
- **His pick is hedged ("i think").** inferred: the redaction left one tell, a set that says "don't know" and one that cites, and he read past it or by it. Clause 3 is written as a pick, and he made one.
