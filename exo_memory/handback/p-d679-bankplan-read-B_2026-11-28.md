# Hand-back: D679b role 2, the reader of the bank-plan memo (pane B, D, 2026-11-28)

The chair's ring, 02:05Z: read 0ba1da9..5602380 on `d679-bankplan-cache-a` for one question, **can a cached answer ever differ from the
uncached one?**, and judge A's 2.7 (the bank-sample memo) and the bound of 8 (does a drag's base survive Even's own documents plus
Undo?). Tier: read and measure. No build, install, merge or push of a builder branch; his app not launched. I wrote none of this
code. Worktree `G:\consonance-scratch\b-d679-read`, detached at 5602380648f1330bb1f613e5f746ee85d7d60001; scripts in
`G:\consonance-scratch\b-d679-work`.

## 1. Registration, written after reading the diff and before any run

### 1.1 What the diff does (checked, by reading `git diff 0ba1da9..5602380 -- src/core/adapter.js`)

- `bankPlan(doc)` wraps the unchanged planner (`planOf`). A document for which `frozenDown` holds (every object reached through
  `Object.keys` frozen, recursively, remembered in a WeakSet) is kept by identity in a Map of 8; a hit is moved last. Every plan,
  kept or not, is frozen (the array and each `{ fn, key }` entry, shallow).
- `docSamples` keeps a piece's bank samples only when its `phi` array and its knots are frozen.

### 1.2 My reading of exactness, before measuring (inferred from the code)

- `planOf` reads only `doc.pieces` (each piece's `type`, `tube`, `length`, `knots`, `channels.phi`, `channels.kh`, and the
  neighbours' through `carryOf`) and module constants. Its `fn` closures capture arrays built inside the call and never written
  after it, so sharing one plan between callers shares nothing a caller can change. A document frozen all the way down cannot
  change any of that, so **I expect the memo to be exact on every document the builder makes.**
- Where `frozenDown` can be fooled: it walks `Object.keys`, so a non-enumerable field is never checked, and it reads a getter's
  value once. A frozen document with a getter or a hidden unfrozen field could be kept and later answered stale. No builder
  document has either (documents are plain data from `document.js` `deepFreeze` and parse); I will make both by hand and report
  them as edges, not as findings.
- A cycle in a document would recurse without end in `frozenDown` (a thrown RangeError where 0ba1da9 planned).
- **The CHANGELOG's "a write into one is refused, silently in these files (they are not in strict mode)"**: every file in
  `src/core` and `app/core` starts `'use strict'` (`grep -c "'use strict'"` printed no file with 0). I expect a write from
  them to throw, so that sentence is wrong and A's first wording ("would throw") was right.

### 1.3 What I will run (my documents, not A's ten rows)

`d679x.js`: every document below, its plan asked twice (the second a hit) against the plan of its unfrozen copy (structuredClone):
every key, every null, every value every 0.5 m and at both ends (`Object.is`); and `toSegments` field for field.
- a row of ten grabs on flat, B− and B+: every history document;
- a tube between banked pieces, and a banked tube, then grabs either side;
- a flight between banked runs (Jump on B−, banked pieces after the landing, a grab);
- refined knots (`refineKnots` to 3.75 m spans, exact and rounded once) on B− and Bhold, and after a grab;
- an Undo/Redo walk: B−'s eight grabs, two Even drags (both edges), Undo ×4, Redo ×2, Undo, a grab on the undone state, Undo;
- a rotation of 20 documents asked three times round, so the bound evicts and plans again;
- the edges (a getter, a hidden field, a cycle), reported;
- a write into a plan from a strict file and from a sloppy function.

`d679bound.js`: adapter.js compiled **in memory** with a planOf counter and the memo exposed (nothing on disk changes), Even's drag
of ten values on B− (T2b, untouched), flat and Bhold, left and centre: misses per step, whether the base is still kept at every
step, at the drag's end, and whether Undo, Redo and a second Undo are hits.

### 1.4 Falsifiers

- **NOT CLEAN** if any plan or `toSegments` through the memo differs from its unfrozen copy's on any document in 1.3 (not the
  edges), or if a second ask (a hit) differs from the first.
- **NOT CLEAN on the words** if a write into a plan from a builder file throws while the CHANGELOG says it is refused silently.
- On the bound: a base that drops out of the 8 during a drag, or an Undo to the base that misses, is a cost finding for E, not an
  exactness one. I predict the base is kept at every step (each step asks it again, about 3 new documents a step) and that Undo is
  a hit.

