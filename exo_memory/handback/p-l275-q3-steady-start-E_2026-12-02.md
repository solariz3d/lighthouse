# L275 Q3, pane E: a new piece starts steady after a grab at the end

Packet `exo_memory/loop/packet_t180_release_0442_on_L_2026-12-02.md`, "Role Q3" (room 711dbc8f). Builder base 98ff3b0 (origin
`main`, v0.4.41). Branch `l275-q3-steady-start`, worktree `C:\Consonance\t180-wt-e-l275`. Seat: pane E.

## 0. Registered before any code (2026-12-02 06:3x UTC)

### The guard's question, answered before building

Can the code tell what the road was doing from what a grab or nudge added? **For the height and sideways offsets, yes.** Below
are the checks behind that, all at 98ff3b0. For the bank, cup and edges, no answer is given, and those channels are not touched.

- checked: `src/core/README.md:209-218`. `h` and `l` are the OFFSET channels: "a hill (+) or a dip (−)", "a swerve", laid on
  the base line AFTER the base geometry (`offsetPath`). The road's own line is the base: the turn `kh` and the climb `kv` are
  integrated into it, and the offsets are added on top.
- checked: `src/core/sculpt.js:171-174`. The brush modes that write `h` and `l` are hill, swerve and value.
- checked: `app/core/panel.js:1258`. The zone grab's follow writes `{ h, l, w, phi, c }`.
- checked: `app/core/panel.js` `extendOptions` (:212-244). The panel never types a target for `h` or `l`. Turn, climb, bank,
  width, right width, cup, edge, edge start and tube are typed; the offsets are not.
- checked: `src/core/document.js:181`, `src/core/jump.js:52` and `src/core/piece.js:219`. A flight, a jump's landing and a
  jump insert set both offsets to 0 in value and slope. No other core module writes them (grep of `src/core` for
  `targets.l`, `targets.h`, `l:` and `h:`).
- inferred: a head whose `h` or `l` is still changing got that slope from Sculpt, either directly or carried on by an
  Extend from such a head. So holding the offsets holds only what a grab or nudge added.
- The turn and climb (`kh`, `kv`) are untouched. A circle stays a circle and a clothoid stays a clothoid (`extend.js:2`).
  - A rate brush ("turn or climb harder from here on", `sculpt.js:174`) also writes `kh`/`kv`, and it carries on as today.
  - inferred: that brush's stated intent is to carry on, and its channel is the road's own turn.
- **Not held, and named as open:**
  - The grab's follow also writes the bank `phi` and the cup `c`, and a value brush writes the bank, cup, edges and rise.
  - The width hold (L264) measured those channels and left them as before, and the packet's cases are the offsets.
  - Whether a bank grab at the head runs on is measured in §3 below, and asked of the chair. It is not built.

### The build

The width hold, widened to the offsets. In `extend.js`, each offset channel is held when all of these are true:
- it has no target;
- the head's slope is not 0;
- the track is not empty.

A held offset is brought to rest at the head's own value:
- over the same ramp as the width (`startRampM`, the first knot span, at most 20 m);
- laid last on the same inserted knots by `layHold`, after Turn by's solve (`turnby.js` `withHold` already lays what `extend`
  plans).

The joint keeps the head's value and slope (C1). A head whose offsets are level is not touched.

### The rows (a row passes only as written; default to refuted)

**R1, the drift is gone. Red on 98ff3b0, green on the branch.** Every new piece is laid by Extend as shown, through
`extendOptions` with every field blank.

The cases:
- (a) 2 × 1000 m bowl, a local sideways brush of 2 m at s 1980, r 60, then a new piece of 100, 300 and 1000 m (§4 of my L270
  hand-back);
- (b) the same with height;
- (c) C's case: the flat turn of four 60 m × 30° corners, one width grab with one rim held at s 575, r 30, to 16 m, then a new
  100 m piece (`p-l270-n4a-files-C_2026-11-28.md` §5). Both `l` and `h` are read.

For each new piece, measured on its own control points via `D.channelAt` every 0.5 m:
- **Green:**
  - from the hold's ramp end R to the piece's end, `l` and `h` equal the head's value within 1e-9 m;
  - the end slope is 0;
  - inside the ramp, they stay within the head's value ± (|head slope| × the first knot / 3 + 1e-4 m);
  - the joint's value and slope equal the head's.
