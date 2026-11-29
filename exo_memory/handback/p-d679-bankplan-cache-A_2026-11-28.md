# Hand-back: D679b role 1, Even's banked drag step under 20.7 ms by an exact cache (pane A, D, 2026-11-28)

**Packet:** `exo_memory/loop/packet_t180_bankplan_cache_on_D_2026-11-28.md` (room ab8fd0e3), dispatched by the chair at 00:32:29Z on 11-29.
**Branch:** builder `d679-bankplan-cache-a` from **0ba1da9** (`landing-1128-combined`), worktree `G:/consonance-scratch/a-d679/wt`.
**Tier:** prove it.
**Bias declared:** I built Even, and the B- rows are its last measured miss, so I want this cut to work. I also wrote `fixstep.js`, the timer the bar is read by. That is why the bar's verdict is E's (role 3), not mine.

Evidence: `p-d679-bankplan-cache-A_2026-11-28_evidence/`.

## 1. Registration, written before any code (00:37Z, 11-29)

### 1.1 The profile of one B- step at 0ba1da9

**The timer.** `fixstep.js` is the D678 timer, a byte copy in this evidence. I ran it 3 times on the worktree at 0ba1da9, each time as a fresh process under `heavy-run --run --exclusive --timing` at BelowNormal (00:36:43–00:36:49Z). His game was not running before or after.
- checked: `prof0-1.out` .. `prof0-3.out` → the medians of 5 steps, in ms:
  - flat left 13.5, 14.2, 14.0;
  - flat right 12.4, 11.5, 11.4;
  - B- left 23.0, 22.6, 23.1;
  - B- right 21.6, 22.2, 22.1.
  - These agree with E's D679 RESULTS (`p-d678-timings-E_2026-11-27.md:626-633`) to within 1.8 ms. The B- rows are over the bar in every run.
- **The split of a B- step** (inclusive, sampled; the timers nest), from the same files: bankPlan 11.4 to 13.1 ms, toSegments 13.4 to 15.0, pieceOffsets 9.9 to 11.2, fitHeight 4.9 to 7.4, rimReader 5.2 to 5.8, shiftOf 3.6 to 4.4.
  - On flat, bankPlan is 0.2 to 0.4 ms: the bank never accelerates past its bar, so no corner is built.

**The count**, which the split cannot give.
- **The probe:** `cnt679.js` on a scratch copy of 0ba1da9, with one counting line added at the top of bankPlan, toSegments and pieceOffsets and nothing else changed. It counts one warmed step on each fixture row.
- checked: `cnt0.out` → on all four rows:
  - **bankPlan runs 9 times a step, on 4 distinct documents;**
  - toSegments (always with a segment cache) 8 times;
  - pieceOffsets 6 times, on the same 4 documents.
