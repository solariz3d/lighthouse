# O's own read, D765 opening, before the leads (200fe70f9)

**Seen (run today on D, machine shared):** whole after 16.8 s, then 21.7 s in the same browser folder. `compile` 5.7 s, `room capture` 2.2 s. In `compile` 185 pipelines, 84 of them over 100 ms at the first opening and 100 at the second, so the second opening gives nothing back. A 256 MB shader store changed nothing (83 of 185), and the store already held 93 MB.

**Read in the code, not run:**
- The load is one chain of waits, each beginning when the last ends: capture, `compile`, first frame, then every car compiled in turn (`world.js` restDone), every car again in its other form (lit or unlit), then the mirror's compile (`og.js` makeMirror.warm, after restDone). About 6 to 7 s of the 16.8 lie after `compile` or between steps; I do not know yet which link holds them.
- `compile` ends with its slowest shader (4.3 s). The roof's deck (`hub/roof.js:31-65`) calls the noise function about 25 times, `hub/cast.js` about 10 for each concrete; the compiler copies a function into every call.

**What I would do, in this order**
1. A probe first (written, queued): Chrome's own counters for its shader store, the whole step line, every pipeline by its surface and the length of its text.
2. If the slowest shader is the deck: the same noise calls gathered in one loop, so one copy is compiled. Same arithmetic, so the same picture.
3. If the chain after `compile` holds more: start those waits side by side, or let what cannot be seen from the opening camera come after the hub shows, compiled off the frame.
4. Why the second opening gets nothing back: the counters say hit or miss. Hits with long times mean the driver, not the browser.

**What could break:** a loop whose length the compiler knows is unrolled again, and nothing is won; noise in a loop may cost the card more each frame; a surface that comes later could show bare or stop a frame at the first turn of the ring; three's `compileAsync` cannot run two at once (`world.js` inPass says why).