- **Red at 98ff3b0:**
  - the end value is off the head's by more than 1 m on the 300 m and 1000 m pieces of (a) and (b);
  - in (c), by more than 1 m sideways on 100 m (C measured 12.00 − (−1.05)).
- Falsifier: any 300 or 1000 m case off by 1 m or less at 98ff3b0 means the red half is not shown. Any green case past its bound
  means the hold rings, which is the unwelcome outcome named below.

**R2, what the road itself does is the same, byte for byte.** `JSON.stringify` of the document after each Extend, equal at
98ff3b0 and on the branch:
- (a) a constant turn: bowl, a 200 m piece typed at 30° per 100 m, then three Extends as shown (100, 300, 1000 m). The turn
  `kh` is constant along every new piece (a circle).
- (b) a clothoid: a rate brush on `kh` at the head (s0 = end − 5, r 20, as `core-width-hold.test.js` brushes), then Extend as
  shown. The turn carries on as today.
- (c) a hill whose window ends short of the head (s0 1500, r 200, §4's control), then Extend as shown.
- (d) a width-only brush at the head (the rate brush on `w`, `core-width-hold.test.js` `brushedAtHead`), then Extend as shown.
  The width hold is unchanged.
- (e) Turn by after the sideways grab of R1(a): `extendCorner` 90° over 200 m.
  - Its `kh` control points are byte-equal at 98ff3b0 and on the branch.
  - Only `h` and `l` may differ.
- Falsifier: any byte that differs in (a) to (d), or any `kh` that differs in (e).

**R3, the ghost still lies on the placed piece.** The 34 cases of my L270 read (`e270.js`, evidence of
`p-l270-read-ghost-E_2026-11-28.md`), run on the branch, read 0 m on stations, head and mesh, one live model per case.
- Plus `ghostlen.js` (after the grab at the head, the next piece's ghost head against placing): 0 m on the branch.
- Falsifier: any case above 0 m.

**R4, his tracks open and save the same.** His 16 tracks, copied to scratch (`l275e/cp`, neutral names, hashes in
`copies.taken`), are opened and saved through the shell, with byte-equal output at 98ff3b0 and on the branch.
- Extended as shown (100 m) at their own heads: byte-equal wherever the head's `h` and `l` slopes are both 0.
- Each head whose slope is not 0 is listed, with what changes.
- Falsifier: a save that differs, or an extend that differs at a head with level offsets.

**R5, the tests.** These run green on the branch:
- the touched files' tests: `test/core_extend.test.js`, `app/test/core-width-hold.test.js` and the new offset-hold test;
- the eight mutation harnesses that name `src/core/extend.js` (grep of `test/*mutation*` for `extend.js`): `core_width_hold`, `core_ramp`, `core_right_width`,
  `core_smooth_ramps`, `core_xsec`, `core_cup`, `core_bank_flow`, `core_landing_xsec`;
- `turnby.js` only if it is touched.

Mutation runs are reported as applied N / caught N / NOT APPLIED N. Every existing mutant stays APPLIED, and new mutants for
the offset hold are each caught.

### The unwelcome outcome, in the words that would make it true

- "The held offset swings past the head's value by more than its second control point, or is not on the head's value from the
  ramp's end."
- "Turn by lays a different turn after a grab than at 98ff3b0."
- "A constant turn, a clothoid, a hill short of the head or a width-only brush extends to different bytes."
- "A ghost case reads off the placed piece."
- "A track of his saves to different bytes."
- "An existing mutant is NOT APPLIED."

And above all: "the code cannot tell the road's offsets from a grab's". That would be a stop before building. §0 says it can
for `h` and `l`, on the checks named.

### My bias

I found this drift (L270 §4), and I want the fix to be small and the width hold's twin. That pulls me toward under-looking for
a case where an offset slope at the head is the road's own and not a grab's. The check against it is the grep above, and R2(e)
and R4's listed heads.

## 1. The build

On branch `l275-q3-steady-start`, from 98ff3b0. The sha is in §6. Files:

- `src/core/extend.js`:
  - `holdO` is the offsets still changing at a head with no target. `hold` now carries them beside the width (`holdWidth`, the
    old `hold` object, unchanged).
  - `layHold` lays each held offset as it lays the width: the head's pair is set again on the new first knot, then
    `rampControl` brings it to rest at the head's value by the ramp's end.
  - Every anchor of the width hold's mutants is kept: its 13 mutants are all still applied and caught (§5).
- `app/test/core-offset-hold.test.js` (new): 10 rows.
- `test/core_offset_hold_mutation.test.js` (new): 11 mutants, built as `core_width_hold_mutation.test.js` is.
- `CHANGELOG.md`: one line under Unreleased ▸ Changed. It has no words of his.
- `MAP.md`: the `extend.js` line names `holdO`, the rows and the mutants.
  - Its file counts ("127 test files", "200 files") were already off at 98ff3b0 (`git ls-files app/test` gives 179). They are
    left as they were.

`turnby.js` is not touched. Its `withHold` already lays whatever `extend` plans, and its comment "null when the head's width is
level" is now one clause short. That is left for Q4 or a later pass.

## 2. Results by row

Evidence folder: `p-l275-q3-steady-start-E_2026-12-02_evidence/`. The base is a detached worktree at 98ff3b0.

**R1, the drift: green on the branch, red at 98ff3b0. One registered clause fails as worded (the joint).**

checked: `q3.js <tree> <label>` → `q3-base.jsonl`, `q3-branch.jsonl`.

| case | head (v, m per m) | 98ff3b0 end off | branch from R on | branch in ramp (bound) |
|---|---|---|---|---|
| R1a sideways 100 / 300 / 1000 m | 1.6647, −0.042165 | −4.2165 / −12.6495 / **−42.165 m** | 0 | 0.064383 (0.070375) |
| R1b height, the same | 1.6647, −0.042165 | the same | 0 | the same |
| R1c width grab, `l` | −1.0526, +0.1305 | **+13.05 m** | 0 | 0.199194 (0.2176) |
| R1c width grab, `h` | −0.1265, +0.01566 | **+1.566 m** | 0 | 0.023903 (0.0262) |

- The end slope is 0 in every branch case.
- The red half holds: every 300 m and 1000 m case is more than 1 m off at 98ff3b0, and R1c is too.
- **The joint, as registered ("value and slope equal the head's"):**
  - the value is equal in all 7 cases;
  - the slope is equal in R1c, and off by **1.5e-5 m per m** in R1a and R1b.
  - Cause: the second control point is the head's pair rounded to the 0.1 mm grid over a first knot of 5 m, so the slope can be
    off by up to 3e-5.
  - The document's own joint rule allows 6e-4 here. checked: `src/core/document.js:458-461`: `slopeTol = 6·qv / min(h, 1) + …`
    with qv 1e-4.
  - The width hold carries the same rounding (it is `layHold`'s own line).
  - So the clause fails as I worded it, inside the rule every joint is held to. I did not re-word the row.

**R2, what the road does itself: (a) to (d) byte-equal. (e) fails as worded on the control points; the turn is the same
curve.**

checked: `q3.js`, `docHash` equal at both trees for each of these:
- (a) a constant turn, 4 pieces, with `kh` at 5.235988e-3 rad per m at every sample of the three new pieces;
- (b) a clothoid, the head's `kh` changing at −1e-6;
- (c) a hill short of the head;
- (d) a width-only brush.

checked: `q3turn.js base branch` → `q3turn.out`. R2(e), Turn by 90° after the nudge:
- the `kh` control points differ (13 on 98ff3b0, 16 on the branch: the hold's knots are inserted, as the width hold's are);
- the turn **as a curve** differs by at most **4.26e-10 rad per m** at every 0.25 m, under kh's stored step of 1e-9;
- the line ends at the head's value (`lEndOff` 0, against −8.433 m at 98ff3b0).

So the row as I registered it ("`kh` control points byte-equal") fails. The unwelcome outcome it stood for ("Turn by lays a
different turn") does not hold. My registration chose the wrong unit: I knew the width hold inserts knots, and wrote bytes
where I meant the curve.

**R3, the ghost: 31 of 34 at 0 m. 3 "cheap" drag-ghost cases read 0.78 to 1.56 mm, so the falsifier fires as written. The
cause is the comparator.**

checked: `e270.js <branch> e270-q3.jsonl`, compared case by case with L270's `e270_merge.jsonl`:
- 31 cases read 0 on path, head and mesh.
- `f cheap, l at head` reads 0.000778 m, `f cheap, w+l grab at head` 0.001562 m and `f cheap, bank l at head` 0.000888 m. Each
  is at s 2010.4, inside the hold's ramp, and each reads 0 at the head. At L270 all three read 0.
- The cases with no offset at the head hash the same as at L270, and so do the undo-the-grab cases.
- Every case whose head carries an offset now places a piece that rests at the head's line: for example, "a grab w3 l2 at end-10
  r30" now gives `after.l` 1.6706, where it was −6.7954.

checked: `cheap2.js base|branch` → `cheap2.out`:
- At the stations the cheap ghost and the placed road share, the ghost is **0 m** off on the branch.
- e270's own way of reading reproduces the 0.000778 m at s 2010.42. That way interpolates the placed road linearly between its
  2 m stations.
- The same comparator reads **0.004353 m** on a 60°/100 m turn with no offset, at 98ff3b0 as on the branch.
- inferred: the 0.78–1.56 mm is the chord between the placed road's 2 m stations, now that the offset bends inside the ramp.
  It is not a gap between the ghost and the road.

checked: `cheap.js` → `cheap.out`: the cheap ghost against the full ghost, at shared stations, is 0 after the nudge on both
trees.

checked: `ghostlen.js <branch>` → `ghostlen-q3.txt`: head miss 0, 0, 0.

**R4, his tracks: green.**

checked: `shellsave.js base branch cp2` (C's script, unchanged) → `shellsave-q3.txt`: 16 of 16 tracks the same, 86 of 86
saves the same.
- 14 opened.
- 2 are not core tracks (no `eq-` name); the shell does not list them.

checked: `extendhis.js base branch cp2` → `extendhis.out`: 16 of 16 the same.
- 12 open heads are all level in `h` and `l`.
- 2 are closed laps, and 2 are not core tracks.
- So the hold fires at none of his heads as they stand.
- The copies sit in scratch with neutral names; `copies.taken` holds their hashes (the same 16 as on 2026-11-28).

**R5, the tests: green, after one row added (§3).** See §5.

## 3. Correction made during the build: mutant O9 was not caught

- The first run of the new harness: 11 applied, 10 caught, **O9 NOT CAUGHT** ("the held pair is not set again on the new first
  knot").
  checked: `mut_core_offset_hold.tap`, `not ok 11`.
- checked: `pairscan.js` (with O9 applied by hand to a copy of the line, then restored; `cmp` equal) →
  `pairscan_O9.out`, `pairscan_branch.out`:
  - with equal 20 m spans, 0 of 72 heads differ;
  - with pieces of 437, 77 and 513 m and new pieces of 30, 47 and 333 m, **6 of 54** heads differ under O9 (one 0.1 mm step at
    the second control point, e.g. 1.1981 against 1.1982);
  - on the branch, 0 of 54 differ.
- So O9 is equivalent only when the piece before ends on a 20 m span; the width hold's D11 found the same (64 of 610).
- A row was added: a 437 m piece, a 1.3 m nudge, a 47 m piece, with the joint's pair rounded once. The harness was run again
  (§5).

## 4. Open, not built: the bank runs on the same way

checked: `q3bank.js <branch>` → `q3bank-branch.out`. A rate brush on the bank at the head (s0 = end − 5, r 20), then Extend as
shown:
- a 5° brush leaves 4.9746° at the head, at −0.00366° per m; the new piece ends at 4.608° (100 m), 3.876° (300 m) and
  **1.313°** (1000 m);
- a 15° brush leaves 14.9237° at the head; the new piece ends at 13.825°, 11.628° and **3.939°**.

98ff3b0 lays the same. checked: `q3bank.js <base>` → `q3bank-base.out`, identical to the branch's output (`diff`). A grab's follow writes the bank and the cup too (`panel.js:1258`).

**Question for the chair to put to him:** should the bank (and the cup) also rest at the end's value after a grab, as the width
and now the line and height do? That needs its own guard: the document's routes end a bank at rest (`extend.js:1156`, "every
route ends a bank at rest; a sculpted or older one may not"), so whether an older track's rolling head is the road's own needs
its own check first.

## 5. The tests (R5)

All run under `heavy-run --run --priority belownormal` on the branch worktree. No exclusive hold stood at either start
(`hr_status_tests.txt`, `hr_status_mut2.txt`).

checked: `tests_e.cmd` → `rows.tap`: `core-offset-hold` (the 9-row version), `core-width-hold`, `core_extend` and
`drag-ghost`: **50 / 50 pass**.
- After the O9 row was added: `node --test app/test/core-offset-hold.test.js` gives **10 / 10**. The other three files are not
  changed by it.

Mutation, `applied N / caught N / NOT APPLIED N`, checked from each `mut_*.tap`:

| harness | applied | caught | NOT APPLIED |
|---|---|---|---|
| core_offset_hold (new), first run | 11 | 10 (O9 not caught, §3) | 0 |
| **core_offset_hold, after the row** (`mut_core_offset_hold_2.tap`) | **11** | **11** | **0** |
| core_width_hold | 13 | 13 | 0 |
| core_ramp | 106 | 106 | 0 |
| core_xsec | 67 | 67 | 0 |
| core_cup | 48 | 48 | 0 |
| core_bank_flow | 45 | 45 | 0 |
| core_right_width | 35 | 35 | 0 |
| core_landing_xsec | 18 | 18 | 0 |
| core_smooth_ramps | 18 | 18 | 0 |

- Each harness's CONTROL and crash stand-in pass.
- The new file `core-offset-hold.test.js` fails 5 of 9 rows on 98ff3b0 (`offsethold-base.tap`): the five fix rows. The four
  rows guarding what must not change (the hill short of the head, the circle, the clothoid, a typed target) pass on both
  trees, as they should.
- The whole suite was not run, per the packet. It is the landing's.

## 6. Branch, sha, machine

- Builder branch **`l275-q3-steady-start`**, commit **52964f60** (`52964f60cf527301ebfc924701906fb6f1f2ddaa`), parent 98ff3b0.
  Not pushed. Files: `src/core/extend.js`, `app/test/core-offset-hold.test.js`, `test/core_offset_hold_mutation.test.js`,
  `CHANGELOG.md`, `MAP.md`.
- Both worktrees are removed with `git worktree remove` after the commit: `C:\Consonance\t180-wt-e-l275` and the detached base
  `C:\Consonance\t180-wt-e-l275-base`. The branch keeps the commit in the main checkout's repository.
- His tracks folder was read once, to copy it to scratch, and never written. The copies are not in the room.
- No push, no merge, no build, no browser.

## 7. For C's read (varying what I fixed)

Where I would push:
- a nudge whose window straddles a joint before the head;
- a head reached through Undo or Redo;
- Even's line run ending at the head;
- Sharp after a nudge (its probe extends);
- Finish after a nudge (it extends a straight);
- a jump take-off after a nudge (`FLIGHT_OFFSET` should still refuse, held at a value that is not 0);
- a short piece of 10 m (the ramp is the whole piece);
- R3's three cheap cases read at exact positions rather than linearly.

## Corrections

- **R1's joint clause and R2(e)'s unit, as registered, both fail** (§2). The joint slope is 1.5e-5 m per m off, inside the
  document's own rule. Turn by's `kh` bytes differ while its curve is within 4.26e-10. I wrote "equal" and "byte-equal" where
  the right claim was "within the joint rule" and "the same curve". Neither row was re-worded after the run.
- **R3's falsifier fired** on 3 cheap cases, by 0.78 to 1.56 mm. §2 shows it to be the comparator. It still fired as written.
- **R2(a)'s lengths changed before the branch ran.** Registered as 100, 300 and 1000 m, the 1000 m circle was refused at
  98ff3b0 ("PASS_CLEARANCE: too close to another pass of the road", the lap crossing itself), so the run used 100, 200 and
  300 m, the same on both trees.
- **O9 was not caught on the first run** (§3). A row was added and the harness re-run: caught.
- **My registration said "seven" harnesses and listed eight.** Corrected to eight before the registration commit (a6476ae4).