- **The 4 documents:** the cut track (Even's base, the same object at every step of a drag), `d1` (the width set), `c1` (the line set) and the result.
- **Where the 9 come from,** read off `even.js` at 0ba1da9 and consistent with the count:
  - **the base, 2 a step:** levelTo's pieceOffsets and shiftOf's pieceOffsets(before). Both rebuild the plan through toSegments, although `once('plan')` already holds the base's plan;
  - **`d1`, 4 a step:** rimReader's toSegments, its own bankPlan, its pieceOffsets, and fitChannel's pieceOffsets;
  - **`c1`, 2 a step:** offC and fitHeight's pieceOffsets;
  - **the result, 1 a step:** shiftOf's pieceOffsets(after).
- **Every toSegments call runs bankPlan whole** (`adapter.js:564`), even when every piece then comes out of the segment cache.

### 1.2 The packet's three leads, confirmed or dropped

1. **Two segment caches for one function (`even.js:77`, `sculpt.js:45`).** Confirmed in the code. `rimReader(d1)` converts d1's new pieces in even's cache, and `pieceOffsets(d1)` converts them again in sculpt's. It is not the larger cost and I do not cut it first: only the window's pieces are new each step, and the count above puts the repeats in bankPlan.
2. **bankPlan recomputing every run's corners on every call.** Confirmed, and it is larger than the packet guessed: the same document's plan is computed up to 4 times in one step.
3. **shiftOf re-planning.** Dropped for the step. Even passes its plan (`even.js:437`, `shiftOf(doc, out, plan)`). shiftOf's cost on the step is its two pieceOffsets, each of which re-plans inside toSegments, and that is the cost of lead 2. shiftOf with no plan is called only by the release's sentence job (`evenwords.js:123`), not by the step.

### 1.3 The cut

**Cut 1, the one I am making:** bankPlan answered **once per document**, from a memo keyed by the document's identity.
- **Only a document frozen all the way down is ever keyed**, the rule `sculpt.js` and `even.js` already follow. Frozenness is checked with a WeakSet of the objects found frozen all the way down (an object frozen all the way down stays so; `document.js` `deepFrozen` uses the same rule).
- Any other document is planned afresh every time, exactly as now.
- **Why it is exact:** bankPlan reads only `doc.pieces`: each piece's type, tube, length, knots and its phi and kh channels, the carry between neighbours (`carryOf`), and module constants. A document frozen all the way down cannot change any of those, so the same identity gives the same plan.
- **The returned plan is frozen** (the array and each entry), on the memo's path and the fresh one alike. A caller that wrote into a shared plan would change another caller's answer, so it must throw instead. I found no caller in `src/` or `app/` that writes into one.
- **This is not cut 2.** It keeps nothing across documents, and so nothing about corners away from the edit. The packet's per-run corner reuse is not needed for this bar if the arithmetic in 1.4 holds, and it is much harder to prove exact. I do not build it.

**Cut 2, made only on a condition registered now:** a per-document memo of `pieceOffsets`, under the same rule.
- **The condition:** cut 1 is in, and **any** B- median in my own three fixstep runs is over 18.0 ms.
- Lead 1, one segment cache, stays unbuilt either way; it is named here so that its absence is a choice, not an oversight.

### 1.4 The prediction

- **The arithmetic:** with cut 1, the plan runs once each on `d1`, `c1` and the result, and the base's plan is kept from the drag's first step. That is 3 calls a step instead of 9. At 11.4 to 13.1 ms for 9 calls, 6 fewer save about 7.6 to 8.7 ms, if the calls cost about the same (they are the same track with a different window).
- **P1:** on the tip, in my own 3 fixstep runs, every **B- median between 12.5 and 16.5 ms**, both edges.
- **P2:** every flat median within 1.0 ms of today's run for the same row and run number (no gain there, and no loss).
- **P3:** after the cut, bankPlan's inclusive share of a B- step is at most 5.0 ms.
- **P4:** cut 2 is not needed (no B- median over 18.0 ms after cut 1).
- **The bar itself is E's** (role 3, three fresh runs, all four medians at or under 20.7 ms). My runs are a profile, not the verdict.

### 1.5 The outcomes I would not want, stated in advance

- **U1:** "The memo is exact and leaves a B- median over 20.7 ms." For example, if the calls are not equal in cost and the ones left are the expensive ones.
- **U2:** "The documents Even makes are not frozen all the way down, so an exact key never hits." The gain would then need a key that is not exact, and I would refuse it.
- **U3:** "A caller writes into a plan." Freezing the plan turns a suite row red, and the plan cannot be shared without a copy, which costs some of the gain.
- **U4:** "The gain is under 4 ms." That would mean my per-call arithmetic is wrong, and the time is somewhere the count does not show.
- **What marks this line as degenerating, not progressive:** needing a second cut that I cannot prove exact in order to reach the bar, or the exactness rows passing without ever having been red.

### 1.6 The checks that will stand behind it

**Exactness: every result through the memo against the same computation with no memo.** The cache-off side is the same document copied unfrozen, which is never keyed.
- **X1:** on the fixtures (flat, B-) and the documents Even's harness drives, bankPlan's keys are equal piece for piece, `fn` is null at the same pieces, and every `fn` value is `Object.is`-equal every 0.5 m and at both ends.
- **X2:** `toSegments` on the frozen document against the unfrozen copy, number for number (`Object.is`).
- **X3:** Even's drag steps on the fixtures (both edges, flat and B-), through the shell, against `even()` on unfrozen copies: the documents serialize to the same bytes.
- **X4:** an unfrozen document written in place after a plan is planned afresh (the memo never answers it).
- **X5:** an Undo/Redo walk through the shell, each document's plan against its unfrozen copy.
- **Red first:** each of X1 to X5 is seen red under a deliberately wrong key (a mutant), then green on the cut:
  - the memo keyed by the first piece;
  - the memo keyed by the document's name;
  - the frozen test dropped.

**His saved files,** from copies on D in scratch, never committed:
- named t01–t27 (his 27 tracks), t28–t43 (his 16 undo files), b01–b50 (backups) and a01 (the autosave);
- X1 over every document they parse to;
- `serialize(parse())` equal at the tip and at 0ba1da9;
- the copies deleted after use.

**The rest:**
- `core_segcache` and `core_stepcache` stay green;
- the touched files' rows;
- every mutation harness that names a touched file, whole;
- the whole suite once at the tip;
- the positive control: the timer run on 298eaf6 still reads over.

SOURCES: the packet (above); `p-d678-timings-E_2026-11-27.md:583-637`; builder 0ba1da9 `src/core/adapter.js:366-564`, `src/core/even.js:74-100, 300-459`, `src/core/sculpt.js:40-56`; `prof0-*.out`, `cnt0.out`.
