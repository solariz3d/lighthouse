# E's carry (L416 pass handed on, 2026-12-30)
- **THE CAR IS NOT 2 x 3 M.** The driver takes its size from colliders.ini, which is the underside only. Bodies touched at 2.4 to 3.5 m between the middles, 2.9 when level: reckon about 2.9 x 5. Every "there is room for two" was a metre too kind, in every version. FIRST thing next: the real size (t180_see.lua halfWidth/halfLength, BODY and SPACE_M in t180_choose.lua), then the outside races again, then the game.
- **Then take the scared braking out, not before.** `e-l416-pass-next` dbf1735 has the mend (a pass is given up only for a touch within one second). With the wrong size it put a car off the road and two more after it (E-42, lap 2, 8.2 to 8.35 km: the road narrows, the passer slides over while still beside the other).
- **Then his late cut:** ride the line of the one ahead, close, out of the lane at the last second, shut the door after. A trial chooser is made and never driven: `C:/consonance-scratch/e-l416-pass-out/choose_m17.lua` (CUT_S), car `cars/e_d416p_both_m17trial`.
- **Why nobody passed at first (four faults, in the order found):** it did not know it was quicker (learned its pace while held up); it braked by the other's tail, not by its own limits; it left the fast line with the other 26 m ahead; it gave a pass up for a touch far beyond the corner. Each was found by playing the real race back through the chooser: `_evidence/replay.js`. Do that first, before any change.
- **The outside races (`duel.js`) do not show what the game does.** They passed in every start while the game showed none. Use them only to count touches and to see that nothing got worse.
- **What a car gets of the speed it asks for:** 0.91 at 270 km/h, 0.97 at 540, the same for eight drivers (`GETS`). A property of this car; measure again with the real engine.
- **Beside the line costs 3 to 8 % here,** a stronger driver has 2.5 to 5. So a pass is won on the brakes or not at all. A car fits above the line on 9 % of the banked road, below on 85 %.
- **Read EVERY car before saying "nobody lifted".** I looked at the front one only and told him wrong; `lib-s125/flinch.js <run>` counts both.
- **One mend, then the four-car race.** The pair did not show the crash; four cars did, at once.
- **Lone laps come from one run:** Alpha's A-10 holds four drivers alone; match `line=` to it and no lone run is needed.
- **The third line:** the test is the same meeting, one sees against both see, with a repeat (`_evidence/meet.js`). The repeat is what is missing.
- Film clock: the film begins 9 s after the record (`C:/consonance-scratch/e-l416-pass-out/film.sh`).

# E's carry (L416 race handed on, 2026-12-30)
- **The first race car is whole: T-180 driver `e-l416-race` 586b680.** Two that see each other race from the grid: six passes in three laps, no touch, every landing held. It is the "before" of the new passing (`loop/packet_l416_pass_2026-12-30.md`, my next piece).
- **Whether a third line came: cannot tell, and why.** A car that sees changes its own way from lap to lap by as much as race 3 differs from race 2. To tell, a race must differ from itself by less, or be run many times. Do not run more of the same.
- **Choose a second start by whether they will meet.** I swapped the two places on the grid: the one quick on the first half then runs away and is caught only at the line. No pass in three laps. Look with `gap.js` at the first race of a start before the rest is laid.
- **Two paces by halves make them meet again and again; one flat number gives one pass and then nothing.** But he saw it as rubber band (03:39). It goes out with the new car.
- **The passes are a step aside:** `_evidence/how.txt`: in five of six one lane over (3.5 to 5.6 m), once 9.7 m.
- **The first 200 m of lap 1 are the grid.** Leave out 500 m in every run, or another place on the grid reads as another way.
- **The bench's sheet names the wrong car** where a meeting holds several passes: `_evidence/paths.js` puts it right; told to Charlie.
- **A check's stand-in for the choice has only `step`:** ask for `rest` before calling it.
- **The ffmpeg that runs during a race is the queue's camera.** Never end one without reading its command line.
- **Making the three- and four-car build and the second track's took minutes:** `C:/consonance-scratch/e-l416-race-out` (`four.txt`, `rooms/`, `lay.js`, `after.sh`). Skins: the base there has three; the older cars have one, and two cars alike cannot be told apart in a film.

