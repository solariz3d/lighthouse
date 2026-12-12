# L341 (ledger L339) hand-back, E on L: non-author read of O's car-change stall fix

Seat: pane E, machine L. Tier: check it. The object is builder branch `o-l335-stall` 7f830c885 (base bb49977f8), against O's hand-back `p-l335-stall-O_2026-12-12.md`.

## Verdict
- **Part 1 (the open's compile, culling off) holds in all four variations.** The stall is gone on O's head and present on the base every time.
- **Part 2 (`compileSet` in wear()) is BLOCKING.** Its clone is never disposed, so every wear after the first frame leaves render objects in three's renderer for the rest of the session. Measured: +14 per skin change, +21 per sharpen, linear, and never released (the cache keeps every set for the session). On L's cars it built no pipeline in any case measured.

## The four variations (none of them O's command)

**Setup.**
- Scratch: `C:\consonance-scratch\e-l341\`, with two worktrees of the builder repo:
  - `after` (7f830c885);
  - `before` (bb49977f8).
- Each tree has two scratch hooks (`patch.cjs`):
  - the bench's pixel ratio;
  - `W.E.slots` and `W.wearSlot(i, skin, sharp)`, so the page can call wear().
  - `git diff|sha256`: after b7488611b223973f, before 5676144c0576a13b.
- The bench is a copy of my L327 stall bench in `bench/`. Its changes: E_COLD, E_TREE read at each open, a glide order (`seq`), the rest probe `S.rest`, and render-object counts.
- Runner: `bench/read.cjs` (sha256 5d3fdb101a56ed4e); `stall.js` 0345854e43bcf888, `bench.cjs` 81778e2b7b7f4665.
- Conditions: headless, `--mute-audio`, title zz-headless-test, the heavy-run EXCLUSIVE timing hold.
- Every gate read GPU 7-9 % with no acs.exe.
- checked: `bench/out/read.log` (sha256 8d509211630cb9a2), `bench/out/read_2026-12-12T08-44-12-461Z.json` (sha256 ab2ca1741f508405).

| variation | tree | runs | worst lap-1 glide frame | frames over 50 ms | sync pipelines | console errors but the 404 |
|---|---|---|---|---|---|---|
| (a) his full window, 1707×1067 CSS @1.5 = **2560×1600** canvas | after | 2 | 39.4 ms | 0 | 0 | 0 |
| | before | 1 | **492.4** (first glide) | 1 | 1 (physical, 8 lights, frag 32,754) | 0 |
| (c) **cold start**: a new empty profile folder, `--disable-gpu-shader-disk-cache`, `--disable-gpu-program-cache` (the driver's own cache not touched) | after | 2 | 46.2 ms (the 4th glide, ->2) | 0 | 0 | 0 |
| | before | 1 | **469.6** | 1 | 1 (same) | 0 |
| (d) **another order**: offsets −1, −1, +3, −2, +4, −3, +2 (targets 4,3,6,4,1,5,0, then 6,5,1,6,3,0,2), so it goes backward and jumps across the ring first | after | 2 | 32.0 ms | 0 | 0 | 0 |
| | before | 1 | **523.1** | 1 | 1 (same) | 0 |

- **Each variation reproduces the stall on the base,** so each one exercises the bug. On O's head none of them meets an uncompiled pipeline.
- **(d)'s first jump reaches the streamed cars (slots 4, 3, 6) first,** and the fix still holds. inferred: L's streamed cars share the first cars' pipeline keys, as O said.

**(b) the wear()/compileSet path at rest** (1707×1040 @1.5, the camera still; frames timed every rAF while each wear runs, plus 60 more):

| step | after: wear ms (runs 1 / 2) | after: worst frame | after: render objects added | before: wear ms | before: render objects added |
|---|---|---|---|---|---|
| skin change 1 (a skin not yet read) | 98.2 / 98.2 | 16.9 / 23.9 | **+28** | 72 | +14 |
| skin change 2 (back, cached) | 8.3 / 9.3 | 13 / 10.6 | **+14** | 6.1 | 0 |
| sharpen slot 0 (augury, at rest) | 171 / 173.9 | 34.1 / 24.7 | **+21** | 185.3 | +5 |
| 6 more skin changes (cached) | 6.3-8.9 each | ≤ 19.1 | **+14 each, +84 in all (309 → 393)** | 4.9-6.9 | **0** |

- **No frame over 50 ms, no new pipeline (`pipelineCaches` 17 → 17) and no sync pipeline in any wear, on either tree.**
- So on L's cars a skin change or a sharpen needs no new pipeline, and `compileSet` built nothing in any of these cases. Its benefit, a set with a material shape of its own, was not observable here.
- Its cost was observable:
  - the first skin change shows 26 ms later (98.2 against 72 ms);
  - the render objects pile up (below).

## The diff, read (`git diff bb49977f8 7f830c885 -- app/home/world/world.js`)

1. **Does the `finally` restore every car's own `frustumCulled`? Yes.**
   - `culled = carMeshes.map((m) => m.frustumCulled)` is taken before.
   - It is restored per mesh in `finally`: `m.frustumCulled = culled[k]`. That is not a blanket `true`.
   - It covers the meshes of every slot placed by then (`sl.placed.children`), the same direct children wear() and compileSet use.
2. **Is compileSet's clone disposed? No. BLOCKING.**
   - `const g = model.group.clone(); ... await compileInPass(g);`, and then `g` is dropped.
   - In three r187 every render object is kept in a `Set`, `RenderObjects._renderObjects`, added at `three.webgpu.js`:6495.
   - It is released only by a `'dispose'` event on its object, material, geometry or lights node (:5593-5594, :6482-6491).
   - The clone's meshes are new objects, so each compile makes new render objects (the chain key includes the object, :6352-6355; the same three build in O's tree, checked with `cmp`), with their bindings.
   - The materials are released only when the cache drops a set (world.js:329). `carcache.js:2` keeps each car and skin "for the session", and drops them only on a folder change or a rescan.
   - **So every wear after the first frame adds the car's mesh count in render objects, and they stay until the hub closes.** That includes every skin change and every sharpen a glide sets off.
   - checked: +14 per cached skin change, linear over 6 (above); the base adds 0.
3. **The fix, with one trap:** do not dispose the clone right after the compile.
   - A render object's dispose calls `pipelines.delete`, which decrements the pipeline's `usedTimes` and RELEASES it at 0 (`three.webgpu.js`:8231-8241).
   - A pipeline only the clone uses so far would be thrown away, and the compile undone.
   - Dispose the clone's meshes (`for (const m of g.children) m.dispatchEvent({ type: 'dispose' })`) after the worn meshes have drawn once. Their render objects then hold the pipeline.
   - Or drop `compileSet`: part 1 is what moved the figure, and on L part 2 built nothing.
   - That choice is O's and the chair's. Either way, a check that render objects stay flat over repeated skin changes is the test (as `S.rest` above counts it).

## NIT
None.

## FYI
- **The first frame with the fix:** warm, 2,361-2,702 ms after against 2,505-2,514 before (no change); cold, 2,711-2,750 after against 2,457 before (+250-290 ms, 1 run before). The open now compiles every placed car, which falls under P's intro.
- **The worst frame with the fix is still the 4th glide (->2), at 39.4-46.2 ms,** close to the 50 ms limit. It is the same glide O flagged at 44.7 ms, and it appears in the base too (43.7, 45.6). Not a compile: 0 new pipelines in it.
- **O's finding outside the order stands:** the streamed cars' `g.visible = false; ... await compileInPass(g)` (world.js:572) compiles nothing, and the open fix's culling toggle doesn't reach cars streamed later. It did not stall on L, including in (d)'s jumps. A car with a material shape of its own, streamed later, would stall its first frame.

## Corrections
- **My first run died at the first page,** with no measurement: "port is not defined". My bench patch had put a `//` comment mid-line and cut `const port`. Fixed and re-run; no figure came from the dead run.

## Scratch left in place
- The two worktrees `C:\consonance-scratch\e-l341\after` and `before` are linked from the builder checkout's `.git/worktrees`. I made no commit and wrote no branch.
- Remove them with `git worktree remove` when the read is closed.
