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

## 2. Results (written 01:10Z on, 11-29)

`$S` below is `G:/consonance-scratch/a-d679` on D (scratch, not committed). The evidence named here is copied into `p-d679-bankplan-cache-A_2026-11-28_evidence/`.

### 2.1 The commit

- Builder **`d7d57d8`** on `d679-bankplan-cache-a`, from 0ba1da9, by named paths: `src/core/adapter.js`, `test/core_plancache.test.js` (new), `test/core_plancache_mutation.test.js` (new), `MAP.md`, `CHANGELOG.md`. 5 files, 283 insertions, 3 deletions.
- Cut 1 only. Cut 2 (a pieceOffsets memo) was **not** made: its registered condition (a B- median over 18.0 ms after cut 1) did not hold (2.4).
- The change: `bankPlan` is now a wrapper over the unchanged planner (renamed `planOf`).
  - It keeps a plan only for a document frozen all the way down (`frozenDown`, a WeakSet of objects already found frozen), by the document's identity, in a Map of the 8 documents asked most recently (`PLAN_MAX`).
  - A hit is moved last, so a drag's base is never the oldest.
  - The plan and each entry are frozen.
  - A document that can still change is planned afresh at every ask, as at 0ba1da9.

### 2.2 Exactness, and red before green

- checked: `$S/xr_red2.out` and the X8b run (the new rows on the base code: 0ba1da9 plus the test file only) → 10 rows. **X4, X6, X7, X8 and X8b are red.** X1, X1b, X2, X3 and X5 are green: a memo that does not exist cannot answer wrongly.
- checked: `$S/redwhole.out` (`redwhole.js`, each wrong key against the WHOLE file, 01:08Z) →
  - **P1, keyed by the first piece:** X1, X1b, X2, X3, X5 and X8 red (6 of 10);
  - **P2, keyed by the document's name:** X1, X1b, X3 and X5 red (4 of 10).
  - So each of X1, X2, X3 and X5 has been seen red under a deliberately wrong key, as 1.6 registered. X4 is red at 0ba1da9 and under P3 and P8 (below).
  - X2 stayed green under P2. inferred: the documents X2 meets under one name happen to share a plan; I did not check which. X1b and X3 catch P2.
- checked: `$S/mut-core_plancache_mutation.out` (heavy-run, 00:51:09–00:51:22Z) → tests 10, pass 10, fail 0, the CONTROL green; **applied 8 / caught 8 / NOT APPLIED 0**. The mutants and the rows that caught them:
  - P1 and P2, the wrong keys: X1b;
  - P3, a document not frozen is kept: X4|X7;
  - P4, frozen at the top taken for frozen all the way down: X7;
  - P5, the plan handed out unfrozen: X6;
  - P6, no eviction: X8;
  - P7, a hit not moved last: X8b;
  - P8, the bank samples of a channel that can be written in place are kept: X4.
- checked: `$S/xr_green1.out` (00:42:26Z) → `core_plancache`, `core_segcache` and `core_stepcache`, 20 of 20 pass on the cut. `$S/xr_green2.out` → `core_plancache` 10 of 10.

**What the rows cover:**
- **X1, X1b and X2:** the fixtures (flat and every banked fixture, at every start) and Even's results at every hold. Each plan is set against the plan of the same document copied unfrozen: every key, every null, every value every 0.5 m and at both ends, `Object.is`.
- **X3:** Even's drag (values 15, 15.5, 16, 15.5, 14) on flat, B-, B+ and Bhold, on T1 and T2b, at left, right and centre. The documents, `changed` and `shiftAt` every 5 m are the same as on unfrozen copies.
- **X5:** an Undo/Redo walk through the shell.
- **X6:** the plan is frozen.
- **X7:** a document frozen only at the top.
- **X8:** the bound of 8.
- **X8b:** the drag's base is kept.

### 2.3 His saved files

