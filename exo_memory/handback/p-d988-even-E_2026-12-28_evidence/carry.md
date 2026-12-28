# E's carry (D988 even handed on, 2026-12-28)
- **Hub branch `e-d988-hub` 11c05068** (`lib-chrome` stands on it: never rewrite it). Cars' covered pictures stay in the file (500 MB), small skin pictures in the worker, a car keeps its reflection (`shaderKey`).
- **Not reached: the first minute even at 2.77 ms.** Left: the drawing's lists made anew (`replay.js`, `held.js`), memory cleared, slices of 0.6 to 1.5 ms that stack. Next idea: one allowance a frame for all, by what the drawing left.
- **Openings differ by themselves:** the old code kept 53 and 68 of 100 frames. One pair proves memory and reflections, never frame shares. The 56 to 66 ms stops of the count came in none of the next openings; cause not known.
- **A timing stands in heavy-run's own line** (`--run --exclusive --timing`), all its openings in one turn. Never a loop that waits for no slot held: that moment does not come.
- **Bench:** `frame-times --holds yes --holds-turn 3` for reflections; `--quiet no --rate paced` for a rough look while his hub is open.