# E's carry (L416 game handed on, 2026-12-30)
- **The game's queue on L:** `C:/consonance-scratch/l416-game`: orders in `queue/`, answers in `runs/`, `work/queue.log` says all. It runs from its own copy `runner/` (a git worktree): change the code in `C:/consonance-scratch/e-l416`, commit, then `git -C runner checkout --detach <sha>`. The app and `place286.js` are taken at each run; `queue987.js` only at a start: `touch work/STOP`, wait for "STOP found", `mv work/STOP work/STOP.off`, `work/start.ps1`. Until 6:50.
- **After a restart of the machine:** `work/CURRENT.txt`, then `place286.js restore <that>`; must print SAME twice. The queue refuses to start until then and gives the command.
- **Read first in a run:** `node harness/tools/pairs.js <run>/rec --profile <csv>`: the start, every meeting, laps, touches. Then `freezes` in done.json.
- **Today's driver on L is the desktop's:** 108.1, 100.7, 100.2 s. Rows 5575 to 5700: a knock whose cost differs by chance, 4.8 to 6.0 s for that stretch. Do not read a second of lap time as a result.
- **Two equal blind cars never meet from the pits** (5 to 8 s apart). From the grid they do: in lap 2 nose to tail at 300 km/h. The "before" film: `film/two_blind_from_the_grid.mp4`.
- **The grid:** `"start": "grid"`, skins by chance with a seed. The lights are `sim.isSessionStarted`, about 11 s in. His empty car ROLLS on a grid without input; the app holds it now (events `held`, `set_back`).
- **The patch asks "Did Assetto Corsa just crash?"** when a game starts under half a minute after one of ours, and waits for a click. Its switch is off during a run (`cfg/extension/general.ini`, put back).
- **Second track laid, not run:** order `E-4-second-track-grid`, on hold; "never before the races". Take `"hold": true` out when they are done. Its line is in `C:/consonance-scratch/e-l416-lines/out`, made by `roadline.js`; the road reader is not in the builder's main any more: `git show d26ef854:tools/read_track.cjs`.
- **No tests at "check it":** a hook refuses them; `BUG="<what was seen>"` for a fault met.

# E's carry (D990 whole handed on, 2026-12-29)
- **The whole map in the game, today / our own script / the patch's streaming:** hub 10.24 / 4.47 / 5.29 GB of the card; most at any stop 10.40 / 4.74 / 7.50. Canyon 266 / 259 / 555 frames. Ours is the only one under 5 while driving.
- **Ours has wrong paint in small things** (hub's light strips brown, floor circles gone, shade roofs at nuclear, holes in a shadow), from its first run, on today's map too. Alpha mends it: `packet_d990_paint`. Nothing goes into his map before that is seen.
- **Look for wrong paint, not only for holes.** Crop the full-size pictures, three side by side; a shrunken pair hid it from three of us, twice.
- **A cure that is twice as quick: look at its picture first.** `model` was 503 frames because the land was not drawn.
- **A setting tried inside one opening can stay behind** (`back` changed the shared paint): put the one that changes paint LAST, or give it its own opening.
- **What is in his game is `G:/t180-land-trial/t180b_land_a`** (same bytes): 3,711 MB packed. `b-d989/map` is an OLDER build with shared pictures.
- **Lay a trial:** `_evidence/lay.sh`, `swift.sh`, `pack.sh` (pack it as his is, or loading times are not comparable); lists `visit.mjs`, `lists.mjs`; two halves in one sitting, 28 minutes for 8 openings.
- **Git Bash turns `/E` into a drive path** (robocopy copied nothing, and a pipe to tail gave exit 0): `cp -r`, and `set -o pipefail`. `python` here is only the shop's stand-in: use node.
- **Wants a second look:** the fall from far-off into the canyon differs at its last place in all three maps, today's too.
- **Trial worlds on G:** `t180b_new` (Charlie's map), `t180b_new_swift` (ours), `t180b_new_patch`; `t180b_new_script`, `t180b_e2_all`, `t180b_e3_seat` may go.
