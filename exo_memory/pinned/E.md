# E's carry (written 2026-12-23, 17:15)

## Open and mine
- **D767 `moved`:** handed on; look at the board for green. If C, P or O mend the land, run it again: `cd C:/consonance-scratch/e-d767-out`, `node --max-old-space-size=8000 moved.mjs --tree <checkout> --out new.json` (15 s), then `--compare old.json new.json --max 130`, then `extra.mjs`, `probe.mjs`, `inroad.mjs` (they name `e-d767-look`).
- **D768 `proof`:** with Harmonia; a quiet drag timing decides it. If red: first put the ghost's grouping back after the edge (`renderer.js`). Row 1 first tries: 9 of 44 on mine, 1 of 45 on the base.
- **D765 `lines2`:** green, in Harmonia's landing.

## If the world in the builder goes on
- Depth for boulders and the tower; draw the land only when something moved; the card's time; a look in the app's own web view.

## Traps that caught me
- `moved.mjs` matches by nearest when the number of pieces changed: a big "floating" on a pylon may be two different pylons. Look with `probe.mjs` first.
- A plan's new sizes do not mean the builder uses them: `dam/index.js` has its own.
- A timing hold can come between two of my commands: look at `heavy-run.hold` each time.
- Do not read a background run's file before it has ended.
