# Hand-back: D680 role 2, the apron tunable from today's default (pane A, D, 2026-11-29)

Packet: `exo_memory/loop/packet_t180_apron_in_preview_and_tunable_2026-11-29.md` (role 2), his words at 01:10 (`briefs/t180_unmakeable_shapes.md:181-184`). Builder branch `d680-apron-tunable-a` from 0ba1da9, worktree `G:/consonance-scratch/a-d680/wt` (`$W` below; scratch `$S` = `G:/consonance-scratch/a-d680`). Tier: prove it.

## 1. Registration, written before any code (07:14Z, 11-29)

### 1.1 What exists at 0ba1da9 (read, with the lines)

- **Width** is a knob already: Track ▸ Edge apron, 0 to 10 m (`app/menubar/items.js:30-40`).
  - It is saved as `edgeApronM` and absent when unset (`src/core/document.js:333-343, 486, 549, 578`).
  - The shell sets it in one undo step (`app/core/coreshell.js:1262-1268`) and hands it to the export (`:1692`).
- **Slope:** `APRON_SLOPE_DEG` = 25 (`src/export/apron.js:53`). `withApron` already takes `slopeDeg` (`:504`); nothing passes it. Pass-clearance reads the constant (`src/validate/passclear.js:36, 86`).
- **Underside depth:** `UNDERSKIN_OFFSET_M` = 1.5 (`src/export/underskin.js:38`), a module constant.
  - It is read about 25 times in `underskin.js` (`skinDir`, `hullDepth`, `rowDepths`, `rowPointIn`, `edgeDepth`, `skinOf`, `hullScaleAt`), 19 times in `apron.js` (`apronOf`, `hullRun`, `outlineMeshes`, `pitSkins`) and 7 times in `passclear.js` (`depthAcross`, `sectionOf`).
