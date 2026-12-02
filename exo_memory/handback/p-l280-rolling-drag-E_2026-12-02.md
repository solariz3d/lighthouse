# L280, pane E: a cheaper rolling drag for the extra bank. PLAN, registered before the build

Packet: the chair's L280 paste (12:26Z), the lap the collation calls L281: "Collated 06:2x" in
`exo_memory/loop/packet_t180_ci_red_L278_2026-12-02.md:40-63`, room ca3d36f1. D642's evidence: B's
`handback/p-l278-ci-B_2026-12-02.md` §3. Seat: pane E.

- **BASE:** builder `C:\Users\zackn\Downloads\t180-track-builder` 2406936 (v0.4.42); room ca3d36f1.
- **Worktree:** `C:\Consonance\t180-wt-e-l280`, branch `l280-rolling-drag` at 2406936. Nothing is committed on it yet.
- **Evidence:** `p-l280-rolling-drag-E_2026-12-02_evidence/`, holding every script and output named below.
- All runs in this plan are informal: single processes on L, outside heavy-run, with no timing session or other hold
  running (`heavy-run.js --status` read each time). The registered reading is §3.

## The answer, so far

**Partly, with no cost elsewhere; with room, not yet shown.**
- The rolling drag builds one probe road on almost every move. The early drag builds none.
- Two exact changes, prototyped, give the same built road and the same answers, bit for bit, and cut a probe by about a
  third. In informal pairs the row's ratio reads 1.55 to 1.95 (median 1.80); base in the same runs reads 1.96 to 2.20
  (median 2.05).
- **Target: a median of at most 1.6, none over 1.85, in the registered session.**
- My expectation, as my bias: the exact changes land between 1.6 and 1.8. If they do, the rest cannot be had without a
  cost elsewhere (§3 names the candidates).

## 1. Why the first rolling drag costs what it does

**The code path (checked: the files at 2406936).** On every pointer move, the panel's `secondExtra`
(`app/core/panel.js:1535`) does two things:
1. It checks the change fits: `fitsAt` → `secSegs.holds` (`panel.js:1442-1447`) → `shell.spanHolds` → `spanHolds`
   (`src/core/extend.js:432`).
2. It lays the ghost: `candidate` → `extendCorner` → `extend`. The change-list checks (`extend.js:592`) ask the same
   `spanHolds` with the same key (a kept answer).

For the bank with a moving first ramp under it (`share > 0`), `spanHolds` decides every span past the change's own
minimum with ONE probe (`extend.js:437`, `probePeak` at :484):
- a probe road is laid: a 400 m held straight, the piece with the change, and a 200 m straight after it;
- the adapter builds its bank (`bankPlan`);
- the roll is read every 0.5 m over 2 m second differences, from 20 m before the change to 20 m into the next piece.

The early drag has no first ramp moving under the change (`base` is null, so `share` is 0), so it takes the closed form
at `extend.js:438`. It builds no probe.

**A new probe on almost every move (checked).**
- Probes are kept on a 1° grid of the change (`gridded`, `extend.js:445-446`).
- The drag moves the bank 1.65° a move: 84.85° at move 1 to −12.63° at move 60 (`prof-base.out`).
- `args-tail.js` → `calls.json`: **54 distinct probes in 60 moves.** 123 `spanHolds` calls went through the shell, all
  at span 500 m on one base (step 88.45°, length 1,000 m), and every answer was "holds".

**What a probe costs (checked).**
- `replay.js` on `calls.json` replays the 54 probes cold, five child processes per tree (`replay.out`): median **1.88 to
  2.19 ms** a probe at base. An earlier batch read 1.64 to 1.69 ms, so this load is a little slower.
- The first probe is 12.7 ms, because it also lays the probe base once (`stages.out`, 5.9 ms of it). It is the drag's
  first move, which is among the top 3 that a p95 of 60 leaves out.

**Where a probe's time goes (checked: `stages.js`, timers in a scratch copy of the core, 53 probes; `stages.out`).**
Of 2.27 ms a probe:

| part | ms a probe | share |
|---|---|---|
| bank plan | 1.14 | 50% |
| reader | 0.52 | 23% |
| `secondRamp` | 0.28 | 12% |
| the extend of the 200 m after | 0.20 | 9% |
| the rest | ≤ 0.06 each | |

