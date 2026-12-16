# Hand-back: D724 re-measure, E, 2026-12-15

**GREEN at tier "prove it". On every figure, hook+cull (f5939fe) is no worse than hook (573996b):**
- **No frame over 50 ms after the lift,** in 3 of 3 launches per tree, on both the Showroom open and the Reflection pick. A planted 80 ms block on cull counts as one 72.7 ms frame, so the bar can go red.
- **Uncapped after the lift, p95 2.6 ms with the cull against 2.8 ms without** (Showroom), and 3.9 against 4.0 ms (Reflection). The bar at 144 Hz is 6.9 ms.
- **Same compile:** 68 pipelines built async before the open ends on both trees, none built after the lift, and the same 7 in-frame pipelines with the same labels.
- **One cost, below every bar:** the desert's own build step is 29-31 ms with the cull against 25-26 ms without. It runs under the intro.

**The 2-minute tail:** what holds it is the trace's own timers, never cleared. traceStop races Tracing.tracingComplete against a 120 s `setTimeout`. After the figures are written, no socket, server, child or Chrome is left: only those timers, which end one by one, the last at +117 s.

Nothing committed to t180.

## What was measured, and on what
- **Trees:** detached worktrees of `C:/Users/nname/Downloads/t180-fresh`, new for this node:
  - `C:/consonance-scratch/e-d724-remeasure/hook` at 573996b085e324e2822895d2d89d17a9654d7c52
  - `C:/consonance-scratch/e-d724-remeasure/cull` at f5939fe2a9572b5ee4cc7ae9ef86253dcced7213
  - checked: `git rev-parse HEAD` in each → those shas; `git status --porcelain | wc -l` → 0 in each, after the series.
  - checked: `git rev-parse f5939fe^` → 573996b. So the cull is exactly one commit on hook. Neither is pushed; C's hand-back says so.
- **Profiles:** each tree has its own fresh kept profile (`prof-hook`, `prof-cull`). That makes the warm pair symmetric: each tree's first launch is its cold one, and the rest run with a warm shader cache.
- **Instrument:** the load-check trace, copied to `C:/consonance-scratch/e-d724-remeasure/ev/trace.cjs` (sha256 prefix 844fa88b79909db9). My copy's changes against load-check's (545971a534f01543):
  1. `TAILLOG`, a logger that starts only after main has resolved, so it cannot touch a frame figure. Every 5 s it writes `process._getActiveHandles()` and `process.getActiveResourcesInfo()`; every 10 s, the count of chrome.exe on the run's profile.
  2. The install guard's kill (`abort.cjs`) now matches only `*e-d724-remeasure*`. I dropped the old `*trace.cjs*` and `*t180st-*` clauses, which could have matched another seat's processes.
  3. `runload.sh` writes each launch's start time beside its exit time.
  4. `table.cjs` reads `hook-*`/`cull-*`.
- **Series:** `ev/series.sh`, 20:33:52 to 20:51:39Z.
  - Order: hook-warm, cull-warm (the warm pair, uncounted); hook-og60-1, cull-og60-1 (the paced pair); then the uncapped pair in the other order, cull-ogU, hook-ogU, so drift falls on both; then cull-spike, `SPIKE_MS=80`.
  - Each launch ran under its own `heavy-run.js --run --exclusive --timing --priority belownormal`, after the GPU read 15 % or less three times 5 s apart with acs.exe absent. Headless, `--mute-audio`, title `zz-headless-test`.
  - checked: `ev/series.out` → GPU before each launch 0 %, every exit 0.
  - checked: `wc -c ev/abort-*.out` → 0 total, so the guard never fired.
  - The board was told before the first launch. `heavy-run.js --wait-game` → no game of his; `--status` → no hold.

## The table
checked: `node C:/consonance-scratch/e-d724-remeasure/ev/table.cjs` →