- **The hull's plank:** `HULL_PLANK_W` = 2.0 and `HULL_PLANK_DROP` = 2·tan 25° (`underskin.js:65`), "the default edge apron". `hullDepth` and `edgeDepth` read them.
- **Every user of the width default:**
  - `fromwords.js:317` (the export) and `:358` (the export's pass-clearance warning);
  - `passclear.js:111`;
  - `coreshell.js:495` (the live guard) and `:1262` (the menu);
  - `validate/index.js:455` (the checker, given `opts.apronM`);
  - `app/validate-ui/panel.js:69`;
  - the export job's options (`app/export/export.js:144-146`, `app/export/exportjob.js:55-57`).
- **The D563 wheel** (`test/export_apron.test.js:280-286`, row 12): 0.86 m out, the apron's drop must be within 0.1 m of the 0.31 m the wheel fell. With width ≥ 0.86 m the drop is 0.86·tan(slope), so the row holds for a slope between 13.7° and 25.5° only. Today's 25° sits 0.09 m inside it.

### 1.2 The design, before code

- **Two new optional document fields**, saved only when set, as `edgeApronM` is:
  - `edgeApronSlopeDeg`;
  - `undersideDepthM`.
  - Absent means today's 25 and 1.5. Both serialize after `edgeApronM` and only when present.
- **One resolver,** `apronSettingsOf(o)` in `apron.js`, gives `{ widthM, slopeDeg, depthM }` with today's defaults. The export, the shell's guard, the checker and O's preview all call it. Proposed to O through the librarian at 07:13Z, and to be followed if O asks otherwise.
- **The depth is threaded as an argument**, never as module state:
  - `withUnderskin(…, { depthM })`;
  - `withApron(…, { …, depthM })`;
  - `passClearance(…, { slopeDeg, depthM })`;
  - and through each internal function that reads `UNDERSKIN_OFFSET_M` today, which keeps the constant as the default.
- **The hull's plank constants stay at today's default at every setting.**
  - A track saved today with only a width (0 to 10 m) must still export byte-equal, so the hull cannot start following the track's width.
  - The new knobs are ranged inside what that default-plank hull tolerates, as the packet frames it.
- **Undo:** one step per change, as width is.

### 1.3 How the ranges are measured

For each knob, I sweep it with the other two at today's values, and separately with width at its own ends (0, 2 and 10 m). Over the fixtures and his tracks (on copies), I find the first setting where any of these fails:
- **(a) the export's own invariants:** the rows of `test/export_apron.test.js` and `test/underskin.test.js` that do not pin today's numbers. These are every face pointing out of the wedge, the join meeting the skin's edge vertex, no apron or skin vertex within 0.15 m of the road, and the hull's run turning no more than its bar; the exact list is fixed when I write the sweep, before it runs;
- **(b) raygap:** `src/validate/raygap.js` on the exported scene finds a downforce-ray gap that today's export does not;
- **(c) pass-clearance:** the guard's geometry stops being a box under the plank (an inverted or empty box). New clearance warnings alone do not count: a deeper hull genuinely needs more room;
- **(d) a wall side:** the apron's own slope reaches `WALL_DEG` (60°), or a side the export lays as a non-wall gets an apron that meets a wall.

Each range is set inside the first failure, at a round number, and its help line says in plain words where it stops and why.

### 1.4 Predictions

- **P1:** at today's values, every apron, grip-apron and skin node is byte-equal to 0ba1da9, by node. This covers the fixtures and his tracks, and every track that sets only a width.
- **P2:** slope breaks (a) first, where the plank's tip goes below the skin's edge: 2·tan(s) > 1.5, so near 36.9° at width 2. At width 10, 25° already puts the tip 4.66 m down. I predict that width 10 m at 25° already fails one invariant today; if so, the width range is a pre-existing finding, reported, not changed.
- **P3:** depth breaks (a) below about 0.95 m, where the default plank's 0.93 m drop meets the skin. I predict no break above it up to 5 m except new pass-clearance warnings, which do not count.
- **P4:** the wheel guarantee holds only for a slope from 13.7° to 25.5° (with width ≥ 0.86 m), at every depth.

### 1.5 The outcomes I would not want, stated in advance

- **U1:** a track that set only a width, or nothing, exports one byte differently.
- **U2:** depth cannot be made a knob without moving the hull's plank constants, so a width-only track's bytes would change. I would then refuse the depth knob, with the measurement.
- **U3:** no slope other than 25° keeps the wheel guarantee in a useful range, so the slope knob is all give-up. I would then report it, and ship the slope only if the help line can say so plainly.
- **U4:** a range set by a guess and not a measurement.
- **Degenerating:** byte-equality rows that pass without ever having been red, or ranges widened after the measurement to look useful.

### 1.6 The sweep's counting rule, fixed before it runs (07:30Z; the control is queued, nothing measured yet)

The sweep runs five whole files at each setting: `test/export_apron.test.js`, `test/underskin.test.js`, `test/passclear.test.js`, `test/validate_raygap.test.js` and `test/lighthull.test.js`. A preload (scratch `inject680.js`) sets the slope, depth or width where a call leaves it to the default. Each failing assertion is read by its message and counted by this rule:
- **A pin, which does not count:** it checks today's number, not a property. These are export_apron rows 1 (25° drop), 12 (the D563 wheel, reported separately in §P4's terms), 17 (the sha pinned at a93ae51) and 23's "1.5 m under" half. Also any assertion that recomputes a depth or drop by calling an internal function (`rowDepths`, `hullDepth`, `apronOf`) without the setting: the injection does not reach that call, so its fail is the harness's, not the geometry's. Underskin row 2's `S.rowDepths(…)` is one.
- **A break, which counts (criteria a to d of §1.3):** every other failing assertion. That includes faces wound wrong, the join off the skin's edge, a clip, a sliver or an open edge, the run not down-and-in, a bend over its bar, a raygap red, and the light hull leaving its image.
- Pass-clearance criterion (c) is measured directly, not by its rows: the box depth `Y − bottomY` from `sectionOf` at each setting, a break where it is ≤ 0 across the plank.
- A failing assertion I cannot place by this rule is counted as a break, and named.

## 2. The ranges, measured (07:31Z–07:39Z)

### 2.1 The librarian's point, taken in at 07:31Z

The chair's message of 07:13Z, held until 07:31Z, carried the librarian's point: with `HULL_PLANK_W` and `HULL_PLANK_DROP` fixed, a non-default slope or depth may open a gap or a crease between the plank and the hull. Measure it "by raygap and by pictures". This adds a criterion **(e) a crack or a crease** to §1.3's (a) to (d). Two corrections to my own record:
- (e) arrived after the registration and before the sweep ran;
- the crease bar I use for the depth was chosen **after** I had seen the depth figures. It is row 29's own bar for the run under a plank, 5° in 0.3 m, which I apply to the skin within 4 m of the edge. Today's default bends 4.2° there in the cup.

### 2.2 Pictures and section measures

