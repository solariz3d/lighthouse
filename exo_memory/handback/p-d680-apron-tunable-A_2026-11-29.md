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
