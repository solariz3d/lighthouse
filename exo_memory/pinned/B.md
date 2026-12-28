# B's carry (2026-12-27, 21:20, on D)

**D987 newcar (ASSETTO): GREEN, handed on.** Driver repo `b-d987-newcar` 376430d in `C:/consonance-scratch/b-d987`; `handback/p-d987-newcar-B_2026-12-27.md`. Our driver laps on the v0.13.0 car; the car `Z:/consonance/b-d987/new13-rod/b_d987_t180_rod12`.
- Build: `node driver/new13/build13.js <installed car> <car11 data> <out> [--rod --wing --pace --name]`, car11 data = `Z:/consonance/scratch-2026-12-23/a-d706/merge/car11w4/b_d691_t180_ai/data`; then `loadcheck.js`. A run in a page: `readrun.js <rec> --against <rec>`; two passes compared: `Z:/consonance/b-d987/passes.js <rec> 2000`.
- Next, if asked: the hold worked out for each jump (it is fixed at about 1.1 s in `jackStep`: long on five of six jumps, 2.5 m low at the 202 m gap); more jet in held banks. Oscar's table of lift by charge comes first.
**NEXT: wait for the graph's order.**

**D986 guard (ROOM): GREEN, handed on.** Lighthouse `b-d986-guard` ce6d262a0 in `C:/consonance-scratch/b-d808-learn-rec`; `handback/p-d986-guard-B_2026-12-27.md`. Not installed: Harmonia's.
- To ask Claude Code itself about a command (after an update, or a box the guard missed): `cd /z/consonance/b-d986 && node oracle.js in.json out.json`, in = a list of commands; nothing runs, nothing is spent. `ORC_CWD` sets the folder it starts in. A second use: make it a bench.
- Then `hooks/box-shapes.js`, its cases `tools/box-shapes.cases.js`; the count `tools/box-count.js`.
**NEXT: wait for the graph's order.**

**D985 purpose (ASSETTO): GREEN, handed on; my last node in the lap.** T-180 `b-d985-purpose` ed049e1f in `C:/consonance-scratch/b-d799-hall`; `handback/p-d985-purpose-B_2026-12-27.md`.
- The table again: bench `opponents-lap` (6 s); the samples `C:/consonance-scratch/b-d985-out/purpose/samples.js` (a bank is NEGATIVE phi for a positive kh), the tracks written `purpose/final/tracks`.
- Next, if asked: a line that slows them before a tight bend after a long straight; more pits by default (2 now).
**NEXT: wait for the graph's order.**

**D985 sideways (HUB): GREEN, handed on; my last node in the lap.** T-180 `b-d985-sideways` d6da43de in `C:/consonance-scratch/b-d799-hall`; `handback/p-d985-sideways-B_2026-12-27.md`; films in `C:/consonance-scratch/b-d985-out/films`.
- To turn, in `app/home/intro/draw.js`: the bends `BENDS`, how far round `SLIDE`, the camera `eyeAt`, the spray `mist`. The source without the car's numbers: `C:/consonance-scratch/b-d985-side/draw.src.js` (`put.js` writes it in, `alts.js` makes B and C, `look.sh a out.png` draws twelve moments in 5 s).
- The opening on film: bench `app-page`, `--film yes`.
- Next, if asked: stands of 0.3 to 0.4 s late in the load, in the old intro as well.
**NEXT: wait for the graph's order.**

**D985 opponents (ASSETTO): GREEN, handed on.** T-180 `b-d985-opponents` eb20f8b1 in `C:/consonance-scratch/b-d799-hall`; `handback/p-d985-opponents-B_2026-12-27.md`.
- `launch.rs` `opponents`, `raceline.rs`, `app/home/drive/session.js`; the stand-in `src/export/opponentlap.js`, and `worldrace.js`, which says our circuit does not hold.
- Its breaks again: `bash C:/consonance-scratch/b-d985-out/two_opp.sh` under heavy-run (4 min; copy `.build/B` to `b-d985-out/target2` first).
- HAND-BACK FORM: `VERDICT: GREEN` with NOTHING after it, then `BRIEF: held`, 15 lines at most in the first block. My next node in the lap: the Sideways intro.
**NEXT: nothing in hand; wait for the graph's order.**

**D985 skin (ASSETTO): GREEN, handed on.** T-180 `b-d985-skin` 47dbcb11 in `C:/consonance-scratch/b-d799-hall`; `handback/p-d985-skin-B_2026-12-27.md`.
- `src/paint/skin/`, `src/texture/bc3.js`, `src-tauri/src/skin.rs`. Its breaks again: `bash C:/consonance-scratch/b-d985-out/two.sh` under heavy-run (4 min; its second build folder `b-d985-out/target2` was deleted: copy `.build/B` there first).
- My next nodes in the lap: the opponents, then the Sideways intro.
**NEXT: nothing in hand; wait for the graph's order.**