- His 27 tracks, 16 undo files, 50 backups and the autosave were copied to `$S/cp679` as t01–t27, t28–t43, b01–b50 and a01.
- checked: `$S/sv679.out` (heavy-run, 00:50:33–00:50:56Z, `sv679.js`, the tip against the base) →
  - files 94, documents 487;
  - **`serialize(parse())` the same on the tip and at 0ba1da9: 486 of 486**, different 0;
  - 1 document refused by both trees; refused on one side only: 0;
  - frozen all the way down: 486 of 486;
  - X1, each plan against its unfrozen copy: 486 checked, **0 bad**; the second ask handed back the kept plan 486 of 486;
  - X2, the segments of every track and present: 93 checked, **0 bad**;
  - errors 0.
- **The copies are deleted:** `rm -rf $S/cp679`. Then checked: `find $S -name "*.t180*"` → 14, all in the two trees' `test/fixtures` (the repository's own fixtures, 7 in each), none of his.

### 2.4 Time, on D (indicative; E's run is the verdict)

checked: `$S/prof1-1..3.out` → medians, ms. The runs: `fixstep.js` on the tip ×3, heavy-run `--exclusive --timing` at BelowNormal, the hold taken after P's run left slot 1, ending 00:50:08Z. `$S/prof1-acs.txt` → no acs.exe.

| row | 0ba1da9 (1.1), runs 1 / 2 / 3 | tip, runs 1 / 2 / 3 | bankPlan in a step, tip |
|---|---|---|---|
| flat left | 13.5 / 14.2 / 14.0 | 13.4 / 13.5 / 12.8 | 0.1–0.3 |
| flat right | 12.4 / 11.5 / 11.4 | 11.0 / 11.2 / 11.3 | 0.1–0.2 |
| B- left | 23.0 / 22.6 / 23.1 | **15.0 / 15.3 / 17.2** | 3.7–4.0 |
| B- right | 21.6 / 22.2 / 22.1 | **14.2 / 14.2 / 14.2** | 3.6–4.1 |

- All twelve medians on the tip are within 20.7 ms on D.
- The B- split on the tip, ms (0ba1da9 in brackets):
  - toSegments 6.5–7.0 (13.4–15.0);
  - pieceOffsets 4.5–5.0 (9.9–11.2);
  - bankPlan 3.6–4.1 (11.4–13.1).

**Why it moved, counted.** checked: `$S/cnt1.out` (`cnt679.js` on `$S/probe2`, the tip with counter lines) → one warmed step, on either fixture and either edge, asks for the plan **9 times on 4 documents and computes it 3 times, on 3**. At 0ba1da9 it computed 9 times on 4 (`cnt0.out`). The step's base is the document kept from the step before.

*Correction to my own probe:* `cnt1.out` prints 18 and 6, because my counter lines went into the copy twice (`grep -n __CNT` → lines 445, 446, 454 and 455). Every count in it is halved here.

**The positive control** (the timer still reads over on 298eaf6) was not re-run by me. E's D679 run read 298eaf6 over on all four rows (`p-d678-timings-E_2026-11-27.md:626-633`), and E's timing of the tip carries it again.

### 2.5 The predictions, scored

