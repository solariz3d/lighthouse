# L277 read, pane B (machine L, Opus 5.5): O's head-lap fix, non-author

BASE: C:\Consonance\lighthouse d5a5af4a; O's branch l277-headlap-o 12c3571 (worktree lh-wt-o-l277), consonance/tools/chain-status.js
SOURCES: loop/packet_lighthouse_first_L277_2026-12-02.md ("O, build" and "B, read"); handback/p-l277-headlap-O_2026-12-02.md (whole)

## 0. Registered before the diff is opened

I have read the packet's two sections and O's hand-back whole. I have not opened `git diff aa5c2c3e 12c3571`.

**The rule I hold the code to** (O §1, in my words):
- the head is the newest open lap such that no OTHER lap, filed (its newest chain row is `filed`), has its filing after this lap's last row of any
  stage;
- a lap with no finite `at` is never skipped;
- `openLaps` and `staleLaps` are unchanged.

**Conditions for CLEAN. Each is scored after:**
- **R1, the code is the rule.** On ledger shapes I build myself (not O's rows), `headLap` names exactly the lap the rule names, and `owedVisit` and
  `line()` follow it. Fails if any shape gives a different head. The shapes:
  1. a lap re-opened after a filing (by another lap, and after its own `filed`);
  2. two laps open at once, both live, with no filing between;
  3. a lap whose last row comes after a later lap's filing;
  4. a filing and a last row at the same `at`;
  5. ledger rows out of time order in the file;
  6. a lap filed and then re-opened, which is no longer filed: does its old filing still skip others?;
  7. a `void` lap;
  8. three open laps with the newest skipped: the next one must be picked, not "none".
- **R2, no head site missed.** Every place in `consonance/` that takes a head from `openLaps(...)[0]` or similar either uses `headLap` or is shown
  not to be a head of the pulse. Fails if a live head site still takes the old head.
- **R3, the counts.** I re-run `chain-status.test.js` and the files that require chain-status.js in O's worktree, and the new rows against
  aa5c2c3e's chain-status.js. Fails if a count differs from O's, or the bar row passes on the base.
- **R4, O's step-5 figure holds by a count of my own.** Independently of `o_skip_replay.js`, I count live laps skipped over a copy of the real
  ledger, by my own definition. Fails if mine differs from O's 100 by more than the definitions explain.

**On "can a live lap be skipped by mistake":** O says yes, by design, about 100 times, briefly. If R4 confirms it, that is the rule's stated cost and
a ruling (the 24 h guard), not a NOT CLEAN.

**Predictions:**
- P1: R1 holds on shapes 1, 2, 3, 7 and 8.
- P2: at least one of shapes 4, 5 or 6 shows the code and O's wording disagree.
- P3: R2 finds one more place that takes the old head, perhaps in a hook or the UI, left unchanged.
