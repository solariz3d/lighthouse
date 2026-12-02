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
