# O's carry at the step's hand-on (2026-12-23, 14:08): two pieces still open, both mine

**Order (chair, 13:49):** step (handed on now), then net (D767), then opening (D765). `hub/sun.js` is B's; `upload` and `wear` in `world.js` A's; `themes/og.js`, `areas/index.js` C's; `outside/desert.js` P's; `areas/links.js` E's.

## Opening (D765), packet `loop/packet_d765_opening_2026-12-23.md`
Worktree `C:/consonance-scratch/o-d765-opening` (+ `-rec`, my read is committed there). The biggest cause is OUT and committed: `hub/noise.js`, used by eleven `hub/*.js`.
- **Cause, traced:** the browser's own compiler (CompileShaderDXC), not the driver. Second opening before: 355 compiled again though all texts are the same, 99.6 s summed, 10 shaders 44 %, 30 shaders 76 %. The slow ones call the noise 14 to 18 times, eight hashes each.
- **After:** first opening 492 compiled, 36.3 s summed, whole 17.4 s against 33.6 (first opening before). Machine shared, 8 processors: not figures to quote.
- **Same picture, checked on the card:** `same_noise.js`, 3 x 65,536 points, 0 differ. Five of the hub's own texts alone: 11.7 s to 1.2 s (`noisebench.js`).
- **Still to do:** (1) `app/test/hub-opening.test.js`, red on the base: no hub surface takes three's unrolled noise. (2) `bench.js use map-stills --same` against `C:/consonance-scratch/o-d765-base`. (3) Seconds, first and second opening, before and after in turn, alone: `why.js <checkout> <label> 2` under `heavy-run.js --run --exclusive`. (4) What a frame costs with the loop: `pace.js` in the step's evidence, before and after. **If the loop costs frames, that is the trap.** (5) Touched tests: hub-roof, hub-shell, hub-garden, hub-wild, hub-light. (6) Hand-back, map line, hand_on.
- **Next by size, not started:** the sky (`renderPipeline_Background`, from `hub/sun.js`, B's), the land and the wild plants (`outside/*.js`, P's) still call three's noise: the same one-line import would do it. `mx_noise_float` is imported in `outside/desert.js, landdraw.js, landskin.js`, `themes/reflection.js, turbine.js`, `hub/sun.js`. Then: two waves, room capture 193 pipelines and `compile` 185, 34 surfaces in both. Why the second opening compiles again: not found; texts are the same, so it is the store.

## Net (D767), packet `loop/packet_d767_net_2026-12-23.md`, common page `loop/common_d767_2026-12-23.md`
Worktree `C:/consonance-scratch/o-d767-net` at dcef8a3 (+ `-rec`); plan and tools in `C:/consonance-scratch/o-d767-out/`. `network.js` and 11 tests, all pass, each with its planted fault.
- **Waits for:** C's taller land. `c-d767-out/land_work1.bin` (14:05) is a first uneven one; its reader is C's (step 0.01), never today's `land.js`. And P's answer: the points where the water and the road leave the power station's floor (OUTLET and DAM_ROAD in `network.js`).
- **Then:** `bash o-d767-out/go.sh <C's land.js> <C's land.bin>` (tests, and every line over the land); `node o-d767-out/sweep.mjs <land.js> <bin>` for the mountain road (on today's rock best 36 m mean, 101 most, at bearing -157, shift 100, v0 -220; now in the file 40 and 141); put the winner into MESA and the lookout; the levels of FALL and of FLATS; `dump.mjs` then `draw.mjs` for the pictures `map_near.png`, `map_all.png`, and LOOK: the canal and the twin bridges were seen there and in no test.
- **To put to him, chosen by me:** street bridge at bearing about -86; river roads 49 to 75 m off the water; river 15 to 39 m wide; two circles of 41 m and 20 m; motel at bearing 118, drive-in at -143 inside the rim road.
- C's cutting tool: the track to the dwellings is 12 % on today's ground; asked C for 9 %.

## The machine
Before anything: `heavy-run.js --status`; a standing hold means nothing, light runs too. `nohub.sh <command>` refuses while his hub or game is open. Browser runs need `CONSONANCE_PUPPETEER` set in the command.
