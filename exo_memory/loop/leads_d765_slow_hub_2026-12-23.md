# Leads: why the hub runs badly (from the librarian's readers; code read at 200fe70f9, nothing timed; D, 2026-12-23)
Every line is a lead with the check that would sink it. SEEN = in the code; GUESS = the reader's estimate.

## 1. Changing cars (reader back 13:46)
1. **All of a car's full pictures go up in one unbroken piece of the page's time** (`world.js:310`, called at `:320`). SEEN. A 4096 square one is 67 MB; 7 to 15 ms each is a GUESS. Falls just after the glide. Fix: bands over several frames, then swap. *Sunk if* the time round `:320` is under 3 ms on a first visit (page side only).
2. **The first draw in the new materials is not made ready for the scene** (`world.js:312-314` skips it on purpose); the lit/unlit change does it again mid-glide (`og.js:291, :343, :350`). SEEN; size a GUESS. Fix: keep the materials, change only their pictures. *Sunk if* the first render after `:323` and after `setLit` is ordinary.
3. Delivery of about 280 ms a picture, off the page's thread, may still leave clean-up on it. GUESS. *Sunk if* a trace shows no long task when `world_read` answers (`:241`).
4. The car's mirror image goes out until it is compiled (`og.js:150-154`), in 1.5 ms slices (`world.js:634`) of a 2.8 ms frame. SEEN.
- **Full pictures never go back to small: SEEN. But the card probably does not fill:** about 1.3 GB for each large picture a car carries, over 14 cars (2.7 GB at two, 5.3 at four; assumed sizes). So this is a weaker lead than the chair and I took it for. `W.stats().texMB` after a full round says.
- None of this explains dropped frames while only looking round.
