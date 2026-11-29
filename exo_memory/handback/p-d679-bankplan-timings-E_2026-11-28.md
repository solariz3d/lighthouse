# D679b role 3: the timings of A's bank-plan memo, 5602380 against 0ba1da9 (pane E, machine D)

**The order** (the chair, 02:15:55Z, delivered 02:25:47Z on 11-29): packet D679b, role 3 (`exo_memory/loop/packet_t180_bankplan_cache_on_D_2026-11-28.md:72`).
- B's read of A's cache is CLEAN (`p-d679-bankplan-read-B_2026-11-28.md`). The only fix left is a CHANGELOG sentence, with no code.
- So time **5602380** (`origin/d679-bankplan-cache-a`) now:
  - `fixstep.js` ×3 on the four rows, with the 298eaf6 control;
  - then the drag-frame and sculpt-frame pairs, and D642, against **0ba1da9**.
- Register first; one `--run --exclusive --timing` hold through heavy-run's queue.

**Second-vantage was not mid-run when this arrived.** It had ended and was rung (branch `e-d679-second-vantage`, 0cfbc2d4), so nothing was stopped for this.

## REGISTERED BEFORE ANY RUN (02:3xZ on 11-29)

### What 5602380 is

- **Two commits on 0ba1da9** (`git log 0ba1da9..5602380`):
  - d7d57d8 "plan the built bank once per document";
  - 5602380 "say what a write into a frozen bank plan does".
- **The code change is `src/core/adapter.js` alone,** +22 −3:
  - `bankPlan(doc)` keeps the plan of a document frozen all the way down (`frozenDown`, remembered in a WeakSet). It keeps them in a Map of the 8 asked most recently, by identity, and freezes every plan it returns.
  - `docSamples` keeps a piece's bank samples only when its bank channel and knots are frozen.
  - The rest is CHANGELOG, MAP and two new test files.
- **The timed test files are the same blob at both shas** (`git rev-parse <sha>:<file>`):
  - `app/test/drag-frame.test.js` 2cc2dc0;
  - `app/test/sculpt-frame.test.js` 860ecbe;
  - `test/core_sculpt_modes.test.js` 0ce4e23;
  - `test/even_fixtures.js` 3842b1a.
- So a pair reads A's change alone. Unlike D679's combined tree, a told case here can be laid on this one change.

### The trees

Each is a detached worktree of mine under `G:/consonance-scratch/e-d678t/`, with 0 changes, read just before this commit:
- `wt-0ba1da9` at 0ba1da9;
- `wt-5602380` at 5602380 (new);
- `wt-298eaf6` at 298eaf6.

| session | what | trees |
|---|---|---|
| S12 | Even's fixture rows ×3, then the timer's positive control ×1, then D642 15 + 15 | fixtures on 5602380; the control on 298eaf6; D642 0ba1da9 against 5602380 |
| S11 | drag-frame, 5 + 5 | 0ba1da9 against 5602380 |
| S13 | sculpt-frame, 5 + 5 | 0ba1da9 against 5602380 |

### The bars, unchanged (the rules at `p-d678-timings-E_2026-11-27.md` :400 and :498)

