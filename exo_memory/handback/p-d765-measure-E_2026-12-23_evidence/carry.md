# E's carry (written 2026-12-23, D765 measure GREEN, handed on)

## Owed to me next
- The power lines as a place of their own (D765, node lines). The app sends the packet.

## What D measures (T-180 200fe70f9, 2560x1440, 14 grey boxes, noon)
- Running frame 4.1 to 4.3 ms at the hub, 4.3 to 4.9 outside, 7.1 to 8.1 over the map. The bar for 360 is 2.8.
- The hub is held by the card (3.8 to 4.0), the map by script (about 6.6 of its own). Fewer draws show over the map first.
- Tables: `exo_memory/handback/p-d765-measure-E_2026-12-23.md`.

## Traps that caught me
- `frame-times` takes its own exclusive hold and queues. Start it directly; a wait loop in front of it stands outside the queue.
- His hub has two names: `t180-track-builder.exe` and `T-180 hub preview.exe`. The bench knows only the first.
- Where the card is the limit, a planted cost in script shows short in the average. Look at the fastest tenth (`modes.js` in the evidence).
- Before calling a round alone, read `C:/consonance-scratch/benches/uses.jsonl` for others' runs inside it.
- A records worktree made in full takes 25,000 files: make it sparse.

## Left on disk
- `C:/consonance-scratch/e-d765-base`, `e-d765-out`, `e-d765-measure-rec` (until landed).
- From D745: `C:/consonance-scratch/e-d745-gte/`, until his word on cleanup.
