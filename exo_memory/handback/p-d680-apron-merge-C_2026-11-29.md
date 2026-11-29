# D680, the apron merge: O's preview and A's sliders on one branch (pane C, 2026-11-29)

**Merge tip `2269b4d`, branch `d680-apron-merge-c`, pushed and read back** (`git ls-remote origin d680-apron-merge-c` →
`2269b4db0c47c157949ac9215cfcfe1734e5939c`). Not merged to builder main, not installed, not released.

The two halves agree. Their only collision was the position of their CHANGELOG and MAP lines. The suite is green except for
one red. That red came with O's half, not from the merge, and it is fixed on the branch by the librarian's ruling of 14:38Z (§4).

- BASE: `C:\Users\nname\Downloads\t180-fresh` 0ba1da9 + 46a00ca (O, `d680-apron-preview-o`) + fb9d580 (A, `d680-apron-tunable-a`)
- Worktree: `C:\consonance-scratch\c-d680\wt`. Evidence: `p-d680-apron-merge-C_2026-11-29_evidence/` (the scripts that made
  every number are in it).

## 1. The commits

| sha | what |
|---|---|
| f6b7e26 | O's 46a00ca merged onto 0ba1da9 (no conflict) |
| e38194d | A's fb9d580 merged; MAP.md and CHANGELOG.md conflicted by position only. `resolve.js` keeps both sides whole: A's gripkeys line then O's edgelay line; O's entry then A's. checked: every line of both sides survives |
| 8740a7f | the merge steps (§2) |
| c08f3a6 | the mutants for A's lines and the three rows they showed missing (§3) |
| 5a0f5d6 | one CHANGELOG line: the preview draws a set slope and depth |
| 2269b4d | `app/preview/edgejob.js`: the lane's self-check is no longer turned off (§4) |

Diff 0ba1da9..2269b4d: 30 files, +1,362 / −104.

## 2. The merge steps (8740a7f)

- **fromwords calls layEdge once.** `src/export/fromwords.js` lays the edge by `layEdge(boxed, mesh, segs, o, laneSpan)`
  inside the same `BAD_OPTION` catch. `layEdge` (`src/export/edgelay.js`) now reads `apronSettingsOf(o)` and hands the
  depth to both the skin and the apron, and the slope to the apron. checked: O's falsifier, `grep -c "withApron(" src/export/fromwords.js` → 0.
  - **One behaviour change, named:** the light hull is now inside that catch. inferred: it throws nothing of its own, so no
    message changes.
  - `edgeReachM(o)` = width + depth, from `apronSettingsOf`.
- **coreshell spreads edgeOptsOf.** `app/core/coreshell.js` exportArgs:
  `opts = { ...edgeOptsOf(doc()), ...opts }` replaces the three field-by-field lines.
- **O's row 1 gains a slope case and a depth case** (`app/test/edge-preview.test.js`): F1 with a 28° slope, and F1 with a
  1.3 m underside. checked: red before the steps, 4 pass / 2 fail, both on "t180b_underskin #0: the same vertices"
  (`row1_red_before_steps.txt`); after the steps 18/18 (`edge-preview_after_steps.verdicts`); at 2269b4d 18/18, with row 1
  at 1e-6 m in all six cases (`edge-preview_2269b4d.verdicts`).

## 3. Mutants for A's new lines (A wrote none, its §6)

`test/core_apron_tunable_mutation.test.js` has 29 mutants and runs in apron_mutation's frame (a copied tree, a control row):
- A1-A6: apronSettingsOf's three defaults, and a set field read;
- R1-R14: each range bound dropped, each edge `<` → `<=`, each constant moved, and checkDoc's two lines;
- W1-W5: saved only when set (serialize always writes; null keeps the field; edgeOptsOf passes unset keys);
- M1-M4: layEdge's skin gets `{}`, no slope, no depth to the apron, and exportArgs not spreading the track's fields.

**applied 29 / caught 29 / NOT APPLIED 0** (30/30 rows with the control; `core_apron_tunable_mutation.verdicts`, 29 s).

**The message of c08f3a6 says "the first run caught 25 of 29, four missed": that is wrong.** The correct count:
- R9-R12 (a range constant moved) all survived, because every row read the bounds from the constants
  (`probe_ranges_R9-R12.verdicts`).
- The first full run, after I had added the by-value range row, caught 26 of 29. R13, M1 and M3 survived.

So seven were missed over the two runs (R9-R12, R13, M1, M3). The commit is not amended; this paragraph is the correction. The three rows that close the gaps:
- `test/core_apron_tunable.test.js`, a new row: the ranges by value. 25 and 30° are accepted, and 24.99 and 30.01 refused;
  1.2 and 1.5 m are accepted, and 1.19 and 1.51 refused.
- The same file, row 4: checkDoc refuses an opened document's slope of 89 (`BAD_APRON_SLOPE`). Before, it checked only the depth.
- `test/export_apron.test.js`, row 30: layEdge lays the edge (light hull off) at the four corners of A's ranges, on a flat road
  and a cupped one. On the flat road the skin's lowest point is the road minus the depth to 1e-4 m, and every run bends into
  it within row 29's bar (worst span ≤ 5°, worst join ≤ 3°, more than 100 rows).

**O's harness, `app/test/edge-preview_mutation.test.js`: applied 21 / caught 21 / NOT APPLIED 0.** That count holds at 5a0f5d6
and again at 2269b4d (23/23 rows, `edge-preview_mutation_2269b4d.verdicts`). E20 is re-anchored onto the merged `edgeReachM`
(`return a.widthM + apronSettingsOf({}).depthM;`), because its old anchor is gone after the steps and it would read NOT
APPLIED. The fault is the same one. checked: the old anchor occurs 1 time at e38194d and 0 times at 8740a7f.

