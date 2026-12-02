# L275 Q1 hand-back, pane A (machine L, Opus 5.5): the apron's slope is measured from level

Packet: `exo_memory/loop/packet_t180_release_0442_on_L_2026-12-02.md`, its head and "Role Q1" read whole (room 711dbc8f). Builder base: origin `main`
98ff3b0 (v0.4.41). Branch `l275-q1-apron-level`, worktree `C:\Users\zackn\Downloads\t180-wt-l275`. His answer is at `briefs/t180_unmakeable_shapes.md`
(2026-12-02 00:15) and is not copied here. B's cut of today's meaning is §4 of `handback/p-d683-read-B_2026-12-01.md`.

## 1. The plan, written before any code (committed alone first)

### How the plank is laid today (checked, by reading 98ff3b0)

- `apron.js apronOf` lays each row's plank from the road's edge vertex E: `O = E + X·w − N·w·tan(slope)`.
  - X is the outward lateral of the section's centre normal N (`sideRows`). It carries the road's roll, but not the cup.
  - So the slope is measured from the road's rolled lateral, which is B's finding.
- The hull under it (`underskin.js`) is shaped round ONE plank, `{W, drop}` (`hullPlank`). That plank is used for:
  - the skin's depth under each edge (`rowDepths` → `hullDepth`, `edgeDepth`, `liftDepth`);
  - whether a piece's skin "lifts" (`skinOf` → `skinColumns`);
  - the twisted zone's floor (`hullScaleAt`).
- The pass-clearance check (`src/validate/passclear.js sectionOf`) reads the same plank.

### The change

- **A set slope α is measured from level in the section.** On each row, the plank's angle from the road's lateral becomes
  `α + ρ`. ρ is the roll of that side's lateral above level in the section: `atan2(X·up, N·up)` with up = +Y (the export is
  Y-up, metres).
  - The high side gets `α + roll`, the low side `α − roll`.
  - The plank keeps today's width convention: w out along the lateral and `w·tan(α + ρ)` down from it. In the section it is
    then α below level on both sides.
  - On a road with no roll, ρ = 0 and the plank is today's to the bit. (When |ρ| is under 1e−6° the code uses today's plank
    object itself.)
- **The hull follows that same plank, row by row and side by side.** It is the one `{W, drop}` with its drop worked out
  per side from that row's own X and N, so the skin's edge vertex and the apron's join stay one vertex. The pass-clearance
  check reads the same per-side drop.
- **Where "level" has no meaning, the roll used is bounded** (my rule; B and the librarian may move the numbers):
  - ρ is clamped to ±30°, the slope range's own end.
  - It fades to 0 as the road rolls from 60° to 90° (on its side or upside down, nothing is level to measure from).
  - It fades to 0 as the section turns vertical, as |(X·up, N·up)| falls from 0.4 to 0.2 (a loop's vertical, where up lies
    along the road).
  - So on a 30° bank the plank is exactly level-referenced. On a steeper bank it leans with the extra roll, continuously
    and never by a step.

### The plan's three answers

1. **A saved track that set a slope is RE-READ: its number now means "from level".**
   - The slope knob has existed only since 0.4.40–0.4.41 (D680, D683).
   - None of his 16 saved tracks on L sets `edgeApronSlopeDeg`. This is checked on scratch copies: one track sets
     `edgeApronM`, none sets a slope.
   - On a road with no roll a re-read changes nothing at all (row 1). On a bank, a 0.4.41 track with a slope set re-exports
     with the level plank.
   - Keeping the old meaning per track would need a second stored meaning, and the menu could not say what the number
     means. The CHANGELOG names the re-read.
2. **On a cupped road the plank still starts at the road's edge vertex, its last column, on the rim. Its angle is measured
   from level in the section, not from the rim's own slope.**
   - The reference is the section's lateral (the centre normal's), corrected for roll alone. A cup bends the rim, not the
     lateral, so on a cupped road with no roll nothing changes.
   - 0° is a level shelf meeting a rim that rises, with the crease B cut (`cut/bowl-cut.png`). That is today's behaviour,
     and it is already level there.
3. **On the low side of a bank steeper than the slope, the plank lies at or above the road's own plane, so a wheel that
   drops off that edge meets it no lower than the surface. The 60° fall B inferred cannot happen.**
   - The plank's angle below the road's plane there is `α − roll`.
     - At α = 30° on a 30° bank that is 0°: the plank carries the road's plane on.
     - At 0° on a 30° bank it rises 30° from the plane: a level shelf, which a wheel meets as a kerb, not a drop.
   - The other side is where the catch is lost: the high side, the OUTER edge of a banked turn, where cars run wide. There
     the plank drops `α + roll` below the plane, 30° to 60° on a 30° bank. The D563 wheel (0.31 m ± 0.1 m under the surface
     at 0.86 m out) is caught only from 13.7° to 25.5° below the plane, so no set slope catches it there on a 30° bank.
   - The menu's catch line (`wheelCaught`) is a statement about a level road. Its text must say so, and not promise a
     catch on a bank.

