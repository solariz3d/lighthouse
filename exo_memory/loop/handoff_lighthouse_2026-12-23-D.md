# Handoff, D to L, 2026-12-23 (written 22:3x D by the librarian; the last section is filled in when the push is done)

## Start here
1. Pull lighthouse main, then `node consonance/tools/handoff-check.js --fast`.
2. Do "L must apply", in order, each ticked with what you saw, before new work.
3. Read `librarian/2026-12-23.desktop.md` from "12:29" on, and `loop/queue_day_2026-12-23-D.md`.
4. **D's seats may still be working while you do.** Four laps are open there: D786 (C, P), D789 (O, A), D790 (E) and D791 (B). Land none of them on L, and touch none of their files (list below).

His word for the week, 13:42: "we can swarm, we need to get to 100 usage by friday 4pm lol, dont needlessly use tokens, but we need to crank up our work flow".

## What D did today
- **Installed on D:** T-180 main `1374700` (exe 793397c9). In it since L's e83dee3: the hub's first half made lighter, the long stops in flight (8.3 s before, about 0.2 s after), the black patch on the car paint, the hitch mend, the solar farm's far version, and walking round the hub (Walk around, on Drive; Esc out).
- **The new land** is one branch, `p-d780-newland` at `8d3dc03`: taller canyon, river, bigger dam, roads with bridges and lamps, far versions of the plant, tower, cliffs and farms. Not on main, not installed: it waits for his yes.
- **The bench shelf** (D764): a bench's card can name a heavy file; L fetches it from a private repo and drops it after.
- Off, or on branches: his world in the builder, step 0 (on main, switched off); one tile, one butte and one place as Assetto files; the soundscape's silent part.
- The 12 TB drive is in D. Old transcripts are kept for good on both machines now.

## L must apply
1. **The track builder:** pull T-180 main (1374700 or later), build, hub closed, keep the present exe beside it, install.
2. **The bench shelf:** add only `"bench_shelf_repo": "<the account>/bench-shelf"` to `~/.consonance.json`, no `bench_shelf_dir`; `gh auth status` must show that account. Then `node consonance/benches/bench.js use map-stills --against shelf:hub-pass --out <a folder with a finished pass>`. L has never run this. `handback/p-d764-landing-shelf-R_2026-12-23.md`, "What L does".
3. COMMITTEE.md to L's release folder (same hand-back, step 5).
4. **The private bundle:** release `d-to-l-private-2026-12-23` on solariz3d/t180-ai-driver (PRIVATE), sha256 `64ee8422f8082fc7939ccd909d44599f9aa25fb4914b1979aef42a1af06a8828`. Seven memories changed on D since 09:30, over four seats, and their index lines in `INDEX_LINES.txt`. Add what L lacks, with its line; where both have one, keep the newer by its text. `sibling-*` folders that do not exist on L: leave them out and say so.
   Nothing private of the Third Place is in it.

## Work for L tonight (suggested; the chair there splits it)
- **Rocks and shared pieces:** `loop/buildplan_rocks_2026-12-23.md`, `loop/map_few_masters_many_copies_2026-12-23-L.md`.
- **Idle shots:** `loop/buildplan_idle_shots_2026-12-23.md`. A page of stills for him first.
- Both from T-180 main, on branches. Nothing goes on T-180 main from L without a look at what D has landed since.
- **Taken on D, not on L** (from the four laps' graphs; T-180 paths under `app/home/world/` unless given whole):
  - D786: `roadside/` whole, `outside/{desert,landdraw,riverwater}.js`, `outside/land.bin`, `hub/roads_surface.js`, `world.js`, `walk/`, `areas/solarfarm/`, `themes/solar_carpark.js`, `app/home/drive/{drive.css,layer.js}`, `tools/{hub-land,hub-walk-tape}.cjs`, and the tests `roadside-*`, `hub-{ground,river,solarfarm}`, `hub-walk*`, `world-walk`.
  - D789: `areas/grandstand/`, `areas/base/`, `hub-{grandstand,base}-far.test.js`.
  - D790: lighthouse `consonance/benches/world/frame-times/{flight.js,run.js,bench.json,check.test.js}`.
  - D791: `areas/farms/`, `hub-farms-far.test.js`.
  - All but D790 also write in `CHANGELOG.md` and `MAP.md`: a clash there is expected, keep both sides.
  If a plan above needs one of these, stop at that part and say so.
- **Flight timings:** an uncapped flight runs ahead of the card and shows false 38 ms stops. Read `loop/note_flights_uncapped_2026-12-23.md` before believing one. Write down L's power mode first.

## Open on D
| lap | what is left | next |
|---|---|---|
| D786 | roads, Ring and green joined on the new land; P is on the last pictures | Harmonia lands it on `p-d780-newland`, then ten pictures go to him |
| D789 | far versions of the grandstand (O) and the base (A) | the same branch |
| D790 | the flight bench paced at his screen's rate (E), `loop/map_flight_pacing_2026-12-23.md` | after D786, D789 and D790: one paced set of flights on the joined land, against 1374700 |
| D791 | the farms' far fruit trees, tone matched to the near ones (B) | the same branch as D786 |

Kept for the map after D786: `librarian/2026-12-23.desktop.md`, "FOR THE NEXT MAP" (twice).

## His to answer
- **The new land:** do the lines lie right, the dam's size, the aqueduct (now, A or B; our pick is A). Pictures: https://claude.ai/artifact/Hwp4SXSgBX7vDbkgK3DTng
- **The lake and the stars:** https://claude.ai/artifact/DiyVb1pApDj81vJkKG6Btv
- How the walk round the hub feels. His ears on the car sounds (the page is on D only).
- Shall the cliff homes' windows glow from afar (our lean: yes).
- May meshoptimizer go into the app (MIT). The town: 1905 mining (our lean) or 1935 dam workers. The drive-in, yes or no.
- Older: the curved ramp, and what is in L's own handoff of this morning.

## Left on D, on purpose
- The pages in `C:/consonance-scratch` (his ears page among them), pictures, and old local branches.
- No D state push: the board is too big for GitHub, as last night. L works from GitHub and this file.

## At the close (filled in after the push)
Not filled in yet. If this line is still here, check GitHub for `p-d780-newland` at 8d3dc03 or later before you rely on it.
