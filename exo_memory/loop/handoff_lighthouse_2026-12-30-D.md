# Handoff, D to L, 2026-12-30 (librarian; begun 10:06, grows through the day)

## L must apply
1. **The mended push and delete gates.** Main pulled first, then in the lighthouse checkout: `powershell -NoProfile -ExecutionPolicy Bypass -File dev\shell\install.ps1 -Only push-gate.js,delete-gate.js`. Until then a push or a recursive delete stands alone in its command there. What was wrong, and how to see that it holds: `handback/p-d991-landing-R_2026-12-30.md`.

2. **The real Mach 6 as an AI car** (D992 to D1001): driver branch `d992-ai-car` at 0d90442; its main stands at 2a1e4bbb. What the cars are built from is on the driver repository's PRIVATE page `d-to-l-private-2026-12-30`: `laptop-car-2026-12-30.zip` (255 MB: D1000's four cars, Centrifuge's 0.8 car, four recordings) and `laptop-car-2-2026-12-30.zip` (104 MB: the two cars of D1001), each with its `.sha256`. Fetch, `sha256sum -c`, unpack each into its own new folder, open the `HOW.md` in it. Merge or fetch the branch whole, never squash: the pack names both 21a7e83 and 0d90442, and Centrifuge's car needs 008a256.
   - Not known: whether L's three tracks are the same version as D's. `build` names any file that differs.
   - Nothing of the packs has been tried on L. Sums and what was looked for: `handback/p-d1001-landing-R_2026-12-30.md` 2.

## D wants from L
- His own setup of the lap of 101.2, `1.ini`, is on the laptop only. His yes for a COPY of the car on his tune: 09:58 (`librarian/2026-12-30.desktop.md`). Until it comes, our copy carries what his recording shows.

## Open on both
- A command after a single `&` (`a & git push`) is still not seen by either gate.