### A fourth answer the packet does not ask for, and the call I make (for B and the librarian)

**A track that never sets a slope keeps today's apron, road-relative 25°, byte for byte on every road, banked or not.**

- Only a slope that is SET is measured from level.
- **Why:** under "from level", the default 25° on a 30° bank would drop 55° below the plane on the outer edge, and the
  default would no longer catch a wheel there. His word of 2026-11-29 10:06 asks for the aprons to stay as they were
  until he tweaks them (`briefs/t180_unmakeable_shapes.md:185`).
- **The cost:** typing 25 is not the same as leaving it unset on a bank. The menu must say so: "measured from level;
  unset, it follows the road's tilt at 25°".
- If the librarian rules the other way (the default from level too), it is one line, `apronSettingsOf`'s default, and
  every banked track's export changes.

### Rows, registered before the code (each red first where the code can make it red)

- **Q1-1, flat road unchanged byte for byte.**
  - On fixtures with no roll (straight, turn, climb, cup, edge, pit lane, a loop), the export with the slope unset, and
    with it set to 0, 15, 25 and 30°, is byte-equal to 98ff3b0's export of the same document.
  - Also (from the fourth answer): every fixture, banked included, exports byte-equal with the slope unset.
- **Q1-2, B's banked fixture (F5, a flat road banked 30° by roll).** With the slope set to 0°, the plank on BOTH sides lies
  level within 0.1°, measured in the section on world axes from E to the plank's tip; with 15° and 30°, 15° and 30° below
  level within 0.1°. Red on 98ff3b0 (today's 0° is 30° up on the high side).
- **Q1-3, preview = export.** On F5 with the slope set, the preview's apron and underside are the export's, vertex for
  vertex: the preview's `edgelay.js` path against `fromwords`' export.
- **Q1-4, Undo and Redo bit for bit.** Set the slope on a banked track, then Undo: the document text and the export equal
  those from before. Redo: they equal those after.
- **Q1-5, his tracks** (scratch copies of his 16 on L; D's 27 are not here). Each opens and saves to the same text. Each
  never sets a slope, so each exports byte-equal to 98ff3b0 (stronger than the packet asks, from the fourth answer).
- **Q1-6, the hull holds on a bank.** On F5 at 0, 15 and 30°:
  - the skin's edge vertex equals the apron's join to the bit, so there is no crack;
  - `export_apron`'s own rows on the hull (23, 25, 29) and the final-scene check pass.

**Falsifier (any one fires):**

- a byte differs on a road with no roll, or on any track with the slope unset;
- on F5 at 0° either plank is more than 0.1° off level;
- the preview and the export differ;
- the final-scene check finds a crack or a fold on F5 at a set slope.

## 2. What was built (checked)

**Branch `l275-q1-apron-level`, commit `8fea62cedc619b05dc8c0ca0487c09aae802e846`**, on 98ff3b0, 15 files. It is NOT pushed. Both of my worktrees
(`t180-wt-l275` and the base copy `t180-wt-l275-base`) are removed; the branch lives in `C:\Users\zackn\Downloads\t180-track-builder`.

- **`src/export/underskin.js`.**
  - `hullPlank(.., level, up)`.
  - `levelRoll`: the roll used, clamped to ±30°, faded out from 60° to 90° of roll, and faded out as the section turns vertical.
  - `plankAt`: one side of one row; with no roll it returns the plank object itself.
  - `plankIn`: the world's up turned into a cell node's frame.
  - `rowDepths`: each side's plank, and each side's lift test.
  - `hullDepth`: a turned plank's further fall is added inside its lead and its cap.
  - `skinOf`'s columns are decided track-wide (`liftAll`) wherever any row turns.
  - `hullScaleAt`: a level plank keeps its worst high-side drop clear.
- **`src/export/apron.js`.**
  - `apronSettingsOf` gains `level` (true only when the track sets a slope).
  - `apronOf` and the pit lane's `outlineMeshes` lay each row's plank with `plankAt`, in the cell's frame (`M`).
- **`src/export/edgelay.js`:** hands `level` to the skin and the apron.
- **`src/validate/passclear.js`:** each station's section with that station's rolls, memoised, and the pair reach bounded at ±30°.
- **`fromwords.js`, `validate/index.js`, `app/validate-ui/panel.js`, `app/core/coreshell.js`:** pass `level` through (`edgeApronSlopeFromLevel`). The
  pass-clearance guard compares it.
- **The menu (`app/menubar/items.js`):** "Slope from level (°)", with help that says unset follows the road's tilt at 25° and that on a bank 0° is a level shelf.
- **The CHANGELOG:** a plain Changed line under [Unreleased], with no word of his.

**Found while building, my own mistakes:**

- **I first worked out level against +Y of the mesh.** A road cell's mesh is in its node's frame, and that frame carries the bank (rotation parts 0.5 on F5).
  So the first build changed nothing on F5, and the first probe, read in the same frame, agreed with it. The fix is `plankIn`: the probe now reads world
  axes, and the cell-frame up is turned in from the node's matrix.
- **I ran the first test chain directly, not through heavy-run.** No hold was live (checked). Every run after it went through heavy-run.

## 3. The rows (checked: `out/t2_level.out`, `out/t2_rows.out`, `out/t2_mut.out`, `out/b_*.json` in my scratch `l275/`)

| row | result |
|---|---|
| Q1-1 no roll, byte for byte | **green.** In-repo: a flat road, a 40° cup and a turning climb at 0/15/25/30°, level = road-relative, node for node. Base 98ff3b0 against branch (`bytes.js`, each edge and save text as sha256): the 20 test fixtures, slope unset, 16 of 16 readable identical; slope set to 15°, all 8 with no roll identical and 7 that roll differ (intended). 4 fixtures are unreadable on BOTH trees. |
| Q1-2 F5 (30° bank) | **green.** At 0, 15 and 30° both sides lie exactly that far below level (60 rows a side). Red on 98ff3b0: it measured +30° and −30° at 0° (`probe.js`). |
| Q1-3 preview = export | **green.** A new case in `edge-preview` row 1 (a road banked 30°, slope 0°, the TEST export), to 1e-6 m. |
| Q1-4 Undo and Redo | **green.** The text and the edge come back bit for bit. |
| Q1-5 his tracks | **green.** Scratch copies of his 16 on L: none sets a slope; 14 readable, each with identical save text and edge, base against branch. 2 are unreadable on BOTH trees. |
| Q1-6 the hull on a bank | **green** on the closed fixture `finish-banked-end-leaves-road` (a TEST export) at 0, 15, 25 and 30°: the final-scene check finds nothing the unset apron does not (`steps.js`). It took three fixes to get there, each red first: (a) the skin's depth was capped at the default's, so 25/30° gave 7 folds and open edges; (b) the depth stepped where the roll began, 0.2 m, then 0.051 m at 0°; (c) skin columns were decided cell by cell, so 10 mm opened at a joint. |
| Q1-7 the fades | **green.** |
| Q1-8 pass clearance | **green.** The rule's plank lies at the slope below level on the bank. |
| existing rows | **117 of 118** across export_apron, underskin, passclear, core_edgeapron, core_apron_tunable, export-apron-tunable, export-apron-setting, core-pass-clearance and edge-preview. Amended by name: two `apronSettingsOf` objects gain `level`; the aria label "from level"; row 31's "top faces up" is read against the world's up in the node's frame (on a flat road, the road's own up, as before). |
| **row 31 (D683 guard)** | **RED: at 20° over 2 m on a 30° bank, 180 faults.** "not down and in from the last" at the run's last points on the high side. There the plank falls 50° from the road (tip 2.4 m under the edge), the skin's edge sits only 0.2 m under the tip, and the run leaves the tip at least 30° down, so it dips and rises into the skin. Two tries failed and are reverted: a wider ease (never triggered) and a chord floor under deep tips (it broke 10°). **Not fixed.** |
| harnesses | apron_mutation, underskin_mutation and core_apron_tunable_mutation: 74 of 84 pass. **Their controls fail on row 31** (the unmutated copy must pass every row), so their verdicts on this tree do not count. Not rerun. |

**Falsifier, as registered:**

- **Did not fire:** a byte on a road with no roll or with the slope unset; F5 at 0° within 0.1°; preview against export; a crack or fold on F5 or the banked lap at a set slope.
- **The hull guard I named under Q1-6 (export_apron rows 23/25/29, whose checks row 31 carries) is RED at 20° on a 30° bank.** By my own registration, Q1-6 is not wholly green.

## 4. Where I stopped, and what is open

- **The plank itself is right, as asked.** On a bank, a set slope is level-referenced on both sides, and nothing changes where the road does not roll or the
  slope is unset.
- **What is not done is the hull under a high-side plank that falls far past the road (roughly slope + bank ≥ 50°).**
  - Its run must arrive going down and in, which needs a skin hung deeper under a deep tip, and that needs a design for how the skin eases back.
  - My one try (a chord floor) moved the failure to 10°.
  - **This may be a case of "can't be done as asked" with today's hull rule: a level apron 20–30° below level on a 30° bank's outer edge falls 50–60° from the
    road, steeper than any plank the hull was designed under** (D683 ranges 0–30° road-relative). The options I see, for the librarian or him:
    1. design the hull's run for steep planks;
    2. cap the level correction so the plank never falls more than about 45° from the road (on a 30° bank, 30° then means 15° below level on the outer edge);
    3. land it with row 31 marked as a known case.
- **Not done:**
  - his 27 tracks on D (not on L);
  - the timing of the per-station clearance sections on a long track: they are memoised, but not measured.
  - The pass-clearance depth inward of the edge still uses the plain 4 m ease, with no widening (none was kept).
- **The menu help states the catch for a level road only.** No change was made to `wheelCaught`.

## 5. Hygiene (checked)

- **His tracks:** copied to scratch first (`l275/cp/`, 16 tracks and 13 undo files); only the copies were read. The probes name no track (`#n`).
- **Name check** (`namecheck.js`, 27 names) on the added lines: 0 hits. No word of his in any builder file, comment or the commit message.
- **No picture was made.**
- **No process of mine is left running.**

## 6. The cap, as ruled 01:1x (packet `:111-131`, room c556c90a): the method, registered before any run

Written before the sweep ran. Nothing below §6 was measured when this section was committed.

**What is measured.** The plank's fall from the road on a bank's high side, F = the set slope + the roll the plank is turned by (`underskin.js levelRoll`,
bounded at 30°). Row 31 fails where F is large, so the cap bounds F.

**The instrument.** `l275/cap.js <tree>` (scratch), run on builder 8fea62c as committed, so there is no cap yet.
- **The road:** row 31's own banked road, `extend(createDoc, { length: 60, family: 'bowl', first: { w: 20, c: 0, phi: b } })`. Width 2 m, the default and row 31's.
- **Banks b:** 10°, 20°, 30°, and H, the steepest roll in his tracks. H is measured by `l275/bank.js` from the scratch copies (`l275/cp/tracks`) as the largest
  |asin(L·up)| over the path's samples. If H is over 30°, the plank's roll is still bounded at 30° and I say so.
- **Depths:** row 31's 2 and 3 m, and also the knob's ends, 1.2 m and the default 1.5 m. The cap must hold at the depth most tracks keep.
  The figure is reported per depth as well, so the row-31-only figure (2 and 3 m) can be read separately.
- **The sweep:** F from b (slope 0) up in 1° steps by setting slope = F − min(b, 30) straight into `layEdge`. The document's 30° slope limit is not
  applied, because a 10° bank cannot otherwise reach the failing fall. The step between the last pass and the first fail is refined at 0.25°.
- **Pass means every check row 31 makes on a banked road:**
  - row 2 (the top faces the world's up; the run's normals point down);
  - row 23 (each run point is down and in from the last);
  - row 29 (≤ 5° in 0.3 m, ≤ 3° at the skin's join);
  - row 25 (a run only flattens going in, within 1°, and the bottom stays ≥ 0.15 m off the road);
  - the control (more than 20 plank rows read).
- **The figure per bank** is the largest F at which every F' from b up to it passes, taken as the lowest over the four depths.

**The controls.** The cap goes into `plankAt`, `hullScaleAt` and pass clearance's plank, as F ≤ cap. Then the three mutation harnesses
(apron_mutation, underskin_mutation, core_apron_tunable_mutation) run through heavy-run twice:
- with the cap at the lowest figure, where their controls must pass. If a control fails there, I bisect the cap down with the controls in 1° steps,
  and that value replaces the figure.
- with the cap set, at 3° under.

**The cap:** 3° under the lowest figure, named in `underskin.js` with its table.

**Predicted, before the run:**
- The 30° bank's figure lies in the ruling's bracket, 45–50° (row 31 passes 15° on a 30° bank and fails 20°).
- The figures on the other banks fall within 3° of it, because the break is a function of the fall, not of the bank.

**Falsifier (any one fires):**
- The figures across the four banks spread more than 5°. Then "a fall from the road" is the wrong unit for the cap, and I say so before building.
- Row 31's own cases at depths 2 and 3 m on the 30° bank do not reproduce today's result (15° passes, 20° fails).
- A control fails at the final cap.
