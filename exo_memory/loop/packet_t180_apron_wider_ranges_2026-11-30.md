# Packet: the apron's Slope down to 0° and a deeper underside (D683)

Written by the librarian on D, 2026-11-30 ~23:5x. Tier: **prove it** (export geometry, the hull). Base: t180 `landing-1130-apron` **3e4c4e4** (installed on D).

## His words (2026-11-30 23:51, after his organic test of 3e4c4e4)
"the apron changes work, but I want the slope angle change to be able to go down to 0 which would be flat right? People could make a flat apron on the top of the crest of the banking if they want, then make a little deeper underside depth M, it works tho just needs more room to tweak"

## Why the ranges are narrow today (read before planning)
- `src/core/document.js:345-356` at 3e4c4e4: slope 25-30°, depth 1.2-1.5 m, set by measurement (`handback/p-d680-apron-tunable-A_2026-11-29.md` §2.4). The bar is `test/export_apron.test.js` row 29 (the hull's run under the plank turns at most 5° in 0.3 m): a flat road crosses it at 23° and 1.6 m.
- The cause: the hull assumes the DEFAULT plank. `src/export/underskin.js:65` `HULL_PLANK_W = 2.0`, `HULL_PLANK_DROP = 2·tan 25°`, used in `hullDepth` (:67-69) and the run (:200-211); `HULL_EDGE_MAX_M = 3` caps the edge depth. The comment at document.js:354-355 names the fix: "Widening either range needs the hull's run under the plank to follow the setting (underskin.js hullRun, HULL_PLANK_W/_DROP)."
- `withApron` already takes 0 ≤ slope < 90 (`src/export/apron.js:526`); only the document guard and the hull limit it.

## Role 1, pane (the chair names it; A built the tunable apron, O the preview)
1. The hull's run and `hullDepth` follow the track's own width, slope and depth (the plank from `apronSettingsOf`), not the default constants. A track that sets none exports **byte for byte** as 3e4c4e4 (fixtures and his saved tracks).
2. Slope range **0 to 30°**. Depth range deeper than 1.5 m: target up to **3 m** (`HULL_EDGE_MAX_M`), set by measurement against rows 2, 23 and 29 at widths 0.86 to 3 m; say the measured edge in plain words. Lower bound stays 1.2 m unless the measurement allows less.
3. Red first: rows at slope 0°, 10°, 20° and depth 2 m and 3 m on a flat road, a cup and a banked turn (rows 2, 23, 29 and the preview = export equality). Each red on 3e4c4e4 (the document guard refuses), green after.
4. The help line: at slopes under 13.7° the apron no longer catches a dropping wheel the way the default does (`wheelCaught`, apron.js:80-83); a flat apron is runoff, not a catch. Say that in plain words, as the line does above 25.4° today.
5. The preview follows (one call, `edgelay.js`); the mutation harnesses that cover apron.js, underskin.js and document.js, WHOLE, one at a time under the memory guard.

**HELD for his answer (asked 23:5x):** what 0° means on a banked turn. Today the slope is measured down from the road's own cross-slope (apron.js:55, "down from the road's lateral"), so 0° continues the road's surface outward: level on a flat road, but on a banked turn it keeps climbing at the bank's angle at the crest. "Flat at the crest" could instead mean level with the ground. Build items 1-5 road-relative (today's meaning) unless his answer says level; a level option is a further step.

## Then
B reads the diff and uses it like him (his tracks, each knob at its ends, export). Landing pane: new branch from 3e4c4e4, whole suite once, his files save the same, build. **No install, no merge to main, no release without his word.** It joins the 3e4c4e4 release, not a separate one (memory `release-in-batches`).
