# E's carry (L415 stream handed on, 2026-12-29)
- **The patch streams a file only where it wrote a cache for it:** `cache/kn5_streaming/<track>/kn5_<file>.bin`, at the FIRST opening. Look there before believing any figure. Four worlds said "land streamed"; no land cache existed, it was simply always loaded.
- **What bars the land:** a settings section that names its meshes (our `MESHES = LAND_?`), most likely. With that gone still no cache in one world; suspects left: the same wish by material, a second streaming section, a minus in the names. First trial: one opening, one stop, a minute (`_evidence/whyland.js` lays such worlds).
- **It works for the walls:** `roadside_land.kn5` 0.47 to 0.55 GB less, same look near by, no slower.
- **Streamed whole, far versions go missing past about 1 km.** So only near pieces (Charlie's `world-stream.cjs --reach 800`), and `roads.kn5` left out: with its near pieces streamed the road is missing just after a leap and in the far view.
- **Likely why (inferred):** the game stretches written distances by the field of view, the streaming does not: between the two nothing is drawn. Buildings first to look at.
- **The whole game: about 7 GB with both cures as they stand, about 6 with the land coming and going.** Not 5. The whole map with both is laid by one command, never opened.
- **Leaps:** all stands within 0.2 s; bench stop `jump` (Alpha's).
- **PSNR does not see thin things missing** (46 dB with the far walls gone). Look at the pair.
- **Bench fault:** EPERM renaming `state.json` at the end of a visit: the guard puts all back; `--put-back yes` closes it; the visit's memory figures are lost.

# E's carry (L414 near handed on, 2026-12-29)
- **The map's script keeps only near squares:** T-180 `e-l414-paint` de996f56, `src/export/script/shapes.lua`. The script's part on the card: 4.11 GB before, 1.72 to 2.06 after (1.04 is the game); claimed 12.0, now 3.2 to 4.3. Looks the same, as fast. A written world needs that ONE file (laid ready: `_evidence/shapes.lua`).
- **What the game gives back (tried):** a mesh a script makes: all of it. **A buffer a script makes: never,** not by cleaning, not by emptying, not when given to a mesh. So: few buffers, used again, `createMesh(..., false, false)`. Emptying a buffer after `createMeshAsync` took it crashed the game.
- **`loadKN5` keeps the file for good;** dispose gives nothing back.
- **The patch's own streaming holds** (first opening writes its cache, works from the second): the Well 1.72 > 2.18 > 1.83 > 2.28 GB. That is the way for the files' 5.2 GB. **First: `roadside_land.kn5`, the cut rock walls, 520 MB, the heaviest single thing; his own guess, 05:01.** Not tried: holes after a jump, all files at once, frames.
- **Owed:** the desktop's visit of three worlds (`_evidence/desktop.js`), never without his word.
- **Bench `in-assetto`:** the camera now stands still 2.5 s after a stop while memory is read; before, the figure was the next stop's.
- **To play a track's script without the game:** `test/export_shapes_played.test.js` with `T180_WASMOON=C:/consonance-scratch/lua/node_modules/wasmoon`; skipped without it.

# E's carry (L414 weigh handed on, 2026-12-29)
- **The map on the card: about 12 GB with the game** (11.8 at least, by parts on L; D 12.7 reckoned). Game alone 1.04. What is only hit: nothing on the card, 4 GB of ordinary memory.
- **3.0 GB stand in no file:** `shapes.lua` welds 8,755 meshes while loading. Weigh with `kn5-weight --needs 0,300`; it counts them.
- **A place on the roads needs 1.45 GB at most** of 8.2 drawn, 300 m to spare. Cure: keep only the near part; first the script's squares, then the files' pieces (the patch's streaming, block in `tools/world-ac.cjs`:210). Reckoned after: 4.2 GB.
- **First trial, not done:** does the game give memory back when a script lets a mesh go? Everything hangs on it.
- **"Claimed" holds the card's memory a second time.** Read the game's own share, never the whole card.
- **L cannot open the whole map** (tiny track 6.5 GB of its free memory, then the parts). The places half runs whole, 8 GB free: trials go there. The whole is D's.
- **Bench:** `in-assetto --least-free 2`; one opening a list, each waiting for room (`_evidence/inside2.sh`). `--documents` with the OneDrive path on L.
- **Parts are hard links to his map:** never write into their files; take the folders away after.
- Not run by me: the eight new tests of the two benches.

# E's carry (D989: the pink map, cause and mend, 2026-12-28)
- **Pictures shared through one kn5 are magenta with the Shaders Patch.** Every file carries its own. T-180 `e-d989-own-pictures` d1de2dff: `world-pictures.cjs --each` mends a written map, `world-make.cjs` writes `--apart`.
- **A night rule names the day's value too** (`VALUE_n_OFF = ORIGINAL`), or the patch takes nought. The windows', signs' and lamps' rules lack it still; not gone through.
- **The mended map:** `Z:/consonance/e-d989/t180b_world_own`; 32.4 GB for the game, 24 s to load. Rough frames, one pass: hub 281, hub drive 213.
- **VISIT STILL OWED**, never without his word: old beside new, looks, effects, Full. Both lists name pink maps; what to change stands in `p-d989-visit-read-E_2026-12-28.md`, "What the owed visit needs now".
- **Before it:** why the game is not in front and gives 0.00 ms for processor and card; and whether the patch takes settings up live (still never tried).
- **Bench:** a short list of two parts opens, looks and puts back in 4 minutes. Look at the FIRST picture as it is taken: `apps/lua/t180_visit/out` in the game's folder.

# Before: (D989 minute handed on, 2026-12-28)
- **Hub branch `e-d989-hub` a1af9bd6:** the opens piece, and pictures the browser decoded sent in bands (`upload.js`). The shared allowance (`room.js`) is OUT; it stands whole in 7a7c474a.
- **Do not build it again as it was:** first 30 s 85 of 100 kept against 67, but 10 places at 45 s against 18 or more, and for the same work about as many late frames. The first 17 s hold some 5 s of work on the page's thread; only less work, or work off that thread, helps. First look: the single steps of 12 to 28 ms while solartower, nuclear, protos, garden are made; not named yet.
- **The 50 to 80 ms stop is in the cars' picture sender** (`world.js`:506, "sent"), never the power lines; comes and goes; cause not known. Lead: the page waits for the card's own thread.
- **The held layers stay:** 2.3 ms held, 2.85 whole, some 0.65 GB.
- **Bench:** `frame-times --holds yes --holds-screen 2.77 --holds-again 3 --checkouts old,new`, 75 s an opening. "Again" and "empty folder" openings are never compared with each other. Count places beside frames, always.
- **Runs:** a "check it" piece gets two, one more for a named fault; a timing (`--run --exclusive --timing`) goes by the chair's yes.

# E's carry (D989 opens handed on, 2026-12-28)
- **Hub branch `e-d989-hub` 688c0748**, base fb1b9457. A hub whose browser has no graphics card starts itself again (`store.rs` `open_again`, `app/home/card.js`), twice at most, the second time with the drawing in its own process; then a message and a button.
- **The cause:** drawing inside the browser (`--in-process-gpu`, for the large shader store); its page drawing fails to resize (`ResizeBuffers failed`), the card is lost for that whole browser. A reload, a second page, a new page process: all refused. 7 of 54 openings; 0 of 12 with its own process.
- **Do not use `--disable-skia-graphite`:** 18 of 18 came up, but the browser then says webgpu `enabled_readback`, each frame through main memory.
- **Not run on a build:** 688c0748's one line (the intro off the message), and the dozen: 1 of 12, the bench fell over at its own folder.
- **Bench:** `built-app --starts 12 --stores large,small --until card|world --lose yes`, `--args` for the browser's switches.
- **Still open from D988:** the first minute even at 2.77 ms; next idea one allowance a frame for all, by what the drawing left. Openings of the same code differ by 15 frames in 100: never tell frame shares from one pair.
- **Timings stand in heavy-run's own line**, never in a loop of my own. A check-it piece has two runs: count the build as one before spending them on the cause. `cargo` is not on Git Bash's path: `~/.cargo/bin`.

# E's carry (D988 even handed on, 2026-12-28)
- **Hub branch `e-d988-hub` 11c05068** (`lib-chrome` stands on it: never rewrite it). Cars' covered pictures stay in the file (500 MB), small skin pictures in the worker, a car keeps its reflection (`shaderKey`).
- **Not reached: the first minute even at 2.77 ms.** Left: the drawing's lists made anew (`replay.js`, `held.js`), memory cleared, slices of 0.6 to 1.5 ms that stack. Next idea: one allowance a frame for all, by what the drawing left.
- **Openings differ by themselves:** the old code kept 53 and 68 of 100 frames. One pair proves memory and reflections, never frame shares. The 56 to 66 ms stops of the count came in none of the next openings; cause not known.
- **A timing stands in heavy-run's own line** (`--run --exclusive --timing`), all its openings in one turn. Never a loop that waits for no slot held: that moment does not come.
- **Bench:** `frame-times --holds yes --holds-turn 3` for reflections; `--quiet no --rate paced` for a rough look while his hub is open.