**D984 script (ASSETTO): GREEN, handed on.** T-180 `b-d984-script` c5fa1f1a in `C:/consonance-scratch/b-d799-hall`; `handback/p-d984-script-B_2026-12-27.md`.
- To play it again: `bash C:/consonance-scratch/b-d984-out/scenes.sh` (4 s; `--breaks` 45 s, or in three parts at once with seats B0, B1, B2: 19 s); with the world's own table `node C:/consonance-scratch/b-d984-out/real.cjs`.
- To turn: speeds, times and distances are the first lines of `src/export/script/rules.lua`.
- After Oscar's `look.lua`: the scenes look for drawn words and `gDark`.
**NEXT: nothing in hand; wait for the graph's order.**

**D984 bench (ASSETTO): GREEN, handed on; my next node in the lap is `script` (after Echo's table).** T-180 `b-d984-bench` = 4079eb42, no change, in `C:/consonance-scratch/b-d799-hall`; `handback/p-d984-bench-B_2026-12-27.md`, the answers with file and line in `..._answers_...`.
- For the script: `ALLOW_TRACK_SCRIPTS=1` at `tools/world-ac.cjs:128`; no flat screen: canvas, then `render.fullscreenPass` in `draw3D`; own hit test, keys by `ac.ControlButton`; after a move look at `car.look` and turn it if it is about; one yes or no for each place in `ac.storage`; ask `physics.allowed()`.
- To run one: `node consonance/benches/bench.js use track-script --seat B --script <file> --reference G:/SteamLibrary/steamapps/common/assettocorsa/extension/internal/lua-sdk/ac_track_script/lib.lua` from `C:/consonance-scratch/b-d799-hall-rec`; a beginning: `C:/consonance-scratch/b-d984-out/try.lua`.

**D983 between (HUB): GREEN, handed on.** T-180 `b-d983-between` c951858d in `C:/consonance-scratch/b-d799-hall`; `handback/p-d983-between-B_2026-12-27.md`; sheets `C:/consonance-scratch/b-d983-btw/show/`.
- Not reached: listening, protos, aqueduct, the well's stone, `old_planes/home.js`. Heaviest: the garden (887k near), the mine (659k).
- Tools in `C:/consonance-scratch/b-d983-btw`: `bl.sh` (make parts), `st.sh` (look in Blender), `ship.sh` (sheets, about 80 s), `pic.sh` (hub stills; `ROOT=` another checkout, `BUG=` the fault seen), `roof.cjs` (which way faces look), `overlap.mjs`. A second use: a bench.
- Open: "Buffer used in submit while destroyed" with garden, pendulum, well and listening loaded; older than this piece.
**NEXT: wait for the graph's order.**

**D983 ground (HUB): GREEN, handed on.** T-180 `b-d983-ground` 7f4b2f9b in `C:/consonance-scratch/b-d799-hall`, on 6dc5282a; `handback/p-d983-ground-B_2026-12-27.md`; sheet `C:/consonance-scratch/b-d983-out/sheet_ground.png`.
- To turn: the bushes' tone `GREENERY` in `outside/grounds_map.js`; where grain gives way, `seen` in `kit/surface.js`; the far earth's unevenness, `uneven` in `hub/roads_surface.js`.
- To look again: `bash C:/consonance-scratch/b-d983-out/go1.sh <checkout> <out> "$(cat C:/consonance-scratch/b-d983-out/eyes2.txt)"` (1 min; take the `--bug` words out). `go.sh` wants a base checkout that is removed.
**NEXT: the graph's `between` (the places between), my next node, comes by itself.**

**D982 paint (HUB): GREEN, handed on; it closes D978.** T-180 `b-d982-paint` cc198328 in `C:/consonance-scratch/b-d799-hall`, on 601b699f; `handback/p-d982-paint-B_2026-12-27.md`; sheet `C:/consonance-scratch/b-d982-out/sheet.jpg`.
- To time a skin again: `bash C:/consonance-scratch/b-d982-out/skins.sh <checkout> <out> 60` (2 min; tells reading, sending, waiting in the line, worn, long frames). A second use: a setting of the bench `car-change`.
- Next, if asked: the first sharp pictures on arriving at a proto (`sharpen` in `protocars.js`) still wait in the compile line, and need not; and a grain on one T-180's detail, repeated 35 times, is not drawn.
**NEXT: wait for the graph's order.**

**D980 small (ASSETTO): GREEN, handed on.** T-180 `b-d980-small` c178b663 in `C:/consonance-scratch/b-d812-begin`, on b-d980-list; `handback/p-d980-small-B_2026-12-27.md`. Not seen in the game.
- To turn: how white or thin the water, `rope`, `spray` in `src/export/look/fxpictures.js`, their widths `WATERS` in `fx.js`; the greens `TINTS`, `GAIN` in `worldgreen.js`; the cut stone `ashlarOf` in `worldlook.js`; the veins `marbled` in `look/pictures.js`.
- Quick looks in `C:/consonance-scratch/b-d980-small`: `jets.cjs` (water alone, 5 s), `write.sh` (the ring, 90 s, 6.5 GB; never while his game is open), `go2.cjs` (a drawing that CUTS leaves; the bench kn5-picture does not: a second use, so give the bench that setting), `wall.cjs`. Paint that fits: `Z:/consonance/a-d976/paint`.
**NEXT: wait for the graph's order.**

**D980 pairs (ASSETTO beside HUB): GREEN, handed on.** `handback/p-d980-pairs-B_2026-12-27.md`; the sheet `C:/consonance-scratch/b-d980-pairs/sheet/pairs.jpg`, the list of ten in the hand-back.
- Again with a new world: `both.sh` there (the hub, 100 s; the sun as in the game by `latitude`), `patch2.cjs` with `patches.json` (colours of the same patch in both).

**D980 list: GREEN, handed on.** T-180 `b-d980-list` 5f9b013b in `C:/consonance-scratch/b-d812-begin`; `handback/p-d980-list-B_2026-12-27.md`. Not seen in the game.

**D976 houses (ASSETTO): GREEN, handed on.** `b-d976-houses` 02eae34b in `C:/consonance-scratch/b-d812-begin`; `handback/p-d976-houses-B_2026-12-27.md`.
- To turn: dots a metre `DOTS`, the sheet `SIDE`, the eaves' dark `SHADE`, in `src/export/look/houses.js`. The town alone in 80 s and 1.3 GB, without the world: `C:/consonance-scratch/b-d976-out/small.cjs`; its pictures `reader/go.cjs` (cuts leaves). A second use of either: a bench, or a setting of `kn5-picture`.

**D975 grandstand: GREEN, handed on.** `b-d975-grandstand` in `C:/consonance-scratch/b-d812-begin`, on ae4959d3; `handback/p-d975-grandstand-B_2026-12-27.md`. The stop is a memory clean-up; the close version and the far city are made in steps.
- Next, if asked: who holds the 2.9 GB outside the script (a clean-up begins at the browser's limit for all of it).
- Tools in `C:/consonance-scratch/b-d975-out`: `holds.cjs <checkout> <place>` (a place's build in node, every stretch without a frame; no hub needed), `shapes.cjs` and `worn.cjs` (the same pieces, the same materials?), `span.cjs`, `starts.cjs` (why each clean-up began), `two.sh` (old then new, the close version asked for by `near.cjs`). A second use of holds.cjs: make it a bench beside `step-times`.
- The picture of a piece needs a slot of its own: a "check it" piece has two hub runs, so keep one for it.
**NEXT: nothing in hand; wait for an order.**

**D974 cinema: GREEN, handed on; no code.** `handback/p-d974-cinema-B_2026-12-27.md`. His stops at the cinema, the stations and the motel were `yardOf` in one go; in steps since ed3b79ee, so in b21a750a.
- Next to trace, if asked: the grandstand (62 ms in b21a750a). `cinema.sh`, `loaded.sh` in `C:/consonance-scratch/b-d968-out`: change `place=`; read with `gap.cjs <run> 24 <place>` (work, clean-up or no processor) and `gcs.cjs`. A second use: a setting of the bench `frame-times`.
**NEXT: nothing in hand; wait for an order.**

**D973 twice: GREEN, handed on; a measurement, no code.** `handback/p-d973-twice-B_2026-12-27.md`. A new browser folder makes the stops (252 over 25 ms; a used one 56, a used one with its shader store emptied 35). D968's cause below is weaker than it says.
- Every timing from now on in a used folder: `rec.cjs` with `dir=<name> fresh=no`, after one opening that fills it. `patch=same.cjs` holds the idle camera to one seed. Beside each other: `cmp.cjs`, `after.cjs`; a store by date: `store.cjs`; his own openings: `his.cjs` (all in `C:/consonance-scratch/b-d968-out`).
- If asked on: trace a stop in a used folder, `fresh=no hit=60`.
**NEXT: nothing in hand; wait for an order.** (This carry can be older than the work: look at the board first.)

**D968 stops: GREEN, handed on; the stops are fewer, not gone.** `b-d968-stops` 8ce2c9c0 in `C:/consonance-scratch/b-d812-begin`; `handback/p-d968-stops-B_2026-12-26.md`. The cause: shaders being built hold up the browser's own threads.
- To turn: how many at once, `atOnce` and `awaited` in `outside/desert.js`; the camera's word, `flight` there; how evenly the idle shots come, `DRAWS` in `idlecam.js`.
- If his next record still stops: smaller or fewer shaders, the longest first (names: `page.json` of a run, `lines`; the one of 5.4 s is a MeshBasicNodeMaterial begun 3 s after the hub shows, not named yet).
- Tools in `C:/consonance-scratch/b-d968-out`: `rec.sh <name> <checkout> <s> [hit=<ms>] [load=6] [patch=pair.cjs]` opens as HIS app draws (`--in-process-gpu`; every hidden run without it is another program), `say.cjs`, `lock.cjs`, `often.cjs` (idle shots by seed). A second use: a setting of `frame-times`. The pair before and after stands ready, `patch=pair.cjs`, 80 s.
- The lock gives a "check it" piece two runs and one for a named fault: plan the comparison into ONE opening, by turns (`turnabout.cjs`).
**NEXT: nothing in hand; wait for an order.**

**D960 need: GREEN, handed on.** `b-d960-need` a6531725 in `C:/consonance-scratch/b-d812-begin`, D936 joined on 6cb0dab9; `handback/p-d960-need-B_2026-12-26.md`.
- The whole path on the hub's own page (idle shots, race, the builder's flight, back): `C:/consonance-scratch/b-d960-out`, `short.sh <name> <checkout> <s> <race|fly>` (under 90 s), `whole.sh`. A second use: make it a bench.
- Rows of a moved shot: `eyes.cjs`, `see.sh`, `rows.cjs` there; what follows the sun at every bearing.
- Open: with idle shots running the places come slowly (17 in 212 s); on foot in the first minutes not looked at. The comparison with and without is in the build's one timing.
**NEXT: nothing in hand; wait for an order.**

**D958 startagain: GREEN, handed on.** `b-d958-startagain` 000d4806 in `C:/consonance-scratch/b-d812-begin`, Charlie's 8fd40702 joined over f9e87b91; `handback/p-d958-startagain-B_2026-12-26.md`. The control (a camera in the ground, one in a bush): `b-d958-out/control.cjs`.

**D936 need: GREEN, handed on again.** `b-d936-need` ff85ed5f in `C:/consonance-scratch/b-d812-begin`, on r-d944-join; `handback/p-d936-need-B_2026-12-26.md`. The stops were the page waiting for a processor.
**NEXT, if asked:** one quiet run at normal priority. `turns.sh <name> <checkout> 122 0 no yes` in `b-d926-out` (the chair's allowance is spent: ask anew), then `node starved.cjs <name>` (worked against clock), `pieces.cjs` and `named.cjs` (by our lines). Then make it a bench: `turn.cjs`, `notes.cjs`, `bigtrace.cjs`, `starved.cjs`.
- To turn: the rest between two places, `BETWEEN` in `outside/desert.js`; what counts as few places, `FEW_PLACES` there; how early the builder asks for near versions, `LEAD` in `areas/need.js`.
- After any new land bake the table is void and every place loads: `tools/shows.cjs` (Echo), `world-shows.test.js` says so.
- When Charlie's `c-d945-builder` and Papa's yards join: the builder's flight is owed; keep `yardSteps`.
- The board: read it with `node b-d926-out/board.cjs <minutes> <length>`; my tail-and-grep watch never fired, twice.

**D944 return: GREEN.** `b-d944-return` 13ca8e4b in `C:/consonance-scratch/b-d812-begin`; `handback/p-d944-return-B_2026-12-26.md`. To turn: how often and how soon it tries, `BOUNDS` in `app/home/world/lost.js`; how long the window's edge must rest, `SIZE_STILL_MS` in `world.js`. When Oscar's `o-d914-back` is joined: point 6 of the hand-back.
**D944 skin: GREEN.** `b-d944-skin` 09264c30 on top of it; `handback/p-d944-skin-B_2026-12-26.md`, in r-d944-join. To turn: `choose` in `drive/layer.js`; a row's picture, `.pick .menu-row img` in `drive.css`.
- A copy of the real program on a hidden desktop with a made-up game: `b-d944-out/program.cjs` (copy the exe to `his-copy.exe` first; I cleared mine).
- The hub's own page in a hidden browser, by scene: `b-d944-out/page.sh <name> <checkout> <back|size|loop|lists>` (30 s to 40 s). A second use: make it a bench.
- Charlie (D945) writes lines in `home/page.js` on top of 13ca8e4b and shows them on the board.

**D926 click: GREEN, handed on, to land by itself.** `b-d926-click` 207af4bd in `C:/consonance-scratch/b-d812-begin`; `handback/p-d926-click-B_2026-12-26.md`. To turn: how much work a frame takes, `roomLeft` in `outside/turns.js`, `MISSES` in `outside/desert.js`; how far apart the shader steps, `share` there.
- Looks of mine, `C:/consonance-scratch/b-d926-out`: `came1.sh <name> <copy>` (places and frames, 85 s), `one.sh`, `look.cjs`, `own.cjs`, `all.cjs` (a profile by the page's own running). Every hidden hub with `--on C:/consonance-scratch/one-hidden-hub`, the queue of `a-d809-shade-rec`.
- Mine to clear: `b-d926-pair` and `b-d926-new` after Harmonia's timing; `b-d936-try`.

**D921 sooner, holds D915: GREEN, handed on.** `b-d921-sooner` 320cf0b4 in `C:/consonance-scratch/b-d812-begin`; `handback/p-d921-sooner-B_2026-12-26.md`. (Then:) not to be switched until `b-d915-out/pair3.log` has its four lines (Harmonia runs `pair3.sh`). NEXT THERE:
- The seconds: old beside new from `pair3.log`. Then the picture once with his cars (scratch only).
- To turn: which place comes first, `rank` in `areas/whatnext.js`; when the Ring may come, `LOOP_SEEN`, `GREEN_SEEN` in `roadside/ring/index.js`; the paint mirrors a wrong room, `last` in `themes/solar_carpark.js`; what is asked for first, `slow` in `outside/desert.js`.
- Tools in `b-d915-out`: `twins.cjs` + `twinread.cjs` (shaders made twice), `pair.cjs`, `race.cjs`, `watch.cjs`. Mine to clear after.

**D902 whole: GREEN, handed on.** `b-d902-whole` 2dd49c88 in `C:/consonance-scratch/b-d812-begin`, holds D893, D895 and D899's join; `handback/p-d902-whole-B_2026-12-26.md`.
- OWED: the sheet of ten, before beside now, his corner among them. Before: `C:/consonance-scratch/b-d902-out/old`; now: `last` (same names); `sheet.sh <out.jpg> <cols> <files>`. Look first at `moon` (the plant's joint, his corner at 06:01): `rest.sh` was queued for it at the hand-on; `moon.txt` says whether it ran, else run the last line of `old.sh`.
- NOT seen in a picture: the plant's joint (39bda609), the farm without its ten rows (2dd49c88).
- To turn: tar too old or new at a yard, `outside`'s ranks in `roadside/ring/ranks.js`; a lamp's glow near the eye, `CLOSE` in `roadside/glow.js`; the plant's joint, `APPROACH` in `areas/nuclear/layout.js`; panels by a road, `ENTRY` in `areas/solarfarm/layout.js`.
- Flicker in a film: `node C:/consonance-scratch/b-d902-out/flick.cjs <frames folder>`; it counts moving edges too.
- Mine to clear after the sheet: `b-d902-out` (1.2 GB).

**D893 light: GREEN, inside D902.** `b-d893-light` 3bf8201d in `C:/consonance-scratch/b-d812-begin`, on `b-d886-paint`; `handback/p-d893-light-B_2026-12-26.md`. What to turn if he speaks:
- The town colder or dimmer than it was: `REACH`, `WRAP` in `roadside/street.js`, `COLOUR` in `roadside/glow.js`. A lamp's arm: `OWN` in `roadside/skins.js`.
- Sand near a joint: `MET` in `roadside/ring/ranks.js`. How far a mouth reaches: `overOf` in `hub/roads_joins.js`. A crossing's place: `between` in `areas/town_streets/street.js`.
- Not seen: his corner at 06:01, for the moon's hard shadows (`b-d893-out/moon.json`, `one.sh`).
- A look in seconds: `b-d893-out/st.sh <list> <out> <lights>`, a world that stays open; end it after.
- The stations' floors against the sand are two materials, not a cut in the light: leave them.
**NEXT: nothing in hand; wait for an order.**

**D886 paint: `b-d886-paint`**, in the tree `b-d799-hall`; `handback/p-d886-paint-B_2026-12-26.md`. To turn: `DOUBLE`, `EITHER`, `SOLID` in `roadside/onward.js`; the line across, `BAR` in `ring/ranks.js`. When done: `b-d799-hall` back to `b-d860-pops`.


**D884 seat: the south road from the driver's seat.** `b-d884-seat` in `C:/consonance-scratch/b-d812-begin`, on `b-d875-south` (that one is INSTALLED, main a2ce8f1f); `handback/p-d884-seat-B_2026-12-26.md`. What to turn if he speaks:
- A corner where it meets another road too tight or too wide: `sharp`, `wide` of its row in `hub/roads_meets.js` (the rock leaves little more room). Too much or too little sand on this road: `sand` in `outside/rimsouth_line.js`; before a bridge `SWEPT` in `roadside/ring/ranks.js`.
- The bend at a bridge: `STRAIGHT` in `rimsouth_line.js`. Its rock beside the tar looks melted, or still like a saw: `ROUND` in `tools/land/teeth.cjs`, then a bake (5 min). The same saw stands on the rim loop's north half (teeth to 19 m by `hub-ground.test.js`): `rock.worn` on its rows would do it, not asked for.
- Pictures along a road: `b-d884-out/eyes.mjs`, `q.sh <list> <lights>`, `tile.sh`.
**NEXT: nothing in hand; wait for an order.**

**D875 south rim road: INSTALLED 04:43.** `b-d875-south` in `C:/consonance-scratch/b-d812-begin`, holds `b-d867-land` and `c-d871-steel`; `handback/p-d875-south-B_2026-12-26.md`. What to turn if he speaks:
- The line: `RIM` in `outside/rimsouth_line.js`, then a bake (`tools/hub-land.cjs`, 6 min). How deep a bore is, or a cut instead: `ENDS`, `TUNNEL` in `areas/rim_bridges/bore.js`. The tar on the bridges: `KEPT`, `SAND` in `deck.js`. The bore's lip: `drawRoom` in `outside/landdraw.js`.
- One queue slot for bake and pictures: `b-d875-out/queue.sh` (`nobake <views> <lights>` for pictures alone).

**D846 shadows: GREEN, handed on, not joined.** `b-d846-shadows` b8018576; hand-back and three films: `handback/p-d846-shadows-B_2026-12-25.md`. To turn: how long a shadow creeps, `RAMP` in `outside/landdraw.js`; when a place's picture is taken, `due` in `kit/shadow.js`; the building's, `keep` in `hub/sun.js`.
**D848 pool: GREEN, handed on, not joined.** `b-d848-pool` 2d4f041b; `handback/p-d848-pool-B_2026-12-25.md`. If he misses the shade on the spray: `sun` in `ring/jets.js`.
**D849 cdrive: GREEN, handed on, not joined; the list is read.** `b-d849-cdrive` in `b-d799-hall-rec`, D841 inside; `handback/p-d849-cdrive-B_2026-12-25.md`.
**D852 page: GREEN, handed on, not joined.** `b-d852-page` ef3aebf4; `handback/p-d852-page-B_2026-12-25.md`. The land and the farms at rest (`rest.js`), 0.4 ms of the page; at 2560x1440 it shows only once the card is faster. Something in the land or the farms stands still that should move: the console names it; `AT_REST` in `rest.js`.
- Next there, no order yet: the 76 draws of places in the hub's view, 0.4 ms. Benches of mine: `C:/consonance-scratch/b-d852-out/pairs.sh <patch> <name>` times a patch in pairs of openings, `time.sh` one opening.
**D860 pops: GREEN, handed on, not joined.** `b-d860-pops` 164c2c1e; `handback/p-d860-pops-B_2026-12-25.md`. To turn: the boulders, `both` in `hub/garden_wild.js`; the crop rows too smooth or glittering, `kept` in `areas/farms/leaves.js`. Read when in: `C:/consonance-scratch/b-d860-out/in1` (`node pairs.js in1 noon x.jpg car,cars,inside`) and `look1`.
**D867 land: GREEN, handed on, not joined.** `b-d867-land` c7c072ae in `b-d812-begin`, Charlie's bridge 9 and Echo's lines inside; `handback/p-d867-land-B_2026-12-25.md`. To turn: tunnel or open cut, `TUNNEL` in `areas/rim_bridges/bore.js`; the rock round a foot, `stands` and `takes` in `tools/land/bridges.cjs`; after either, `node tools/hub-land.cjs` (some 4 min) and `hub-lake.cjs`. Next there, no order yet: the road beyond both bridges.
- Mine to clear: `C:/consonance-scratch/b-d860-out` (1.2 GB; keep `show.jpg`) once Echo has read it.
**D847 steer: GREEN, handed on, not joined.** `b-d847-steer` affd08e3; `handback/p-d847-steer-B_2026-12-25.md`. Classic, Modern and Active are out of the hub; D839 and its one opening of the game are withdrawn (his 13:55).
Gates green 14:1x; both folders are back on D846. His word on the installed build, without D846: the popping is much better, "still happens like 15-25% the orignal amount".

**D837 stops: GREEN, handed on, not joined.** `b-d837-stops` in `b-d799-hall`; `handback/p-d837-stops-B_2026-12-25.md`; sheet `C:/consonance-scratch/b-d837-out/clips.jpg`. What to turn if he speaks:
- The shade's posts: every third line, `k += 3` in `drift_paddock/index.js`. The drive-in's sign: `board` in `cinema/index.js`.
- A thing beside the drift track hangs or is missing: `seated` in `drift/where.js`. A lamp at the Needle: `lampsOf` in `circuit_needle/lamps.js`. After a new land bake look at both.
- Not judged by night: one drift mast and two Needle lamps shine from a new place.

**HANDED ON, 11:15, not joined:** depth D830 `b-d830-depth` d173d5e5 (in `b-d812-begin`); engines D827 `b-d827-engines` 1c3996c2 (in `b-d804-music`). His ear and eye have judged neither.
- **Owed: the hub's frame time before and after the depth,** when the chair rings (Echo first). Bench `world/frame-times`, before = `r-d799-t180` 4f5fa73a.
- If he says the reactors still shimmer after the build: what is left is palms and pylons thinner than a dot, not depth and hardly the sheet of shade; softer edges or fewer of them from afar. Not begun.
- What to turn for the sounds: `p-d827-engines-B`, "What to turn if he speaks". Page: `C:/consonance-scratch/b-d827-out/index.html`.
- My run scripts put the time limit INSIDE the slot (`b-d830-out/shot2.sh`, `eye2.sh`, `look2.sh`, `voices.sh`); outside it, waiting for a slot kills the run.

**Everything below was written on L at 05:00; the first order in it, own environments in the real app, has still not run.**

**FIRST ON D, in this order (chair, 12-25 06:03). Own environments, `b-l406-own-environments` 623a508f; nothing new before 1 has run:**
1. **The real app:** its file window, Add environment, Add object, Rename, Remove, then close it and open it again: do the environment, its objects and a saved track come back? `environment_add` and `environment_write` (`src-tauri/src/environments.rs`) have never run in it and have no test of their own.
2. **Size:** a third handle on the ring. `size` is in the data, and `placed` in `app/core/objects.js` and the ground's sums reckon with it already.
3. **A `.blend` picked as it is.** His: "most creators prob use blender". `src-tauri/src/blender.rs` finds Blender and runs it with no window; run it with the file's scripts off, and export with Apply Modifiers on, so that mirror and array come along (that they are left out otherwise I have not tried). What comes out goes through `environmentfile.js` like any other. No Blender here: say so, and how to export.
4. **Changing an environment changes it for every track drawn there.** Say it on the screen at that moment, with how many tracks (`tracksIn`), not only afterwards.
5. **Bench:** `steps` (the ground in its level steps) into the picture job of `world/land-from-above`; it is `rimsouth/steps.cjs` in L's scratch.
Every `C:/consonance-scratch` path below is on L only.

**Meetings of roads, `b-l406-meet1` 080ebd17: eight built, not joined, he has not judged them** (15, 19, R, C, H, 1, 9, 6; `handback/p-l406-meet1-B_2026-12-25.md`). FIRST THERE: 6 from the seat, its fan is too hard to see and its dust begins with a straight cut. The list with the other batches: `loop/meetings_list_2026-12-25.md`. What to turn if he speaks:
- A corner too wide or too tight: `sharp`, `wide`, `ease` of its row in `hub/roads_meets.js`. The wedge between two roads looks like a lane, or too broken: `PALE` in `hub/roads_splits.js`. The dirt fan too big, or too much dust on the tar: `wide`, `tail`, `SPILL` in `hub/roads_dirt.js`.
- 9 has its elbow again: `ROUND` in `roads_splits.js`.
- He misses the old way to the farm: the first points of 'to the solar farm' in `outside/network.js`.

**Own environments and Objects: built, not joined, he has not judged them.** `b-l406-own-environments` 623a508f. Hand-backs: `p-l406-own-environments-B`, `p-l406-pieces-B` (2026-12-25). What to turn if he speaks:
- The light or the sky over a brought in scene: `app/preview/ownworld.js` skyPicture, the sun's 3.4, environmentIntensity 0.42. The plain ground's colour: `flat` there.
- How a thing is taken hold of, or from what width it counts as ground: `app/core/objects.js` thingAt, LAND. Its words and buttons: `draw` there.
- What a file may be: `app/core/environmentfile.js`, the limits at its head.
**The rim road's south: a line, nothing dug,** waits for his yes on places 3, 6, 9, 10. Newest: `b-l406-rimcross` 8c5e7ae7 (both bridges straight, `p-l406-crossings-B`), over `b-l406-rimsouth` 0870e65e. **The square junction** waits for his eyes: ccd9918a.
**Before a browser:** `sh C:/consonance-scratch/b-l406-out/browser.sh "<what>" <program>`: it stops by itself while the hold stands or his app or game is open.

**L406 environments: handed back.** `b-l406-environments` 36303945, must land with E's line in `app/preview/index.js` (`worldHere`). The rows: `app/core/environments.js`. The desert is on only where `%APPDATA%/com.solariz3d.t180-track-builder/environments.json` holds `["desert"]`, no byte-order mark. If he does not see the list: that file first. The first view from high up is E's. The junction table is C's now, my lines in `C:/consonance-scratch/b-l406-out/meetings/lines_B.md`.

**L406 square: one junction built whole, waits for his eyes.** Code `b-l406-square` (in `b-l406-west`, its baked land uncommitted there); page `C:/consonance-scratch/b-l406-out/square/index.html`; hand-back `handback/p-l406-square-B_2026-12-25.md`, row 6 is what the next 36 need. All in `hub/roads_square.js`: corner `r` in SQUARES, WIDER and OPENS the flare, STOP and DASHES the paint, SWEPT how far the sand is kept off. Pictures: `b-l406-out/sq_eyes.sh <checkout> <out>`, with CONSONANCE_PUPPETEER set.
**The sound page's list:** `b-l406-soundpage` 5703d1e0, for D.

**L411 starts: each car its own start.** Code `b-l406-starts`, its words `b-l406-words` ea0a9fa8 (Rust, one clause). Hand-back: `handback/p-l406-starts-B_2026-12-25.md`. His ear has not judged it: `C:/consonance-scratch/b-l406-out/starts/index.html`. All of it stands in `app/home/world/sound/start.js`. What to turn if he speaks:
- One start too long or too short: `turn`, `row`, `wind`, `apart`, `climb`, `gap` in `planOf`. The knock too loud: `pop` there. A squeeze too soft: `depth`.
- A car takes the wrong kind: `saysOf`; `told` in the voice says where each number came from.
- To hear any change: `bash C:/consonance-scratch/b-l406-out/voices.sh <out> --checkouts <old>,<new> --labels Old,New` (the bench `world/car-voices`).
- `data.acd` is encrypted and stays shut, by the app and by a helper (chair, 12-25 01:59).

**L410 west: handed on.** The road along the west rim, 13.0 km, from the end of the west climb to the gooseneck. Code `b-l406-west`; C joins and bakes it with the other roads. Hand-back: `handback/p-l406-west-B_2026-12-25.md`. Everything of it stands in one file, `outside/westhigh_line.js`: UP, RIM, DOWN are its places, then what the rock does.
**To try a change in seconds:** `C:/consonance-scratch/b-l406-out/west/go.sh a c3` (figures and pictures), `seat.sh <name> <metres>` (the driver's seat). The bench does the work: `rock` and `settle` in `world/land-from-above`, on `b-l406-rec`.
**If he says the way down is not his line:** it winds round the canyon because 350 m of height want 4 km of road; he drew 1.
**If he says the wall behind the three bends is too big or too even:** the poly at y 317 (its ledge) and `lays` in the same file.
**If he says the rock beside the tar looks cheap:** in the bowl it was my ground standing over the road, mended in `tools/land/laid.cjs`. In real rock it is `face` in the road's `rock` (height, how much it varies, how much the ledge jumps, how steep); a pale strap is left at 9900 m.
**If a car gets out of the map in the west:** LEDGE and KNOBS there, the third row of LINES in `tools/land/hogback.cjs`. Flood the BAKED land, never only the trial: the grid blurs a step.

**L406 heard: GREEN, handed on.** The new cars' packed banks play again (`b-l406-heard` 4839cf0a). His ear has not judged it: `C:/consonance-scratch/b-l406-out/heard/index.html`.

**D812, D804, D799, D802: in main 29eb311e, installed.** What to turn if he speaks:
- The road starts in the ground: `app/core/worldground.js` LIFT, SIDE, LEAN. He loses the road after the click: `hold` in `app/core/panel.js`.
- The music is a filter, or too much hall: `sound/speakers.js` HALL (3); the dip under the revs: `dip` there; too quiet at first: controller.js DEFAULTS.music.
- The Hall is too dark or too bright: `areas/drift_hall/index.js`, `back` by day, the 1.5 and 2.2 at the lamps; its shape is `solid` in `shape.js`.
**The first Assetto test:** `research/assetto_big_maps_and_baked_light_2026-12-24.md`.
**The Ring's light:** waits for his yes. On D the pair (`b-d795-out/pair/pair.jpg`); owed before it installs: the marble's veins run across the cars' paint. After each change for the day, look at the night: it is his pick and stays.

**Read the hold before EVERY command, a git commit too.** The check goes first in the same command. While it stands, Read, Edit and Write only.
