# CHANGE for D988 letland, pane A: the joint at the gate, whole (librarian, D, 2026-12-28 09:3x)
REPLACES: "4. **The drive at the gate in one shade, the lighter one,** no cut, by day and by night"
FILES: app/home/world/hub/roads.js · app/home/world/hub/roads_shape.js · app/home/world/hub/roads_surface.js · app/home/world/outside/desert.js

HIS, 09:26, a picture he named "front hub dont like that", both sides of the gate ringed: `Z:/consonance/lib-1228/gate_his.png`. Day, 18:00. Look at it before anything else.

## What it shows
- The tar outside begins in one straight cut across the whole mouth, dark blue against the grey lane, a pale strip along the cut.
- **What he ringed, left and right:** the two rounded pavements, their kerbs and their white edge lines run round the corner and just stop at that cut. Nothing takes them up: outside, the white line stands somewhere else, against the pillar.

## What must come out, in place of point 4
1. One road through the gate: one shade, the lighter, by day and by night, no cut and no strip.
2. The kerb goes on round the corner, along the pillar's foot, and meets the drive's own kerb outside, or ends in a proper finished end against the pillar. No end hangs open.
3. The white edge line is ONE line from the loop out to the drive.
4. The game's map copies this: name in the hand-back what Harmonia or the map's writer must take over.
Real ones first: look at how a kerb and an edge line turn in at a gateway or a car park's mouth.

## Read in the code
The lane is cut at `startsAt(S.gate.r1)` (`hub/roads.js`:29, :36), where the drive's tar begins (`roadside/ring/kept.js`), because the two would lie 3 cm apart and flicker. The corners' lines are `edgeAt` in the same file.
**Wrong if** from his standing place in that picture a line, a kerb or a shade still ends at the mouth.
Beside it: the rods through the ramp (`rods_his.png`) are mended by this seat, `hub/novice.js` and `novice_plan.js`, branch `lib-old-levels`. Leave those two files.
