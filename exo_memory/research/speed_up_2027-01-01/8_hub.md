# 8. The hub: lighter, no hitches while it loads, and one description for hub and Assetto map

Research page, D, 2027-01-01. Code read at T-180 main `12d8c2d9`. Nothing was built, opened or timed but two small sums in node.
Marks: CHECKED = I opened the file, source or record, or ran the sum. INFERRED = my reasoning. GUESS = nobody has tried it. Paths without a start: `app/home/world/` in T-180; `handback/`, `loop/`, `research/` in `exo_memory`.

## 1. The answer
1. **The hitches left are not the ones on our list.** The hub now keeps every eye within 170 m of itself, so most close versions can never load, the breaker's yard's among them; what remains is the page working out far places at each opening (about 5 s of late work in 17 s), memory clean-ups, and the sending of car pictures, whose cause is unknown.
2. **Memory: about 0.5 GB can go with nothing to see,** and the largest new piece is a few words of code: two of the picture's layers hold two numbers a dot in room for four (some 170 MB on the card). Under 4 GB for the whole browser is out of reach until somebody knows what 2.6 GB of it are; one short probe tells.
3. **Hub and map already share their shapes.** Only colours and the land's paint are written twice. The paint's copy is held by a test for its base colour, so joining it saves future work, not today's.

## 2. What we already had
- `research/webgpu_loading_without_stops_2026-12-23.md` (shader store, uploads, order of tries), `research/hub_like_butter_2026-12-24.md` (bars).
- `handback/p-d988-count-E_2026-12-28.md`, `p-d988-letgo-A`, `p-d989-memory-A`: what holds the memory. `p-d988-even-E`, `p-d989-minute-E`: the first minute. `p-d975-grandstand-B_2026-12-27.md`: the grandstand's stop.
- `handback/p-d989-landing-R_2026-12-28.md`: at its most, 8.16 GB private and 4.32 GB on the card.
- `loop/rule_hub_goes_into_assetto_2026-12-27.md`.

### Already done; do not do again
- Shader store of 128 MB, on disk and in memory (`src-tauri/src/store.rs:37`). The December page's tries 3 and 4 are overtaken.
- Pictures sent in bands of 2 MB (`upload.js`). Small buffers share pages (`cardpool.js`). Page copies let go (`letgo.js`).
- One shared allowance a frame for the loader: built, timed, taken out. It put work off and places came later (`p-d989-minute-E`, 2 and 3).
- Letting the two held pictures (675 MB) go: weighed, keep them. Without them a resting frame misses 2.77 ms (same page, 6).

## 3. New, checked

### Three rows of `loop/OWED.md` are out of date
| row | what the code says now |
|---|---|
| 108, "does every place come in?", 17 of 53 | By design it does not. `areas/shows.json` names **26 places for the hub and 3 more for the roof** and no idle shot needs another. Ask for 26, not 53. |
| 111, steps of 50 to 150 ms as a close version comes in (the breakers) | The eye stays within 170 m of the line from the hub to the round place, 60 m high (`areas/byhub.js`, `noclip.js:38`). I ran `closeFor` for the places in `areas/plan.js`: the yard is never nearer than 3,187 m and its close version shows at 420. **Of those places only `round_terraces`, `round_vaults` and `town_streets` can still bring one.** |
| 110, the grandstand's 62 ms | Traced and mended in D975 (a far city made in one go, then a memory clean-up); the mend is on main. The same page says the lines, the protos and the solar tower use none of that code. |

Not worked out: the stops and green stores (`gaseast`, `gaswest`, `motel`, `store_*`), which have their rows elsewhere; they swap at 420 m. The builder no longer borrows the hub's world (`p-d988-letgo-A`, 5).

