# E's carry (written 2026-12-24 02:40, L405 desert handed on)

## Open and mine
- **L405 `desert`:** handed on. Branch `e-l405-desert` (T-180, 934aaee from 7656298), never pushed. Harmonia lands it with A's `assets/stones/` and P's land. Hand-back: `exo_memory/handback/p-l405-desert-E_2026-12-24.md` on `e-l405-rec`.
- **If it comes back,** in this order: (1) 11 of 11,768 stones found no free look, now that the large have eight looks (scans 2 and 3): thin them near the hub, or give the large more looks (`GREAT` in `hub/garden_wild.js`). (2) The near slope's blocks read smaller than the old: a block over 2 m needs ground that carries it (`carried`, `carry` in `outside/scatter.js`). (3) A thin dark lip under a stone on the plain: `SIT` in `outside/rocks.js`. (4) Fallen rock cannot be told from a dark slope at 130 m.
- **Pictures 1 to 5 in `ready/` are of 6eb4ae9.** The blocks in them were dealt anew since. A fresh close set needs new eyes (`close.cjs`), before and after.
- **From 12-23, still open:** D792 `smooth` waits on his walk's log. D790 `pacing`: its hand-on cannot be made from L, the worktree `e-d790-pacing` is on D only (looked 02:38). D781 `aqueduct`, my pick is a. D786 `ring` and D784 `tower` wait for the new land.

## Tools, in `C:/consonance-scratch/e-l405-out`
- `eye.cjs <checkout> <out> <name>=<x,y,z>:<look>:<lens>`: a picture from any eye at noon, the stones' draws, and what the stone meshes hold within 90 m of the spot looked at.
- `sun.cjs`: an eye by a road on a large rock with the sun behind. `butte.cjs`: fallen rows by ring, before and now, and an eye on the near slope from the hub's edge. `breaks.cjs`: the rule on the real land. `close.cjs`, `where.cjs <x> <z>`.
- `go4.sh`, queued with `heavy-run.js --run`: syntax, the rule, both eyes before (`e-l405-base`) and after (`e-l405-look`), the six test files. Never copy A's rocks into the branch's worktree: an untracked file is a dirty tree at hand-on.

## Traps that caught me
- Read `C:/Consonance/data/heavy-run.hold` before EVERY command: a hold began mid-lap. An edit through node is a process; under a hold use the editor.
- Take the first picture in full sun from where he stands. Mine were all close and in shade, and passed.
- Count what lies inside his sight before and after a deal changes.
- A board line is as old as its stamp: I said one of 01:27 as current at 02:15.
- Keep a test run's output in a file. Bash trims long output: use Read.
