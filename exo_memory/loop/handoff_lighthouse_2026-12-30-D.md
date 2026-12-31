# Handoff, D to L, 2026-12-30 (librarian; begun 10:06, grows through the day)

## L must apply
1. **The mended push and delete gates.** Main pulled first, then in the lighthouse checkout: `powershell -NoProfile -ExecutionPolicy Bypass -File dev\shell\install.ps1 -Only push-gate.js,delete-gate.js`. Until then a push or a recursive delete stands alone in its command there. What was wrong, and how to see that it holds: `handback/p-d991-landing-R_2026-12-30.md`.

2. **The real Mach 6 as an AI car** (D992 to D1001): driver branch `d992-ai-car` at 0d90442; its main stands at 2a1e4bbb. What the cars are built from is on the driver repository's PRIVATE page `d-to-l-private-2026-12-30`: `laptop-car-2026-12-30.zip` (255 MB: D1000's four cars, Centrifuge's 0.8 car, four recordings), `laptop-car-2-2026-12-30.zip` (104 MB: the two Thunderhead cars of D1001) and `laptop-car-3-2026-12-30.zip` (150 MB: Centrifuge 0.82, Sakura 0.62, the recordings of the day's last four drives), each with its `.sha256`. Fetch, `sha256sum -c`, unpack each into its own new folder, open the `HOW.md` in it. Merge or fetch the branch whole, never squash: the packs name both 21a7e83 and 0d90442 (the third is built at 21a7e83), and Centrifuge's car needs 008a256.
   - Not known: whether L's three tracks are the same version as D's. `build` names any file that differs.
   - Nothing of the packs has been tried on L. Sums and what was looked for: `handback/p-d1001-landing-R_2026-12-30.md` 2 and 9.
   - What the four drives showed: `loop/collation_d1001_drives_the_bends_end_2026-12-30.md`. Its order for the next lap is replaced by 3.

3. **The next lap opens here: `loop/map_his_way_flat_and_sideways_2026-12-30.md`.** He saw the film at 23:10 and called it consistent and way too slow; a pace for each place is out, his word. What ours lacks is his throw and his flat foot. His lap and ours, the script and the page he was shown are in `laptop-lap-1230.zip` (51 MB) on the same private page, sha256 `482eb1103486619fecc8f9451cc787d0a06ea0ac27418a38ad140d565a37e938`; unpack into its own folder, open `HOW.md`. Base for the driver: `d992-ai-car` at 0d90442. The page online, his only: https://claude.ai/artifact/GpimU9M9QJAme698UPmfB4

## D wants from L
- His own setup of the lap of 101.2, `1.ini`, is on the laptop only. His yes for a COPY of the car on his tune: 09:58 (`librarian/2026-12-30.desktop.md`). Until it comes, our copy carries what his recording shows.

## Open on both
- A command after a single `&` (`a & git push`) is still not seen by either gate.
