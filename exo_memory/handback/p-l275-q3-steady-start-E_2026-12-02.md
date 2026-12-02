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
