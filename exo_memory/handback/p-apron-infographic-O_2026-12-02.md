# Apron infographic, pane O (machine L, Opus 5.5): INTERIM, four of five panels built; the real-lap panel waits on wheel positions

## Status first

- **Built (checked):** the title, "What it is for", "How it is shaped" and "What you can tweak".
  - The draft is untracked at `handback/p-apron-infographic-O_2026-12-02_evidence/apron_infographic_draft_no_lap.png` (1600 × 2000). It is
    NOT for posting: its real-lap panel is a placeholder.
- **Waiting, for the real-lap panel:** the four wheel centres' world positions at chosen frames of the crossings.
  - C's read now has the crossings and their frames (§8: H1–H3 high side, L1–L3 low side, e.g. L2 frames 632–657, H3 440–462), with each
    crossing's side, bank and least height.
  - It does not yet carry positions. `moments.json` has per-wheel heights, not coordinates, and `frames.json` is in C's scratch, not
    committed.
- **What I need, exactly:** for at least one high-side and one low-side crossing (best H3 and L2), one frame each, giving:
  - the frame index and replay time;
  - FL, FR, RL and RR centres as [x, y, z] in the kn5's world, the frame `census.js` reads.
  - The builder's export writes its own world into the kn5 with no axis change (`src/export/scene.js:15`), so I draw them on the builder's
    preview directly. I will check that on the data: each wheel must sit 0.2–0.4 m above the surface at that point of the builder's own
    geometry.

## Where each panel's numbers come from

- **Title and "What it is for":** the packet's words, in product voice. No numbers.
- **"How it is shaped": the section is the builder's own export geometry, cut at s 1000 of a COPY of the track.**
  - The copy is 27,746 B, sha256 starting b3864661. The build is 1293bee, the fix.
  - The tool is `o_section.js`: `resolveDoc`, `buildPath`, `buildMesh` and `edgelay.js edgeScene`, as pane C's `sect.js` reads them. Every
    road, apron and underside vertex in that row's plane, projected to world across and up.
  - **Measured from the drawn points:** bank 27.16°, the high apron 0° to level, the low apron 54.30° below level, each plank 2.248 m. C's
    values at s 1000 on the fix are 27.16, 0, 54.32 and 2.248.
  - **The angle labels ("42.7°" on both sides) carry C's measured break, 42.66°** (`handback/p-l279-control-C_2026-12-02.md`, C6: 42.6599
    low / 42.6600 high).
    - The drawn lines measure 42.67° and 42.64° from the mesh's last road segment, a difference the drawing cannot show. The labels use
      C's value so the two sides read the same, which they are.
  - "31 m across" is the road's width; "3 m deep" is the track's underside setting.
- **"What you can tweak":** the build's own limits (`src/core/document.js` at 1293bee):
  - width 0–10 m (`APRON_MAX_M`), absent meaning the exporter's default of 2.0 m;
  - slope 0–30° (`APRON_SLOPE_MIN/MAX_DEG`);
  - underside depth 1.2–3 m (`UNDERSIDE_MIN/MAX_M`).
- **The look:**
  - a dark ground for Discord's dark theme, and one accent (amber), used only for the apron and its numbers;
  - Bahnschrift (the builder's own readout face) at distinct sizes;
  - no gradients, glass, glow or emoji (`research/ai_slop_ui_survey_2026-10-29.md` §1).
- **Public-safe (checked by reading the page text):** no quote of his, no lap id, no room or seat name, no file path, no track name.

## Machine

- The renders went through heavy-run, each with the game guard: the tasklist is checked first, and the run exits if any of acs.exe,
  AssettoCorsa.exe, Content Manager, dz-world.exe or t180-track-builder.exe runs. None was running.
- Leftovers before: proxies UNCALIBRATED (count null), orphanBrowsers [].
- No process of mine is running. The builder worktree `C:\Consonance\t180-wt-o-l279-fix` (1293bee) is reused from the L279 renders.
