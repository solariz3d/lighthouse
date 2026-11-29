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
