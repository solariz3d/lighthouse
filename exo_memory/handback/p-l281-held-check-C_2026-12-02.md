# L281, pane C (the librarian's "L282"): the todo row's "held" check since 33c54aa, a read with no fix

Asked: "Collated 06:2x" in `loop/packet_t180_ci_red_L278_2026-12-02.md:54-56` (room ca3d36f1), and B's
`handback/p-l278-ci-B_2026-12-02.md` §4. Builder trees 313b95a (33c54aa's parent), 33c54aa and 2406936 (origin main). Seat: pane C
(seat 0845a868), machine L. Nothing changed, built or pushed.

## The answer: correct under 33c54aa's own rule. The hold is not broken; the row's check is stale.

- **On 33c54aa and on 2406936, the core lays every extra bank on his p2 down to −360°.**
  - The panel keeps each one, so the drag runs on to −360° with nothing to hold it.
  - On the built road (`adapter.js bankPlan`, read by me), the −360° bank stays within **0.2154°** of the document. 33c54aa's own
    test allows **0.5°** (`BUILT_TOL`, in its `bankAsBuilt`).
  - On 313b95a the same values past −142.55° are refused, and the drag is held at −142.55°. That is B's figure, reproduced.
- **The hold still works where the core still refuses.** The same drag on the same piece with the bank "early" is **held at −163.5°
  on all three trees**.
  - On 2406936 the core refuses every value past it (−164 to −360) with 33c54aa's own built-road refusal ("needs more than 500 m
    before the piece's end on this road").
  - The panel keeps −163.5 for each. So the panel holds where the core refuses, before and after 33c54aa.
- **Why the rolling piece is no longer held.**
  - Its first bank rolls over the whole piece, and the extra bank from 500 m turns it back the other way.
  - 33c54aa's message says that is exactly where "the builder keeps the bank as laid". The built road follows the document, so
    33c54aa's rule lays it.
  - The early piece's bank is at rest at the mark. There the built road rounds the change back over the hold, so it is refused.
- **What is stale is the row, not the code.**
  - `app/test/core-extra-bank-drag-cost.test.js:117` (2406936) asserts the rolling drag is "held short of where the pointer
    went" (`rolling.ended > -360`).
  - The row came in with a0fd3f5 (2026-11-06), four days before 33c54aa (2026-11-10). 33c54aa does not touch the file (its file
    list).
  - Its comment at `:105` still reads "held at −129.55".
  - The `todo` at `:110` hid it, as B found.
- **No line of code is named as broken, because none is.** The check that fails is `:117`, and it encodes the rule 33c54aa
  replaced. No fix made.

## 1. 33c54aa's rule, from its own diff and message (checked)

- **The message:** "Refuse an extra bank, width, cup or edge change only where the road as built cannot carry it".
- **Its CHANGELOG line:** an extra change "is now refused only where the built road would not reach its value and hold the one
  before its mark, measured on the built road … the bank below 26 m or where this piece's road, as the builder rounds it, would
  start the roll before the mark. Where the road turns, or where the change turns the bank back the other way, the builder keeps the
  bank as laid".
- **In `src/core/extend.js` (33c54aa's diff):**
  - `changeLists` no longer refuses a bank change its comfort length (31.5 m × √degrees) does not pass. It defers it.
  - `bankAsBuilt` lays the piece and reads `A.bankPlan` for it.
  - It refuses only if the built bank leaves the document by more than `BUILT_TOL` (0.5°) from 250 m before the mark to the
    mark, or leaves the document's range after it, or misses the end value by more than 0.5°.
  - Under `BANK_FIT_FLOOR_M` (26 m) it still refuses at once.
- So under its rule, any extra bank the built road carries within 0.5° is to be laid, however far it rolls. The roll's own ride is
  left to the adapter, which rounds whatever rolls faster than its bar (its doc comment).

## 2. The measurements (checked)

**The instrument.** `evidence/m281.js` is the row's own harness: lines 1-93 of 2406936's test file (the fake page, `mount`, `his`,
`dragBack`), with only its `require` paths re-pointed per tree (`evidence/meas.part.js` appended).
- It does the row's drag (60 moves of 24 px past what fits, the rolling piece after a warm early one).
- It types the extra bank at targets −90 to −360 through the handle's own entry (`panel.secondExtra`).
- For each: what the panel keeps; whether the core lays it (`TB.extendCorner` with the panel's options); and on the built road,
  `bankPlan`'s fn against the document's bank over [mark − 250, end]. This is stricter than 33c54aa's range test after the mark.
- It ran under heavy-run, BelowNormal (`j281.sh`, `j281.log`: 2 s a tree). Output `m_<tree>.json`, `m_table.txt`.

| his p2, rolling (whole-piece bank) | 313b95a | 33c54aa | 2406936 |
|---|---|---|---|
| the row's drag ended at | **−142.55** | **−360** | **−360** |
| typed −145 … −360: the panel keeps | −142.55 (each) | the value typed (each) | the value typed (each) |
| the core on the kept value | laid | laid (all 15) | laid (all 15) |
| built road off the document at −142.55 / −200 / −360 | 0.44° / – / – | 0.44° / 0.354° / **0.2154°** | the same as 33c54aa |
| the document's steepest roll at −360 | – | 1.592 °/m | 1.592 °/m |

| his p2, early (bank at rest at the mark) | 313b95a | 2406936 |
|---|---|---|
| the row's drag ended at | −163.5 | −163.5 (33c54aa also −163.5) |
| typed −164 … −360: the panel keeps | −163.5 | −163.5 |
| the core on the ASKED value (−164 … −360) | refused, "needs at least 500.5 m … 667.1 m" (comfort length) | refused, "needs more than 500 m before the piece's end on this road" (33c54aa's built-road refusal) |

(`evidence/m281e.js` → `me_table.txt` for the early rows.)

**His tracks, from copies** (`copies.taken`: his 17 tracks and 2 piece files, `cp -p`, sha256-checked against the originals,
which were not touched):
- 2 of the 17 do not parse (`BAD_DOC` on all three trees).
- In 9 others, 10 pieces have a bank that turns back past its two ends by more than 5°, as p2's extra bank does.
- Their steepest roll is 0.137 to 0.952 °/m. None comes near p2's −360° case.
- checked: `evidence/his281.js` → `his281.txt`. On every one of the 10, `bankPlan`'s built bank is **the same on all three trees to
  the 4th decimal** (built off the document by 0.07° to 19.0°, whole piece). So 33c54aa changed no built road of his.
- inferred: no saved track of his depends on the hold the row expects.
- His one recipe holds four extra banks (−27 at 145, 0 at 200, 25 at 255, 26 at 300, on 300 m). I did not lay it on the three
  trees.

## 3. What is left for the ruling (not done)

- **The row cannot stay as written.** Its "held" clause tests a hold that 33c54aa removed for this piece on purpose. A rewrite would
  keep the row's purpose (a drag that runs on past what fits, timed into the hold) on a case the new rule still holds. On today's
  code the early piece holds at −163.5°. Whether that keeps the row's timing meaning is for its owner.
- **The rule itself is a question for him, not a defect.** Under 33c54aa his p2 can take an extra bank of −360°: 448° of roll in
  500 m, through upside down, on a −90° corner. The built road carries it within 0.22°.
  - The adapter rounds the roll's changes to its bar. The steady roll (1.59 °/m) is not limited by any rule.
  - 0.4.39's CHANGELOG said "No change can be laid shorter than the road can ride smoothly". 33c54aa's line narrowed that for
    extra changes to "as short as the road as built can carry it". That was a choice made with his word of 2026-11-10 ("now the
    same thing happens when I want to bank the turn that u fixed", quoted in its `extend.js` comment).
- inferred, not checked: the drag's end at exactly −360° is the extra handle's travel limit (one full turn; `panel.js:451-456`
  handle the bank in whole turns), not a hold.

## 4. Corrections, hygiene

- My first scan of his tracks used `D.channelAt` in one script and `D.channelValue` in the other. The figures above are all
  `channelValue`, from one run.
- My built-road read over [mark − 250, end] is stricter than 33c54aa's own after the mark (range, not distance). It still passes
  at −360 (0.2154°).
- On −90 the read shows 0.5246°, over 0.5°. That value passes the comfort length, so 33c54aa never checks it on the built road,
  and 313b95a lays it too.
- Worktrees `C:/Users/zackn/AppData/Local/Temp/c-l281-{313b95a,33c54aa,2406936}` (detached) were added for the read and removed
  after. No file in them was edited.
- His copies stay in scratch.

## Sources

- `loop/packet_t180_ci_red_L278_2026-12-02.md:54-56`; `handback/p-l278-ci-B_2026-12-02.md` §3-§4;
- builder `git show 33c54aa` (message, CHANGELOG, `src/core/extend.js`), `git log` of the test file (a0fd3f5);
- 2406936 `app/test/core-extra-bank-drag-cost.test.js:94-122`, `app/core/panel.js:451-456`;
- evidence: `m281.js`, `meas.part.js`, `m281e.js`, `his281.js`, `j281.sh`, `j281.log`, `hr_status.txt`, `m_*.json`, `m_table.txt`,
  `me_*.json`, `me_table.txt`, `his281.jsonl`, `his281.txt`, `copies.taken`.
