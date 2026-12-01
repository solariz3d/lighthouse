# Hand-back: D683 role 1, the apron's Slope down to 0° and a deeper underside (pane A)

Packet: `exo_memory/loop/packet_t180_apron_wider_ranges_2026-11-30.md` (9f61ebc1). Dispatch: the chair, 2026-12-01T05:53:54Z.
Base: t180 `landing-1130-apron` 3e4c4e4. Worktree `C:\consonance-scratch\a-d683\wt`, branch `d683-apron-ranges-a`. Tier: prove it.

His words (2026-11-30 23:51), verbatim: "the apron changes work, but I want the slope angle change to be able to go down to 0 which would be flat right? People could make a flat apron on the top of the crest of the banking if they want, then make a little deeper underside depth M, it works tho just needs more room to tweak"

Held with him: what 0° means on a banked turn. Built road-relative (today's meaning, apron.js:55).

## Outcome (the answer first; each line's check is in its section)

- **Done: Slope 0 to 30°, Underside depth 1.2 to 3 m**, on builder `d683-apron-ranges-a` **0dfbee3** (pushed, branch only; push-gate allow 08:16:56Z,
  ls-remote equal to HEAD). U3 did not fire: 0° and 3 m are both honest at the default 2 m width.
- **The edge, in plain words:** at today's 2 m width, every slope 0-30° over every depth 1.2-3 m keeps rows 2, 23, 25 and 29 on a flat road, a banked turn
  and four cups. Under 1.2 m the default 25° slope fails (the depth's lower bound stays). Width is the coupling: 1 m or narrower at 25°+ over 1.2 m bends
  5.1-5.9° into a cup's edge zone (3e4c4e4: 16-22°); 3 m must keep its tip above the underside, as before. Under 13.7° the apron catches no dropping wheel,
  and the help line says so: a flat apron is runoff, not a catch (§3).
- **P1 holds:** with nothing set or today's values written, the export is byte-equal on all 11 documents it builds, and the edge alone on all 34 that lay
  one (his 26 that parse, none of which sets a field, plus 8 fixtures), every node (§5).
- **Red first:** rows 31 and 33, the preview case, the ranges row and the help row are red on 3e4c4e4 and green after. Row 32 is a guard, green on
  3e4c4e4, and that fires my own degenerating rule by its letter (§7). Touched files: 170 of 170 green (§4).
- **Harnesses, 11 whole, one at a time under the 8 GB guard:** applied 458 / caught 458 / NOT APPLIED 0 (§6).
- **U1 fired at the thin end:** a 0.86 m flat apron over 1.2 m leaves the hull 0.42 m thick at its edge (§7).

## §1 Registration (written 2026-12-01 ~06:10Z, before any code)

What I read first: underskin.js:56-76 (hullDepth), :160-232 (rowDepths, edgeDepth), :380-391 (hullScaleAt); apron.js:140-235 (apronOf, hullRun),
:340-405 (outlineMeshes), :520-600 (withApron); edgelay.js layEdge; passclear.js:35-121; export_apron.test.js rows 2, 23, 29, 30.

The geometry, as I read it before measuring: in the section the plank's tip O sits (W, −W·tan s) from the edge and the skin's edge S about (0, −d) under it.
The run is an arc that arrives along the skin's own first span; on a flat road it turns 2·atan((d − W·tan s)/W). Today's default turns 31.7° over about
2.1 m (row 29 reads 4.61° in 0.3 m against its 5° bar). The hull assumes the default plank only in hullDepth, edgeDepth and hullScaleAt; the run itself
already starts from the real plank's tip.

**Predictions:**
- **P1.** A track that sets none of the three, or sets today's values, exports byte for byte as 3e4c4e4, node by node, on the fixtures and on his
  saved tracks.
- **P2.** Following the plank alone (hullDepth, edgeDepth and hullScaleAt read the track's width and slope) does NOT make slope 0 pass row 29 on a flat
  road. The run from a tip level with the road down into a skin at 1.5 m turns about 2·atan(1.5/2) = 74° in about 2.7 m, near 8° in 0.3 m.
  The skin's edge has to come UP toward the tip; at that point the old rule only ever deepens it.
- **P3.** With the skin's edge raised only as far as a run bending no more than today's default bends on a flat road, slope 0 passes rows 2, 23 and
  29 at depths 2 m and 3 m, width 2 m, on the flat road, the banked turn and the 15.5° cup.
- **P4.** The deep-tip corner fails row 23 or row 29 whatever the hull does: width 3 m at 30° puts the tip 1.73 m down, under a 1.2 m underside. Either
  the depth's lower bound rises with the slope, or the width and the slope are coupled in the help line. I predict the lower bound stays 1.2 m only for
  width × tan(slope) under it.
- **P5.** Width 0.86 m at slope 0 and depth 3 m passes row 29, because the bar is per length, not per run.

**Unwelcome outcomes, named in advance:**
- **U1.** Raising the skin's edge enough to pass row 29 makes the hull a thin blade at the edge, the D593 complaint ("the edges are this thin blade"). The
  test: at slope 0, width 0.86 m and depth 3 m, the skin's edge comes within 0.5 m of the road's edge. If so, I report it with figures as the cost of 0°.
- **U2.** Row 29's join bar (3° where the run meets the skin's first span) breaks at depth 3 m because the skin's own ease from a raised edge bends too
  fast over HULL_EDGE_SPAN_M (4 m). That would need a longer ease, which changes nothing at today's default only if it is gated. It would be reported
  as a further step, not built quietly.
- **U3.** One of 0° or 3 m cannot be done honestly. Then I write "this is wrong" and give the edge found.

**Degenerating, stated before the run:** any of
- a new row that was never red on 3e4c4e4;
- a range stated without the sweep line that measures it;
- a bar moved after seeing the numbers;
- the shallowing switched on for today's default by accident, which shows as a byte difference in P1.

## §2 What changed (builder `d683-apron-ranges-a` from 3e4c4e4)

- `src/export/underskin.js`: the hull is shaped round the track's own plank. `hullPlank(widthM, slopeDeg)` gives the tip (W, W·tan s); `withUnderskin`
  takes `widthM` and `slopeDeg` beside `depthM`, and `rowDepths`, `hullDepth` and `hullScaleAt` read the plank, not `HULL_PLANK_W`/`_DROP`.
  - **The lift.** Under a tip that sits high over the underside (`liftsHull`: (D − drop)/W over today's 1.5 m-under-a-2 m-plank ratio), the skin's edge is
    raised (`liftDepth`, a 40-step bisection) until the run from the tip turns no more in total and bends no more per length than today's default does on a
    flat road (`HULL_LIFT_TURN`, `HULL_LIFT_BEND`); the skin then eases back to the set depth over `HULL_EDGE_SPAN_M` as before.
  - **Whole edge columns.** A lifted skin keeps every road column inside its first and last decimation step (`skinColumns(K, edges)`, carried on the skin as
    `skinCols`, which `apron.js pitSkins` reads). Without it the skin's first span (2.8 m on a 25 m road cupped 10°) met the run up to 8.79° off its arrival.
  - **Never deeper than the default's lead.** Under a rising edge the hull deepens to `min(lead(default plank), lead(track's plank))`. Deepened for the
    track's plank alone, a deeper tip (3 m at 25° over 1.5 m; 2 m at 30° over 1.2 m) deepened even a flat edge and the run arrived going up: red where 3e4c4e4
    is green (row 32 guards it).
  - **A relative cap.** The deepest the hull hangs is `edgeMaxM(D) = max(3, D + 1.5)`: 3 m at today's depth (byte-equal), 4.5 m under a 3 m underside.
    With the absolute 3 m a 57° cup's edge had no room to deepen under a 3 m underside and its run made an S (4.15° at 30° over 3 m; row 33 guards it).
  - Default and today's values: `liftsHull` is false for the default plank, the min is the default's lead, the cap is 3, `skinColumns` without edges is
    unchanged; P1 (§5) is the check.
- `src/export/apron.js`, `src/export/edgelay.js`, `src/validate/passclear.js`: hand the plank on (one call each); passclear's header names the deeper cap.
- `src/core/document.js`: the ranges, `APRON_SLOPE_MIN_DEG = 0, APRON_SLOPE_MAX_DEG = 30, UNDERSIDE_MIN_M = 1.2, UNDERSIDE_MAX_M = 3`, and the comment
  above them states the measured edges (§3).
- `app/menubar/items.js`: the range line says "Slope 0 to 30° and underside depth 1.2 to 3 m (25° and 1.5 m unless set). Under 13.7° the apron no longer
  catches a wheel that drops off the edge: a flat apron is runoff, not a catch. With either set, keep the width near 2 m." The 13.7 is read from the
  export's own bound (`WHEEL_SLOPE_MIN_DEG` 13.72, rounded down). The wheel line ends "a flatter one is runoff and a steeper one gives it up".
- Tests: `export_apron` rows 31 (the packet's item 3), 32 and 33 (guards for the two regressions above); `core_apron_tunable` the ranges row (amended by name,
  his words in its comment); `export-apron-tunable` the help line and the wheel at 0, 13.7 and 13.8°; `edge-preview` a case of a flat apron over 3 m.
- Harnesses: `underskin_mutation` U11 re-anchored by name, U23-U28 new; `core_apron_tunable_mutation` RANGES, R9, R12 and M1 re-anchored by name, M5 new.
- `CHANGELOG.md` (Changed, with how to roll back) and `MAP.md` (underskin.js, apron.js lines).

## §3 The ranges, and where they stop, in plain words

**Slope 0 to 30°. Depth 1.2 to 3 m.** At today's 2 m width every slope from 0 to 30° over every depth from 1.2 to 3 m keeps rows 2, 23 and 29 on a flat
road, a banked 30° turn, a 15.5° cup and two cups with an edge zone (10° and 15° at 35 m), and row 25 on the banked turn, the 15.5° cup, the 10° edge-zone cup
and a 57° cup.

    checked: node p683.js <wt> ... (scratch d683/final.sh, its first line; output grid3.out), node cls.js grid3.out → ROW FAILURES 6, none at width 2 (35 of 35 green)
    checked: node p25.js <wt> ... (final.sh, second line; output grid25b.out) → width 2: 0 RED of 35; width 0.86: 0 RED of 35

Where it stops:
- **The depth stops at 3 m** because the packet set 3 m as the target, not because the hull failed there: at 3 m everything above holds at width 2. I did not
  sweep past 3 m.
- **The depth starts at 1.2 m** because under it the default slope fails: 25° over 1 m (flat road, 400 of 3,200 run steps not down and in, row 23; 15.5° cup, 6.22° in
  0.3 m) and 25° over 1.1 m (15.5° cup, 5.48°); 30° over 1 or 1.1 m (flat road, 2,800 of 3,200 steps). From 0 to 20° a 1 m underside passes (low.out). One range has to
  hold at every slope, so 1.2 stays; a lower bound that moves with the slope is a further step, not built.

      checked: node p683.js <wt> s0d1:s=0,d=1 ... s30d11:s=30,d=1.1 (low.out) → the figures above

- **Width is the coupling.** The ranges hold at today's width. Outside it:
  - an apron 1 m wide or under, at 25° or more over 1.2 m, bends 5.1 to 5.9° in 0.3 m going into a cup's edge zone (bar 5°); 3e4c4e4 bends 16 to 22° there;
  - a 3 m wide one must keep its tip above the underside: 3 m at 25° over 1.2 m, or at 30° over 1.2 or 1.5 m, fails row 23, as on 3e4c4e4;
  - a 3 m one steepens going into a cup (row 25, bar 1°): by 1.1 to 2.2° at 15 to 20° over 1.5 m, as on 3e4c4e4, and by 1.2 to 3.3° at 25 to 30° over 2 or
    3 m (new range; green at 2.5 m).

      checked: node cls.js grid3.out → the 6 row failures, each red on 3e4c4e4 (base12.out); grid25b.out width 3 REDs

  All 6 row-29/23 failures, and the width-3 row-25 failures at 1.2 and 1.5 m, are the same on 3e4c4e4. The help line already says "With either set, keep the
  width near 2 m".
- **0° on a banked turn** is built road-relative, as held with him: flat to the road's own lateral at its edge, so on a 30° banked turn a 0° apron is a 30°
  plank in the world. A level option is not built.
- **Under 13.7° the apron does not catch the D563 wheel.** The help line says it in plain words.

Outside the rows (said, not hidden):
- my probe's `tp` (the top normal against the section's up, on cups) goes further than row 2, which checks the flat road only. 19 settings show it on the
  edge-zone cups, every one at 30° (as on 3e4c4e4 at 30°);
- a 40° cup (outside every row's set) is red at 26 of 140 settings, including today's default at width 2, as on 3e4c4e4 (7.55° in 0.3 m).

## §4 Red first, then green

The new and amended rows, copied into a detached worktree at 3e4c4e4 and run there, then on the branch:

    checked: scratch d683/redgreen.sh (heavy-run, BelowNormal) → red.out on 3e4c4e4: 83 tests, fail 5; green.out on the branch: 83 tests, fail 2 (then fixed, below)

| row | on 3e4c4e4 | on the branch |
|---|---|---|
| export_apron row 31: slopes 0, 10, 20° over 2 and 3 m, on a flat road, a banked 30° turn and a 15.5° cup: rows 2, 23, 25, 29 | red, geometric: "0° over 2 m, flat: 120 faults" | green |
| export_apron row 32 (a guard): a deeper plank keeps today's hull | green, by design: it guards a regression of this change's first build | green |
| export_apron row 33: a 57° cup under a 2 or 3 m underside, the run only flattens | red: "10° over 3 m: a run steepens by 1.16°" | green |
| edge-preview row 1: the preview's edge is the export's to 1e-6 m, a flat apron over 3 m | red: BAD_APRON_SLOPE (3e4c4e4 refuses 0°) | green |
| core_apron_tunable: the measured ranges (AMENDED BY NAME) | red: BAD_APRON_SLOPE, got 0 | green |
| export-apron-tunable: the help line, its plain words for a flat apron | red | green after the fix below |
| export-apron-tunable: the wheel test, two-sided (AMENDED BY NAME) | green (3e4c4e4 skips slopes outside its range) | green after the fix below |

Two failures on the branch's first green run, both mine, both fixed:
- **The help row.** My always-on range sentence said "no longer catches", the per-setting warning's own words, so today's default read as a warning. I
  changed the sentence to "does not catch a wheel", not the test.
- **The wheel row.** Its measure was one-sided (how far the plank lies UNDER where the wheel fell), which was the whole measure while the slope stayed at 25°
  or more. A flat plank lies 0.31 m OVER it, and wheelCaught reads both sides, so I amended it by name to `Math.abs(...)` (equal for every old case). And my
  added case 13.7° lies 0.1004 m off, inside the row's 1 mm tolerance of the 0.1 bound, so I swapped it for 13.6° (0.1020).

      checked: node --test app/test/export-apron-tunable.test.js on the branch → pass 7 fail 0

The touched files' tests, 14 files, on the branch:

    checked: scratch d683/touched.sh (heavy-run, BelowNormal) → touched.out: tests 170, pass 170, fail 0

(export_apron, core_apron_tunable, core_edgeapron, underskin, tube_cases, lighthull, passclear; app: export-apron-tunable, export-apron-setting,
edge-preview, core-pass-clearance, texture-page (the longer help line wraps), core-trackmenu, export-author.)

## §5 P1: byte for byte where nothing is set

His 27 saved tracks copied to C: as t01..t27 (the originals untouched), and the nine F fixtures. **None of the 26 copies that parse sets the width, the slope or
the depth**, so every one must be equal under both "no field" and "today's values written".

    checked: node -e (parse each copy, count the three fields) → {"parseFail":1}, no field set on any

**The export, by node** (be683.js: the Export button's own build; the kn5's sha256 and every scene mesh's):

    checked: scratch d683/tracks683.sh (heavy-run, BelowNormal) → p1.out
      base 3e4c4e4: files 36, built 11, refused 25 (his: 16 OPEN_LOOP, 1 RED, 1 BAD_DOC; fixtures: 7 OPEN_LOOP), the same refusals on every pass
      base~tip:      kn5 equal 11 of 11; nodes equal: other 870, skin 451, roadApron 362, apronOther 6; differ 0; one side 0
      base~explicit: the same, 11 of 11, differ 0
      base~flat (the control, must differ): kn5 differ 10 of 11; skin differ 395, roadApron differ 356; the 42 one-sided nodes are 15 + 6 chunk names on
                     each side (a flat apron's skin re-splits the merged chunks), none lost; t11 is equal under flat

The export compare covers only the 11 documents the export builds (an open lap is refused, OPEN_LOOP)

**The edge alone, by node, for every document** (edge683.js: parse, mesh, `layEdge` with the document's own `edgeOptsOf`, the composition the export and
the preview share; open laps included):

    checked: scratch d683/edge683.sh (heavy-run, BelowNormal) → p1e.out
      base 3e4c4e4: files 36, laid 34, failed 2 (his: 1 BAD_DOC; fixtures: F9 EMPTY), the same on every pass
      base~tip:      34 of 34 equal; nodes equal: other 137,390, skin 4,337, roadApron 239,422, apronOther 946; differ 0; one side 0
      base~explicit: the same, 34 of 34, differ 0
      base~flat (the control): differ 30 of 34 (skin 3,080, roadApron 174,870); its one-sided nodes are names my counter suffixes by position, which shift
                     when node counts change; inferred: the 4 equal under flat have no open edge a flat apron changes (not checked one by one)


## §6 The mutation harnesses, whole, one at a time

Every harness that names a changed file, whole, one after another. Each ran under heavy-run at BelowNormal inside a memory guard
(`d683/memguard.js`: free memory logged every 10 s, the run's tree killed under 8 GB). The guard never fired: free memory stayed at 34.04 GB or more over
1,000 readings across every D683 run (`d683/mem.log`, 0 UNDER lines). 06:56:54Z to 07:54:43Z.

    checked: scratch d683/harn683.sh → harn_*.out; node d683/harncount.js harn_*.out →
      underskin_mutation          applied 28 / caught 28 / NOT APPLIED 0   (tests 29: + control)
      apron_mutation              applied 23 / caught 23 / NOT APPLIED 0   (24)
      core_apron_tunable_mutation applied 30 / caught 30 / NOT APPLIED 0   (31)
      edge-preview_mutation       applied 42 / caught 42 / NOT APPLIED 0   (44: + control + crash stand-in)
      core_xsec_mutation          applied 67 / caught 67 / NOT APPLIED 0   (69)
      core_cup_mutation           applied 48 / caught 48 / NOT APPLIED 0   (50)
      core_piece_mutation         applied 64 / caught 64 / NOT APPLIED 0   (66)
      core_jump_mutation          applied 27 / caught 27 / NOT APPLIED 0   (29)
      core_right_width_mutation   applied 35 / caught 35 / NOT APPLIED 0   (37)
      core_even_mutation          applied 62 / caught 62 / NOT APPLIED 0   (64)
      finalscene_mutation         applied 32 / caught 32 / NOT APPLIED 0   (34: + 2 controls)
      TOTAL                       applied 458 / caught 458 / NOT APPLIED 0; every control green

The new ones, each caught by the row named for it: U23 (the default plank whatever the track sets) by row 31, U24 (no raise) row 31, U25 (the raise checks
the turn alone) row 31, U26 (deepened for the track's plank alone) **row 32**, U27 (the absolute 3 m cap) row 33, U28 (a lifted skin decimated at its edges)
row 31; M5 (layEdge hands no plank) row 31; U11 re-anchored, row 25. Each new mutant was caught in about 0.5 s, so I checked that U25 and U28 fail by
assertion, not by a throw. They do: "the run turns up to 4.68° in 0.3 m and 3.15° where it meets the skin" and "3.71° … 3.42°" (bar 5° and 3°), each on
the 15.5° cup at 0° over 2 m.

    checked: d683/anchors.js base wt <the six changed source files> → 87 anchors; every one exactly once on the branch (13 are new or re-anchored,
             base 0 / wt 1 by design)

The harnesses' copy lists needed nothing new: the new rows require only `src/`, which every copy carries.

**Not mutated:** `apron.js pitSkins` reading `skinCols`. No row lays a lifted skin over a pit lane, so a mutant there would survive. That is a gap, not a
check.

## §7 The registration, scored

- **P1 (byte for byte where nothing is set): CONFIRMED.** §5: the export, 11 of 11 equal and every node equal, with nothing set and with today's values
  written; the edge alone, 34 of 34 equal, every node, open laps included.
- **P2 (following the plank alone does not make 0° pass row 29): CONFIRMED in direction, not tested as stated.** I never built the plank-only build as
  its own tree. What I measured is 3e4c4e4 itself at 0° on a flat road: 9.27°/6.50° (span/join, bars 5/3). So P2 is supported by
  3e4c4e4's own figure, not by a run of exactly the build it names.
- **P3 (raised only as far as the default's bend, 0° passes rows 2, 23, 29 at 2 and 3 m, width 2, flat, banked, 15.5° cup): CONFIRMED,** and wider:
  every slope 0-30° over 1.2-3 m at width 2, on five roads (§3). It took two more changes than I registered, the whole edge columns and the relative
  cap, each found red first.
- **P4 (the deep-tip corner fails whatever the hull does): CONFIRMED.** 3 m at 25° over 1.2 m, and at 30° over 1.2 or 1.5 m, are red as on 3e4c4e4.
  The lower bound stays 1.2 m, with width × tan(slope) under the depth named in the comment and the help line's "keep the width near 2 m".
- **P5 (0.86 m at 0° over 3 m passes row 29): CONFIRMED:** flat 4.56°/1.50°, cups green.
- **U1 (a thin blade at the edge, the skin within 0.5 m of the road): FIRED, but not where I registered it.** At 0.86 m, 0° over 3 m (the stated test) the
  skin's edge is 1.05 m under the road edge, so it did not fire there. At 0.86 m, 0° over 1.2 m it is **0.42 m**, and at width 2, 0° over 1.2 m, 0.88 m.
  That is the cost of 0° at the thin end: a narrow flat apron over a 1.2 m underside makes a hull 0.42 m thick at its edge (D593's complaint was "the
  edges are this thin blade"). Row 25's clearance at that setting, on the banked turn: 0.395 m (bar 0.15).
- **U2 (the join breaks at 3 m and needs a longer ease): FIRED in a different form.** The join did break, up to 8.79° on the 10° edge-zone cup. A
  longer ease (6 and 8 m) only partly helped and was taken out. The cause was the skin's first decimated span (2.8 m on a 25 m cupped road) against the
  run's 1 m arrival; keeping a lifted skin's edge columns whole fixed it. It is gated to a lifted skin, so today's default is untouched (P1).
- **U3 (0° or 3 m cannot be done honestly): DID NOT FIRE.** Both are done at the default width, on every row the packet named. The edges are §3's.
- **Degenerating, stated before:**
  - *a new row never red on 3e4c4e4*: **FIRED by its letter: row 32.** It is a guard for a regression of this change, green on 3e4c4e4 by design. It has
    been seen red against the fault it guards, by mutant U26 in the harness, which is the only thing that makes it a check. I say so rather than read the
    rule narrowly.
  - *a range stated without its sweep line*: not fired; §3 gives the command and output beside each.
  - *a bar moved after seeing the numbers*: not fired. Every bar is the rows' own, unchanged, and row 31 uses rows 2/23/25/29's bars as written. The one
    tolerance I touched is the wheel row's: its case 13.7° was swapped for 13.6°, not the tolerance moved. I name it because it is the nearest thing.
  - *the shallowing on for today's default by accident*: not fired; P1 equal.

## §8 Corrections, including my own

- **My comment named the wrong settings** for the deep-plank regression ("3 m at 25° over 1.2 m, and 30° over 1.5 m"). 3 m at 25° over 1.2 m is red on
  3e4c4e4 too, so it is not a regression. Corrected before commit to "a 3 m apron at today's 25° and 1.5 m, a 2 m one at 30° over 1.2 m".
- **My comment claimed "over 2.5 m or more it meets a cup's edge zone up to 5.4° off"** for 3 m aprons; no sweep output carries it. Found when drafting
  this, and corrected before commit to the rows' figures: row 25 steepens 1.1-2.2° at 15-20° over 1.5 m (as on 3e4c4e4) and 1.2-3.3° at 25-30° over 2
  or 3 m; green at 2.5 m.
- **I first read "3 row failures" in grid2**: a `grep -v` filter hid the lines ending in tp200. The full list is 6 (§3).
- **My help sentence collided with the warning** ("no longer catches"), and my added wheel case sat inside the row's tolerance. Both are in §4, both
  fixed in the implementation or in my own case, not by loosening a check.
- **I held every run for his game** from 06:10Z to 06:40Z on a memory older than his 11-15 word ("playing star citizen keep working as normal…"). The
  chair corrected it at 06:40Z; the memory is rewritten. In that window I had already run five small probes (anchors, p25 on two trees, three hull
  digests) without a check, inside his drive: correctness probes, which his word allows, but I did not know that when I ran them.
- **heavy-run keys on the tree**, and I launched from the lighthouse folder, so my P1 compare queued behind the first harness instead of using slot 2. I
  stopped it, checked that nothing was left running, and relaunched it from the scratch tree.
- **A probe of mine broke a file for one run**: my shell split U28's anchor on its `||`, wrote a syntax error into the branch's underskin.js, ran one row
  on it, and restored it from a backup. Restored equal by sha256 before anything else ran. Nothing else read the tree in that window.

## §9 Not done, held, or a further step

- **A level 0°** (flat in the world on a banked turn): held with him, not built.
- **A lower bound that moves with the slope**: from 0 to 20° a 1 m underside passes rows 2, 23 and 29 at width 2 (low.out). Not built; row 25 not run there.
- **Width coupling**: the ranges hold at width 2. The help line says "keep the width near 2 m"; nothing refuses a 3 m apron at 30° over 1.2 m (as on
  3e4c4e4).
- **pitSkins with a lifted skin**: unguarded by any row (§6).
- **No build, no install, no landing**, per the packet. B reads the branch next.
- His copies (t01-t27, under `C:\consonance-scratch\a-d683\copies`) are deleted, and the base worktree removed: deleted at 08:17Z (`ls` of the folder: no such directory; the 27 originals still 27, untouched); `git worktree remove` on `a-d683/base`; the scratch JSONs of node hashes deleted.
