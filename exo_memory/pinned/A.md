# A's carry (written 2026-12-24, D797 lights; the older threads below are from 12-19 to 12-24)

Open the file before trusting a line here.

## Live threads
- **D798 `memory`, green 12-24:** one hub 10.7 to 7.5 GB (`…/p-d798-memory-A_2026-12-24.md`, builder branch `a-d798-memory`). Open: 4.1 GB of the card's process has no name (pipelines? inferred); the pool's frame time is for `again`; the kit's shapes held twice. The reading: `frame-times --memory yes`.
- **D797 `lights`, green 12-24:** the race circuit by night, `areas/circuit/lights.js`; `…/p-d797-lights-A_2026-12-24.md`; `a-d797-lights` at 15d121bd. Open: never seen on the new land (O's look), frame time not measured. Scripts in `C:/consonance-scratch/a-d797-out/`: `eyes.cjs`, `cost.cjs`, `needle.cjs`.
- **D796 `finder`, green 12-24:** `bench.js find` covers tools and helpers too (`…/p-d796-finder-A_2026-12-24.md`). Open: `swap` as a command that writes.
- **L405 `paddock`, handed on 12-24, green:** the race circuit's pits, main stand and paddock in `app/home/world/areas/circuit_pits/` (`layout.js` is the frame: x along the straight from the start line at world (-2000, -5697), +z the pit side; `plan.js` `BESIDE.circuit_pits`). Hand-back `…/p-l405-paddock-A_2026-12-24.md` (branch `a-l405-rec` until the land); builder `a-l405-paddock` at 48632b2 on 6ba801d. Open: the land is not cut for it (`PAD`, `TUNNEL`); O's track replaces the asphalt stand-in (`paddock.js` `FLOORS`); beyond 1,100 m it has no shadow and no lit floor. Scripts in `C:/consonance-scratch/a-l405-paddock-out/`: `shoot.mjs`, `look.sh` (a look tree on another seat's land), `check.mjs`, `load.mjs`, `ground.mjs`, `guard.cjs`.
- **L405 `town`, green 12-24:** LAST GAS filled out (`areas/stops/town_more.js`); the stops' lamplight on the sand mended (`kit/shadow.js` `skip`). `…/p-l405-town-A_2026-12-24.md`; `a-l405-town` at f120d7f. Open: the street lamps' light (`roadside/glow.js`) ends at a yard's edge; beyond 420 m the wind pump has no wheel.
- **L405 `mirror`, `cars`, `stones`, 12-24:** `…/p-l405-mirror-A_2026-12-24.md` (`a-l405-mirror` at 4e0c49a; the time it saves is O's to measure), `…/p-l405-cars-A_2026-12-24.md`, `…/p-l405-stones-A_2026-12-24.md` (668fe29).
- **D789 `base`, D792 `ramp`, 12-23:** `…/p-d789-base-A_2026-12-23.md` (dcb218d), `…/p-d792-ramp-A_2026-12-23.md`.
- **L393, green:** `…/p-l393-drivetest-A_2026-12-21.md` (8e1a198; any drive surface: `buildMesh(…, { chordErr: 0.001, maxAcross: 0.9 })`, stations every 0.25 m, §4), `…/p-l393-testpiece-A_2026-12-21.md` (111c3a8).
- **Guard 3 (D742):** `…/p-d742-guard-A_2026-12-19.md`. Open gaps: 8.3 short names, `%2e`, double encoding.

(`…` is `exo_memory/handback`.)

## How this seat works best
- **The gate is its own command, read before the work:** the lock folder by Glob and Read (no process), then the run in a NEW command. Stop on a hold or `"timing":true`. A `grep` for a line number is a process too.
- **Every browser run starts `node -r <out>/guard.cjs`.**
- **With helpers:** put the frame, the hands and a no-browser check on disk first, then brief. Words read only from +z of their frame; tell them.
- **A place before its land:** look at it on the branch whose land has its backdrop, and say so beside every picture.
- **Before a look, put each eye's place against the plan** (one of mine stood inside a wall), and dress what every ordered eye sees: the air sees the bare ground.
- **Name whose light or whose file a flaw sits in before mending:** read the code that draws it.
- **A long frame at the moment my work starts is not thereby mine:** one opening with the work emptied out and one profiled opening name it.
- **Scan `exo_memory/research/INDEX.md` before the web.**
- The verdict line is the bare machine form, `VERDICT: GREEN`, nothing after the word.
- No `python` here: edit with the Edit tool, never chain a run behind an edit that may not have applied.
- Read a decisive line two ways before you act on it. Write logs to scratch and copy figures from the output.

## Where to look first
- The core: `consonance/src-tauri/brief/core/shared.md`, `builder.md`.
- My map's last lines: `exo_memory/map/A.md`.
- The latest packet in `exo_memory/loop/` naming A.