## 4. The red, and the ruling

The suite at 5a0f5d6 had one red. `app/test/export-selfcheck.test.js` row 1 ("no file of the app turns the self-check off")
read `['preview\\edgejob.js']` (`export-selfcheck_5a0f5d6.verdicts`).
- Cause: O's `app/preview/edgejob.js:43` called `laneForExport(p, segs, mesh, doc.pitLane, { selfCheck: false })`.
- Bisect, checked: green at 0ba1da9 (2/2), red at 46a00ca (1 / 1), red at 5a0f5d6. The phrase is in 0 files at the base,
  1 at O's tip and 0 at A's.

The librarian ruled (14:38Z, via the chair): drop the flag, and do not narrow the guard. Done in 2269b4d, one line. The guard
reads 2/2 (`export-selfcheck_2269b4d.verdicts`), edge-preview 18/18, and O's harness 21/21/0. checked: no mutation anchor
sits on the changed line.

**What the ruling expects that the one line does not do.** It said "a lane the export would refuse makes the worker fail, and
the HUD says 'apron not shown: <why>'". It doesn't:
- `laneForExport` returns the lane's reds and throws nothing for them (`src/export/pitlane.js:21-39`). Only a non-TEST
  export refuses on red (`fromwords.js`, `if (red.length && !test) throw`).
- So the worker now computes the lane's reds and ignores them. checked: by reading; no red lane was run.
- Making it fail needs a second change in `edgejob.js` (throw when `pit.red.length`), and a choice. An open track's TEST
  export still writes its edge with reds listed, and a preview that refused would hide an apron that the TEST export lays.
- That change and the HUD line are not made. They are O's or the chair's to place.

**The cost, measured** (`time680.out`; `edgejob.runJob({ doc })` in node, as O timed it; under heavy-run at BelowNormal on an
otherwise idle tree; the check off and on alternated, two runs of each):

| track | check off (5a0f5d6) | check on (2269b4d) | added |
|---|---|---|---|
| t02 (a copy; 25.05 km, closed, pit lane; 128 chunks, 1,094,331 vertices) | 14,583 / 14,197 ms | 19,095 / 18,025 ms | **+4.2 s** (mean) |
| ELYSIUM (the committed fixture; 27.59 km, closed, pit lane; 144 chunks, 1,218,795 vertices) | 15,955 / 15,573 ms | 19,850 / 19,702 ms | **+4.0 s** (mean) |

**The check adds about 4 s to a job, which is more than the 2 s the ruling named.** A long lap's apron now shows about
18.5-19.8 s after an edit, against O's registered P3 of "under 15 s", which O had already missed (16.8 s on t02). The edge is the
same: equal vertex counts before and after, and row 1 equal to 1e-6. One way to recover the time, not taken: the worker could
run the lane check only when the lane or the road near it changed. That is a design call, not a merge's.

## 5. The suite, on 5a0f5d6

The whole suite ran once, with TAP, one file at a time (`suite680.js` under heavy-run):
**401 files: 400 green, 1 FAILED (§4), 0 crashed. 5,371 tests: 5,346 pass, 1 fail, 21 skipped (3 todo).**
(`suite_totals.json`, `suite_files.tsv`)

- The 27 harnesses that name a touched source file (`harnesses_naming.txt`) are all green inside it, 1,027 rows
  (`harness_suite_rows.txt`).
- 2269b4d changes only `edgejob.js` after that run. Every file that requires or names it was re-run on 2269b4d: edge-preview
  18/18, edge-preview_mutation 23/23, export-selfcheck 2/2. The whole suite was not re-run on 2269b4d.

## 6. His tracks, by node (an untouched track exports byte-equal)

His 27 tracks were copied, sha256-checked against the originals (`copies.taken`), and run with F1 and F2 (29 files) through
`tracks680.sh` / `cmp680.js`, base 0ba1da9 against the merge tip. Run at 8740a7f; the export path has not changed since.
- **apron unset, base ~ tip:** 11 built, 11 equal file by file. 18 were refused the same on both sides (OPEN_LOOP 16, RED 1,
  BAD_DOC 1). By node: plank 362 equal, skin 451 equal, other apron 6 equal, everything else 870 equal.
- **the apron fields set at today's defaults:** the same counts.
- **The red controls differ:**
  - 1.4999 m depth: 0 of 11 files equal; skin 451 differ, other apron 6 differ.
  - 25.01° slope: 1 of 10 equal; plank 362 differ, skin 410 differ / 41 equal, other apron 6 differ.
  - Everything else stays at 870 equal in both.
- These are A's figures exactly. The copies are deleted, and the 27 originals' sha256 was re-checked unchanged (`tracks.out`).

## 7. Scans and the push

- Key scan (`keyscan680.js`, the reference key's 9 terms) over every line 0ba1da9..2269b4d adds: **1,362 lines, 0 hits,
  control 3** (`keyscan_0ba1da9..2269b4d.json`).
- `landing-train.js privacyScan(wt, 'origin', '2269b4d')` → `{ ok: true, found: [] }`.
- `push-gate.js decide('git push origin d680-apron-merge-c')` → allow.

## 8. Seen, not changed

- `test/export-apron-tunable.test.js:50` (A's) still says "slope 25-35°" in a comment, but the range is 25-30°.
- One 8-character key term is already present at the base (not added by either half; it is outside the scan, which reads only
  added lines). Named here by length only.

NEXT: B reads 2269b4d and uses it as he would (the plan's default), unless the chair first places the worker-fails-on-red change
and the HUD line from §4.
