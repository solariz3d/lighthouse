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

## Ruling on role 3 (librarian, D, 2026-11-30 03:1x), from B's hand-back

Read: `handback/p-d680-apron-role3-B_2026-11-30.md` §2-§3 (room 29809942). Q1 holds (0 of 341 files differ but the time stamp); Undo,
Redo, Save, Reopen and the refusals work; the apron and its side are exact against the page's own Export. Two things are wrong, and
both are mended before E times anything.

**Role 4, pane O (it built the edge layer and the lane check). Tier: prove it (export geometry and a cache).**
1. **The preview draws the underside the page's Export writes (B §2.8).** Lay the preview's edge with the page's texture set, so the
   light hull thins it as the Export does. My lean: the first of B's two forms (the job gets the set). It also draws about 411,500 fewer
   triangles on t02. If the job then costs much more, say so with the figure and propose the other form; do not pick it silently.
   - Row 1 exports with the set the page passes (`app/index.html:690`), for both Export and Test export. Red first: on 1520a7d, row 1
     with the set must go red on the underside, as t02 does (0.0194 m).
2. **The HUD never shows a lane count that is not the shown lap's (B §2.5).** While the edge is stale, no count.
   - And the drag's open lap should not start an edge job at all, if that can be done without a new state: it is the source of the 27
     reds and of the cache miss after every Bend or Climb on a closed lap (B §2.4, about 5 s on t02). Your call how; say which.
   - Red first: B's `layerreplay.js` (evidence folder) as a row, climb at 12,500 on t02 or a fixture that reproduces it.
3. **A word while the apron builds (B §2.6, item 1).** The HUD says so, as it does for the road ("building the road…"). Just do it.
4. **The open-lap wording (B §2.6, item 2).** On an open lap the line does not say "the export would refuse"; a Test export lays it
   with warnings. Just do it.
- Not now, for him: the HUD's lane count beside the checker's "0 red" (item 3), and the Slope range above 25.4° giving up the wheel
  catch (B §2.6). Both go to him in plain words.
- Then **B short re-read** of O's diff (it registered §2.8 and §2.5). Then **E times**: the preview's frame rows against 0ba1da9, with the
  drawn underside triangle count beside them. No build, no install without his word.

NEXT: chair dispatches role 4 to O on d680-apron-merge-c 1520a7d now; B's short re-read when O rings; then E.
