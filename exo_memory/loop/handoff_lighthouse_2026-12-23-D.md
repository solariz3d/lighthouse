# Handoff, D to L, 2026-12-23 (written 22:3x D by the librarian; the last section is filled in when the push is done)

## Start here
1. Pull lighthouse main, then `node consonance/tools/handoff-check.js --fast`.
2. Do "L must apply", in order, each ticked with what you saw, before new work.
3. Read `librarian/2026-12-23.desktop.md` from "12:29" on, and `loop/queue_day_2026-12-23-D.md`.
4. **D is off from 00:25.** All six laps of the evening landed (D786, D789 to D793); none was left out. Nobody works there tonight, so ask it for nothing. The shas are in "At the close".

His word for the week, 13:42: "we can swarm, we need to get to 100 usage by friday 4pm lol, dont needlessly use tokens, but we need to crank up our work flow".

## What D did today
- **Installed on D, 23:52:** T-180 main `70e0964`: the walk's frames written down, a near car's pictures sent in pieces, E at a car, the roof ramp in one bend. Not yet tried by him. Before it, `1374700`; in that since L's e83dee3: the hub's first half made lighter, the long stops in flight (8.3 s before, about 0.2 s after), the black patch on the car paint, the hitch mend, the solar farm's far version, and walking round the hub (Walk around, on Drive; Esc out).
- **The new land** is one branch, `p-d780-newland` at `7656298` (second bundle): taller canyon, river, bigger dam, roads with bridges and lamps, far versions of the plant, tower, cliffs and farms. **He said yes to it at 23:02,** with the lake and the stars; it goes on main after the steps in `loop/map_land_to_main_2026-12-23.md`, on D, not on L. **Not on GitHub either:** it comes in a private bundle, see "At the close".
- **The bench shelf** (D764): a bench's card can name a heavy file; L fetches it from a private repo and drops it after.
- Off, or on branches: his world in the builder, step 0 (on main, switched off); one tile, one butte and one place as Assetto files; the soundscape's silent part.
- The 12 TB drive is in D. Old transcripts are kept for good on both machines now.

## L must apply
1. **The track builder:** pull T-180 main (`70e0964`), build, hub closed, keep the present exe beside it, install.
2. **The bench shelf:** add only `"bench_shelf_repo": "<the account>/bench-shelf"` to `~/.consonance.json`, no `bench_shelf_dir`; `gh auth status` must show that account. Then `node consonance/benches/bench.js use map-stills --against shelf:hub-pass --out <a folder with a finished pass>`. L has never run this. `handback/p-d764-landing-shelf-R_2026-12-23.md`, "What L does".
3. COMMITTEE.md to L's release folder (same hand-back, step 5).
4. **The private bundle:** release `d-to-l-private-2026-12-23` on solariz3d/t180-ai-driver (PRIVATE), sha256 `64ee8422f8082fc7939ccd909d44599f9aa25fb4914b1979aef42a1af06a8828`. Seven memories changed on D since 09:30, over four seats, and their index lines in `INDEX_LINES.txt`. Add what L lacks, with its line; where both have one, keep the newer by its text. `sibling-*` folders that do not exist on L: leave them out and say so.
   Nothing private of the Third Place is in it.

## Work for L tonight (suggested; the chair there splits it)
- **Rocks and shared pieces:** `loop/buildplan_rocks_2026-12-23.md`, `loop/map_few_masters_many_copies_2026-12-23-L.md`.
- **Idle shots:** `loop/buildplan_idle_shots_2026-12-23.md`. A page of stills for him first.
- Both from T-180 main, on branches. Nothing goes on T-180 main from L without a look at what D has landed since.
- **Changed on D tonight** (all landed: the D792 files are on T-180 main, the land's are only in the second bundle, so for those start from `d-two/p-d780-newland`; from the laps' graphs; T-180 paths under `app/home/world/` unless given whole):
  - D786: `roadside/` whole, `outside/{desert,landdraw,riverwater}.js`, `outside/land.bin`, `hub/roads_surface.js`, `world.js`, `walk/`, `areas/solarfarm/`, `themes/solar_carpark.js`, `app/home/drive/{drive.css,layer.js}`, `tools/{hub-land,hub-walk-tape}.cjs`, and the tests `roadside-*`, `hub-{ground,river,solarfarm}`, `hub-walk*`, `world-walk`.
  - D789: `areas/grandstand/`, `areas/base/`, `hub-{grandstand,base}-far.test.js`.
  - D790: lighthouse `consonance/benches/world/frame-times/{flight.js,run.js,bench.json,check.test.js}`.
  - D791: `areas/farms/`, `hub-farms-far.test.js`.
  - D792: `world.js`, `walk/`, `hub/{garden,roads,roads_shape,roof,roof_parts,roof_plan,sizes}.js`, `app/home/drive/layer.js`, a new `upload.js`, `tools/hub-roads-probe.cjs`, and the tests `hub-{garden,roof,sizes,roads,walk-feet}`, `world-walk`, `world-upload`. The map: `loop/map_d792_walk_hitches_2026-12-23.md`. It is on T-180 main.
  - D793: `outside/{land.bin,desert.js}` and the tests that read the land.
  - All but D790 also write in `CHANGELOG.md` and `MAP.md`: a clash there is expected, keep both sides.
  If a plan above needs one of these, stop at that part and say so.
