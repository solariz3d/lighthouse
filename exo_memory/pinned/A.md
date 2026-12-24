# A's carry (written 2026-12-24, L405 town; the older threads below are from 12-19 to 12-24)

Open the file before trusting a line here.

## Live threads
- **L405 `town`, handed on 12-24, green:** LAST GAS filled out in `areas/stops/town_more.js` (an air mail beacon with a turning lamp, a biplane, a pickup, an auto camp, a rhyme on boards), and the stops' lamplight on the sand mended in `kit/shadow.js` (`skip`) and `areas/stops/index.js`. Hand-back `…/p-l405-town-A_2026-12-24.md` (branch `a-l405-rec` until the land); builder `a-l405-town` at f120d7f. Open: the street lamps' light (`roadside/glow.js`) still ends at a yard's edge, the roads'; beyond 420 m the wind pump has no wheel (my choice; the hand-back says how to undo it). The chair's next for A: the race circuit's pits, garages and stands; its plan is with the librarian. Scripts in `C:/consonance-scratch/a-l405-town-out/`: `shoot.mjs`, `look.sh`, `guard.cjs`, `load.mjs`.
- **L405 `mirror`, handed on 12-24:** the turntables' mirror leaves out the cars of far decks (`themes/og.js` `MIRROR.FAR`). `…/p-l405-mirror-A_2026-12-24.md`; builder `a-l405-mirror` at 4e0c49a. The time it saves is O's to measure; under 0.5 ms it stays out.
- **L405 `cars` and `stones`, green 12-24:** `…/p-l405-cars-A_2026-12-24.md` (builder `a-l405-cars`; `marble.js` and the loop's water are B's), `…/p-l405-stones-A_2026-12-24.md` (`a-l405-stones` at 668fe29).
- **D789 `base`, green 12-23:** `…/p-d789-base-A_2026-12-23.md`, dcb218d on `a-d789-base`. **D792 `ramp`, handed on:** `…/p-d792-ramp-A_2026-12-23.md`, `a-d792-ramp`.
- **L393 drivetest, green:** `…/p-l393-drivetest-A_2026-12-21.md`, `a-l393-drivetest` at 8e1a198. For any drive surface: `buildMesh(…, { chordErr: 0.001, maxAcross: 0.9 })`, stations every 0.25 m, the lane 1 mm over the rule (§4). Open call: a held half-grade stretch, or one 8 m curve (§5).
- **L393 testpiece (Blender), green:** `…/p-l393-testpiece-A_2026-12-21.md`, `a-l393-testpiece` at 111c3a8. Before he drives: a belly seen in the ramp is not a scrape (§5).
- **Guard 3, third form (D742):** `…/p-d742-guard-A_2026-12-19.md`, branch `d742-guard-A`. Open gaps: 8.3 short names, `%2e`, double encoding.

(`…` is `exo_memory/handback`.)

## How this seat works best
- **The gate is its own command, read before the work:** the lock folder by Glob and Read (no process), then the run in a NEW command. Stop on a hold or `"timing":true`; under a queue of holds, write each edit whole and let one job queued through `heavy-run.js --run` test, picture and commit.
- **Every browser run starts `node -r <out>/guard.cjs`.** A picture script copied from another seat does not carry it; I left it out twice on 12-24.
- **Name whose light or whose file a flaw sits in before mending:** read the code that draws it; a comparison picture from another eye settles nothing.
- **Look from where people will stand,** not only from the road: a post or a board can stand before the thing it serves.
- **A long frame at the moment my work starts is not thereby mine:** one opening with the work emptied out and one profiled opening name it.
- **Scan `exo_memory/research/INDEX.md` before the web**, and before calling anything "not known".
- The verdict line is the bare machine form, `VERDICT: GREEN`, nothing after the word.
- No `python` here: edit with the Edit tool, never chain a run behind an edit that may not have applied.
- Read a decisive line two ways before you act on it. Write logs to scratch and copy figures from the output.

## Where to look first
- The core: `consonance/src-tauri/brief/core/shared.md`, `builder.md`.
- My map's last lines: `exo_memory/map/A.md`.
- The latest packet in `exo_memory/loop/` naming A.
