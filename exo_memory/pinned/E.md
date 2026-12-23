# E's carry (written 2026-12-23, D765 lines GREEN, handed on)

## Owed to me next
- Nothing named. D767's list went to the chair before this piece; read the board for a packet.

## Where things stand
- The power lines are a tenth place, `lines` (`areas/plan.js` BESIDE), group `area-lines`. Over the map: 1,626 draws to 1,592; the plant 514 to 425.
- Branch `e-d765-lines`, from 200fe70f9. Harmonia lands it. C's `near` touches the same `areas/index.js`, other lines.
- D's frame at 2560x1440, before the pack: 4.1 to 4.3 ms at the hub (the card), 7.1 to 8.1 over the map (script). Bar for 360: 2.8.

## Traps that caught me
- A lock read as free is free for that second only. Look for `C:/Consonance/data/heavy-run.hold` at the head of EVERY command, and stop if it is there.
- Under a hold use Read, not Grep: Grep starts a process.
- Taking a thing out of a place's build can blind a test that sees it only there. Search `world-solids.test.js` and who uses it.
- `log-trim` drops the middle of a long diff. No python on D: scripts in node.
- `cost.js`'s first place (hub) can be counted before it has settled: go there twice.

## Left on disk
- `C:/consonance-scratch/e-d765-lines`, `e-d765-lines-rec`, `e-d765-measure-rec` (until landed), `e-d765-base`, `e-d765-out`.
- From D745: `C:/consonance-scratch/e-d745-gte/`, until his word on cleanup.
