# L347 (ledger L346) hand-back, E on L: short re-read of O's L335 part 2 and :551

Seat: pane E, machine L. Tier: check it.
- The object: `o-l335-stall` 58ea3458e, only 7f830c885..58ea3458e (checked: `git fetch origin o-l335-stall` → 58ea3458e54ba46df073c7834603e21e2c7e55be; `git diff --stat` 3 files, +9 −19), against O's hand-back `p-l335-stall-O_2026-12-12.md` §part2 and §551 (:93 on).

## Verdict: no BLOCKING.
- Part 2 (compileSet dropped) holds:
  - (c) 20 wears add no render objects after the first;
  - (a) no skin of any of L's 7 cars makes a new pipeline, including the three with another picture kind.
- :551 holds: (b) streamed cars landed mid-glide in all 4 runs, with no new and no synchronous pipeline.
- FYI: 3 frames over 50 ms (51.6-56.4) in the FIRST glide of 3 of 6 opens. None holds a compile, and none coincides with an arrival.

## The diff, read
- `compileSet` and its call in wear() are gone. wear() is as at bb49977, plus a two-line note.
- The streamed group (:560-562 on the head):
  - its meshes' own `frustumCulled` values are taken, then set false;
  - `compileInPass(g)` runs DETACHED;
  - the values are put back per mesh in a `finally`;
  - only then is it added with `sl.turn.add(g)`.
- A throw in the compile skips the add and reaches `failedCar` (the `catch` below), as O says.

## How it was run (varied from O's wearstest and streamtest)
- **Tree:** `C:\consonance-scratch\e-l347\wt` (58ea3458e plus my two scratch hooks, `patch.cjs`: the pixel ratio, and `W.E.slots`/`W.wearSlot`; `git diff|sha256` 27396e2fb504547d).
- **Bench:** a copy of my L341 bench (`bench/`, `bench.cjs` sha256 fea32a1fc3865d16 with a new `E_READ_DELAY`; `stall.js` 0345854e43bcf888).
- **Runner:** `bench/l347.cjs` (sha256 4cd38d4492762e5a). Pipelines are counted by hooking `createRenderPipeline` (a sync one has no promise list), and render objects by three's `RenderObjects._renderObjects`.
- **Conditions:** 1707×1040 @1.5, headless, `--mute-audio`, title zz-headless-test (checked: `page.title()`), the heavy-run EXCLUSIVE timing hold.
- **Output:** `bench/out/l347.log` (sha256 862e9060ff6d473d), `bench/out/l347_2026-12-12T09-13-18-181Z.json` (sha256 6936420e5465d263).
- **Console errors but the 404:** 0 in every page.

### (a) a skin with a different material shape

**Survey first** (`C:\consonance-scratch\e-l347\survey.cjs`, read only: each skin's pictures by DDS header or magic):
- `pbrFor` takes its samplers from the kn5, and a skin only overrides a picture by name, so **a skin cannot drop a map.** A different shape can only come from a picture's KIND.
- Three cars have skins of another kind:
  - **grx:** `grx` is DXT5 only; `grx_silver` adds an uncompressed 24-bit DDS (a `DataTexture`).
  - **hangul:** the other three skins are 32-bit DDS. `togokhan` is DXT5 plus four `.dds` files that are **PNGs** (magic `\x89PNG`), so `isDds` fails and they go through `createImageBitmap` as a plain `Texture`.
  - **krysha:** `infernal` is 32-bit; `matryoshka` is DXT5 beside 32-bit.

**Then every skin of every car was worn as the chosen car** (a glide to each car, then each of its skins, 90 frames after each):

| car | skins worn | new pipelines | sync | worst frame in the wears |
|---|---|---|---|---|
| augury, gigerbon | 1 each | 0 | 0 | 15.6 ms |
| **grx** (DXT5 ↔ +rgb24) | grx_silver, grx | 0 | 0 | 27.1 ms |
| **hangul** (32-bit ↔ PNG + DXT5) | speedster_orange, speedster_yellow, **togokhan**, petrobras | 0 | 0 | 22.5 ms |
| **krysha** (32-bit ↔ DXT5 + 32-bit) | matryoshka, infernal | 0 | 0 | 27.7 ms |
| typee | scarlet_valentine, mantani | 0 | 0 | 9.9 ms |
| typef | janus_automakers, zoomishi, chalk_head | 0 | 0 | 28.9 ms |

- The pipeline cache stayed at 17 throughout.
- **Answer: none of L's cars has a skin whose material shape differs in pipeline terms.** A picture's kind (BC, uncompressed, PNG) does not change the pipeline key. So O's "cost of dropping it" (:116) has no case on L.
- inferred: a car whose kn5 lacks a picture its sampler names would differ, and none of the 7 does here.

### (b) a streamed car arriving mid-glide

- Every car file read was held 400 ms by the bench's server (`E_READ_DELAY`), and glides started at the world's first moment, without waiting for the stream.
- 3 runs, plus 1 run with no delay.

| run | placed when ready | streamed arrivals, ms (all `moving: true`) | stream done | frames over 50 ms | new pipelines | sync |
|---|---|---|---|---|---|---|
| delay 400, 1 | 5 | 940, 1,875 | 1,890 | 0 (max 42.7) | 0 | 0 |
| delay 400, 2 | 5 | 940, 1,866 | 1,883 | **56.4** (glide 1, 5 placed) | 0 | 0 |
| delay 400, 3 | 5 | 983, 1,900 | 1,917 | 0 (max 44.9) | 0 | 0 |
| delay 0, 1 | 5 | 500, 649 | 664 | **51.7** (glide 1, 5 placed) | 0 | 0 |

- **Each streamed car landed while the camera was gliding.** None brought a new pipeline: the detached compile had built them, or they matched ones already built.
- O's "19 of 19 / 11 of 11 reached" was not re-run, because the order said not to.

### (c) render objects over 20 wears
- The chosen car (typee), alternating mantani and scarlet_valentine, 20 frames after each.
- Render objects: **216 → 260 at the first wear, then 260 for all 20.**
- 0 new pipelines, 0 sync, 0 frames over 50 ms (worst 19.1 ms).
- **No growth after the first wear** (L341's tree grew +14 a wear).

## FYI
1. **Frames over 50 ms, not compiles:**
   - **Where:** 51.6 ms (the first glide in (a), crossing 5 slots), 56.4 ms and 51.7 ms (the first glide in two (b) runs).
   - **Not compiles:** each frame has 0 new and 0 sync pipelines, and in (b) each comes before any streamed arrival (5 placed).
   - **The likely cause** (inferred; `S.inits` was logged but not returned, so not checked): the first glide sharpens a newly near car, uploading its full skin (32-bit skins, `initTexture` on the page's thread) while the world is still loading.
   - **Scope:** outside part 2 and :551. The order's 50 ms line is crossed in 3 of 6 opens, on the first glide only.
2. **Each distinct skin first worn adds the chosen car's render objects once** (+11 to +16 in (a), from the new materials). Returning to a worn skin adds 0. Bounded by the skins the session cache holds, so not a leak; they go when the cache drops the set.
3. **O's filed case was not exercised:** a slot already placed when its stream lands, whose compiled group is dropped and whose render objects are kept.

## Scratch left in place
- The worktree `C:\consonance-scratch\e-l347\wt` (detached at 58ea3458e, with the two scratch hooks) is linked from the builder checkout. No commit, no branch.
- Remove it with `git worktree remove --force` when the lap closes. The hooks are uncommitted edits, so `--force` is needed.