The picture tool is scratch `pic680.js`, kept on C: and never committed.
- **The lap:** a synthetic one, a 300 m straight and then a turn cupped 20°, closed.
- **What it does:** it exports the lap at each setting through the shell's own `exportArgs` and the export's `buildFromSegments`, and cuts every mesh with a plane across the road. The plane is placed off the plank's own edge and tip rows, once on the straight and once in the cup. It draws the road grey, the physics plank orange, the skin and the runs blue.
- **What it measures:**
  - the crack from the plank's tip to the nearest skin;
  - the skin's largest bend per 0.25 m within 4 m of the edge;
  - how far the skin reaches past the tip;
  - how far the run under the plank rises above the tip going in ("down and in" broken);
  - how far it rises above the plank itself (the hull through the plank).

Each pair below is straight / cup. Checked: `node pic680.js <wt> <png> <settings>`, output pasted from the 07:35–07:38Z runs.

| setting (others at today's) | crack | skin bend | skin past tip | run rises above tip | run over plank |
|---|---|---|---|---|---|
| today (2 m, 25°, 1.5 m) | 0 / 0 | 1.6° / 4.2° | 0 / 0 | 0 / 0 | 0 / 0 |
| depth 0.1 m | 0 / 0 | 15° / 22.7° | 0 / 0 | | |
| depth 0.5 m | 0 / 0 | 11.3° / 17.5° | 0 / 0 | | |
| depth 1.0 m | 0 / 0 | 6.4° / 10.8° | 0 / 0 | | |
| depth 1.25 m | 0 / 0 | 4.0° / 7.4° | 0 / 0 | | |
| depth 1.4 m | 0 / 0 | 2.6° / 5.3° | 0 / 0 | 0 / 0 | 0 / 0 |
| depth 1.45 m | 0 / 0 | 2.3° / 4.6° | 0 / 0 | 0 / 0 | 0 / 0 |
| depth 2 to 3.5 m | 0 / 0 | ≤ 1.2° / 0° | 0 / 0 | | |
| depth 4 m | 0 / 0 | 1.2° / 0° | 0.006 / 0 | | |
| depth 4.5 m | 0 / 0 | 1.2° / 0° | 0.076 / 0.042 | | |
| depth 5 m | 0 / 0 | 1.2° / 0° | 0.145 / 0.108 | | |
| depth 10 m | 0 / 0 | 1.2° / 0° | 1.156 / 1.071 | | |
| slope 0° to 37° | 0 / 0 | as today | 0 / 0 | 0 / 0 | 0 / 0 |
| slope 38° | 0 / 0 | as today | 0 / 0 | 0.022 / 0 | 0 / 0 |
| slope 40° | | | | 0.094 / 0 | 0 / 0 |
| slope 45° | | | | 0.371 / 0.207 | 0 / 0 |
| slope 50° | | | | 0.735 / 0.556 | 0 / 0 |
| slope 59° | | | | 1.655 / 1.477 | 0.32 / 0.189 |
| width 3 m (pre-existing range) | | | | 0 / 0 | 0 / 0 |
| width 3.2 m | | | | 0.035 / 0 | 0 / 0 |
| width 4 m | | | | 0.34 / 0.195 | 0 / 0 |
| width 5 m | | | | 0.793 / 0.63 | 0 / 0 |
| width 10 m | | | | 3.158 / 2.983 | 0.621 / 0.536 |

What the table says:
- **No setting opens a crack.**
- **The slope knob's edge is the run under the plank.** It goes down and in through 37° and first rises at 38°, so P2's ~36.9° holds. At 59° the hull comes up through the plank.
- **The depth knob's edges:**
  - **thinner:** a crease within 2 m of the edge, because the hull under the plank is held at today's depth by the plank constants;
  - **deeper:** past 3.5 m the run bulges out past the tip, which is solid outside the box pass-clearance models (criterion c).
- **P3 is refuted on its number.** I predicted depth would break below about 0.95 m. It creases from 1.4 m.
- **The width range is pre-existing, and P2 holds for it.** Today's widths above about 3 m, at today's 25°, already break "down and in". Width 10 m puts the hull 0.62 m through the plank. Width 10 m at 15° does too, by 0.136 / 0.087 m.

A rule I tried and that failed: "the run stays down and in while width × tan(slope) is under the depth." It is refuted:
- at 2.5 m deep, a 5 m apron (2.33 m down) still rises 0.215 / 0.308 m;
- at 3.5 m deep, a 7 m apron (3.26 m down) rises 0.301 / 0.431 m.

So a deeper underside does not buy width or slope in proportion, and the help line states no formula.

Criterion (c) on the checker's own `sectionOf` (scratch `box680.js`): the box under the plank empties at width 2 from 50° on a flat edge (59° on a 15° rim), at width 3 from 35°, and at width 5 from 20°. At width 10 it is already empty at today's 25° on 14 of 20 plank points, which is pre-existing. At width 2 it never empties at any depth from 0.3 to 10 m.

### 2.3 The shared signature, agreed (chair's relay, delivered 07:39Z)

O takes `apronSettingsOf(o) → { widthM, slopeDeg, depthM }` as proposed (`exo_memory/handback/p-d680-apron-preview-O_2026-11-29.md` §1.2) and calls it inside its new `src/export/edgelay.js` `layEdge`. O edits none of my files. My branch changes both call sites O names, `src/export/fromwords.js` (the `withApron(withUnderskin(…))` line and the `passClearance` line) and `app/core/coreshell.js` `exportArgs`, so the merge meets them there.

His word at 01:25 (relayed 07:28Z): G: is his games drive. The D680 worktree already on G: finishes there. Every new scratch file of mine since then is on C: (the session scratchpad's `d680/`), and the five I had made on G: between 01:26 and 01:28 local, before the relay reached me, were moved there.

### 2.4 The rows, and the ranges they set (08:00Z–08:45Z)

**Correction to §2.2 first.** §2.2 ended on candidate ranges from the pictures: slope 0 to 35° and depth 1.5 to 3.5 m. I put them into `document.js`, the help line and the CHANGELOG before the sweep's rows were read. The rows refuted both, and all three now carry the measured ranges below. §2.2's table stands as measured. Its readings "the slope knob's edge is the run under the plank" and "deeper creases nothing" do not: they were the pictures' blind spots. The skin-crease figure has a further problem. Its bar cannot be row 29's (5° in 0.3 m), because today's default skin already bends 4.2° in 0.25 m in the cup, about 5° in 0.3 m. So the crease is reported as figures only and sets no edge.

**The sweep.** The sweep ran five whole files at each setting, about 77 rows each, under heavy-run (scratch `sweep680.js`; the outputs are in the session scratchpad under `d680/sw`, `sw2` and `sw3`).
- Checked: `sw-ctrl.out` → ctrl-none 77 pass, 0 fail; ctrl-explicit (s=25, d=1.5) 77 pass, 0 fail.
- Per setting: `node fails680.js <dir> <labels>`, each fail read by §1.6's rule.
- Pins, which do not count:
  - rows 1, 12 and 17;
  - row 23's two 1.5 m assertions ("not 1.5 m under");
  - row 6. Row 6 is a pin I placed after the run, and I checked it: its property holds at every depth. The width-0 side face goes straight down the set depth, worst error 4.77e-8 m at 1.8 m and 0 at 1.5, 2 and 3.5 m. Only its constant, `S.UNDERSKIN_OFFSET_M`, fails.
  - the passclear rows, because criterion (c) is measured by the box (§2.2).

**Breaks, counted (with the other two settings at today's values):**

| setting | break (row: message) |
|---|---|
| slope 0, 10, 14, 15, 17, 20, 22 | row 29: the run under a plank turns 5.48° (22°) to 7.12° (15°) in 0.3 m; worst on the flat road |
| slope 23 | row 29: 5.20° (r29.js only) |
| slope 24, 25 to 36 | none |
| slope 37, 38 | row 2: the top's normal is up · row 23: not down and in (840 faults at 37°) · row 25 at 38° |
| slope 45, 59 | rows 2, 23, 25, 29; at 59° also row 24 (the slab cuts itself) and row 2's run faces into the hull |
| depth 0.75 to 1.15 | row 29 on the cupped 15.5° road: 8.09° (0.75 m), 5.11° (1.15 m) |
| depth 1.2, 1.4 | none |
| depth 1.55 | none (r29.js: 4.97°) |
| depth 1.6 to 1.9 | row 29 on the flat road: 5.32° (1.6 m) to 7.14° (1.9 m) |
| depth 2 to 5 | row 29; from 3 m also rows 2 (the run's normal is down) and 25 |
| width 0.5, width 10 (pre-existing range, today's slope and depth) | 0.5: rows 2, 14 and 25 · 10: rows 2, 14, 16, 18, 24, 25, 29, the light hull's bottom faces, and passclear's open-road row 2 |

Row 29 is the run's bend bar (at most 5° in 0.3 m and 3° at the skin's first span, on four roads). Today's 25° and 1.5 m sit near it: 4.61° on the flat road. Scratch `r29.js` computes row 29's own figure from the tree's own helper lines, and it reproduces the sweep's figures exactly: s22 5.48/2.91, d1.6 5.32/2.80, d0.75 8.09/1.39.

**The knobs interact, so the box was checked whole.**
- r29.js over slope 25–35° by 1° × depth 1.2–1.5 m by 0.05 m, 77 pairs: 0 red, worst 4.75° at 25°/1.2 m.
- Checked: `node r29.js <wt> <77 labels>` → `grid29.out`.
- The full rows at the corners (`sw3`): 25°/1.2 m, 30°/1.2 m and 30°/1.35 m fail pins only. **35°/1.2 m breaks row 23** ("not down and in", 960 faults) and row 25 (on a 30° bank a run steepens 1.64° going in).
- The geometry behind it: the plank's tip must stay above the underside, width × tan(slope) under the depth. At 1.2 m that allows up to 30.96°; at 1.5 m up to 36.87°, matching 36° passing and 37° failing.
- 24°/1.2 m is red on row 29 (5.02°), so the slope cannot go below 25° once the depth can go to 1.2 m.

**The ranges set: slope 25 to 30°, underside depth 1.2 to 1.5 m.** Both run one way only from today's: steeper, and thinner. Every pair in the box passes, at today's 2 m width.
- Width still interacts. At 30° and 1.2 m the tip reaches the underside at a width of 2.08 m, just as widths over 3 m already do at today's values. The help line says to keep the apron near 2 m wide when either is set.
- I did not add a coupled refusal (width × tan(slope) against the depth). It would also refuse width-only tracks the export accepts today, and that call is the keeper's.

**What widening would take.** The registered U2's mechanism did not fire: width-only bytes do not change (§3 checks that). Its consequence did, in a weaker form. The hull's run under the plank is shaped by `HULL_PLANK_W` / `HULL_PLANK_DROP` and `hullRun` at today's values, so the depth can only go 0.3 m thinner and the slope 5° steeper before the run bends past its bar. Widening either needs the run to follow the setting, a change to the hull's shape for non-default settings only. It is not made here and is named as the next step if the keeper wants more travel.

**The wheel guarantee (P4).**
- With width ≥ 0.86 m, the guarantee holds for a slope from 13.72° to 25.49° (`apron.js` `wheelCaught`).
- Inside the range that leaves 25 to 25.4°. Every slope above that gives it up, and the depth never touches it.
- The help line says so: "This apron no longer catches a wheel that drops off the edge the way the default does: that needs a width of at least 0.86 m and a slope from 25 to 25.4°, so any slope above that gives it up." That line is copied from the field's own rendering at 30°.
- **U3 fired in substance:** the slope knob is all give-up of the wheel guarantee past 25.4°. I ship it under U3's own condition, that the help line can say so plainly, and it does.

**Scored:**
- **P2:** right for the export rows, and its own number reproduced: 36°/37° against 36.9°.
- **P3:** refuted. Depth broke at 1.6 m going deeper and at 1.15 m going thinner, not below 0.95 m with nothing up to 5 m.
- **P4:** held.
- **U4:** not fired. Each edge is the first measured failure, set inside at a round number.

**My own test rows changed with the range, each marked in the file.**
- Slope 20 → 30 and depth 2 → 1.3 in the setter, export, job and menu rows.
- The wheel row's settings, kept inside the range.
- The guard row, rebuilt: a depth now only goes thinner, so "too deep is refused" cannot happen. The new case is a crossing climbing at 1.6° and back. It is refused under today's 1.5 m, placed under 1.2 m, and then setting 1.5 m back is refused by the guard by name, with no undo step. I measured that case before writing it (climbs 1.4 and 1.5 are refused at 1.2 m too; 1.7 places at both).
- Checked: `node --test app/test/export-apron-tunable.test.js test/core_apron_tunable.test.js app/test/export-apron-setting.test.js` → 16 pass, 0 fail.

## 3. His tracks, by node (08:41Z–09:16Z)

The run covered his 27 saved tracks, as copies named t01–t27, plus the two closed fixtures F1 and F2: 29 files.
- **How:** each was exported through the shell's own `exportArgs` and `buildFromSegments` on base 0ba1da9 (`G:/consonance-scratch/a-d679/base0`) and on the branch. Every node's bytes were hashed, and the hashes compared by node (scratch `be680.js`, `cmp680.js`, `tracks680.sh`; counts only, nothing of the tracks printed). The run went under heavy-run at BelowNormal, and acs.exe read 0 before it.
- **What exported:** on base and on every branch run, 11 files built and 18 were refused. The 18 are 16 OPEN_LOOP, 1 RED and 1 BAD_DOC on parse, the same on both sides (refusedSame 18, refusedDiffer 0). So the comparison covers every file that exports at all.

Checked: `sh tracks680.sh` → `tracks.out` (session scratchpad, `d680/`):

| pair | kn5 equal / differ | other | skin | road + grip apron | other apron |
|---|---|---|---|---|---|
| base ~ tip (no field) | 11 / 0 | 870 = | 451 = | 362 = | 6 = |
| base ~ tip with 25° and 1.5 m written | 11 / 0 | 870 = | 451 = | 362 = | 6 = |
| base ~ tip with an underside 0.1 mm thinner (red control) | 0 / 11 | 870 = | 451 ≠ | 362 = | 6 ≠ |
| base ~ tip with a slope 0.01° steeper (red control) | 1 / 10 | 870 = | 410 ≠, 41 = | 362 ≠ | 6 ≠ |

**P1 holds** for his tracks and the fixtures, by node: no field and today's values written are both byte-equal everywhere.

The red controls show the comparison can see a change: the depth moves only the underside. **One registered expectation was wrong.** I wrote that a slope moves "planks only" (§1, the tracks script's header). It also moves 410 of 451 skin nodes, because the hull's run under each plank is part of the skin node and it follows the plank's tip. The one kn5 left equal under the slope control fits a track with no planks to move (my inference; I did not look at which track).

**His copies are deleted:** `G:/consonance-scratch/a-d680/copies/` held 27 files, all named t01–t27. It is removed, and its listing reads 0 after. His originals folder now lists 29 `.t180track` files where it listed 27 at the start of this lap. That is presumably two he saved since; untouched.

## 4. The mutation harnesses (09:17Z–09:52Z)

**Which harnesses, and how I chose them.**
- Scratch `anchors680.js` lists 21 harnesses whose source names a touched file. It compares each anchor's count in the touched file between base and branch.
- 11 carry anchors in the touched files, 4 to 21 each, and they ran whole.
- The other 10 name a touched file only in a path or copy list (1 to 3 hits). In those, no anchor's count changed, except coreshell's path literal `src/core/document.js`, 6 → 7, which is a string in a copy list (core_even, core_jump, core_right_width). They were not run.

**My earlier slip with the runs.**
- The first queued run timed out after 30 minutes behind my own tracks run in the same tree, and ran nothing.
- It was re-queued and ran under heavy-run at BelowNormal.
- Checked: `sh mut680.sh` → `mut.out`, with the TAP per harness in `d680/mut/` (session scratchpad).

**Counting.**
- A mutant row reads "mutation …: applied, and caught by …".
- Each harness asserts its patch text occurs exactly once, or the row fails "NOT APPLIED". So a passing mutant row is applied and caught.
- Counted: rows naming a mutation or mutant, passing rows among them, and "NOT APPLIED" lines in the TAP.

| harness | applied | caught | NOT APPLIED | rows (with controls) | s |
|---|---|---|---|---|---|
| apron_mutation | 23 | 23 | 0 | 24 / 24 pass | 81 |
| underskin_mutation | 22 | 22 | 0 | 23 / 23 | 263 |
| core_xsec_mutation | 67 | 67 | 0 | 69 / 69 | 231 |
| core_cup_mutation | 48 | 48 | 0 | 50 / 50 | 98 |
| core_right_width_mutation | 35 | 35 | 0 | 37 / 37 | 151 |
| finalscene_mutation | 34 | 34 | 0 | 34 / 34 | 412 |
| validate_load_mutation | 13 | 13 | 0 | 15 / 15 | 4 |
| core-mutation | 65 | 65 | 0 | 70 / 70 | 65 |
| core-close-mutation | 60 | 60 | 0 | 63 / 63 | 419 |
| core-pitgap-mutation | 12 | 12 | 0 | 13 / 13 | 8 |
| export-isolated-mutation | 12 | 12 | 0 | 13 / 13 | 482 |
| **total** | **391** | **391** | **0** | | |

**Four anchors were re-anchored by name** (§1): U11, U12 and U18 in underskin_mutation, and the export.js line in core-mutation. Each is the same fault on the line that now carries the depth or the settings. Each carries a "RE-ANCHORED BY NAME (D680)" comment, and each appears exactly once, which the harness's own check proves (NOT APPLIED 0).

**A gap: no new mutants for the new lines.** The setters, the range checks, `wheelCaught` and the help line are each covered by a row that was red at base (§1, `red-base.out`: 12 of 12 new rows failed on 0ba1da9). None carries a mutant of its own.

## 5. The full suite, the commit (09:56Z–12:05Z)

**The suite.**
- Checked: `JS_SUITE_ROOT=<wt> node consonance/tools/js-suite.js --quiet`, under heavy-run at BelowNormal → `suite.out`: **391 green · 0 failed · 7 crashed (of 398)**.
- The runner kills a file at 300 s (`JS_SUITE_TIMEOUT_MS`) and reports that as "crashed", without printing why.
- Three of the seven ran whole, alone, in §4 an hour earlier, each over 300 s: core-close-mutation 419 s (63/63), export-isolated-mutation 482 s (13/13) and finalscene_mutation 412 s (34/34). inferred: those three are the timeout.
- The other four (core_piece_mutation, theme-mutation, sound-bands, texture-page) are running alone now, timed; their result is in §5.1 below.

**The commit.**
- Committed **7f13aba** on `d680-apron-tunable-a` (base 0ba1da9), by named paths: 17 files, 430 insertions and 84 deletions.
- The worktree reads 0 uncommitted after.
- I committed before the last four files ran because P's D681 run, "remove 18 nested worktrees on G:", started while my work in `G:/consonance-scratch/a-d680/wt` was uncommitted. I posted on the board that the worktree is live and not a leftover.

**The scans, before the commit.**
- The lines this branch adds carry 0 hits against the reference key: 430 lines, the two new test files whole and every `+` line of the diff.
- They carry 0 credential patterns, 0 hits on the user's email, and 0 local paths.
- The whole diff, context included, hit one key term (8 characters long) on 3 lines. All three are context: two in MAP.md and one in `app/export/export.js`, already on base. Checked: `git show 0ba1da9:MAP.md | keyscan.js <key>` → 4 hits, 1 term.
- **A pre-existing finding, not changed here:** an other author's term is committed on base in MAP.md and export.js. It is for the keeper or a landing to scrub, not this lap.

### 5.1 The four other files, and a defect they found (12:05Z–)

The other four suite files, each run alone and timed (`crash680.sh` → `crash.out`):
- core_piece_mutation: 66/66, 307 s;
- theme-mutation: 51/51, 276 s;
- sound-bands: 14/14, 280 s;
- **texture-page: 18 pass, 1 fail, 531 s.**

inferred: the first three are the suite's 300 s kill (276 to 307 s alone). Two of them ran under 300 s alone, so on a loaded machine they would cross it.

**texture-page row 9 is a real defect of mine.** In the Skyline look, the apron's range help read at 1.17:1 on its own pixels, against the row's bar of 4.5:1.
- **My first guess was wrong.** I guessed the long line pushed the menu past its panel, so I shortened the text and re-ran row 9 alone: still 1.17.
- **What the picture showed.** I took a picture through a temporary probe (the row's own setup lines plus one picture-taking test, deleted after; the worktree reads clean of it). The help line does not wrap. It is one line 16 px high, running out past the menu's right edge onto Skyline's bright sky. The menu's own `white-space: nowrap` reaches it, I infer.
- **Today's width help line does the same:** its "drop under." reaches the panel's edge. It passed only because it is shorter. The pictures are in `exo_memory/handback/p-d680-apron-tunable-A_evidence/`: `skyline-help-before.png` and `skyline-help-after.png`.
- **The fix:** one property on the help line's own rule, `white-space: normal` in `app/index.html`'s `.apron-row .apron-help`. Both lines now wrap inside the 260 px panel (32 and 80 px high; the menu grows from 430 to 510 px), as `skyline-help-after.png` shows.
- **I kept the shorter range text:** "Slope 25 to 30° and underside depth 1.2 to 1.5 m (25° and 1.5 m unless set): only steeper or thinner, as past these the underside under the apron bends or folds. With either set, keep the width near 2 m."
- **The red** is the full-file run at 7f13aba and the row-9 run on the shorter text. The green is running: texture-page whole plus my three apron files (`fix680.sh`).

Green on the fix (`fix680.sh` → `fix.out`): texture-page 19/19 (516 s), export-apron-tunable 7/7, core_apron_tunable 5/5, export-apron-setting 4/4. Committed **fb9d580** (`app/index.html`, `app/menubar/items.js`, and a CHANGELOG line saying the width's help line was fixed too).

## 6. Pushed, and where it stands (12:43Z)

**Pushed.**
- `d680-apron-tunable-a` is at **fb9d580** on origin, two commits on 0ba1da9: 7f13aba and fb9d580.
- Checked: `git ls-remote origin d680-apron-tunable-a` → fb9d5803ba2b, equal to HEAD. The push-gate's row at 12:42:50Z reads `allow`.
- The scans, over every line the branch adds plus both commit messages (483 lines): 0 key-term hits, 0 credential patterns, 0 hits on the email, 0 local paths.
- No install, no release, no merge to main.
- No heavy-run hold or lock of mine is left: last night's is `heavy-run.hold.stale-21284-20261129T050358Z`, and none of the live files carry my seat.

**What he gets.**
- Track ▸ Edge apron has **Slope, 25 to 30°**, and **Underside depth, 1.2 to 1.5 m**, beside Width. Each is saved only when set and is one undo step. Every export, the pass-clearance guard and the checker read them.
- A track that never sets them is byte-equal by node to today's, over the fixtures and his tracks. So is a track with today's values written.
- The help line gives the ranges in plain words, and says when a setting gives up the wheel the default catches: any slope above 25.4°.

**What he does not get, and why.**
- Both knobs travel one way, and not far. Today's 25° and 1.5 m sit near the bar the hull's run under the plank is held to (row 29, 4.61° of 5° on a flat road), so the run is the limit and not the knob.
- More travel needs the run under the plank to follow the setting, a change to the hull's shape (`underskin.js` `hullRun`, `HULL_PLANK_W` / `HULL_PLANK_DROP`) for non-default settings only. It is not made here.
- **That is the keeper's call:** whether "how thick the bottom underside is" wants that change, or whether a thinner-only depth is enough.

**Scored.** Against §1.4 and §1.5, with the evidence in §2 to §5:
- **P1 held.** Byte-equal by node: §3.
- **P2 held for the run.** Up to 36° at today's 1.5 m, breaking at 37°; P2 said near 36.9°.
- **P3 refuted.** It predicted a break below 0.95 m and none up to 5 m. Depth broke at 1.6 m going deeper and at 1.15 m going thinner.
- **P4 held.** wheelCaught covers 13.72° to 25.49° at a width of at least 0.86 m, at every depth.
- **U1 not fired.**
- **U2:** its byte mechanism did not fire, but its root did, the hull's plank constants. The depth is ranged and not refused, because 1.2 to 1.5 m passes every row; it is narrow.
- **U3 fired in substance.** The slope knob gives up the wheel past 25.4°, and it ships under U3's own condition, that the help line says so plainly.
- **U4 not fired.** Every edge is a measured first failure, set inside at a round number.
- **Degenerating:** not fired. The new rows were red at base (12/12, §1). The byte rows were seen able to fail through the red controls (§3), and the ranges went narrower after measuring, not wider.

**Corrections, all mine.**
1. §2.2's candidate ranges (slope 0 to 35°, depth 1.5 to 3.5 m) went into `document.js`, the help line and the CHANGELOG before the sweep's rows were read. The rows refuted them, and all three were corrected (§2.4).
2. I registered "a slope moves planks only". It also moves 410 of 451 skin nodes, because the run is in the skin node (§3).
3. I took texture-page's failure for overflow and shortened the text first. The picture showed it was no-wrap (§5.1).
4. Before this lap's evidence, while patching the underskin harness, I ran `node -e "require('./test/underskin_mutation.test.js')"`. That could have started a mutation harness outside the lock. I checked: no process was left and no temp directory was made, so nothing ran.
5. After his word at 01:25 reached me (relayed 07:28Z), I found I had made five scratch files on G: between 01:26 and 01:28 local. I moved them to C: (§2.3). The D680 worktree itself stays on G:, as his word allows.
6. My first queued mutation run timed out behind my own tracks run and ran nothing (§4).
7. I ran the 300-second-limited suite before checking which files outrun it alone, so 7 "crashed" needed separate runs (§5).

**Left for others.**
- O's preview branch, to merge. The shared signature and its two call-site lines are §2.3.
- The pre-existing key term on base in MAP.md and export.js (§5).
- The pre-existing findings that were not changed:
  - widths over about 3 m at 25° already lift the run;
  - passclear lays its plank along the slope where the export lays it across;
  - hullDepth's 3 m cap.
- No new mutants were written for the new lines (§4).
