# Brief: shape to cymatic pattern, a program (idea stage, held for future work)

## His words
- 2026-12-14 11:42 (D), sending a chart of "sacred geometry" figures (Z:\theories\107375995_...n.jpg): "would be cool to make a program that converts different shapes into cymatic pattern?"
- 11:43: "save the idea for future build idea"

## The physics (the librarian's answer at 11:42, from memory, marked so; check before planning)
- A Chladni plate, driven at a frequency, settles into one of its resonant modes. Sand is kicked off the moving parts and gathers on the nodal lines, the parts that stay still.
- The set of modes is decided by the plate's outline and its edge conditions, which is how luthiers tune violin plates. So "shape to cymatic patterns" is well posed: the modes of a given outline.
- Plates obey the biharmonic (Kirchhoff) equation; a membrane (Laplacian) is the simpler stand-in and looks close for a first version.

## The sketch (librarian, 11:42)
1. Pick, draw or import a shape (SVG, logo outline) and make it a mask on a grid.
2. Drive it: step the plate or wave equation inside the mask, free edges, a source at the centre at frequency f, and run to steady state (GPU in a browser is enough).
3. Sand: thousands of particles kicked in proportion to the local amplitude, drifting to the nodal lines.
4. Sweep f and watch the patterns jump between modes, or find the resonances directly.
- His own extension, proposed by the librarian and not yet answered by him: make it audio-reactive like Signal, so a song's dominant pitch picks the mode.

## Before any plan
- Check the physics against sources: Chladni plate theory (biharmonic, free edges), the classic square and circular plate modes, and published Chladni simulators, for a correct boundary handling.
- Decide the platform with him: a standalone page, a part of Signal, or a Consonance tool.

## State
- 2026-12-14 11:43: saved at his word. Nothing built. Tier when built: "just do it" for a first visual version (seen at once, cheap to undo).
