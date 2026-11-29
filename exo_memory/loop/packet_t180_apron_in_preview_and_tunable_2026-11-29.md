# Packet D680: the apron in the preview, and the apron tunable (librarian, D, 2026-11-29)

## His words, 01:10 on D (verbatim; also in `briefs/t180_unmakeable_shapes.md`)

"we need to do the new release soon since I know its good, but before we do, one thing that sticks in my head, is the miss match
between the in game export having the apron, and then it doesnt show in the preview in track builder, as well, I almost want to be
able to let the user tweak the apron, so it comes normal how it is, but then can be tweaked in different ways from there, from how
much room is on the edge for it to catch a tire like how it does now, to even how thick the bottom underside is, you know? It would
add a new feature to the track builder preview"

So: **before the release**; **defaults exactly as today**; tunable from there. **Tier: prove it** (export geometry, the physics
surface, and new fields saved with a track).

## What exists, at builder 0ba1da9 (read by the librarian; open these)

- **The apron** is in `src/export/apron.js`. Read its header first: it holds his words from 10-30 and 10-31.
  - It is a physics strip from the road's edge row outward `APRON_WIDTH_M` = 2.0 m and down at `APRON_SLOPE_DEG` = 25°.
  - Under it is a JOIN face (scenery) back to the underside skin.
  - At width 0 there is a side face only.
  - No apron on walls (60° or steeper), closed rings or seam rows. Over the pit lane it is one outline (D593).
- **The width is already tunable:** Track ▸ Edge apron, 0 to 10 m. It is saved with the track as `edgeApronM` and omitted when unset
  (`app/menubar/items.js:26-40`, `app/core/coreshell.js:1261-1268`, `:1691-1692`). The pass-clearance guard reads it
  (`coreshell.js:494-513`).
- **The slope is fixed** at 25°. **The underside's depth is fixed:** `UNDERSKIN_OFFSET_M` = 1.5 m (`src/export/underskin.js:38`). The
  hull's plank constants assume the default apron (`underskin.js:65`, `HULL_PLANK_W`, `HULL_PLANK_DROP`).
- **The preview draws neither the apron nor the underside.** Nothing under `app/` outside the shell and menu names `apron` or
  `underskin` (the librarian's grep). That is the mismatch he sees.
- **His verdict on the apron's physics stands and must not change by accident.** 10-31 17:17: "the sides work very well compared to
  hand made tracks for stopping wheel dropping off and clipping into the track" (`loop/plan_apron_reads_as_part_of_the_road_2026-10-31.md`, Amended 17:1x).

## The one rule that makes the mismatch impossible to come back

**The preview draws the apron and the underside from the export's own geometry functions, not from a second drawing of them.**
Where the export cannot run per frame, a cache of its output is fine. A copy of its maths is not. A row pins it: the preview's apron
and underside vertices equal the export's for the same track, to 1e-6 m, on the fixtures and on his tracks.

## Roles

**Role 1, the preview shows what the export lays: pane O** (it built the apron, D572 and D593).
- Draw the apron's top, its join, and the underside skin in the preview, in the export's material shades (the road's asphalt a little
  darker; the skin's dark).
- Register before code: how the preview gets the export's geometry; the per-frame cost on his biggest track; and the outcome you
  would not want.
- The equality row above, red first.
- The preview's frame rows do not get slower beyond their margins. Timing is E's, as for D679.
- Pictures for him: the same three spots as his 10-31 screenshots (from above, from the side, from below), preview against the
  exported kn5 rendered headless. They go into an Artifact at full size (his 10-31 18:04: "the artifact images are too damn small").

**Role 2, the apron tunable from today's default: pane A.** This runs alongside role 1; the touched files differ (document, export,
menu).
- Beside Width in Track ▸ Edge apron, add:
  - **Slope** (degrees down from the road's lateral; today 25);
  - **Underside depth** (metres; today 1.5).
- Each is saved with the track only when set, as `edgeApronM` is. A track that never sets them exports **byte-equal** to today. That
  is a row over the fixtures and his tracks: the 1ROAD_APRON_, 1GRIPnnn_APRON_ and skin nodes byte-equal by node.
- Range each knob by measurement, not by guess. The pane finds where each breaks something:
  - the hull's plank constants assume the default;
  - raygap;
  - pass-clearance;
  - a wall side.
  It then sets the ranges inside that, and says how in plain words in the help line.
- Pass-clearance and the export use the track's values everywhere they use `APRON_WIDTH_M` today. Find every call site.
- At non-default settings, report what the wheel guarantee becomes: whether a wheel 0.86 m past the edge has the apron under it
  within 0.1 m (the D563 case). The help line tells the user when a setting gives that up. Width 0 already says so.
- Undo: one step per change, as width is today.

**Role 3, read and use it like him: pane B**, after roles 1 and 2 are merged on one branch.
- Read the delta for one question: can a track that never touched the knobs export or preview differently from 0ba1da9?
- **Use it like him** (memory `his-tests-are-feel-and-drive`): drive the real page headlessly. Open his tracks, change each knob,
  watch the preview, Undo, export, and render the export. Report anything confusing or broken, with pictures.

## After

- E times the preview's frame rows against 0ba1da9.
- Then one combined build of 0ba1da9 + this, the whole suite, and **the release only at his word.** The bankplan memo (57c2a96) rides
  along only if he answers its trade.
- His checklist holds only what needs his hands: how the apron looks in the preview against the game, and how a tuned apron drives.

NEXT: chair dispatches role 1 to O and role 2 to A now; role 3 to B when both have rung and are merged; then E.