Inside the bank plan (`stages-bp.js`, `stages-bp.out`), per call:
- the window search is 0.73 ms and the sampling 0.21 ms;
- there are 11.2 window tries and **1,404 bank reads**;
- every try is checked for overshoot ("wild", 101 reads), though only the last try that is not wild is ever kept.

**A move, split (checked: `split-tail.js`; `split-base.out`, six runs, median of each run's per-move median):**
- early: 3.03 ms;
- rolling, with every probe already kept: 4.25 ms;
- rolling cold, which is the row: 6.15 ms.

So of the ~3.1 ms extra a move, about **62% is the probes** and 38% is the rolling road itself: the ghost's built bank
on a road with a moving first ramp and a change, which has more windows to search.
- The CPU profile agrees (`cpu-rolling.out`, `cpu-early.out`), over 60 moves:
  - `secondExtra`: 440 ms rolling, 250 ms early;
  - `spanHolds`: 124 ms rolling (`cpu-rolling-probe.out`: 142 ms when profiling the probe alone);
  - the ghost's `candidate`: 181 ms rolling, 121 ms early.
- inferred, from those medians: the ratio is about (3.03 + 1.9 + 1.2) / 3.03 ≈ 2.0. The row sits at its bar because one
  probe a move costs about 60% of an early move. Its p95 adds noise either way (B on L: 1.88 to 2.22 at 2406936).

**What this rules out (checked).** Speeding work both drags share lowers the early drag as much as the rolling one, so
the ratio stays where it is.
- A basis cache for every piece (`proto2.js`) cut the early median from 3.04–3.27 to 2.26–3.03 ms.
- The ratio stayed at **2.07 to 2.50** (`split-memo.out`, rows "memo").
- Only work the rolling drag alone does moves the ratio.

## 2. The change: the same built road and the same answers, bit for bit

**A. `src/core/adapter.js` `bankPlan`: the overshoot check is read only where it can change what is kept** (`proto.js`).
- It is read at a try under the bar, to stop the search.
- Once the search stops, it is read from the last try back to the first that is not wild.
- The kept window is the same by construction: as before, it is the last try that is neither wild nor held.
- The merge's "peak over the bar" becomes "not under the bar and not wild", which is the same test.
- Checked, prototype:
  - bank reads 1,404 → **473** a call; window search 0.73 → **0.37 ms** (`stages-bp.out`);
  - a probe 1.88–2.19 → 1.48–1.83 ms (`replay.out`);
  - the rolling cold median 6.06–6.67 → 5.50–6.29 ms, with the order swapped (`split-swap.out`);
  - the early median 3.08–3.26 → 3.08–3.50 ms.
- **Open, about the denominator:** in all three comparisons (`split-lazy.out`, `split-swap.out`, `split-memo.out`), the
  early drag's p95 reads 0.18 to 0.88 ms higher with A than at base (median against median in each file: 4.32 / 3.89,
  4.30 / 4.12, 4.84 / 3.96), though its median does not. If that is real, part of
  A's ratio gain is a slower early drag. §3 reads it.

**B. `src/core/document.js` and `extend.js`: the probe's own road keeps its B-spline bases** (`proto3.js`).
- Every probe of one drag has the same knots, because the change's knots sit at F + L2·j/SECOND_SUB: the span decides
  them, not the change.
- `shareBasis(P)` gives a probe piece the knot vector of an earlier piece with the same length and knots.
  `channelValue` keeps the bases it builds on such a vector by s. It is bounded at 16 vectors and 16,384 bases each.
- Only the probe's pieces are shared (`probePeak` calls `shareBasis`), so the early drag's reads are not touched.
- Checked, prototype A + B:
  - a probe **1.25–1.31 ms** (`replay.out`);
  - the rolling cold median 5.21–5.48 ms against base 6.16–7.08;
  - early 3.06–3.37 against 2.98–3.63;
  - **ratio 1.55 / 1.80 / 1.95** (min / median / max) against base 1.96 / 2.05 / 2.20 (`split-pmem.out`, 5 interleaved
    pairs).

**C. Only if A + B miss the target, each measured before it is built and kept only if exact by the same check:**
- the probe's fit (`secondRamp`'s `fitWithHold`, 0.28 ms) keeps its factorisation by knots and held set, with the same
  arithmetic;
- the window tries' turning reads on the rolling road (`turnsAt`).

**The exactness check (`bpeq.js`, registered).** Base and branch must give the same output, bit for bit, on:
1. each of the 14 copied core tracks: the same `bankPlan` key (window bounds and coefficients) and the same JSON of
   `toSegments`. The copies are in my scratch, taken 2026-12-02T06:29:02Z; his files were not opened.