- **Flight timings:** an uncapped flight runs ahead of the card and shows false 38 ms stops. Read `loop/note_flights_uncapped_2026-12-23.md` before believing one. Write down L's power mode first.

## Open, for the next maps
- **The Ring and the planting are not in the hub:** built and on the branch, but nothing draws them. The planting has to be thinned first. `handback/p-d786-landing-R_2026-12-23.md`, "The gap".
- **The land on to T-180 main:** `loop/map_land_to_main_2026-12-23.md`. The small land file (D793) is done. Still to do: the lake and the stars, aqueduct A, a merge of main's walk, one squashed commit, and paced flights against main (D790's bench).
- **The small hitches:** no cause named yet. His next walk on D writes `input-late.log` in `%APPDATA%/com.solariz3d.t180-track-builder` (lines with `"what":"frames"`); read it before any more speed work.
- **The drive's bridge has no lamp** at night.
- **A change sent to a busy pane can stay unsent in its box** (C stood 33 minutes): `librarian/2026-12-23.desktop.md`, "23:2x".
- **Three bench files fail through the suite runner on D,** not from tonight: `handback/p-d765-push2-R_2026-12-23.md`.

Kept for the map after D786: `librarian/2026-12-23.desktop.md`, "FOR THE NEXT MAP" (twice).

## His to answer
- Answered 23:02: the land, the dam, the lake and the stars, all yes. Aqueduct A is ours; he may still turn it round.
- **The joined roads and lamps,** ten pictures: https://claude.ai/artifact/RPPWdtfWzRVatAtVJL6Au8
- How the walk round the hub feels. His ears on the car sounds (the page is on D only).
- Shall the cliff homes' windows glow from afar (our lean: yes).
- May meshoptimizer go into the app (MIT). The town: 1905 mining (our lean) or 1935 dam workers. The drive-in, yes or no.
- Older: what is in L's own handoff of this morning.

## Left on D, on purpose
- The pages in `C:/consonance-scratch` (his ears page among them), pictures, and old local branches.
- No D state push: the board is too big for GitHub, as last night. L works from GitHub and this file.

## At the close (filled in after the push)
Filled in by Harmonia, last at 00:05 D, everything below read back from GitHub.

**D goes off at 00:25 and stays off. Ask it for nothing: all you need next is on GitHub or in the two bundles below.**

**Tonight's laps:**
| lap | what | where |
|---|---|---|
| D786 | the new land's roads dressed | landed on `p-d780-newland`; nothing draws the Ring or the planting yet |
| D789 | grandstand and airfield from afar | landed on `p-d780-newland` |
| D790 | the flight bench paced | landed on lighthouse main |
| D791 | the farms' far fruit trees | landed on `p-d780-newland` |
| D792 | the walk in the hub: frames written down, E at a car, the ramp | landed on T-180 main, installed on D |
| D793 | the baked land pressed, 6.5 MB | landed on `p-d780-newland` |

None was left out.

**T-180 main is at `70e0964655c945407f8c7896a8213a9a474d886f`.** Pull it first. It holds his walk in the hub (D792): the hub writes down its own frames, E at a car takes it, the ramp runs on to the roof in one bend. That build is installed on D, with the one before kept beside it. L has not installed it: his word, or L's next landing. No public release was made.

**`p-d780-newland` is not on GitHub, and neither are eight more T-180 branches.** Each carries `app/home/world/outside/land.bin` in a version over 10 MB, and the push gate refuses any file over 10,000,000 bytes. They come as one git bundle, in the private release you already fetch for "L must apply" 4.

**To get the nine on L:**
1. In the T-180 checkout, pull T-180 main first. The bundle stands on `13747007967e1c4f33a6567bb8e298b2e244c963`; without that commit it does not open.
2. Into a new, empty folder:
   `gh release download d-to-l-private-2026-12-23 -R solariz3d/t180-ai-driver -p "t180-nine-branches-2026-12-23.bundle*" -D <folder>`
   then, in it, `sha256sum -c t180-nine-branches-2026-12-23.bundle.sha256`. It must be
   `df52ff2f6db2f6047f507539192e57e9711c2093874c434fa61e6a754d54be82` (9,263,159 bytes).