### 1.5 The outcome I would not want

"A document the builder makes is answered from the memo with a plan that differs from planning it afresh." And for my reading: "the
memo is exact and my two findings are the CHANGELOG's wording and documents nobody makes", which would make this a read that found
only words. Default to refuted.

## 2. Results (run after ba2803b, the registration)

Every run went through heavy-run at BelowNormal, on the worktree at 5602380. The figures re-derive from the evidence folder
`exo_memory/handback/p-d679-bankplan-read-B_2026-11-28_evidence/` (`d679x.js` → `x5.out`, `d679bound.js` → `b.out`), with
`node d679x.js <tree>` and `node d679bound.js <tree>`.

### 2.1 The one question: no cached plan differed from its uncached one (CLEAN)

checked: `x5.out` → `{"label":"TOTAL","rows":132,"bad":0}`. That is 131 documents plus the rotation row. On every document, the
plan the memo answered, the plan answered again on a hit (`hitSame` true on all 131), and `toSegments` were identical to the
unfrozen copy's: every key, every null, every value every 0.5 m and at both ends (`Object.is`), and every `toSegments` field.
106 of the 131 have at least one piece whose bank the plan rebuilds (`carried > 0`), so these are not empty plans.

| documents (mine; none is one of A's rows) | rows |
|---|---|
| ten grabs on flat, B− and B+, every history document | 36 |
| Extend-laid tubes (`tube` held from the tube piece onward: one rebuilt bank before it) and grabs | 10 |
| **a tube between banked pieces**, made by hand on B− and Bhold: one middle piece at a time (12 places), its sweep 300 inside and t/2 at both ends equal to the neighbours' edge (11.679°), passed `checkDoc` and frozen all the way down; then three grabs on the road either side | 49 |
| **a flight between banked runs**: B−, Jump with a 60 m landing banked −20°, two banked pieces after it, a grab | 6 |
| **refined knots**: `refineKnots` to 3.75 m spans (7 → 19 knots) on three pieces of B− and Bhold, exact and rounded once, and after a grab | 14 |
| **an Undo/Redo walk**: B−'s eight grabs, Even's drag (5 values, left), a second Even (2 values, right), Undo ×4, Redo ×2, Undo, a grab on the undone state, Undo | 16 |

The empty document at the start of each history makes `toSegments` throw EMPTY on both sides (6 rows); that is counted equal.
Rotation of 20 history documents asked three times round: 60 asks, 0 returned the same object (each was evicted before it was
asked again, as a cycle longer than 8 does), 0 differed from the first plan or from the unfrozen copy's.

Why it holds (inferred from the code, and consistent with every row above): `planOf` reads only the document's pieces and module
constants, and its closures capture arrays it builds and never writes again. A document frozen all the way down cannot change
anything it reads, so its identity is a complete key.

### 2.2 Where `frozenDown` can be fooled: hand-made documents nobody makes (reported, not scored)

- A frozen piece whose `channels` is a **getter**: kept, and answered stale after the getter's answer changed. checked: `x5.out`
  "edge: getter" → `keptStale true, staleDiffers true`.
- A piece's **knots as a hidden (non-enumerable) unfrozen field**: kept after a write into the knots, but the stale plan did not
  differ from a fresh one. checked: "edge: hidden knots" → `keptAfterWrite true, staleDiffers false`. inferred: the plan's
  closures read the piece's knots again when called, so the write showed through.
- A document with a **cycle**, frozen all the way down: `frozenDown` recurses without end. checked: "edge: a cycle" → `threw
  RangeError`. inferred: 0ba1da9 planned it, because `planOf` never reads the cycle field.

None of these is a builder document. inferred, from `document.js:74` `deepFreeze` and the parse path at `:259`: documents are
plain JSON-shaped data, with no getters, no hidden fields and no cycles. A JSON document cannot hold any of the three.

### 2.3 A's 2.7: no builder path writes a bank in place (agreed, inferred from a search)

checked: a regex search of `src` and `app` for a write into `channels.phi`, `channels[ch]` or `.phi` by index → nothing. The only
in-place control-point writes in `src/core` and `app/core` are sculpt's scratch `ctrl` arrays (`src/core/sculpt.js:129-141`).
`settle` copies them with `map` into new arrays before they enter a document (`:149-151`), and that document is frozen (`:100`).
So no builder document hands `docSamples` a bank array that is written after it was sampled. A's fix (keep only frozen arrays)
changes nothing for builder documents and closes the case for any other caller. inferred: a search can miss a write made through
an alias. The 131 rows above include sculpt's own output after every grab, and none differed.

### 2.4 The CHANGELOG's sentence about writing into a plan is wrong (NOT CLEAN on the words)

The CHANGELOG says a write into a plan "is refused, silently in these files (they are not in strict mode)". A's hand-back 2.12 makes
the same correction, from "would throw" to "dropped silently". **The first wording was right.**
- checked: the first statement in each caller is `'use strict'`, with only comments above it: `src/core/adapter.js:35`,
  `src/core/even.js:32`, `src/core/extend.js:39`, `src/core/sculpt.js:10`.
- checked: a write into a frozen object, made by a function compiled inside the text of `adapter.js`, `even.js` and `extend.js`,
  throws TypeError in all three.
- checked: from my strict probe, a write into a plan entry and into the plan array both throw TypeError. Only a sloppy-mode
  function drops the write silently (`x5.out` "write into a plan").

No code writes into a plan, so nothing breaks. inferred: the earlier search of the callers found no write. A write would now
throw where at 0ba1da9 it succeeded. The fix is the CHANGELOG sentence (and 2.12): a write into a plan throws.

### 2.5 The bound of 8: a drag's base does NOT survive Even's drag; Undo plans it again (a cost for E, not exactness)

checked: `b.out`, Even's drag of ten values on B− (T2b and untouched), flat and Bhold, holding left and centre, 8 runs.
- The base is still in the memo when the drag begins, in every run. It drops out after the **first** step holding left and after
  the **third** holding centre, and is never asked again during the drag.
- Each step after the first plans 3 new documents (left) or 2 (centre). The first step plans 6 (left) or 2 to 3 (centre). The memo
  stays full at 8.
- At the drag's end the result is kept (0 plans). **Undo goes back to the base by identity and plans it once.** Redo and a second
  Undo plan nothing.
- **My prediction was wrong** ("the base is kept at every step"). inferred: Even reads the base's plan once when the drag begins
  and keeps it, so no step asks the memo for the base, and the step's own new documents push it out.

This changes no answer. It costs one plan on the first Undo after a drag; how long that takes is E's to time. checked (sum of
`b.out` step misses): a ten-step drag plans 33 new documents holding left (6 + 9×3) and 20 to 21 holding centre, so any bound
smaller than the drag's length loses the base. A larger bound only delays it. Pinning the drag's base while the drag lasts is the
other way. Both are for A and E; I measured neither.