2. the drag's 54 probes: the same answers and keys.
3. a sweep of 2,088 probes: bases 20, 45, 88.45 and −60° over 300 and 1,000 m, changes −100 to +100° by 7°, nine
   spans each.

- **Positive control:** a copy that keeps the FIRST tame try reads DIFFERENT: 5 of 14 tracks the same, the probes
  different, the sweep 244 hold against 1,102.
- Checked, `bpeq.out`: A, A + the all-piece cache, and A + B are each the same on all three; the control is not.

**Tests (tier: prove it, core maths and the built road).**
- Red first on D642's row, at 2406936, in the session in §3.
- One new row in the document tests: a shared piece reads exactly what an unshared copy reads at 1,000 stations, and a
  piece with other knots is not given the shared vector. I will see it red first.
- The rows that touch `adapter.js`, `document.js` and `extend.js`, then the mutation harnesses that name those files,
  whole, under heavy-run. Reported as applied / caught / NOT APPLIED.

## 3. The target and how it is read (registered)

**The session:**
- One `--run --exclusive --timing` hold.
- D642's row file alone, `node --test app/test/core-extra-bank-drag-cost.test.js`.
- 2406936 and the branch tip interleaved A B A B, **8 readings each**. The ratio and both p95s are taken from the row's
  diagnostic.
- Under the L270 rule, a red on the branch counts only if the branch is red in both readings of a pair and base is fine
  in both. Here every branch reading over 2 is reported regardless.

**Red first:**
- At least one base reading red. B saw 4 of 6 on L idle.
- If none of the 8 is red, red first was not seen, and I say so rather than call it red.

**Target:**
- The branch's median of 8 ratios ≤ **1.6**, and every one ≤ 1.85.
- The early p95 on the branch within 5% of base's, median against median.
  - If it is more, the ratio gain is partly a slower denominator, and I report the rolling p95s alone, branch against
    base.

**The unwelcome outcome, in the words that would make it true:**
> "The branch's median ratio is above 1.6. Exact changes do not leave room under 2×. The rolling drag cannot be made
> cheap enough without a cost elsewhere."

The costs, none of them mine to choose:
1. A coarser probe grid. It refuses spans more conservatively, by up to the grid step. At 1.65° a move, it would take a
   grid of 4° or more before most moves reuse a probe.
2. Reading the built roll every 1 m instead of every 0.5 m. That is looser: a peak between reads can be missed.
3. Not probing the built road while the pointer moves, only at release. The ghost could then show a change that the
   release refuses.

**Not in this lap:** the into-the-hold row's hidden check (B §4) is L282's read.

## 4. Added in the same lap: rewriting the into-the-hold row (the chair's 12:31Z paste)

Governed by "Ruled 06:3x" (`loop/packet_t180_ci_red_L278_2026-12-02.md:67-79`) and C's read
(`handback/p-l281-held-check-C_2026-12-02.md`). The code is correct and the row is stale.
- Under 33c54aa's rule, the rolling piece's extra bank is laid where the built road carries it within 0.5° (`BUILT_TOL`,
  `extend.js:395`). At −360° it is off by 0.2154°.
- The early piece is still held, at −163.5°.

One test-file change on the same branch (`app/test/core-extra-bank-drag-cost.test.js`); the row is rewritten, not
deleted:
- **R1, correctness, not under a `todo`:** the EARLY piece's extra bank, dragged on past what fits (the row's 60 moves of
  24 px), is held short of where the pointer went, **at −163.5°**, and the core lays the value the panel keeps.
- **R2, the timing half alone, still a `todo`:** the rolling drag's p95 against 2 × the early drag's, on the same 24 px
  drag. The held clause leaves it. Its name drops "into the hold", because that drag is no longer held. The `todo`
  reason is rewritten to say what it is now.
- **Removed:** the comment at `:105` ("held at −129.55") and the rolling "held" clause at `:117`. The comment above the
  rows is rewritten to say what the code does now, with no words of his and no lap id.
- **R3, the positive row:** the ROLLING piece's extra bank, dragged past −142.55° (the same drag), is laid: the core
  refuses nothing. On the built road it lies within 0.5° of the document from 250 m before its mark to the piece's end.
  - That distance is read with `bankPlan`'s fn against `channelValue`, every 0.5 m. It is C's measure, stricter than
    the core's range test after the mark.
  - A piece the adapter builds as laid (fn null) reads 0.