- **Fixtures:** D421a's 20.7 ms (`STEP_BAR_MS`), read by A's `fixstep.js`, unchanged (a byte copy is in D678 A's evidence).
  - A row is **within** if all three medians are at or under 20.7, **over** if all three are above it, and **at the bar** otherwise.
  - The packet's bar: B- left and B- right within, and flat within.
  - **The positive control:** 298eaf6 must read all four rows over 20.7 ms, or the fixture verdicts are void.
- **drag-frame and sculpt-frame:** B's rule. That is a one-sided exact MWU at p < 0.01, with the median past the case's margin. Across the board means 14 of 17 for drag-frame and 8 of 9 for sculpt-frame. n is 5 + 5, final, alternated with the base first.
  - **Row 9 is read**, on the A/A of D679's S8, which met its NULL control in all 17 cases. No new A/A is run. That A/A is the latest on D, run on this machine the same evening.
  - **"Slower" is the verdict.** A case told faster is reported as information, not scored against a bar.
- **D642:** "slower" is a one-sided exact MWU at p < 0.05 and the median more than 0.10 higher. "At its bar" means the base's own runs both pass and fail at 2×. 15 runs each, alternated, base first.
- **The round check and the void rules stand as registered at :400.** A round starts only if the hold's age plus its runs at 210 s each stays at or under 88 min. A session with fewer than 5 whole rounds is void, and run again whole in a new hold.

### One hold for all of it: refused again, as the packet allows

The packet keeps the three-hold form ("E's chain679.js form (three holds, queued) stands", role 3), for the two reasons at :498:
- sculpt-frame cannot time under `--exclusive` (a child re-enters the holder's one slot, `heavy-run.js:433-436`);
- heavy-run ignores a hold at 90 min.

`chain680.js` queues them in the chair's order, each through heavy-run's own queue, with no polling:
1. **S12**: the fixtures, the control, then D642, under `--run --exclusive --timing`;
2. **S11**: drag-frame;
3. **S13**: sculpt-frame.

His game is checked before each hold, before every run and every 30 s during. A game stops the chain, and nothing of his is closed.

**`hold680.js` is new** (S10's `hold679.js`, reordered so the fixtures go first). Because the fixtures now come first, it checks before every fixture run that **my own exclusive hold stands**: a hold labelled "E D678 N3" with a start time, and the hold's token. Without both, it runs nothing.
- **Its control** (no hold on the machine, 02:27:07Z) wrote "STOPPED before any run: no hold readable in C:/Consonance/data (ENOENT)", and no fixture ran.
- A child exiting other than 0 also stops it.

### Predictions, registered now

12. **The fixture rows: all four within 20.7 ms.**
    - **Basis:** A's own three runs on the tip (A's hand-back §2.4): B- 14.2 to 17.2 ms, and flat 11.0 to 13.5 ms.
    - **Against it:** any row over or at the bar. **The outcome I would not want for the builder:** a B- row at the bar, that is, A's 17.2 ms run reproduced 3.5 ms higher.
13. **The control on 298eaf6: all four rows over.**
    - **Against it:** any row within. That would void 12.
14. **S11, drag-frame: not told slower in any case, and not across the board.**
    - **Basis:** for each new candidate document, the memo adds one `frozenDown` walk of its objects not yet seen. Every piece already seen is a WeakSet hit. It also adds a freeze of the plan. drag-frame's turn drag plans every new ghost document once, as before.
    - **The likeliest way it fails:** the walk on a long track's new document, per move.
    - **Against it:** any case told slower.
15. **S13, sculpt-frame: not told slower in any case.**
    - **Basis:** a grab's step plans its new documents once each, as before, plus the walk. A step that plans one document more than once now keeps the plan, so a case may be faster. Faster is not scored.
    - **Against it:** any case told slower.
16. **D642: not told slower, and 0ba1da9 at its bar on D.**
    - **Basis:** S10 had 0ba1da9 fail 2 of 15 at 2× and c522ea6 fail 6.
    - **Against it:** told slower; or 0ba1da9's 15 all on one side of 2×, in which case "at its bar" is refuted and said so.

BASE: C:\Users\nname\Downloads\t180-fresh 5602380 against 0ba1da9 (control 298eaf6)
SOURCES: the chair's ring of 02:15:55Z; `exo_memory/loop/packet_t180_bankplan_cache_on_D_2026-11-28.md:72`; `p-d679-bankplan-cache-A_2026-11-28.md` §1.4 and §2.4-2.5; `p-d679-bankplan-read-B_2026-11-28.md`; `git diff 0ba1da9 5602380 -- src/core/adapter.js`; the evidence folder's `hold680.js`, `chain680.js` and `ctl_hold680.log`

## RESULTS (written 04:1xZ on 11-29)

**Outcome:** the packet's bar is met on D.
- **The fixture rows on 5602380 are all four within 20.7 ms, in all three runs:**
  - B- left 15.1 / 15.3 / 14.7;
  - B- right 14.4 / 14.1 / 14.6;
  - flat left 12.7 / 12.9 / 12.3;
  - flat right 11.5 / 11.5 / 11.2.
- **The positive control is met:** 298eaf6 reads all four over.
- **Nothing is told slower:** drag-frame (0 of 17), sculpt-frame (0 of 9) and D642.
- **But D642 leans:** its secondary rolling p95 reads 0.3 ms higher on the tip at one-sided p 0.0098, and the tip fails 2× in 7 of 15 runs against 0ba1da9's 3. Neither is the scored rule, and both are said below.
- **Predictions 12 to 16 hold.**

**Where:** `p-d679-bankplan-timings-E_2026-11-28_evidence/d679b/`. It holds `chain.log`; `s12/` (`hold680.log`, `fix-1..3.out`, `fixctl-298eaf6.out`, `d642/`); `s11/`; and `s13/`. Each `analysis.txt` is `analyse678.js`'s, unchanged.

### The holds

| hold | written | runs from | released | drain |
|---|---|---|---|---|
| S12: the fixtures, the control, D642 | 02:28:28Z | 02:36:23Z | 02:38:59Z | 7.9 min, P's mutant-5 slot |
| S11: drag-frame | about 02:39:01Z | 02:51:46Z | 03:21:37Z | 12.7 min |
| S13: sculpt-frame | 03:21:40Z | both slots at 03:36:50Z | 04:04:16Z | 15.2 min |

- **The sessions were whole:** S11 and S13 each ran 5 whole rounds. Every round started well inside the 88 min check: the last round of each began at a hold age of about 37 min.
- **His game:** not seen. The game list was empty in all 50 timed runs, before each hold and during.
- **Nothing stopped,** and the three worktrees have 0 changes afterwards.
- **"Quiet by the record"** sees locks and games only.

### The verdicts

**Even's fixture rows, `fixstep.js` on 5602380** (the median of 5 steps, ms):

| row | run 1 | run 2 | run 3 | verdict | 0ba1da9 (S10, mine) | 298eaf6 now (the control) |
|---|---|---|---|---|---|---|
| flat, left | 12.7 | 12.9 | 12.3 | **within** | 12.6 / 13.5 / 12.9 | 31.4 |
| flat, right | 11.5 | 11.5 | 11.2 | **within** | 11.3 / 11.5 / 11.6 | 23.9 |
| B-, left | 15.1 | 15.3 | 14.7 | **within**, by 5.4 to 6.0 | 21.8 / 22.1 / 23.3 | 50.6 |
| B-, right | 14.4 | 14.1 | 14.6 | **within**, by 6.1 to 6.6 | 21.4 / 21.3 / 21.5 | 46.8 |

- **The positive control is met:** all four rows read over 20.7 ms on 298eaf6.
- **On B-, bankPlan in a step** is 3.7 to 4.2 ms on the tip, against 11.5 to 12.0 at 0ba1da9 (S10). toSegments is 6.6 to 7.0, against 13.0 to 13.9.
- **Flat is as it was:** every flat median is within 0.6 ms of S10's.
- **Prediction 12 holds** (all four within), and **13 holds** (the control is over). My unwanted outcome, a B- row at the bar, did not occur. The highest B- median is 15.3.

**S11, drag-frame** (5602380 against 0ba1da9, 5 + 5): **not told in any of 17 cases, and not across the board.**
- 5602380 is higher in 5 and lower in 6 (sign p 0.9755).
- Row 9 is read, on S8's A/A: 1.731 against 1.663, above p 0.2738. 0ba1da9 sits at its bar (1 of 5 fail at 2×, the tip 2 of 5).
- The smallest above p is 0.0238 (row 6, +0.3 against a margin of 0.67), then 0.0278 (row 2 aqua, +0.2 against 0.3). Neither reaches 0.01 or its margin.
- **Prediction 14 holds.**

**S13, sculpt-frame** (5602380 against 0ba1da9, 5 + 5): **not told in any of 9 cases.**
- 5602380 is higher in 1 and lower in 4 (sign p 0.9980). Nothing is told faster either: row 4a is −0.4 ms with below p 0.1230.
- Rows 2 and 4a are over 6 ms on both trees in every run, as before.
- **Prediction 15 holds.**

**D642, in S12** (5602380 against 0ba1da9, 15 + 15): **not told by the rule.**
- The ratio is 1.980 against 1.930: +0.050 against a margin of 0.10, above p 0.0566.
- 0ba1da9 sits at its bar: 3 of 15 fail at 2×.
- **Prediction 16 holds by its registered terms.**
- **Said because it leans:**
  - the tip fails 2× in 7 of 15 runs, against 3;
  - the secondary rolling p95 is 7.1 against 6.8 ms, one-sided above p 0.0098;
  - the ratio's own p is 0.0566.
  - Secondaries are not scored, and 0.3 ms on a p95 is under every margin the room uses. But three readings leaning the same way are worth one more D642 pair on D if the chair wants the lean settled. This is a suggestion, not a verdict.
  - **inferred, not measured:** D642's scene plans its documents through the same `bankPlan`. If a cost was added, the per-call `frozenDown` walk on a document not yet seen is where I would look first.

### The predictions, scored

| # | prediction | result |
|---|---|---|
| 12 | all four fixture rows within 20.7 ms | **holds** (B- 14.1–15.3, flat 11.2–12.9) |
| 13 | the control over on all four | **holds** |
| 14 | drag-frame not told | **holds** (0 of 17) |
| 15 | sculpt-frame not told | **holds** (0 of 9) |
| 16 | D642 not told, and 0ba1da9 at its bar | **holds** (3 of 15 fail at the base); the lean is above |

**What D resolves:**
- drag-frame: 0.31 to 3.01 a case (S8's A/A);
- sculpt-frame: 0.31 to 1.61 ms (S3);
- D642: 0.28 in the ratio (S1).

**"Not told" means not told from noise at these counts.**

## S14: ONE MORE D642 PAIR, REGISTERED BEFORE THE RUN (04:1xZ on 11-29)

**The order** (the chair, 04:06:10Z, on the librarian's ruling of 04:05Z): one more D642 pair, **57c2a96 against 0ba1da9**, 15 + 15, under the same registered rule. What counts as settled either way is registered before the run, and committed. It runs in one `--run --exclusive --timing` hold through heavy-run's queue. A profiles the same thing outside my hold, with no timing figures.

### The trees

- **57c2a96** (`origin/d679-bankplan-cache-a`) is one commit on 5602380, and it changes `CHANGELOG.md` only. `git diff --quiet 5602380 57c2a96 -- src app test` exits 0, so the code is the code S12 timed.
- `wt-57c2a96` is new, a detached worktree with 0 changes. `wt-0ba1da9` is S12's, with 0 changes.
- **The timed file** is `app/test/core-extra-bank-drag-cost.test.js`, the same blob (ba0b4fc) at both shas.
- **This pair is a fresh draw.** It is not pooled with S12's 15 + 15, and S12's runs are not carried over.

### The rule, unchanged

- 15 runs each, alternated, base first.
- **"Slower":** a one-sided exact MWU at p < 0.05, AND the tip's median ratio more than 0.10 above the base's.
- **"At its bar":** the base's own runs both pass and fail at 2×.

### What counts as settled, registered now

- **SETTLED SLOWER:** this pair is told slower by the rule. The memo then costs D642 more than its margin, and the lean in S12 was real. The mechanism I named (the `frozenDown` walk on documents the memo has not seen) is then A's profile's to confirm or drop. I do not infer it from timings.
- **SETTLED NOT SLOWER:** this pair is NOT told by the rule, AND the tip's median ratio is at most 0.10 above the base's. That means any cost the memo adds to D642 is inside the rule's margin on two pairs of two.
- **UNSETTLED:** not told, but the tip's median ratio is more than 0.10 above the base's (a lean past the margin without p < 0.05). I say so, and I run no third pair without the chair.
- **Information, not scored,** reported as in S12: each tree's count of runs failing at 2×, and the secondaries (rolling p95, early p95). They do not move the verdict either way. S12's lean was read from them, and that is why it is re-run rather than ruled on.

### Prediction, registered now

17. **SETTLED NOT SLOWER.**
    - **Basis:** S12's own difference was +0.050, half the margin. D resolves about 0.28 in this ratio at 15 + 15 (S1).
    - **Against it:** told slower, or UNSETTLED.
    - **If it is told slower,** both S12's three leaning readings and this pair point the same way. I will say the memo slows D642 by more than its margin, not that it is noise.

### The program

**`hold681.js`** is hold680.js with the fixture rows removed and nothing else changed.
- Before D642 it checks that **my own exclusive hold stands** (`holdage678.js`) and that the hold's token is set.
- **Its control** (no hold on the machine, 04:06:40Z) wrote "STOPPED before any run: no hold readable in C:/Consonance/data (ENOENT)", and nothing ran.
- His game is checked before and every 30 s during. A game ends my child only, and nothing of his is closed.

## S14 RESULTS (written 04:2xZ on 11-29)

**Outcome: SETTLED SLOWER, by the rule registered at 37dea2b3 before the run.** Prediction 17 is wrong.
- **The ratio:** 57c2a96's median is 2.070 against 0ba1da9's 1.930. The difference is +0.140, past the 0.10 margin, at one-sided above p 0.0379 (< 0.05).
- **The 2× bar:** the tip fails it in 10 of 15 runs, against the base's 6 of 15. The base sits at its bar (its own runs both pass and fail), as in S10 and S12.
- **So:** the bank-plan memo costs D642 more than its margin on D. S12's lean (+0.050, p 0.0566, 7 of 15 against 3) was the same effect, read below the rule.
- **What this does NOT say:** why. The `frozenDown` walk on documents the memo has not seen is still only my named guess. A's profile is the instrument for it, and I infer nothing from timings.
- **What it does not undo:** the packet's bar. Even's B- step on this code is 14.1–15.3 ms (S12), down from 21.3–23.3.
- **The tension for the chair:** the memo trades a ~6.5 ms cut in Even's drag step for a told cost in D642's extra-bank drag. On the tip, D642's own 2× row fails in 10 of 15 runs on D.

**Where:** `_evidence/d679b/s14/`: `hold681.log`; `d642/` (`d642.log`, `d642.jsonl`, `analysis.txt`, `analyse678.js`'s, unchanged); `s14.console.txt`.

### The hold

| hold | written | runs from | released | drain |
|---|---|---|---|---|
| S14: D642 15 + 15 | 04:07:19Z | 04:17:32Z | 04:19:55Z | 10.2 min, P's mutant-5 slot 1 |

- **Every run was whole:** 30 runs kept, 15 + 15, alternated, base first.
- **His game:** not seen; the game list was empty in all 30 runs.
- **Quiet by the record:** 30 of 30, busy 2.9–13.2 % before each run.
- **The worktrees** `wt-0ba1da9` and `wt-57c2a96` have 0 changes.
- **A** profiled outside the hold; by the order, heavy-run parks it while my hold stands. I did not check whether anything ran beside my runs; "quiet by the record" sees only locks and games.

### Every sample (ratio, `analysis.txt`)

- **0ba1da9:** 1.86 2.05 2.05 1.84 2.09 1.9 2.19 1.93 1.95 1.87 1.8 1.89 1.82 2.28 2.07
- **57c2a96:** 2.06 2.07 1.65 2.26 2.34 1.99 2.02 2.08 1.99 1.93 2.07 2.11 2.1 1.92 2.14

**The secondaries** are information only and not scored. This time they do NOT lean:
- rolling p95: 7.2 against 7.1, above p 0.2449;
- early p95: 3.5 against 3.7, above p 0.8786.

So S12's p 0.0098 on the rolling p95 did not reproduce. The ratio's lean did.

### Scored against the registration

| registered outcome | condition | met? |
|---|---|---|
| SETTLED SLOWER | told by the rule | **yes**: +0.140 > 0.10, p 0.0379 < 0.05 |
| SETTLED NOT SLOWER | not told, median within 0.10 | no |
| UNSETTLED | not told, median past 0.10 | no |

**Prediction 17 (SETTLED NOT SLOWER): wrong.**
- **My basis** was S12's +0.050, half the margin. The new draw gave nearly three times that.
- **How the two pairs differ:** the base medians are the same (1.930 in both), and the tip moved from 1.980 to 2.070.
- **Spread:** D resolves about 0.28 in this ratio at 15 + 15 (S1). So two pairs 0.09 apart in the tip's median are within D's spread. Both lean the same way, and one of them is told.
- **No pooling,** as registered. I run no third pair without the chair.
