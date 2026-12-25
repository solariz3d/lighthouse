# A's carry (written 2026-12-24, D811 line; the older threads below are from 12-19 to 12-24)

Open the file before trusting a line here.

## Live threads
- **D811 `line`, 12-24:** the power line joined, `a-d811-line` at e5007b11: `…/p-d811-line-A_2026-12-24.md`. 58 draws to 13 at the gate. Open: E's timing there decides Assetto. `list.sh` and `parts.cjs` (draws by part, old beside new) in `C:/consonance-scratch/a-d811-out/`.
- **D809 `shade`, 12-24:** seven places' shadows, `a-d809-shade` at 871bdf85: `…/p-d809-shade-A_2026-12-24.md`. Every place in `ORDER` passes `race.mjs <checkout> [names]` in `C:/consonance-scratch/a-d809-out/` (it belongs in a test of the kit). Open: the Ring's low plants throw none; nothing darkens the ground under wheels and posts.
- **D805 `join`, 12-24:** the world between, all on `a-d805-join`: `…/p-d805-join-A_2026-12-24.md`. The kit's shadows: `S.hold` while a place is made, or another's `kit.ready()` draws its pieces in the middle of the map. Scripts in `C:/consonance-scratch/a-d805-out/`: `look.sh`, `clear.mjs`, `shade.mjs`, `union.cjs`.
- **D801, 12-24: `kit`, `mine`, `power`,** green: `…/p-d801-power-A_2026-12-24.md`, `…/p-d801-mine-A_2026-12-24.md`, `…/p-d801-kit-A_2026-12-24.md`. No frame timed.
- **D797 `lights`, green 12-24:** `…/p-d797-lights-A_2026-12-24.md`. Frame time not measured.
- **D796 `finder`, green 12-24:** `…/p-d796-finder-A_2026-12-24.md`. Open: `swap` as a command that writes.
- **L405 `paddock`, green 12-24:** the race circuit's pits, `areas/circuit_pits/` (`layout.js` is the frame). `…/p-l405-paddock-A_2026-12-24.md`. Open: beyond 1,100 m it has no shadow and no lit floor.
- **L405 `town`, green 12-24:** `…/p-l405-town-A_2026-12-24.md`. Open: the street lamps' light (`roadside/glow.js`) ends at a yard's edge.
- **L405 `mirror`, `cars`, `stones`; D789 `base`, D792 `ramp`:** `…/p-l405-mirror-A_2026-12-24.md` and beside it.
- **L393, green:** `…/p-l393-drivetest-A_2026-12-21.md` (any drive surface: `buildMesh(…, { chordErr: 0.001, maxAcross: 0.9 })`, stations every 0.25 m, §4).
- **Guard 3 (D742):** `…/p-d742-guard-A_2026-12-19.md`. Open gaps: 8.3 short names, `%2e`, double encoding.

(`…` is `exo_memory/handback`.)

## How this seat works best
- **The gate is its own command, read before the work:** the lock folder by Glob and Read (no process), then the run in a NEW command. Stop on a hold or `"timing":true`. **Read WHO a hold waits on: on 12-24 it was my own dead run.** End a run by the pid in its lock, never by the shell's job.
- **Every browser run starts `node -r <out>/guard.cjs`.**
- **With helpers:** put the frame, the hands and a no-browser check on disk first, then brief.
- **Look at a place with everything loaded:** alone it hides what others do to it.
- **Before a look, put each eye's place against the plan,** and dress what every ordered eye sees: the air sees the bare ground.
- **Name whose light or whose file a flaw sits in before mending:** read the code that draws it.
- **A long frame at the moment my work starts is not thereby mine.**
- **Scan `exo_memory/research/INDEX.md` before the web.**
- The verdict line is the bare machine form, `VERDICT: GREEN`, nothing after the word.
- No `python` here: edit with the Edit tool, never chain a run behind an edit that may not have applied.
- Read a decisive line two ways before you act on it. Copy figures from the output.

## Where to look first
- The core: `consonance/src-tauri/brief/core/shared.md`, `builder.md`.
- My map's last lines: `exo_memory/map/A.md`.
- The latest packet in `exo_memory/loop/` naming A.