### What the remaining hitches are made of
- **Places worked out anew at every opening.** The first 17 s hold about 1,850 lost steps, some 5 s of page work; "only less work, or work off that thread" will help (`p-d989-minute-E`, 7). The longest steps fell while the solar tower, cave, nuclear and round_terraces were made.
- We have the tool for less work: `kept/tape.js` writes a place's sums to disk once and reads them back. **CHECKED: dam, cliffs, gooseneck, stops, stores, town, and what goes through `props/index.js` use it. Solar tower, nuclear, round, farms, solar farm, cave, lines and grandstand do not open one themselves.** They include the worst for pace: farms 17 % of frames in time, grandstand 40 % (`p-d988-count-E`).
- The loader takes near pieces off *after* `build()` has returned (`areas/index.js`, `make`: `thin(g)`). INFERRED: for 20-odd places near shapes are worked out at each opening and thrown away.
- **Memory clean-ups:** half of the frames over 25 ms (`p-d988-even-E`, 6). V8 starts one for memory *outside* its script heap too, under a reason of its own (`kExternalMemoryPressure` in [V8 heap.cc](https://raw.githubusercontent.com/v8/v8/main/src/heap/heap.cc)). So big arrays made and dropped cost frames even when script memory is small. Fewer arrays made is the cure, not a later clean-up.
- **"sent", 50 to 81 ms:** the car pictures' sender (`world.js:525`). It still came with bands. The lead (the page waits there for the card's thread) is unproven.

### What the memory is made of
From `p-d989-memory-A` and its ledger (`Z:/consonance/a-d989/count2/memory.txt`, 2560x1440): browser 7,616 MB, page 1,905, card's process 5,631, asked of the card 3,028.
- **The scene is drawn into four colour layers and a depth, 4 samples each, and that set exists three times** (one drawn, two held): 1,012 MB, a third of the card's total.
- Two of the layers, `metalrough` and `refl`, are written as two numbers (`scenepass.js:12-13`) and stored as four bytes (line 21). Their readers take only the first two (`themes/og.js:413-421`, `themes/mirror.js:611`).
- The [WebGPU specification](https://www.w3.org/TR/webgpu/) gives `rg8unorm` as drawable, mixable, multisampled and resolvable, at 2 bytes, with no extra feature. Three 0.187 knows the format (`RGFormat`). **Saving: 337.5 MB becomes 169, plus 14 on the single-sample copies.** At 4K it is 2.25 times that.
- Plain, unpacked car pictures: one 4096 x 4096 is 85 MB; packed it would be 21. `src/export/bc7.js` packs already.
- Shadow pictures carry a colour layer nobody reads: 52 MB (Alpha's own next pick).
- **The 2.6 GB between the card's process and what we asked for.** Dawn puts small resources into shared heaps and keeps emptied heaps in a pool ([allocator](https://raw.githubusercontent.com/google/dawn/main/src/dawn/native/d3d12/ResourceAllocatorManagerD3D12.cpp), [pool](https://raw.githubusercontent.com/google/dawn/main/src/dawn/native/PooledResourceMemoryAllocator.h)). How much of the 2.6 GB that is: not known.
- **Nobody has shown whether "private" counts the card's memory as well.** I found no Microsoft page that says so, only [a developer's report](https://forums.developer.nvidia.com/t/rtx-spark-on-windows-cuda-allocations-consume-system-commit-even-with-96-gib-dedicated-gpu-memory/386453) that Windows backs every card allocation with system commit (seen in search results, not opened). If it does, 3 of our 7.6 GB are counted twice against the bar.

### three.js and WebGPU today
- Ours: 0.187.0 with three patches (`app/vendor/three/PATCHES.md`). Newest: [r188, 21 December](https://github.com/mrdoob/three.js/releases). It has a rewritten `compileAsync` ([35359](https://github.com/mrdoob/three.js/pull/35359); no timings given), fewer pipeline look-ups (35944) and joined update ranges (35892).
- The gap our patch 1 fills is still open upstream: [36123](https://github.com/mrdoob/three.js/issues/36123), planned for r189, 84 pipelines left to the first frame in its author's app. **Nothing in r188 cures a stall named here. Stay on 0.187 now, look again at r189.**
- Chrome 146 brought [attachments that need no lasting memory](https://developer.chrome.com/blog/new-in-webgpu-146) (read in search results, page not opened). Not for us: our layers are copied into the held pictures, and the saving is for chips with tile memory (INFERRED for our card).

### Hub and map from one description
- **Shapes are one already.** `src/export/worldwhole.js` stands the hub's own world up in node with the hub's own builders.
- **Colours named inside a shader are copied by hand**, with patterns on names: `NAMED`, `worldwhole.js:44`. Many rows say "a guess, by its name" and cite line numbers that move.
- **The land's paint is two texts:** `outside/landskin.js` (shader) and `src/export/worldskin.js` `skinAt` (numbers).
- **Correction to the brief:** the copy is guarded. `test/export_worldskin.test.js` runs the shader's own text in plain numbers and asks for the same base colour within a millionth. Not held that way: the mask (which scan lies where) and the relief's shade. It has lagged once, when the sand got ripples (named in `handback/p-d979-walls-light-O_2026-12-27.md`).
- Could the writer just use that test's way? **No: 360 microseconds a place against 3.1** (my timing, 1,500 places). Eight pictures of 4096 a side are 134 million places: some 13 hours of processor time. The card would do it at once, and the shader already takes an `eye` of its own.

## 4. What to do, in order
1. **Two layers in half the room.** Files: `scenepass.js:21` (format RG for `metalrough` and `refl`). Small. Cures: some 180 MB on the card, a little less to write each frame. Same picture before and after: floor reflections, smoke (`themes/smoke.js:90` writes four numbers), glows, the held picture. **Wrong if** a reflection or the smoke's edge differs, or the card's ledger does not fall by 150 MB or more.
2. **One probe of the memory.** Files: none in T-180; a bench page that asks the card for 1 GB and reads the process's private and in-use memory before and after; then the hub once with `--enable-dawn-features=disable_resource_suballocation`, for the test only. Small. Decides whether the 4 GB bar means private or in use, and whether the 2.6 GB can be had. **Wrong if** private does not move with the 1 GB: then the 2.6 GB is ours to hunt.
3. **Tapes for the heavy far places.** Files: `areas/solartower`, `nuclear`, `round`, `farms`, `solarfarm`, `grandstand` (their `index.js` and `far.js`), pattern in `areas/cliffs/far.js:27`. Begin with one trace (`frame-times --trace yes`) that splits a place into working out, shaders and shadows. Where near shapes are made only to be thrown away, tell `build()` so by `few`. Medium, a place at a time. Cures: late frames in the first minute, from the second opening on. **Wrong if** the trace says shaders or shadows are most of a place, or the places do not stand sooner. The dam's lesson: never empty an array the tape still holds.
4. **The rest that costs nothing to see.** Files: `kit/shadow.js:100` (no colour layer, or one shared, 52 MB), the car pictures' reading (`world.js`, `parse-worker.js`: packed in the worker with `src/export/bc7.js` and kept on disk, some 64 MB for the largest), `areas/stops/parts.js:147` (77 MB in the page). Medium. **Wrong if** a packed skin shows blocks close to, or packing holds up its first showing.
5. **Each colour said once.** Files: the materials in `NAMED`'s rows, `src/export/worldwhole.js:44`. A material whose colour lives in its shader carries it as data where it is made; the writer reads that first and the table last. Medium, row by row, no new world needed until one is due. Speeds up: every later colour change, made once. **Wrong if** a world written after it differs in a colour nobody changed.
6. **The land painted by the hub's own shader.** Files: `outside/landskin.js` (also hand back the shares of sand, gravel, cliff, clay, and the bed distance as a setting), `tools/world-ac.cjs:55`, then `worldskin.js`. A hidden page draws each of the eight sheets by map place with a fixed eye, and the writer takes the pictures. Large. Not before the canyon walls (D1007) are done. `skinAt` stays at first: `worldlook`, `worldyard`, `worldroads` and `smallmap` lean on this file too. Speeds up: each later change to the land's look. **Wrong if** sheets differ from today's by more than rounding where nothing was changed.

Beside these, for the librarian: close or rewrite OWED 108, 110 and 111. Only the two round places and the town still want a look for a step as their close version comes.

## 5. Guesses, set apart
- The colour layer in 4 bytes (`rg11b10ufloat`) for 8 would save some 170 MB more. It has no alpha and fewer steps, so skies may band. Try only if 1 to 4 are not enough.
- "sent" may be the card's queue being full as the shaders of a place go through. If so, sending nothing while a place compiles would cure it. Look at both threads in the trace of action 3 before building that.
- The far set could be worked out at build time and shipped as files, so that a first opening is as quick as a second. It makes the installer larger; decide after the tapes.

## 6. Not found out
- What the 2.6 GB are, and whether "private" counts the card's memory.
- Why a send takes 50 to 81 ms; which step is long in solar tower, nuclear and round_terraces.
- Whether the three close versions that are left make a step.
- Any of this in the installed program on a 360 Hz screen: the records are from Chrome, mostly one to three openings each.
