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

## 0b. The read moved to O's new tip; registered before that diff exists

The ruling "Ruled 05:2x" (`3890f9bb`, packet L277) puts the 24 h floor in. The ledger's 05:23 row withdraws my read of 12c3571 until O's new
tip. This file is therefore not scored on 12c3571. §1 records what carries over, and no verdict is given there.

**Added conditions, for the new tip:**
- **R5, the floor is the ruling's words.** A lap is skipped only when a later lap was filed after its last row AND that last row is more than
  24 h old. "More than" means a lap whose last row is exactly 24 h old stays head. "Old" means against now (the moment the pulse reads), the
  reading under which O's "1 of 100" (L182, silent 24 h 4 min) is measured.
- **The shapes** (run in my model and against the code):
  - F1: filed-over within 24 h stays head;
  - F2: abandoned for days, skipped;
  - F3: exactly 24 h, stays head;
  - F4: 24 h + 1 ms, skipped;
  - F5: last row 50 h old with the filing 10 h after it, skipped against now (it would stay head if age were read against the filing).
- **Fails if** any shape differs from my model under now, or the code reads age against something the hand-back does not name.

## 1. Interim, on 12c3571 (carried to the new tip; no verdict here)

**My model and the comparison** (`l277/shapes.js` in my scratch).
- I wrote the rule from O §1 as an independent model, not from O's code.
- It is compared with `headLap` on 15 named shapes and on 20,000 generated ledgers:
  - 2 to 5 laps;
  - 2 to 9 rows each, with map, opened and void rows;
  - ties, and missing `at`.
- **12c3571, no floor: 0 disagreements** on the shapes and on the 20,000 ledgers.
  - Shape 1 (a lap re-opened after a filing): led, by a chain row or by a map row.
  - Shape 2 (two open at once, both live): the newest led.
  - Shape 3 (X's last row after Y's filing): X led.
  - Shape 4 (a tie at the same `at`): not skipped (the comparison is strict).
  - Shape 5 (rows out of order in the file): the same head.
  - Shape 6 (the filer re-opened): its old filing no longer skips anyone.
  - Shape 7 (void): not a filing.
  - Shape 8 (three open, the newest idle under a later filing): the next one led, not none.
- **The comparison bites:**
  - `>=` for `>`: 276 of 20,000 disagree, and shape 4.
  - The last row from chain rows only: 139 disagree, and shape 1b.
- **Found:** removing `f.lap !== o.lap` changes nothing on 20,000 ledgers. An open lap's newest chain row is never `filed`, so its own filing is
  never in the list. The guard is redundant. O §3's reason ("only OTHER laps' filings do") is true, but not why a lap re-opened after its own
  filing leads. It leads because it is open by definition. Harmless; noted.

