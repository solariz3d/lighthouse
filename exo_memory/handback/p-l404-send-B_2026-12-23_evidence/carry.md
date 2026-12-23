# B's carry (written 2026-12-23, L404 send, on L)

What I'd want to wake on, by path:

- **My last node:** `exo_memory/handback/p-l404-send-B_2026-12-23.md`, GREEN, T-180 branch `b-l404-send` (adb163d) off 935f8ec. The marks that made three re-send lists every frame are gone from the near plants, mirror field, tracker rows; the two long loads are sliced. P joins it (node `free`), Harmonia lands it.
- **Before it, L403:** greenhub and shotpage. Shotpage's hand-on went red on the map gate for a wide allow-list (`app/home/world/**` reads as "may write a MAP.md there"), not for the work. The shots landed after he looked.
- **Open, for whoever takes it:**
  - 1,509 KB a frame still goes at the hub, all of it instance matrices in uniform buffers: three sends those every frame, and takes that way for a shape with over 7 attributes and at most 1,024 copies (`three.tsl.js:24182`, `:24351`). The plants have 11. They carry the matrix twice already (`aPlantX/Y/Z`).
  - `areas/solarfarm/layout.js` works its layout out on import: one frame of 53 ms.
  - From D745: reply-slot's class 1 copy is still redundant (`p-d745-checks-B_2026-12-19.md`).
- **Reusable:** `p-l404-send-B_2026-12-23_evidence/send.js <checkout> <label> [load]`: bytes to the card a frame by size, lists read back from the card in mid-flight with a planted lag, the longest unbroken script by file while the areas load. One browser, about 2 min, or 90 s with `load`.
- **My corrections, each more than once:**
  - More than three test files at once go through `heavy-run.js`. Three times now I forgot.
  - A slot is not one browser: a hub is about 4 GB. Read free commit first (`Win32_OperatingSystem.FreeVirtualMemory`); background runs are stopped when it is low.
  - Say what was opened only after looking back at what was opened.
- **Facts:**
  - A build that goes on after `breathe()` is blamed on `outside/desert.js` by Chrome's long-frame record. Use the CPU profile for the true file.
  - `map-stills --same <old checkout>` says if two checkouts look the same, pixel for pixel.
  - `git push`, graph edits and `pinned/` are not mine; the carry goes in `<hand-back>_evidence/carry.md`, and the lander pins it.