**Mutants: each new clause bites (the code is mutated, never the test), registered:**
- **R1:** `BUILT_TOL` 0.5° → 50° in `extend.js`. The core then lays the early −360°, so the panel keeps it and the
  drag runs to −360. Expected: R1 red.
- **R3, "dragged past −142.55° and laid":** `BUILT_TOL` 0.5° → 0.1°. The rolling −360° (0.2154° off) is then refused,
  so the drag is held. Expected: R3 red.
- **R3, "within 0.5° of the built road":** I need a mutant that moves the built bank more than 0.5° while the core still
  lays it (for example, the core's built-road check skipped together with a wider adapter rounding). I will look for one
  and report it. If no single mutant reaches that clause alone, I say which clause each mutant turned red, and that
  this clause has no mutant of its own.
- Each mutant is applied once to a scratch copy (the anchor must occur exactly once), and the file is run against it.
  Reported as applied / caught / NOT APPLIED, with a CONTROL run.

**The file's counts:**
- before, at 2406936: 4 tests, 1 a `todo` (the into-the-hold row);
- planned after: 6 tests, 1 a `todo` (R2), the other 5 run as checks.

The functional rows (R1, R3, and the two bank rows already there) are read in every run of the file. The ratio row
(row 1) stays as it is; it is §3's measure.

## 6. RESULTS (after the GO at 12:43Z; the session at 13:14Z)

**The answer: A + B miss the registered target, narrowly.**
- checked: `session.jsonl` → `session-summary.txt`. On the branch the ratio's median is **1.69** (target ≤ 1.6), and one
  reading is **2.05**, red (target: none over 1.85).
- At 2406936 in the same session the median is **1.91**, with 3 of 8 readings red.
- The early p95 is within the bar: +1.2% (target within 5%).
- The branch reads lower than base in 7 of 8 pairs. Its rolling p95 median is 6.95 ms against base's 8.15 (−14.7%).
- So the drag is cheaper and the row is mostly green, but there is not yet the room I registered.
- Step C ("only if A + B miss, each piece measured first") is next. Its pieces get measured before anything is built;
  see the end of this section.

**The branch** (checked): `l280-rolling-drag` at **4393a07** on 2406936, in the worktree `C:\Consonance\t180-wt-e-l280`.
- 9 files by path: `src/core/adapter.js`, `src/core/document.js`, `src/core/extend.js`, `CHANGELOG.md` (Unreleased ▸
  Changed), `MAP.md` (the `adapter.js` and `document.js` lines), `app/test/core-extra-bank-drag-cost.test.js`, and
  `test/core_shared_basis.test.js` (new).
- Also `test/core_shared_basis_mutation.test.js` (new) and `test/core_bank_corners_mutation.test.js`.
- Not pushed.
- A grep of the added lines for lap ids and words of his: nothing. The only matches were the word "panel".
- The code went in by `apply.js` (CRLF kept as found; each anchor exactly once). The rows went in by `rows-new.js`,
  spliced over the old lines 104 to 119.

**Exactness** (checked: `bpeq-branch.out`, 2406936 against 4393a07's tree):
- all 14 copied tracks the same: `bankPlan` keys and `toSegments`;
- the 54 drag probes: answers and keys the same;
- the 2,088-probe sweep the same: 1,102 hold, 1,244 lays, 1,025 of them with a window.

**The row rewrite (§4), as ruled** (checked: `rows-at-base.tap` and `bite280*.out`):
- On base code the rewritten file reads 6 tests: 5 pass, 1 todo.
  - The early piece is held at −163.5° and laid.
  - The rolling piece runs to −360°, is laid, and is 0.2154° off the document. That is C's figure, reproduced.
  - The timing todo past what fits read 5.22× under load. It is a todo.
- **Each new clause bites** (the code mutated, never the test; CONTROL green):

  | clause | mutant | result |
  |---|---|---|
  | the early piece held at −163.5° | M1 (`BUILT_TOL` 50°), M3 (the core skips the built road) | red: the drag ran to −360° |
  | the early piece held at −163.5° | M4–M6 (M3 plus the adapter loosened) | red: the drag ran to −360° |
  | the rolling piece "past −142.55° and laid" | M7: past the mark the core reads the distance, at 0.1° | red: held at −142.55° |
  | the rolling piece "past −142.55° and laid" | M8: windows shifted 20 m | red: ended at 88.45° |
  | "within 0.5° of the built road" | M9 (windows shifted 2 m), M10 (5 m) | red **alone**: laid at −360°, built 3.18° and 7.96° off |

- **Two corrections to my registration:**
  - **M2** (`BUILT_TOL` 0.5° → 0.1°) was registered to bite the rolling row, and it does not.
    - Past the mark, the core checks only that the built bank stays in the document's range, not how far it is from
      the document.
    - So the rolling −360° (0.2154° off) is still laid, and nothing the rows read changes (`bite280.out`).
    - M7 is the mutant that bites that clause.
  - **The early row's "the core lays what the panel keeps"** has no mutant of its own. Every mutant that moves the
    early piece fails its "held" clause first.

**The new shared-basis rows:**
- checked: `shared-red.tap`. Before `shareBasis` existed, rows 1 to 4 were red (`D.shareBasis is not a function`).
- Row 5 is green there. That is right: it compares the probe's answers with kept bases against fresh ones, and on base
  both are fresh. Its red is mutant S1's (below).
- On the branch: 5 of 5.

**The touched tests** (checked: `touched-branch.tap`; 34 files reading `bankPlan`, the probe, `spanHolds` or
`channelValue`; heavy-run normal slot, concurrency 3, beside P's cargo run):
- 498 tests: 485 pass, 0 functional fail, 2 todo, 8 skipped.
- 3 timing reds:
  - D642's row 1;
  - `drag-frame` row 3: 6.2 / 6.3 ms against 6.0;
  - `drag-frame` row 8.
- The two `drag-frame` rows, read alone (checked: `df-ab.out`; base and branch interleaved A B A B in a normal slot,
  informal), are all green:
  - row 3: base 3.3/4.0 and 3.3/3.9 ms; branch 3.7/3.5 and 3.2/3.6;
  - row 8: base 6.9 and 5.9 ms; branch 6.5 and 6.6 against 6.9.
- So those reds were load, not the branch.

**Mutation harnesses** (checked: `mut-branch.tap`; the 12 that read `adapter.js`, `document.js` or `extend.js`,
heavy-run normal slot):
- 397 tests, 397 pass, 0 fail.
- Mutants: **applied 300 / caught 300 / NOT APPLIED 0**. Every CONTROL and crash stand-in is green.
- The new and moved ones:
  - shared basis S1 to S4, each caught. S1, bases kept by the station rounded to the metre, turns row 5 red as well as
    row 1.
  - bank corners C12 at its moved anchor: caught.
  - C15, which keeps the first tame try, not the last: caught by rows 1, 2 and 11.
  - C16, where a window under the bar ends the search though it overshoots: caught by row 2.
  - `biteA.out` showed C15 and C16 caught before they were added.

**The session** (checked: `session.out`, `session.jsonl`):
- Run by `session.cmd` → heavy-run `--run --exclusive --timing --priority belownormal`, then `session.js`.
- `session.js` read `tasklist` before each pair and after it. None of t180-track-builder.exe, dz-world.exe or acs.exe
  appeared, so no pair was void.
- It queued behind O's exclusive hold and ran 13:14:41Z to 13:15:04Z.
- D642's row 1 alone, A = 2406936 and B = the branch, interleaved A B, 8 pairs:

  | pair | A ratio (rolling / early p95, ms) | B ratio |
  |---|---|---|
  | 1 | 1.87 (8.3 / 4.5) | **2.05** (7.8 / 3.8) red |
  | 2 | 1.80 | 1.52 |
  | 3 | 1.75 | 1.72 |
  | 4 | 1.90 | 1.76 |
  | 5 | **2.03** red | 1.55 |
  | 6 | 1.92 | 1.67 |
  | 7 | **2.06** red | 1.71 |
  | 8 | **2.17** red | 1.50 |

- Red first: **seen**, 3 of 8 at base.
- Under the L270 rule the branch's one red does not count (it is not red in both readings of a pair). Under my target
  it is a miss, as registered.
- Not confirmed: that the hold's label printed whole. heavy-run keeps no ledger of past holds, and mine lived 23 s.

**Next: C, each piece measured before it is built.**
- The candidates: the probe's fit (`secondRamp`) and the 200 m extend after it, about 0.29 and 0.19 ms a probe on the
  A + B prototype (`stages.out`, the `proto3` block); and the rolling road's own window search.
- The median needs about 0.3 ms off the rolling move to reach 1.6.
- If no exact piece gives that, the answer is the registered unwelcome one: no room without a cost elsewhere.
- A second session needs the chair's word and a clear tasklist, as before.

## 7. Step C, measured before anything is built (chair's GO at 13:17Z; nothing of C is on the branch)

**The answer so far: the one piece measured whole is exact but small, about 0.12 to 0.17 ms a probe against the ~0.3 ms a
rolling move needs.** The other piece is not measured yet, because his driving stopped the run (below).

**Where the branch's probe goes now** (checked: `measC.out`, "stages on the branch", 2 runs of 53 probes):
- 1.42 to 1.46 ms a probe;
- the bank plan 0.55 to 0.57 ms;
- the fit (`secondRamp`) 0.26 to 0.32;
- the reader 0.25 to 0.27;
- the extend of the 200 m after 0.21.

The drag split there (`split-br.out`, 4 pairs, informal): the branch's cold ratio 1.38 / 1.72 / 1.97 (min / median / max)
against base 1.85 / 1.91 / 2.20.

**C1, the probe's fit keeps its elimination** (`protoC.js`, a scratch copy; not built).
- While a probe lays its road, `fitWithHold` keeps its band elimination: the multipliers, the swaps and the reduced
  band. It is kept by the samples it fits at and the free points, which are the same for every probe of a drag.
- It then replays that elimination, in the same order, on the next right-hand side.
- checked: `measC2.out`, bpeq of the branch against the copy:
  - 14 of 14 tracks the same;
  - the 54 drag probes the same;
  - the 2,088-probe sweep the same.

  **Exact.**
- checked: `measC2.out`, "stages on C": 1.294 ms a probe.
  - The fit fell to 0.204 ms, from 0.26 to 0.32 on the branch.
  - The 200 m after fell to 0.188, from 0.21; its own fits gain little.
  - So **about 0.12 to 0.17 ms a probe**.
- inferred, from the session: the median needs the rolling p95 down from 6.95 to about 6.6 ms, so about 0.35 ms a move.
  C1 alone would bring the median to about 1.66, not 1.6. And nothing in C touches the one reading over 1.85 (2.05, the
  session's first pair), which looks like p95 noise of ±0.5 ms on 60 moves.
- **Not measured:** the replay of C1 failed: I gave `replay.js` a relative path, which `require` reads as a package
  name. The C1 half of the drag split was cut by the stop.

**C2, the rolling road's window search (its turning reads):** not measured.
- From §1: the rolling road costs about 0.7 ms a move more than the early road at the median, on the branch (`measC.out`
  split, warm against early).
- How much of that is the turning reads is the measurement owed.

**Stopped by the driving condition (checked: tasklist 13:18:49Z → `"Content Manager.exe"`).**
- The C1 run was queued at 13:16Z, before the condition arrived at 13:18:38Z. It waited behind O's exclusive hold, then
  took a normal slot at **13:18:43Z, inside his driving window**.
- I stopped it at about 13:18:5xZ (TaskStop). No process of it was left (a WMI search for its command lines found
  none). heavy-run reports its lock dead and hands it on.
- So about 10 to 20 s of my run overlapped Content Manager. That is a slip: I had not checked the tasklist before the
  queued run took its slot, because the condition did not exist yet when I queued it.
- The label printed whole in that lock: "pane E: L280 step C prototype, exactness and cost (normal slot)". So quoting
  inside a `.cmd` file works.

**What I propose:**
1. When the tasklist is clear: measure C2, and C1's split. One normal-slot run, the tasklist checked before it.
2. Then build only what the two together show reaching ~0.35 ms a move, each exact by bpeq, with its own rows and
   mutants.
3. If they do not reach it, the answer is the registered unwelcome one. A + B (4393a07) stay as a real, exact gain:
   −14.7% on the rolling p95, the median 1.91 → 1.69, base 3 of 8 red → branch 1 of 8. But no room under 2× without a
   cost elsewhere.

## 5. Corrections so far

- My first profiler script lost a backslash in the shell (`.replace(/\\/g …)` collapsed). I rewrote it with the file
  tool before any run.
- My first stage timers missed an anchor: the worktree's files have CRLF endings. The copy is normalised to LF before
  patching, and every anchor must match exactly once or the script stops.
- I first read "A makes the early drag slower" from the p95s of one batch (9 of 9 higher). Swapping the run order showed
  the medians are not slower, but the p95 gap stays (§2 A, open). It is not settled; §3 reads it.
- The control patch was inline: in `tame`, the loop runs from the first try instead of from the last.