**R4, my own replay** (`l277/replay.js`, over a copy of `data/lap.jsonl` cut at 2,846 rows, O's count):
- 177 episodes: **100 live**, 77 abandoned.
- Next rows: working 79, return-leg 6, handbacks-in 5, dispatched 5, opened 5. That is O's breakdown exactly.
- Skipped for a median of 6 min (O 7; my median takes the lower middle), a 90th percentile of 86 min and at most 1,443 min. Both match O.
- With the 24 h floor: **1 live** (L182, 1,443 min), and 29 abandoned caught (O 30). Inferred: the one-episode difference is how I end an
  episode with no next row.
- **O's step-5 figure holds.**

**R2, a head site the fix does not reach** (checked: `consonance/src-tauri/src/main.rs` `chain_state_from`):
- The app's `chain_state` command carries `openLaps` "verbatim" in Rust and takes `open.first()` as the position. That is the old head.
- `ui/chain-indicator.js` takes its POSITION from `chain_state` (its :456 and :636).
- So in a state like the night's, the app's chain indicator would still have shown L262. Today it agrees: open laps are L277 and L278, and both
  readers name L277.
- Out of O's ordered scope (chain-status.js only, and no build in this lap). It is a finding for the librarian. The keep-warm's owed visit reads
  `chain-status.js --owed-json` (main.rs :15309), so it does get the fix.

## 2. Verdict on 3fdc035: NOT CLEAN as registered, on R2 alone. Everything O was ordered to build is CLEAN.

- **R1, R3, R4 and R5 hold.** The fix does what "Ruled 05:2x" says, by checks that are not O's.
- **R2 fails.** A second head site exists, the app's `chain_state` in `main.rs`, and it still takes the old head. That site is outside the
  packet's ordered scope (chain-status.js only, and no build in this lap), so it is not a fault in O's work.
- **What makes it CLEAN** is one of:
  - (a) the librarian rules R2 out of this lap and opens its own lap for `main.rs`;
  - (b) the same rule is ported to `chain_state_from`.
- The branch is safe to land as it stands: it changes nothing the app reads.

**R1, the code is the rule** (checked; `shapes.js`, my own model from O §1 and the ruling's words, not O's code):
- **3fdc035 against the model, floor 24 h read against now: 0 disagreements** on 16 named shapes and on 20,000 generated ledgers.
  - Re-opened after a filing: leads (1a by a chain row, 1b by a map row, 1c after its own filing).
  - Two open at once, both live: the newest leads.
  - **The edge:**
    - F3 (last row exactly 24 h old): head;
    - F3b (24 h − 1 ms): head;
    - F4 (24 h + 1 ms): skipped;
    - F1 (filed over within the day): head;
    - F2 (days old): skipped.
  - F5 (last row 50 h old, the filing 10 h after it): skipped. The code reads age against now, as O's comment and the ruling say.
- **The comparison bites:**
  - the floor's `>` made `>=`: F3 disagrees;
  - the floor removed: 1,388 of 20,000 and F1, F3;
  - a model reading age against the filing: 1,038 disagree. So it can tell the two readings apart.
- On 12c3571 the earlier mutants also bit (`>=` for the filing comparison 276; chain rows only 139).

**Can a live lap still be skipped by mistake?** Yes, only one silent for over a day.
- My replay (§1, R4), with the floor, finds 1 of the 100 live episodes: L182, silent 24 h 4 min while its panes held it. That is the same as O's.
- No rule on row ages alone can tell it from an abandoned lap. O says this, and it is true.

**Does L262's shape still read n/a?** Yes (checked: `l262.js`, `owedVisit` on 3fdc035):
- my own ledger:
  - L262 dispatched and never filed, L276 filed after it;
  - at 5 days: `n/a` ("…filed after its last row, which is over a day old");
  - at 12 h, with L276 filed at 6 h: **L262 is still the head**. That is the floor's stated cost: up to a day of its round counted.
    (`state: unknown` there is only my temp folder's missing letters file.)
  - At 24 h + 1 min: n/a again.
- **The real ledger,** a copy cut just before L262's own filing row (2,815 rows), at its last row's moment: `n/a`.

**R3, the counts** (checked; O's worktree at 3fdc035, each file alone, TAP, through heavy-run):
- `chain-status.test.js` **177/177**;
- `lap-row.test.js` **142/142**;
- `ask.test.js` **42/42**;
- `ui/chain-indicator.test.js` **1/1**.
- O's floor row against 12c3571's chain-status.js, in a detached worktree of mine (removed after): **176/177**, the floor row the one failure.
  Red first holds.
- O's amendment of "L277 THE BAR" (its `now` moved to three days after) is by name, and it asserts the same things.

**R4: held** (§1: 100 live episodes, and 1 under the floor, L182).

**R5: held** (the edge above).

**R2: failed as registered** (§1): `main.rs` `chain_state_from` takes `open.first()`, and `ui/chain-indicator.js` takes its position from it.

**Predictions:**
- P1 **held**.
- P2 **wrong**: shapes 4, 5 and 6 agree; the tie is strict, file order does not matter, and a re-opened filer no longer counts.
- P3 **right**: the head site is in `main.rs`.

**A remark, not a condition:** `f.lap !== o.lap` in `headLap` is redundant (an open lap is never filed). Harmless.

**Machine:** no worktree of mine is left (the base one was removed by its run). The ledger was read from copies in my scratch. Evidence,
untracked: `handback/p-l277-read-headlap-B_2026-12-02_evidence/`.

NEXT: librarian call_chair with this hand-back's path when the read is read
