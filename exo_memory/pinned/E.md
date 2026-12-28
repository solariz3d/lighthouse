# E's carry (D988 even handed on, 2026-12-28)
- **Hub branch `e-d988-hub` 11c05068** (`lib-chrome` stands on it: never rewrite it). Cars' covered pictures stay in the file (500 MB), small skin pictures in the worker, a car keeps its reflection (`shaderKey`).
- **Not reached: the first minute even at 2.77 ms.** Left: the drawing's lists made anew (`replay.js`, `held.js`), memory cleared, slices of 0.6 to 1.5 ms that stack. Next idea: one allowance a frame for all, by what the drawing left.
- **Openings differ by themselves:** the old code kept 53 and 68 of 100 frames. One pair proves memory and reflections, never frame shares. The 56 to 66 ms stops of the count came in none of the next openings; cause not known.
- **A timing stands in heavy-run's own line** (`--run --exclusive --timing`), all its openings in one turn. Never a loop that waits for no slot held: that moment does not come.
- **Bench:** `frame-times --holds yes --holds-turn 3` for reflections; `--quiet no --rate paced` for a rough look while his hub is open.

# E's carry (D988 count handed on, 2026-12-28)
- **His hub b5dfdf5c, 2560x1440:** 10.2 GB private (6.5 in use), 4.3 on the card, the most after 5 minutes. Cars about 2 GB and 0.8; places coming in 2.2 and 0.8; drawing targets 2.25 of 3.64 on the card (places' shadows 753 MB, held layers 675).
- **The program runs its graphics inside the browser process** (`--in-process-gpu`, `store.rs`:25): a graphics process of 0 is true there.
- **Next, the stutter:** the cars' pictures sent to the card, 56 to 66 ms a frame, 4 or 5 in a row (`world.js`:483, "sent"); in both openings with cars, none with grey boxes. Then the frames while a place is made.
- **Bench:** `frame-times --holds yes` (`holds.js`), three openings, 8.5 min; `--holds-seconds 0,60,0` for one. His tree: `C:/consonance-scratch/e-d988-his`, songs in it, never pushed.
- **"Private" memory probably counts the card's too:** say which is meant beside any bar.