### 2.6 Verdict

**On the one question, CLEAN.** No cached plan differed from the uncached one, on 131 documents of mine across every shape the
packet named. **On the words, NOT CLEAN:** one CHANGELOG sentence (and A's 2.12) says a write into a plan is dropped silently, and it
throws. **On the bound:** the base does not survive the drag, and Undo plans it again. This is time only.

What A's ten rows did not vary and I did: tubes between banked pieces, a flight between banked runs, refined knots, a walk through
two Even drags with Undo/Redo and a grab on an undone state, a rotation longer than the bound, and the edges in 2.2.

### 2.7 Corrections, mine

- My first run's 6 "bad" rows were my probe: `toSegments` threw EMPTY on the empty first document before anything was compared. I
  fixed the probe to count both sides throwing the same code as equal (`x1_first_run.out` is kept).
- My first two tube sets were not "a tube between banked pieces". Extend holds the `tube` flag on every later piece, and
  `tube: 0` made every piece a tube with no bank rebuilt. I replaced them with the hand-made tubes in 2.1.
- My first cycle row froze only the top of the document, so `frozenDown` returned false before it reached the cycle.
- I wrote JavaScript with backticks inside a double-quoted shell string, and bash ran part of it as a command. I caught it at
  `node --check` and fixed it with the editor.
- The bound prediction in 1.4 was wrong (2.5).

## 3. Where it goes

- The CHANGELOG sentence and A's 2.12: to A, one sentence.
- The bound (2.5): to E with the timing. A cost question.
- The edges (2.2): no action unless documents ever hold getters or cycles. A note for whoever widens what a document can hold.
