# 06. Synthesis of the recall swarm (L, 2026-12-22)

"01" to "05" are the reports. The **finder** is a model that picks room files from an index. **Exam A** asks if the right source is found; **exam B** asks if the reply then changes.

## 1. The short version

- Every report has a program do the looking, so the seat never has to decide to.
- Nobody knows if found lines change a reply. Exam B has never been run.
- The lines can go beside your message, or come after the seat's draft.
- First: give the finder the 12-22 draft that missed the essay. One call.
- Then exam B with hand-picked lines, before building.

## 2. The designs

**A. Lines beside your message.** The finder reads your message, recent turns and an index. The seat gets 2 or 3 dated lines, or nothing.
- Backed by all five.
- Best evidence: a memory file always in the prompt scored 68.8%, against at most 16.0% for searching (02 only) [read]. Carrying that to a separate finder is [inferred].
- Cost: Sonnet 5.6, "about 1.4 to 1.7 cents warm, 15 to 22 cents" cold (03) [inferred]. You wait for it on every message.
- Killed by: exam B replies no different with the lines.

**B. Draft, then look.** The finder searches on the finished draft. If it finds something, the seat writes again with the lines.
- Backed by 01, 03, 04, 05; 04 and 05 rank it first.
- Best evidence: searching on the sentence about to be written scored 51.0, against 39.4 searching once on the input (05) [read]. Older model.
- Cost: one finder call per reply, plus a second reply when it fires.
- Killed by: second replies that only add a citation.

**C. A better index.** Each file gets a line saying when it would be wanted. This feeds A and B.
- Backed by 02 and 04; 05 has a version for corrections.
- Best evidence: one system lost 12.47 points without such lines (02 only) [read]. Self-tested.
- Cost: about $3 on Haiku for the whole room (02) [inferred]. No added wait.
- Killed by: the same finder doing no better than with headings.

## 3. Where the reports pull apart

**Does content work where an instruction did not?**
- 01 and 03: no evidence either way.
- 02: papers conflict. One model used a fact in view 84.0% of the time; elsewhere, full histories gave 21.05% and 26.06% [read].
- 04: found text has "better support than an order to go and look", never isolated; one study points the other way.
- 05: "no evidence that content beats an instruction". In one study rules got 95% compliance, raw text 55%, nothing 10% [read]. The room only tested repeated instructions.

04 compares content with an order to fetch, 05 two wordings of one content. Both can hold.

**The room's gates on a forced second pass.**
- 05: over 201 refusals, a claim changed in 13.9% and was fixed in 4.0% [read]. Those refusals carried no found content, so B stays open.
- 01: of 346 refusals, 4 true catches, 263 friction [read].

**Small or middle model.** Pilot: Sonnet 5.6 hit 6 of 8 and stayed silent on 5 of 5 small-talk messages; Haiku 5.5 hit 3 or 4 of 8, and 4 of 5. 04 would test whether C lifts Haiku. All five reports quote this score, so none is independent support.

**What to search with.** The pilot used the message alone; message 4 missed on both models. 01 to 04 add recent turns. 03, 04 and 05 think the draft may search better. Neither is tested here.

**Exam B's shape.** 04 wants an "open this file" arm; 05 leaves it out as ruled out. 01 says the registered test is void under 7 changed pairs; 05 accepts 6.

## 4. Tests, cheapest first

Test 4 decides what gets built. I would go from 1 straight to 4.

| | test | cost | uses | stops if |
|---|---|---|---|---|
| 1 | Finder on the 12-22 draft | one call | pilot index; `exo_memory/third_place/core_dropped_2026-12-21.md` | no `essay/` file in top three: B loses its best case |
| 2 | Finder on exam A | about $0.50 (02) [inferred] | `recall.js` on `origin/d743-recall-P` | under 3 of 4, or over one quiet message answered (01) |
| 3 | Pilot rerun with C's lines | under $3 [inferred] | `PILOT_prereg.md` | no more hits than headings |
| 4 | Exam B: no lines, lines first, lines after draft | $6 to $26, about an hour (05) [inferred] | `exo_memory/loop/recall_registration_2026-12-18.md`; 05's plan | neither arm moves: finder work stops |

## 5. What only you can decide

- **Exam B on these messages:** 01 says it needs "the chair's or his word".
- **Payment:** an API key, or `claude -p` on the subscription.
- **Which model finds.**
- **Which cost you accept:** a wait before replies (A), or sometimes seeing two answers (B).
- **Dependencies:** none needed.

## 6. What nobody verified

- Seconds for one cached finder call.
- Index tokens: 60-85k (01), 70-90k (02), 55,000 or nearer 87,000 (03), 55,000 to 75,000 (04).
- Whether a seat rewrites after its draft or just adds a line.
- Whether the 12-22 draft is recoverable (04); where the pilot index is (01).
- Second reader: "in use" (01), "off since 11-25" (05).
- Reply slot blocks: 0 of 3,846 (01), 110 of 1,480 (05). Sources gate: 0 denies (01), 250 refusals of 1,433 (05). Periods differ.