```
launch           | SHOWROOM lift >50 worst  med   p95  all>50 | REFLECTION lift >50 worst med p95 all>50 | desert step ms | errors
cull-warm        |  9.18   0    <25   6.1   6.1   12 |  7.61   0    <25   6.1   6.1    4 |     31 | 15
hook-warm        |  9.06   0    <25   6.1   6.1   15 |  7.42   0    <25   6.1   6.1    4 |     26 | 15
cull-og60-1      |  4.56   0    <25   6.1   6.1    6 |  6.69   0    <25   6.1   6.2    2 |     30 | 15
hook-og60-1      |  4.58   0    <25   6.1   6.1    6 |  6.65   0    <25   6.1   6.1    2 |     25 | 15
cull-ogU         |  4.62   0    <25   2.2   2.6    3 |     7   0    <25   1.6   3.9    2 |     29 | 15
hook-ogU         |  4.64   0    <25   2.4   2.8    3 |  7.03   0    <25   1.6     4    1 |     26 | 15
cull-spike       |  4.43   1   72.7   6.1   6.1    5 |   6.6   0    <25   6.1   6.2    3 |     30 | 15
```
Columns, as in load-check:
- lift: the intro off, in s from the open or from the pick.
- >50: frames over 50 ms **after the lift**. The bar is 0.
- worst: the worst frame after the lift; "<25" means none over 25 ms.
- med, p95: the frame after the lift, in ms.
- all>50: frames over 50 ms in the whole phase, the loading under the intro included.
- desert step: `W.steps` 'desert', in ms.
- errors: page log lines.

## Against the bars
1. **No frame over 50 ms after the lift: MET on both trees.**
   - hook: 0 in 3 of 3 launches, both phases. hook+cull: 0 in 3 of 3. No frame over 25 ms after the lift in any of the six.
   - The check that could come out the other way: cull-spike counts its planted 80 ms block as one 72.7 ms frame, `>50 1`.
2. **The hub's frame p95 ≤ 6.9 ms at 144 Hz with the desert in: MET.**
   - Uncapped after the lift: cull p95 2.6 ms (Showroom) and 3.9 ms (Reflection); hook 2.8 ms and 4.0 ms.
   - Paced launches sit at the display's 6.1 ms (about 164 Hz) on both trees, so they show the pacing, not the work.
   - inferred: this is headless at 1707×1040, scale 1.5, not his window, and n = 1 uncapped launch per tree.
3. **hook+cull no worse than hook: MET on every bar figure.**
   - Showroom lift: 4.56 against 4.58 s paced, and 4.62 against 4.64 s uncapped. Cold: 9.18 against 9.06 s, one launch each.
   - Uncapped after the lift: median 2.2 against 2.4 ms and p95 2.6 against 2.8 ms (Showroom); median 1.6 against 1.6 ms and p95 3.9 against 4.0 ms (Reflection).
   - inferred: these differences are within one launch's noise. I read them as "no worse", not as "better". The 31-102 extra draws C's cull adds per view did not show up as a frame cost here. This trace does not cover C's four desert views, only the Showroom and the Reflection pick.
4. **Compile: the same on both trees.** checked, a node read of `asyncAll`/`syncAll` against `marks` in each launch's JSON:
   - 68 async pipelines before the open ends on both trees, in all 7 launches.
   - The last of them lands 0.41-0.42 s before the lift in the paced and uncapped launches, and about 0.7 s before it in the warm ones.
   - 0 built after the lift.
   - 7 built in a frame over the whole run on both trees: 6 mipmap pipelines and 1 `renderPipeline_NodeMaterial`, with the same labels on both.
   - So C's never-culled tile per material holds the compile in the hub as it did in C's bench.
   - C's named late tower pipeline (`MeshBasicNodeMaterial`) does not appear in this trace on either tree. inferred: the trace never turns the camera toward the plant.
5. **The one figure that moved: the desert's build step,** 29-31 ms with the cull (4 launches) against 25-26 ms without (3). The likely cause is the tiling (`tilesOf`, one InstancedMesh per tile). It runs under the intro, where frames over 50 ms are the same or fewer with the cull: 12/15 warm, 6/6 paced, 3/3 uncapped. Named, not a bar.
6. **No new page errors:** 15 log lines on every launch of both trees.