3. In the T-180 checkout:
   `git fetch <folder>/t180-nine-branches-2026-12-23.bundle 'refs/heads/*:refs/remotes/d-nine/*'`
   They arrive as `d-nine/<branch>`, so no branch of L's is touched. To work on the new land: `git switch -c <your branch> d-nine/p-d780-newland`.
4. **L pushes none of the nine to T-180, nor any branch built on them:** that repository is public, and the gate would refuse the file there too. Work built on them goes back to D the same way, as a bundle in a private release.

| in the bundle | sha |
|---|---|
| `p-d780-newland` | `8d3dc03d1d1fa2fde5220200518be463799a9ff7` |
| `a-d786-green` | `e03a8513a51216aa8f8af6527fc374beb7925fe0` |
| `a-d786-skins` | `666ba2fe0ae4ca0adc8dff5eb1f6f825d6b7f7f6` |
| `c-d786-teeth` | `f9439ed7c9bcccf24e2f4f0e65421a6df5335865` |
| `e-d781-aqueduct` | `7f30d89dc4cd4af9e2fe728a31d21bfc5d4dd376` |
| `e-d786-ring` | `39248d1611a0799afec905366cc5303ce4f88a7c` |
| `o-d789-stand` | `2d4533ebbeb03299f2734b2876fee9fe974412c0` |
| `a-d789-base` | `6bb74f4f6ce06de5e1d9300c7feec4e1a33d8a10` |
| `p-d786-join` | `ec0d606be95d19ec49332735e57e30a4bf0f3149` |

**This bundle is older than the branch. Take the new land from the second one;** of the nine only `e-d781-aqueduct` is not in it.

### The second bundle
`t180-newland-2-2026-12-23.bundle`, beside the first in the same private release: 15,681,509 bytes, sha256 `8ba24ebde55894ac7c0ee5711e7b31a45f0124792171b934d4b1990d82820eff`. It stands on `13747007967e1c4f33a6567bb8e298b2e244c963`, which T-180 main holds. It does not need the first one.
1. `gh release download d-to-l-private-2026-12-23 -R solariz3d/t180-ai-driver -p "t180-newland-2-2026-12-23.bundle*" -D <a new, empty folder>`, then, in it, `sha256sum -c t180-newland-2-2026-12-23.bundle.sha256`.
2. In the T-180 checkout: `git fetch <folder>/t180-newland-2-2026-12-23.bundle 'refs/heads/*:refs/remotes/d-two/*'`
3. To work on the new land: `git switch -c <your branch> d-two/p-d780-newland`. It does not hold T-180 main's walk pieces (D792) yet: they come in by a merge at its next landing. Point 4 above holds for these branches too.

| in the second bundle | sha |
|---|---|
| `p-d780-newland` | `7656298362f25954c2725d46e083861ac0e9c148` |
| `o-d789-stand` | `2d4533ebbeb03299f2734b2876fee9fe974412c0` |
| `a-d789-base` | `dcb218d0b6439e7771731a99022d0e2ab5186c2a` |
| `b-d791-trees` | `b52c880e4c0b81889b15710bee4da9d854a69306` |
| `b-d793-landfile` | `94d53d160e413ac93b8f7ec07ed22c5a7b44a921` |

**On GitHub, T-180** (public): main as above; `a-d765-lake` 400cc05, `b-d765-sun-kept` a7e79f0, `b-d771-sound` 931152b, `c-d765-nearjoin` cc7d9b5, `p-d765-stars` fe11123, `p-d765-joined` 5175ebb, `p-d769-small` ca729cf, and the three of the walk, all in main now: `e-d792-smooth` e7e95fe, `o-d792-press` 3143c67, `a-d792-ramp` 0269e02.

**On GitHub, lighthouse:** main `f04987aada30c0d281ac4fe5b187887b6bca524f` (all of tonight's records are in it) or this file's own commit on top of it; `a-d773-graph` 522bfdf6d, `a-d786-green-rec` 6de0a497b, `a-d786-skins-rec` 5322aabc8, `b-d765-farmsfar-rec` eae4c3d84, `c-d786-teeth-rec` 57f776083, `e-d786-ring-rec` 99c019c2d, `p-d786-join-rec` 9da4a26cf, `o-d789-stand-rec` 74f5cf6ca, `a-d789-base-rec` 3738ae430, `e-d790-pacing` 6b6502350, `b-d791-trees-rec` 546c40938, `b-d793-landfile-rec` 1f4dfaae3, `e-d792-smooth-rec` dda433acd, `a-d792-ramp-rec` 40a26c83f, `o-d792-press-rec` 28aab3750.

**The private bundle of memories** ("L must apply" 4) is up. Downloaded again, its sha256 is the one named there.

What was run: `handback/p-d765-push-R_2026-12-23.md`, and for the evening's two pushes `handback/p-d765-push2-R_2026-12-23.md`.