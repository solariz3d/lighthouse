# Map: the high desert, built whole in one lap (librarian, D, 2026-12-15 13:4x)

For the orch. The librarian gives the pieces, the seams, what each must not break, the prior art and the checks; the orch decides who builds each piece, in what order, and writes the graph (BUILDING.md:333; the graph plan, `loop/plan_graph_workchain_2026-12-14.md` "The graph" 1-3).

## The inquiry, and why this lap is shaped this way
- His, 12:14 D, word for word: "the lap to build the whole design of the inquiry in one lap, not many laps for the components to then build the design".
- His pick, 12-14 02:20 L: "use the high desert as the base, then slowly add more of the other elements on top of it" (`loop/plan_world_in_builder_2026-12-14.md:6`).
- **The inquiry:** the hub sits in the high desert. From the hub he sees the desert at true size around the room, lit by his clock, with no new stutter. One lap, landed together at Harmonia, then he looks.
- This replaces `graph_L382.json` (three unrelated fixes in one lap) as D's graph test (`librarian/2026-12-15.md`, 12:1x). The axle (`a-l372-axle`) and the turntable reflection go as ordinary small jobs, outside this lap.

## Out of scope (said plainly, so the lap stays one design)
- His 04:13 set pieces (solarpunk buildings, 1-2 km² densely packed round the hub), the experimental builder (world plan stage 2), the track texture density. They are "on top of it", next laps.
- The moon in the desert sky. See piece 2's choice.

## Where the work starts (checked 13:4x D)
- t180 origin/main `908bf51`. Branch `c-l376-desert` on origin at `0e39420` (5 commits, 7 files, +473). D's worktree `C:/consonance-scratch/c-l376/wt` is at `0174a3c`, ONE COMMIT BEHIND origin: pull first.
- C's hand-back, read whole: `handback/p-l376-desert-C_2026-12-14.md`. What exists: `app/home/world/outside/sizes.js` (the ruler, CL = 5.60 m), `scatter.js` (creosote 28,000, Joshua 1,300, boulders 3,600, fence posts 2,508, heliostats 10,312), `sky.js` (`skyAt(el)`), `desert.js` (`buildDesert({scene, toSun, seed, keep, sky})` → `{group, info(), setSun, dispose}`), `app/test/world-desert.test.js` (12 tests, NEVER RUN).
- Its "still to do" (:12-17): run the tests, the stills, look and fix, push. Not done on L or D.

## The pieces
1. **desert-done.** Finish C's branch: run `app/test/world-desert.test.js`; the stills bench `C:/consonance-scratch/c-l376/bench/stills.cjs` under heavy-run (headless, muted, 4 views × noon/dusk/night, a 5.60 × 2.36 × 1.27 m box as the car ruler); fix what reads wrong against the ruler. Files: `app/home/world/outside/**`, `app/test/world-desert.test.js`. Root node.
2. **hook.** Put the desert in the hub: C's proposed four edits to `app/home/world/themes/solar_carpark.js`, written against 908bf51 and NOT applied (`C:/consonance-scratch/c-l376/hook-solar_carpark.md`): the import; `lens.far` 12000; `desert.setSun` as `applySky`'s last statement (not `applyDir`, which runs every frame of a crossfade and would re-aim 10,312 mirrors each frame); the build after the room's sky, with `ctx.cleanup`. Needs piece 1's `buildDesert` API as landed: **edge desert-done → hook.**
   - **The choice in it:** the desert's sky replaces the room's moon and city bands, or `sky: false` keeps the room's sky with no far ranges. C leans to the desert's sky and moves the moon later. Take C's lean as the default (reversible); he judges it at the look.
3. **load-check.** The stutter fix must hold with the desert in. **edge hook → load-check.** See "must not break" 1. A read and measure node; it changes no file unless it finds a fail, which goes back to the orch to replan.

## What it must not break (each with its check)
1. **The car-change stutter fix (L365 stage 6, his "mostly fixed and acceptable").** The hub compiles in slices (`app/home/world/world.js:70-71`, `:507` `COMPILE_SHOWN_MS`). The desert adds materials; if they compile outside the slice, the 2.2-4.4 s blocked frame comes back (`handback/p-l365-load-A_2026-12-14.md:39-44`). Bar: no frame over 50 ms after the lift (same file :13; L365 met it at 25 ms, :19). Instrument: E's whole-load trace, `C:/consonance-scratch/e-l362-load/ev` on D, under an exclusive timing hold, GPU at 15 % or less before each launch. This is the one invisible check: TIER prove it for this piece.
2. **The hub at his refresh rate.** The preview holds the display's refresh (6.9 ms at 144 Hz; memory `preview-at-refresh-rate`). The props are instanced (checked: `desert.js:131-137` on origin/c-l376-desert, one InstancedMesh per geometry; the Joshua trees merged, :51), so the draw-call count is small; the load-check node still reports frame time with the desert in.
3. **The clock.** The room's sky re-reads his clock every 60 s (`solar_carpark.js` `applySky`, :565-655 at 908bf51); the desert must follow it, not a set time (C's design change, hand-back :28-30).
4. **The room itself.** Depth range grows 13× with far 12000 and near 0.1: no z-fighting on the room's floor or cars in the stills (hook note 2). The turntable reflection is not touched (`og.js` is out of this lap's files).

## Checks that settle it (the gates)
- Edge desert-done → hook: `node --test app/test/world-desert.test.js` green, the stills on disk, the scope inside `app/home/world/outside/**` + the test file.
- Edge hook → load-check: the world tests (`app/test/world-*.test.js`) green; scope `solar_carpark.js` only.
- Landing at Harmonia: the full t180 suite once, the credential scan, then he looks.

## The graph test's verdict (fixed 07:04 L, before any run: do not move it)
From `loop/handoff_lighthouse_2026-12-15-L.md:33-38`. The graph is KEPT only if all five hold:
1. the app delivers the root(s) with no chat packet to the builder;
2. each `hand_on` delivers the next node;
3. the sinks land at Harmonia;
4. the orch's turns for the lap go down;
5. no Rust fix is needed mid-run.
Otherwise revert to the classic loop with the small cores and fresh seats (lighthouse `e7897d2fa`) and park the graph code.
- Note for the orch: L's verdict named "3 roots" and "E's hand_on delivers O". This lap has one root and two edges; rules 1-2 apply to them as written in spirit. The librarian reads it so; if the orch reads it otherwise, say so before the run, not after.

## Starting it on D (`handoff_lighthouse_2026-12-15-L.md:42-47`)
- The orch opens lap D<n> (D's last is D723).
- Graph file `exo_memory/loop/graph_D<n>.json`, shaped like `graph_L382.json` (nodes: id, pane, packet, handback, allow, tests; edges: from, to, gates; land_gates). `base` key: D's t180 checkout `C:/Users/nname/Downloads/t180-fresh` at `908bf51`.
- The write hook refuses a Bash command whose text names a registered graph file: use Read, or file it from the orch.

## Measure
- `node consonance/tools/usage-median.js --since 2026-12-15T18:57:17Z` at the end (the restart, `librarian/2026-12-15.md`, 13:3x). Bar: all-seats median at most 93,792.

## Absent, said plainly
- No still of the desert from the hub's own camera exists yet; C's stills are the desert alone.
- The 12 desert tests have never run.