## The tail: what holds the hold about 2 minutes after the figures
- **checked:** `ev/tail-hook-warm.log`, first and last lines:
  - first: `+0.2s main done; handles [] resources [Timeout ×6] | chrome on profile 0`
  - then the timers fall to 5 at +35 s, 4 at +45 s, 3 at +50 s, 2 at +60 s and 1 at +105 s.
  - last: `+117.2s exit 0`.
  - At every 10 s sample, no handle (socket, server, child process) and no chrome.exe on the profile. checked: `grep -c "chrome on profile [1-9]" ev/tail-*.log` → 0 in all 7.
- **What the timers are.** checked:
  - `trace.cjs:130`: `within()` races a promise against a `setTimeout` it never clears.
  - `:133`: `traceStop` calls it with 120000 for `Tracing.tracingComplete`.
  - `:131`: `bsend` calls it with 60000 for each browser command.
  - Each launch traces two phases (open, reflect). So 120 s timers from the reflect stop and the open stop hold the process, and the shorter 60 s ones end in between.
- **The check that varied:** paced launches exit at +117.2 to +117.3 s after main is done; the two uncapped ones at +113.7 and +113.8 s. If the last timer starts at the final traceStop, then the slower work after it shortens the wait. The uncapped launches carry about 12,500 frames against about 740, so their post-processing runs longer. That 3.5 s shift is what the timer reading predicts. A process held by a fixed linger would not shift.
- **What it costs:** about 2 minutes of exclusive timing hold per launch with nothing running. In this series that was 7 × ~2 min, about 13.5 min of the 18 min. In load-check it was the same. The figures are not touched: they are written before main resolves.
- **The fix, not made** (the instrument is scratch, and this node measures): clear the timer when the race settles, or `process.exit(0)` after the last console line. Then a launch would hold about 35 s instead of 2.5 min.

## Corrections and oddities, recorded plainly
- **My first try at the open-end count read `marks['open end']` as a key.** `marks` is a list of pairs, so it gave null. I re-read it with `Object.fromEntries` before using any figure.
- **The paced frame was 6.1 ms all series** (the display's 164 Hz). In load-check it began at 2.8 ms and changed at about 19:59Z. Both trees saw the same pacing here, so no pair is mixed.
- **The OPEN line's median of 7.4-7.6 ms** in `series.out` is the whole open phase, loading under the intro included, not the after-lift figure. The table's med/p95 are after the lift.

## What I did not do, and why
- **No fix to the trace's tail:** the packet asked what holds it. The fix is named above for whoever runs this trace next.
- **One pair per rate, as asked** ("a warm pair and one pair"), plus one uncapped pair for the 144 Hz bar and the spike control. n = 1 per cell.
- **Not his window, not his 165 Hz:** headless only, by the standing limits.

## Left on disk
- `C:/consonance-scratch/e-d724-remeasure/`:
  - `hook` and `cull`: detached worktrees, clean, kept until the landing in case Harmonia wants a re-run. Remove them then with `git -C C:/Users/nname/Downloads/t180-fresh worktree remove C:/consonance-scratch/e-d724-remeasure/hook` and the same for `.../cull`.
  - `prof-hook` (296 MB) and `prof-cull` (506 MB).
  - `ev/`: scripts, the 7 JSON and out files, the `tail-*.log` files, `series.out`, `table.cjs` (sha256 prefix 3cf46c9c6d561052).
- Load-check's `C:/consonance-scratch/e-d724-load/` is still there, as its hand-back left it.
- Nothing running. checked: processes whose command line has `e-d724-remeasure` → 0. `heavy-run.js --status` → no exclusive hold, both slots free.

SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d724_cull_2026-12-15.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d724-cull-C_2026-12-15.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d724-load-E_2026-12-15.md; C:/consonance-scratch/e-d724-remeasure/ev/series.out; C:/consonance-scratch/e-d724-remeasure/ev/tail-hook-warm.log; C:/consonance-scratch/e-d724-remeasure/ev/trace.cjs:130-133; node C:/consonance-scratch/e-d724-remeasure/ev/table.cjs; C:/consonance-scratch/e-d724-load/hook/app/test/soundrender.js:114-135; C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js:825-840
NEXT: Harmonia lands c-l376-desert at f5939fe (C's desert, A's hook, C's cull) when the graph rings it; this measure covers f5939fe's tree only
