# The evidence folders committed at D755: what they are and what the work did

His ruling, 12-20 22:2x D: "i guess we can leave the screenshots, but make a description of what they were and what it did ... nvm let emm stay i guess" (librarian/2026-12-18.md). So they stay in git, on public origin. This file describes them.

Why they were committed: on 12-20 D755's P committed them under his close order "leave nothing behind, the laptop should have it all" (4a93527d7..93e5cfecb). The standing line in `core/shared.md` says evidence folders stay in scratch, so P's reading and that line disagreed. His ruling above settles it for these folders. Harmonia read every picture before the push: none shows a real track or car, and there are no credentials or private data. Some text outputs carry this machine's file paths, which the repo already has in many other places.

None of these folders is his own track. His tracks' pictures and the TEST TRACK 10 export stay on D, untracked (loop/handoff_lighthouse_2026-12-20-D.md, "Left on D").

## p-d658-school-B_2026-11-11_evidence/ (6 PNGs, about 25 MB; commit 4a93527d7)
- **What the work did:** D658 phase 1 added the high school, a new biome, to dreamzone-3's procedural world. GREEN at 55ab53e (hand-back p-d658-school-B_2026-11-11.md, "Status").
- **The pictures:** two overview maps of the chunks round the spawn, one with the school and one with apartments for comparison. Two floor plans of the school (storey 0 and 1). A cut through its stairwells. One walk-through frame in a school corridor. All generated (seed 1), not a real place.

## p-d678-even-build-A_2026-11-27_evidence/ (17 files; commit caf97bb5a)
- **What the work did:** D678 stage 2 built T-180's Sculpt "Even" tool. Even brings the width of a run of road pieces to one value and eases it in and out with ramps (hand-back p-d678-even-build-A_2026-11-27.md §1.1).
- **The files:** the run scripts and outputs (gate, mutation, candidate runs) and `render678.js`, plus nine JPGs of fixture roads (a banked road and a flat road, each shown at the start, middle and far end of the run). They are test fixtures, not his tracks.

## p-d678-ghost-offset-P_2026-11-27_evidence/ (70 files; commit b6dec516d)
- **What the work did:** D678 N5 fixed a bug in T-180's editor. The ghost of the next piece was drawn without the road's sideways and height offsets, so it started beside an offset road head. It was mended in `coreshell.js` and `trackmodel.js`, with four test rows; on the banked road the stray lavender wash fell from 22,274 and 2,662 px to the floor, 66 (hand-back p-d678-ghost-offset-P_2026-11-27.md §0).
- **The files:** the scripts, TAP test runs and `pics/`: before and after pictures of fixture roads, handles on and off, with each picture's record as JSON. The hand-back says this folder stays untracked because of machine paths. That line is superseded by his ruling above.

## p-d724-cull-C_2026-12-15_evidence/ (29 files; commit 57b1fe021)
- **What the work did:** D724 made T-180's hub desert cull its scatter by tile (8 sectors in two rings). Triangles drawn per view fell to 25-67% of before, at 0 changed pixels (hand-back p-d724-cull-C_2026-12-15.md, first line).
- **The files:** 12 stills of the desert scene from the hub, before and after (pixel-identical), and the pipe counts (commit 57b1fe021's message).

Written by the librarian seat, 12-20 22:3x D.
