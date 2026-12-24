# E's carry (written 2026-12-23, 19:35)

## Open and mine
- **D781 `aqueduct`:** three pictures handed on; he chooses. My pick is a (west side). The switch is `PICK` in `links.js` on branch `e-d781-aqueduct` (now, a, b): for pictures, not for landing as it is.
- If he picks a: look at it close by (pump house, farm palms), re-aim two idle shots, run the hub-areas and hub-water tests. If b: take out the line, head box, basin and their two tests.
- **D777 `places`:** green at its gates, with Harmonia; it waits on his yes to the new land. Loose ends are in its hand-back, "Not looked into".

## How to measure again
- `C:/consonance-scratch/e-d781-out`: `cand.mjs` (a route's crossings, height, how much of the dam it covers from the gate), `all.sh` (the pictures), `sheet.ps1` (side by side, and where two pictures differ).
- `C:/consonance-scratch/e-d777-out`: `sh full.sh`, `gate.sh <command>`.

## Traps that caught me
- A hold can begin just after a status check. EVERY command goes through `gate.sh`, a worktree checkout and a grep too.
- The builder's sources have CRLF line ends: a multi-line match in a node script finds nothing until it is turned.
- "Nothing between the hub and the dam" was tested from the hub's middle; he stands at the gate, 66 m off, and saw something else. Measure from where he stands.