- **P1** (every B- median 12.5–16.5 ms): **refuted on one row of six.** B- left run 3 read 17.2; the other five read 14.2–15.3.
- **P2** (every flat median within 1.0 ms of today's run for the same row and run number): **refuted on two of six,** both faster:
  - flat left run 3, 14.0 → 12.8 (1.2 ms);
  - flat right run 1, 12.4 → 11.0 (1.4 ms).
  - inferred: the flat step also asks bankPlan for a plan it now keeps, which I had counted as no gain. I did not measure whether the 1.2 and 1.4 ms are that or the machine.
- **P3** (bankPlan's inclusive share of a B- step at most 5.0 ms): **held**, 3.6–4.1.
- **P4** (cut 2 not needed): **held.** No B- median was over 18.0, so cut 2 was not made.

### 2.6 The unwelcome outcomes

- **U1** (exact, and still over 20.7): did not occur on D. E's run decides it.
- **U2** (Even's documents not frozen all the way down, so no hit): did not occur. The count shows 6 of 9 asks answered from the memo, and 486 of 486 of his documents parse frozen all the way down.
- **U3** (a caller writes into a plan): did not occur.
  - checked: every reader of a bankPlan result reads `fn` or `key` only: `adapter.js:603, 647`; `even.js:67` (builtPhi, used at `:88` and `:429`); `extend.js:494, 918, 1199`.
  - The two writes into variables named `plan` (`even.js:214`, `extend.js:1150`) go to local arrays of their own. `finish.js:234` is its own function of the same name, not this one.
  - *A correction to my own CHANGELOG line, made before the push:* it said a write into the frozen plan "would throw". These files are not in strict mode, so the write would be dropped silently. The line now says so. *(Wrong: the files are in strict mode, and a write throws. See the CORRECTION in 2.12; restored in 57c2a96.)*
- **U4** (a gain under 4 ms): did not occur. Paired by run, B- left gained 8.0, 7.3 and 5.9 ms, and B- right 7.4, 8.0 and 7.9.
- **Degenerating:** did not occur. No second cut was needed, and every exactness row was seen red before green (2.2).

### 2.7 A pre-existing finding: the bank-sample memo answered a written channel with its old samples

- At 0ba1da9, `docSamples` (`adapter.js`, the `BANK_DOC` WeakMap) keeps a piece's bank samples keyed by the bank channel array. It checks only the knot vector's identity and the length, and never that the channel is frozen.
- An unfrozen document whose `phi` array was written in place after a plan was made got back the samples from before the write. X4 went red at 0ba1da9 for this reason, before any code of mine.
- No document the builder makes reaches it, because they are all frozen (486 of 486 of his).
- Fixed in `d7d57d8`: only a frozen channel with frozen knots is kept. Mutant P8 (that check removed) is caught by X4.

**Evidence.** Copied into `p-d679-bankplan-cache-A_2026-11-28_evidence/`: prof1-*, cnt1.out, sv679.*, redwhole.*, xr_red*.out, xr_green2.out, mut.log and the harness outputs. Two outputs stay in `$S` only, `mut-core_cup_mutation.out` and `xr_green1.out`: each holds an existing repository row name with a common word that the reference-key scan counts (hits 2 and 3), so they are cited by path and not copied. checked: keyscan over the evidence and this file after the removal: hits 0.

### 2.8 Every mutation harness that names the touched file, whole

checked: `$S/mut.log` and `$S/mut-<harness>.out` (one heavy-run hold at BelowNormal, 00:51:09–01:06:05Z, the worktree before the commit: `src/`, `tools/` and `app/` the same bytes as `d7d57d8`; only CHANGELOG.md and MAP.md changed after) → each harness fails 0. Counts are from each harness's own lines: `^✔ (mutant|mutation).*applied, and caught`, `^✖ (mutant|mutation)` and `NOT APPLIED: the string occurs`.

| harness | tests pass | applied / caught / NOT APPLIED |
|---|---|---|
| core_plancache (new) | 10 / 10 | 8 / 8 / 0 |
| core_bank_corners | 16 / 16 | 14 / 14 / 0 |
| core_chord | 17 / 17 | 15 / 15 / 0 |
| core_cup | 50 / 50 | 48 / 48 / 0 |
| core_jump | 29 / 29 | 27 / 27 / 0 |
| core_right_width | 37 / 37 | 35 / 35 / 0 |
| core_roll_carry | 10 / 10 | 8 / 8 / 0 |
| core_xsec | 69 / 69 | 67 / 67 / 0 |
| core-close (app/test) | 63 / 63 | 59 / 59 / 0 |

No harness anchor lies on a changed line (`grep` of each harness's replaced strings against the diff, before the run). All anchors still applied, which the NOT APPLIED 0 in each row confirms.

### 2.9 The whole suite once at the tip, and Even's harness

- checked: `$S/suite.log`, `$S/suite.out` (heavy-run at BelowNormal, 01:06:57–01:26:39Z) → every test file but the mutation harnesses, 357 files (`ls test/*.test.js app/test/*.test.js | grep -v mutation`, the D678 unit, 354 then and 3 more since, one of them `core_plancache`):
  - tests 4,010, pass 3,984, **fail 2**, cancelled 0, skipped 21, todo 3.
- **The 2 failures are both wall-time rows of `app/test/drag-frame.test.js`:**
  - row 1, "a 1,000 m turn dragged in every look: the work frames' p95 is within one frame at 165 Hz (6.0 ms)";
  - row 8, "a 1,000 m piece with a left edge typed, stretched on an empty track: … p95 within one frame at 144 Hz (6.9 ms)".
  - P's own js-suite (`heavy-run.lock`, "P D679 leftovers landing: js-suite and TAP at the merge 6468ed17", from 01:08:52Z) ran on the machine for the whole of mine. Row 1 failed the same way in D678's suite under load (`p-d678-even-build-A_2026-11-27.md` 5.5).
  - The file alone, tip against 0ba1da9, is in 2.10.
- checked: `$S/mut-core_even_mutation.out` (the same hold, to 01:27:13Z) → `core_even_mutation` tests 64, pass 64, fail 0; **applied 62 / caught 62 / NOT APPLIED 0**. It is not one that names `adapter.js`; I ran it because Even is the caller this packet is for.

### 2.10 The two wall-time rows, alone

- checked: `$S/df.log`, `$S/df-{wt,base0}-{1,2}.out` → `app/test/drag-frame.test.js` alone, run alternately on the tip and on 0ba1da9 (`$S/base0`, `git archive 0ba1da9`; `diff -rq` against the worktree → only `src/core/adapter.js` differs). The runs: heavy-run `--exclusive --timing` at BelowNormal, 01:52:03–02:03:11Z, after P's suite had left; no acs.exe.

| run | tip | 0ba1da9 |
|---|---|---|
| 1 | tests 9, pass 9, fail 0 | tests 9, pass 9, fail 0 |
| 2 | tests 9, pass 9, fail 0 | tests 9, pass 9, fail 0 |

- **The suite has no functional red that 0ba1da9 lacks.** Its 2 failures are the two wall-time rows read while two suites shared the machine, and both pass alone on either tree.

### 2.11 Against the packet's bar

- **B- left and B- right within 20.7:** on D, all six medians are 14.2–17.2 (2.4). **E's run is the verdict.**
- **Flat stays within:** 11.0–13.5 on D.
- **Exactness rows green:** 10 of 10, each seen red first (2.2). His files: 486 of 486 the same bytes, 0 bad plans, 0 bad segments (2.3).
- **The whole suite:** no functional red that 0ba1da9 lacks (2.9, 2.10). Every harness that names `adapter.js`: fail 0, NOT APPLIED 0 (2.8).
- **Not done by me:** the positive control on 298eaf6 (E's, 2.4); E's three fresh runs on the tip.

### 2.12 Corrections, mine

- `cnt1.out`'s counts are doubled, because my counter lines went in twice. They are halved in 2.4.
- My CHANGELOG line said a write into a frozen plan "would throw". In these files, which are not in strict mode, the write is dropped silently. Corrected in the second commit (2.13).
  - **CORRECTION (02:16Z, 11-29): the bullet above is wrong, and my first wording was right.** Found by B's read (`p-d679-bankplan-read-B_2026-11-28.md` §2); the librarian checked `adapter.js:35` at 5602380.
    - checked: `grep -n "^'use strict'"` → `adapter.js:35`, `even.js:32`, `extend.js:39` (every reader of a plan, 2.6 U3); also `finish.js:17` and `app/preview/trackmodel.js:30`.
    - So a write into a frozen plan from any of them throws.
    - My check had been `head -5 | grep -c "use strict"`: each file's first five lines only, and every directive sits past line 5. So 5602380 put an error into the CHANGELOG and called it a correction.
    - Restored in builder **`57c2a96`** (`CHANGELOG.md` only): "a write into one throws (these files are in strict mode)", and still "no code writes into one".
    - The same error stands in 2.6's U3 sub-bullet; read it against this one.
- My first X5 pushed a document even when a step made none, and then grabbed to the width Even had just set (so no new document). Both were the test's errors, fixed before any green was counted.
- Registered 1.6 said the wrong keys turn each of X1 to X5 red. The harness runs them against X1b's pattern only. The whole-file run (2.2) is what shows X1, X2, X3 and X5 red; X4's red comes from the base and from P3 and P8, not from a wrong key.
- Two evidence files were kept out of the evidence directory for the key scan (2.7, Evidence).
- P1 and P2 were refuted on 1 and 2 rows of six (2.5).

### 2.13 The second commit and the push

- Builder **`5602380`**: `CHANGELOG.md` only (the correction in 2.12).
- checked: the scan over the whole branch, `git diff 0ba1da9..HEAD` added lines plus both commit bodies → keyscan `{"keyLines":5,"terms":9,"termsHit":0,"hits":0}`, key shapes 0, local paths 0, his address 0.
- checked: `git push origin d679-bankplan-cache-a` at 02:03:43Z → a new branch; `git ls-remote origin refs/heads/d679-bankplan-cache-a` → `5602380648f1`; `push-gate.jsonl` row 02:03:43.709Z, this seat, `G:/consonance-scratch/a-d679/wt`, `d679-bankplan-cache-a`, decision `allow`.
- No merge to main, no install, no exe. The worktree `$S/wt` and `$S/base0` are kept for B and E.

NEXT: B read the delta 0ba1da9..5602380 when the librarian routes it; then E time the tip (fixstep ×3, all four rows, and the 298eaf6 control) when B's read is in.

BASE: C:/Users/nname/Downloads/t180-fresh 0ba1da9 (the packet's base; the work is on branch `d679-bankplan-cache-a` in `G:/consonance-scratch/a-d679/wt`)

SOURCES: `$S/prof1-*.out`, `$S/cnt1.out`, `$S/sv679.out`, `$S/redwhole.out`, `$S/xr_red2.out`, `$S/xr_green1.out`, `$S/xr_green2.out`, `$S/mut.log`, `$S/mut-*.out`, `$S/suite.log`, `$S/suite.out`, `$S/df.log`, `$S/df-*.out`, `C:/Consonance/data/heavy-run.lock`, `C:/Consonance/data/push-gate.jsonl`, builder `src/core/{adapter,even,extend,finish}.js`, `p-d678-timings-E_2026-11-27.md:626-633`, `p-d678-even-build-A_2026-11-27.md` 5.5.

### 2.14 The third commit (02:16Z, 11-29, at the chair's word: words only, no code, no run)

- Builder **`57c2a96`**: `CHANGELOG.md` only, :85-86 now say a write into the frozen plan throws (see the CORRECTION in 2.12).
- checked: the added lines plus the commit body → keyscan `{"keyLines":5,"terms":9,"termsHit":0,"hits":0}`, key shapes 0, local paths 0, his address 0.
- checked: `git push origin d679-bankplan-cache-a` at 02:16:10Z → `5602380..57c2a96`; `git ls-remote` → `57c2a967d6ba`; `push-gate.jsonl` row 02:16:10.182Z, decision `allow`.

## 3. The D642 profile on 57c2a96 (04:06Z to 04:25Z, 11-29, at the chair's word: no code, scratch only)

**The question.** E's D642 pair leans slower on the tip (+0.050 in the ratio, p 0.0566; rolling p95 7.1 against 6.8 ms). E's mechanism: a drag makes a new document every step, most of them miss the memo, and each miss pays the `frozenDown` walk. Asked:
- what share of a D642 step is `frozenDown`;
- how many `bankPlan` calls hit the memo and how many miss, per step.

**How.** Both runs are ordinary heavy-run holds at BelowNormal, not `--timing`. The first parked behind E's exclusive S14 hold (from 04:07:19Z), as designed, and ran after it.
- **Counters** (`p642/patch642.js`, on a `git archive 57c2a96` copy in `$S/p642/tree`, never committed):
  - in `bankPlan`, it counts asks, hits, misses kept, and misses not frozen;
  - it times, with hrtime, the `frozenDown` walk at bankPlan's call, `planOf` and the plan's freeze;
  - it counts the objects the walk newly visits;
  - `app/test/prof642.test.js`, a copy of D642's row 1 ("dragging the extra bank back toward level"), takes a snapshot of the counters around each of the 60 moves of each drag.
  - 3 runs, 04:19:5xZ to 04:20:00Z. Summarised by `sum642.js` → `d642-profile/sum642.out`.
- **Node's profiler**, with no counters: `--cpu-prof` on D642 row 1, unpatched. First one run on 57c2a96. Then 0ba1da9 (`$S/base0`) and 57c2a96 (`$S/p642/pure`), alternated, 3 each, 04:20:2xZ to 04:20:43Z. `cpusum.js` adds up each function's own time.

### 3.1 Hits and misses, per step

checked: `d642-profile/c{1,2,3}.json`, the totals over each drag's 60 moves, identical in all 3 runs:

| drag | asks | hits | misses, kept | misses, not frozen | per move |
|---|---|---|---|---|---|
| rolling | 114 | 6 | 108 | 0 | 1.9 asks: 0.1 hit, 1.8 miss |
| early 1 | 60 | 6 | 54 | 0 | 1 ask: 0.1 hit, 0.9 miss |
| early 2 | 60 | 6 | 54 | 0 | 1 ask: 0.1 hit, 0.9 miss |

- **E's description holds:** in D642's drag the memo almost never answers. Every document is frozen all the way down, so every miss is planned and kept; and nearly every document is asked once only.
- The 6 hits are at moves 50 to 55 of every drag. inferred: the drag has stopped moving the bank there (it ends at −12.63°), so the same document is asked again. Not checked.

### 3.2 The share of a step that is `frozenDown`

checked: `d642-profile/sum642.out` → the mean per move over the 60 moves; the share is the walk's time summed over the drag's moves, divided by the moves' time.

| drag | move median, ms | `frozenDown` per move, ms | objects walked per move | its share of the move | share on the p95 moves | `planOf` per move, ms | `bankPlan` share of the move |
|---|---|---|---|---|---|---|---|
| rolling (3 runs) | 5.74 / 5.93 / 5.98 | 0.040 / 0.035 / 0.043 | 47.1 | **0.72% / 0.63% / 0.74%** | 0.64% / 0.71% / 0.89% | 2.09 / 2.08 / 2.21 | 38.9% / 38.0% / 38.7% |
| early 1 | 3.00 / 3.33 / 3.07 | 0.016 / 0.016 / 0.017 | 16.2 | 0.57% / 0.48% / 0.56% | 1.01% / 0.52% / 0.76% | 0.60 / 0.64 / 0.60 | 21.5% / 19.9% / 20.8% |
| early 2 | 2.92 / 3.34 / 2.92 | 0.020 / 0.023 / 0.019 | 16.2 | 0.70% / 0.66% / 0.70% | 2.76% / 2.09% / 0.53% | 0.56 / 0.66 / 0.54 | 20.8% / 20.0% / 20.3% |

- The plan's freeze: 0.001 ms a move. The slowest single walk in any move: 0.32 ms (an early drag), in the rolling drag 0.19 ms.
- **The profiler agrees.** checked: `d642-profile/cmp-*-{1,2,3}.selfms.json` and `cpu.selfms.json` → `frozenDown`'s own time over the whole process (four drags and their mounts, about 1.4 s) is 6.1 / 6.8 / 8.2 / 8.5 ms on 57c2a96, about 0.5%.
- **Garbage collection** is not higher on the tip: 49.3 / 49.3 / 40.6 ms against 0ba1da9's 49.1 / 50.6 / 54.5.
- **The planner's own time** varies more between runs than between the trees:
  - 0ba1da9, `bankPlan` plus `docSamples`: 24.3 / 20.4 / 25.4 ms;
  - 57c2a96, `bankPlan` plus `planOf` plus `docSamples`: 19.1 / 31.1 / 22.3 ms.

### 3.3 What this explains, and what it does not

- **`frozenDown` is under 1% of a D642 move: about 0.04 ms on a rolling move of about 6 ms.** It is mostly paid on misses (all of its time is on misses kept; 0 on hits, because a known document's walk stops at the WeakSet).
- **It cannot by itself make the 0.3 ms in the rolling p95.** The walk on the moves that set the p95 is 0.6–0.9% of them, about 0.05–0.07 ms.
- inferred: the memo's other costs on a miss are smaller still (the freeze is 0.001 ms; a Map set and an eviction). So by these measures the memo adds about 0.05 ms to a rolling move, and nothing else in the profile moved by more than the runs' own spread.
- inferred: the lean in E's pair is either noise at D642's bar (0ba1da9 itself fails 2× in 3 of 15) or a cost these instruments do not see. Candidates are where the memo keeps 8 plans alive (their closures hold the runs' samples), or frozen plans read differently by the engine. I did not measure either.
- **The profiled runs are not timings:** under counters and `--cpu-prof` the ratio reads 1.62–2.93, and the row fails in 5 of the 10 runs it was read in (c1, c3, cpu, `cmp/pure-2`, `cmp/base0-3`), on both trees. E's session is the verdict.
- **On the cheaper frozen check the chair names:** it can save at most the walk, about 0.04 ms a rolling move, under 1% of it. I would not expect it to move D642 by its 0.10 margin. Not written, as asked.

**Its falsifier:** this explanation is wrong if E's pair tells slower and a profile with the walk replaced by a constant `true` (a scratch run, never shipped) removes the lean.

SOURCES (section 3): the chair's dispatch of 04:06Z; `p-d679-bankplan-timings-E_2026-11-28.md:148-157`; `$S/p642/run.log`, `c{1,2,3}.json`, `c{1,2,3}.out`, `cpu.out`, `cmp.log`, `cmp/*.out`, `cmp/*/*.cpuprofile`; builder 57c2a96 `src/core/adapter.js:442-450`, `app/test/core-extra-bank-drag-cost.test.js:74-103`. Copied in: `p-d679-bankplan-cache-A_2026-11-28_evidence/d642-profile/` (not the .cpuprofile files, which carry local paths; their sums are there).

**Where A stopped (05:04Z, 11-29, at the chair's STOP):** the amendment was void (the chair, 04:22:35Z) and nothing of it was written. The diagnosis run I had queued (D642 on 0ba1da9, 57c2a96 and 4 one-line scratch variants) was stopped by its own task id at about 04:23Z, before any test ran (no output written). But its waiter had already written an exclusive hold, `heavy-run.hold` (pid 21284, 04:23:16Z), which the stop left behind; my check then read only the two lock files, not that one. Cleared at 05:03:58Z by heavy-run's own rule (renamed aside to `heavy-run.hold.stale-21284-20261129T050358Z`; pid 21284 dead). checked: `heavy-run.js --status` → no exclusive hold, slots 1 and 2 free; no process of mine. The builder branch stays at 57c2a96, clean; the scratch variants stay in `$S/p642/var/`, never committed.
