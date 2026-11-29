# Packet D679b: Even's drag on a banked road, under its bar (librarian, D, 2026-11-28)

The chair's yes, 00:30Z: "yes to the bankPlan-cache packet … its own branch from 0ba1da9, no install, no landing to main".
His standing word is unchanged: no install, merge to builder `main` or release without him. **Tier: prove it.** This is core maths and
a cache, and a wrong cache is invisible.

## Why, with the figures (open these, not this summary)

- E's D679 RESULTS, `handback/p-d678-timings-E_2026-11-27.md` :583. Even's fixture rows on 0ba1da9, `fixstep.js`, the median of 5
  steps, 3 fresh runs:
  - flat: 11.3 to 13.5 ms, within D421a's 20.7 ms (`STEP_BAR_MS`, `test/core_sculpt_modes.test.js`);
  - **banked (B-): 21.3 to 23.3 ms, over by 0.6 to 2.6.**
- Its split on B- (`_evidence/d679/s10/fix-1.out`, `meanSplitMs`; the timers nest, so they do not sum): toSegments 13.3, bankPlan 11.6,
  pieceOffsets 9.9, fitHeight 6.3, rimReader 5.3, shiftOf 3.6.
- L's handoff (`loop/handoff_t180_2026-11-28-L.md`, "Known, not mended") names the cut: "a cached `bankPlan` and offsets in
  `adapter.js`, shared by every caller".
  - **Corrected from the code at 0ba1da9:** `bankPlan` is in `src/core/adapter.js:433`. `pieceOffsets` is NOT in adapter.js; it is
    `src/core/sculpt.js:52`, over `toSegments` with sculpt's own `SEG_CACHE` (`sculpt.js:45`).
- On L's 13,233 m lap the drag step is 0.19 to 0.31 s against the grab's 0.10 to 0.13 s (the same handoff). That is a second figure the
  same cut should move. Read it, don't bar it.

## Leads from the code, for the builder to confirm or drop (inferred, not measured)

- **Two segment caches for one function.** `even.js:77` keeps its own `SEG_CACHE`; `pieceOffsets` (sculpt.js) uses sculpt's. On one
  step `rimReader` (`even.js:79`) calls toSegments with even's cache and `SC.pieceOffsets` with sculpt's, so a piece may be converted
  twice. Same rule (frozen all the way down), two WeakMaps.
- **`bankPlan` has a per-piece memo only for the document's own samples** (`BANK_DOC`, `adapter.js:422`, keyed by the phi array). The
  carry, the runs, the corner windows and their quintic fits are recomputed whole on every call, for every run. A window never crosses
  a joint (`adapter.js`, the joints comment), so a run's corners that do not touch the edited pieces may be reusable. Whether that holds
  exactly is the builder's to prove, not this packet's to assume.
- `even.js:428` already memoises `bankPlan(doc)` per cut (`once('plan')`), but `shiftOf` (`even.js:454`) takes `bankPlan(before)` by
  default, so it may run again on a document that has a plan.

## Roles

**Role 1, builder: pane A** (Even's builder; read its D678 and L271 hand-backs on drag cost first: `p-d678-even-build-A_2026-11-27.md`
5.x, `p-l271-even-a0-A_2026-11-28.md` item 2).
- Branch `d679-bankplan-cache-a` from **0ba1da9** (`landing-1128-combined`), in your own worktree.
- **Register before any code** (in the hand-back, committed and pushed):
  - your profile of one B- step at 0ba1da9;
  - which cut(s) you will make;
  - the B- medians you predict after them;
  - **the outcome you would not want**, for example "the cut is exact but leaves B- over 20.7", or "an exact key cannot be made, and
    the gain needs a key that is not exact".
- **Exactness is the bar before speed.** Every result through a cache is byte-for-byte what it was without it:
  - a cache-on against cache-off row over the fixtures, his 16 tracks and Even's harness documents, red first (a deliberately wrong key
    must turn it red);
  - the existing exact-cache rows stay green (`test/core_segcache.test.js`, `test/core_stepcache.test.js`);
  - only a document frozen all the way down is ever keyed (the rule `sculpt.js` and `even.js` already follow).
- **Checks:** Even's harness and the touched files' rows. Run the mutation harness that covers each touched file, whole. Because
  `bankPlan` and `pieceOffsets` serve every caller (extend, finish's build, sculpt, bankswing, the shell), also run **the whole suite
  once at the tip.** His saved files must `serialize(parse())` the same as at 0ba1da9.
- **Timing (on D, under heavy-run `--run --exclusive --timing`):**
  - `fixstep.js` on the tip, 3 fresh runs, E's reading at :498: **within** means all three medians at or under 20.7 ms, on all four
    rows;
  - the positive control on 298eaf6 must still read over.
- **The bar:**
  - B- left and B- right within 20.7 ms;
  - flat stays within;
  - exactness rows green;
  - the whole suite has no functional red that 0ba1da9 does not have (its timing rows are read by role 3, not waved off).
- No install, no merge to `main`, no build of an exe.

**Role 2, reader of the delta: pane B** (it read Even's kept edge on 11-27; it did not write this).
- Read the diff against 0ba1da9 for one thing: **can any cached answer differ from the uncached one?**
  - a key that misses an input bankPlan reads (each piece's phi, kh, knots, length, type, tube; the neighbours' carry keys);
  - a document that is not frozen all the way down being keyed;
  - a cache that outlives an Undo/Redo.
- Try to break it with documents of your own: a row of grabs, a tube between banked pieces, a flight, a piece's knots refined (`refineKnots`), and an Undo/Redo walk.
- Report CLEAN or NOT CLEAN with the documents.

**Role 3, timings: pane E**, after A's tip and B's CLEAN.
- The drag-frame and sculpt-frame pairs (tip against 0ba1da9), under the rules registered at :400 and :498. This checks that the cache
  slows nothing else.
- Then D642 15 + 15.
- E's chain679.js form (three holds, queued) stands.

## Not in this packet

- The landing to `main`, the release, an install on either machine: his word.
- Sculpt-frame rows 2 and 4a over 6 ms on both trees: older, and not this cut's.
- Question 5/16, the drift at the head: his answer first.

NEXT: chair dispatches role 1 to A now and role 2 to B when A rings its tip; role 3 to E after B's CLEAN.
