# Hand-back: D683 role 1, the apron's Slope down to 0° and a deeper underside (pane A)

Packet: `exo_memory/loop/packet_t180_apron_wider_ranges_2026-11-30.md` (9f61ebc1). Dispatch: the chair, 2026-12-01T05:53:54Z.
Base: t180 `landing-1130-apron` 3e4c4e4. Worktree `C:\consonance-scratch\a-d683\wt`, branch `d683-apron-ranges-a`. Tier: prove it.

His words (2026-11-30 23:51), verbatim: "the apron changes work, but I want the slope angle change to be able to go down to 0 which would be flat right? People could make a flat apron on the top of the crest of the banking if they want, then make a little deeper underside depth M, it works tho just needs more room to tweak"

Held with him: what 0° means on a banked turn. Built road-relative (today's meaning, apron.js:55).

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
