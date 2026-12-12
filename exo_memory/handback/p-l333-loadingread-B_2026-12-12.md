# L333 (B, machine L): the non-author read of O's L329 loading screen and race mode

Order: `[chair:MAIN]` L333, 07:24:52Z. Tier: check it, one read round.
What was read: t180-track-builder `o-l329-loading` at 13da503df, from bb49977; O's hand-back `exo_memory/handback/p-l329-loading-O_2026-12-12.md`.
Read-only worktree: `C:\consonance-scratch\b-l333\wt`, detached. Nothing was committed to the builder.

## Findings

| # | label | finding |
|---|---|---|
| 1 | **BLOCKING** | With the FX on, race mode releases the world at the hand-over, about 0.3 s into the 1.95 s start lights. So the lights, and the wipe after them, play over an empty stage. |
| 2 | NIT | GPU memory creeps about 36 MiB per race cycle in one page (3 cycles). |
| 3 | FYI | In the app, the way back from a race waits up to 3 s for the next poll before the new world even starts. "~1.4 s" leaves that out. The whole ring measured 2.7 to 3.1 s here, against O's 2.0 to 2.2 s. |
| 4 | FYI | O's ~1.7 GB released is confirmed with a different reader: 1,665 / 1,666 / 1,667 MiB. |
| 5 | FYI | The info text stays readable over busy and light real previews, in two looks and at two sizes. All 7 shots pass WCAG AA; the weakest is 5.29:1. |
| 6 | FYI | A small real preview (355 × 200) is stretched about 5× to fill the window, and looks soft. |
| 7 | NIT | The changelog says the world "comes back where it was". It is a new world, read again from disk, back after the poll plus about 1.4 s, its turn angle reset. |
| 8 | FYI, inferred | A race sent before the first world is ready disposes that world mid-load, and the page may log "the world did not load" for a world that is no longer its own. Not run. |

### 1. BLOCKING: the stage empties under the start lights

**What the code does:**
- With the FX on, `drive/layer.js` :374-379 starts the hand-over (`session.drive()`), awaits `fx.lights()` (page.js :139-145: 400 × 3 + 500 + 250 = 1,950 ms), and calls `fx.launchOut()` only after both.
- O's new subscriber in page.js (the loading block, `home.subscribe` → `raceMode(st)`) releases the world as soon as the launch goes `waiting`. That happens as soon as `launch_race` answers (controller.js :320), well before the lights end.
- So for about 1.6 s the start lights play over the placeholder (the look's sky and ground, no car). The wipe then slides an empty Drive page out, into the loading screen.

**Checked, headless, with the real world on L's 7 T-180 cars** (`race.cjs`, below):
- In all 3 cycles, `starting` → `waiting` took 304 / 313 / 315 ms (demo's `launch_race` answers in 300 ms).
- At that moment, with `#lights.on`, there was no `t180-world` in the slot, `data-placeholder="true"`, and the loading screen was not yet open (`lights` rows in `out/race_2026-12-12T07-30-09-485Z.json`).
- Picture: `C:\consonance-scratch\b-l333\bench\out\lights_1.png` (also `_2`, `_3`). It shows the first red light over an empty stage.

**Why O's pictures could not show it:** they used demo's stand-in world (`&world=`), which draws nothing either way.

inferred: the app's `launch_race` (launch.rs) also answers in well under 1.95 s, since it writes race.ini and starts CM. Not timed in the app.

**Fix, for O to choose:**
- release at the end of `launchOut`, once the loading screen covers the stage; or
- key the release on the loading screen being up, as well as on `waiting`.

With the FX off, releasing at `waiting` is right as it is.

### 2. NIT: about 36 MiB more GPU memory each race

- Per-process dedicated GPU memory of the harness's Chrome:
  - shown and settled: 1,770 → 1,811 → 1,847 → 1,877 MiB;
  - released: 105 → 145 → 180 MiB.
  - That is +36 to +41 MiB a cycle, in both states.
- Only 3 cycles in one page, each 3 s after the ring settled. It may be lazy reclamation rather than a leak.
- What would settle it: 10 cycles with a longer wait. If the released floor keeps rising, it is a leak in a disposed world (inferred candidates: each look's PMREM, the worker, the cache).
- Over a night of 30 races it would be about 1 GB.

### 3. FYI: the way back

- **The poll:** `drive/layer.js` :29 `POLL_MS = 3000`. The hub sees a race end only at its next `launch_result` poll, so 0 to 3 s pass before the new world starts. Here race end → `done` took 724 / 743 / 743 ms, just where the poll happened to fall.
- **From `done`, measured:**

| measure | mine (from `done`) | O's |
|---|---|---|
| new world's first frame | 1,590 / 1,373 / 1,362 ms | 1,415 / 1,429 / 1,391 ms (agrees) |
| whole ring (`restDone`) | 3,052 / 2,658 / 2,668 ms | 2,034 / 2,187 / 2,056 ms |

- inferred: about 0.6 s of the ring gap is what each run's clock includes. Mine counts from the status change; O's from the new world's start.
- So in the app, from the race's end the car is back after up to 3 s + about 1.4 s, and the ring after up to 3 s + about 2.7 s.

### 4. FYI: release confirmed with another reader

- O read nvidia-smi's `memory.used` for the whole board. I summed Windows' `\GPU Process Memory(*)\Dedicated Usage` over the harness Chrome's own process tree, so other processes are excluded. One process, the GPU process, held all of it.
- Shown → released: 1,770 → 105, 1,811 → 145, 1,847 → 180 MiB, so **1,665 / 1,666 / 1,667 MiB back**. O's ~1.7 GB is confirmed. checked: `out/race_2026-12-12T07-30-09-485Z.json` `samples`.
- The stand-in for acs.exe is the launch itself. The served demo.js answers `launch_result` with "waiting" until the script ends the race (`window.__raceEnd`).
- No process named acs.exe was started. O's reason holds: it would trip every seat's quiet gate, and race mode keys on the launch's status, never on a process.

### 5. FYI: readability over real pictures

**How the real pictures got in:**
- The real hub page (`?demo=waiting&world=0`) ran with L-S2 Full's preview and outline swapped, in served copies only, for a real layout's `ui/preview.png` and `ui/outline.png` from his AC, read only.
- 63 layouts on L have both pictures (checked: `C:\consonance-scratch\b-l333\tracklist.txt`, scratch).
- The screen still says L-S2, so no other track's name appears. DRIVE was pressed on the page's own button, FX on.

**How readability was measured:**
- Each text line of `.ld-info` is compared, in its own box, with the background under it.
- The background comes from a second shot with the words made transparent.
- The check is WCAG contrast against the lightest and the darkest 2 % of that background. It needs 4.5:1, or 3:1 for 24 px.

**Worst contrast per shot** (all pass):

| shot | worst line | contrast |
|---|---|---|
| busy, hub, 1707 × 1040 | lab | 6.97 |
| light, hub, 1707 × 1040 | lab | 7.45 |
| busy, skyline, 1707 × 1040 | lab | 6.57 |
| light, skyline, 1707 × 1040 | lab | 6.68 |
| light, hub, 1400 × 860 | lab | 6.99 |
| busy, skyline, 1400 × 860 | lab | **5.29** |
| bright-sky photo, skyline, 1707 × 1040 | lab | 6.37 |

- The weakest line in every shot is the 11 px "Loading" label. The track name (24 px) never drops below 9.75:1.
- The busy preview is a saturated cartoon arena; the light one is a pale-sky photo.

**Pictures** (scratch, not in any repo: they show his tracks' art), under `C:\consonance-scratch\b-l333\bench\out\`:
- `n2_hub_1707x1040.png`: busy, hub.
- `n2_skyline_1400x860.png`: busy, light look, the weakest shot.
- `n6_hub_1707x1040.png`: light, hub.
- `n6_skyline_1707x1040.png`: light, light look.
- `n56_hub_1707x1040.png` / `n56_skyline_1707x1040.png`: a bright-sky photo.
- Each has a `_bg.png` (the words hidden) and a `.json` (per line: colour, size, contrast).

The real outlines draw cleanly as the mask in both looks: a shaded outline's shading is dropped, and its alpha shape kept.

### 6. FYI: small previews stretch

The light layout's `ui/preview.png` is 355 × 200, filling 1707 px, so it is soft: `n6_hub_1707x1040.png`. That is AC's picture. Capping its scale, or a slight blur under the veil, would be O's call.

### 7. NIT: the changelog's "where it was"

CHANGELOG `[Unreleased]`: "The world comes back where it was when the race ends." The code (page.js `raceMode`) starts a new world:
- it is read from disk again;
- it opens on the same chosen car, after the poll and about 1.4 s, with the turn angle back at its start.

Suggested wording: "comes back on the same car once the race ends". The rest of both entries matches the code.

### 8. FYI, inferred: a race before the world is ready

- `raceMode` disposes whichever world is current. If DRIVE is pressed while the first world is still loading (the intro ends at a key), the world is disposed mid-`_start`.
- inferred:
  - its later steps fail on the disposed renderer;
  - the first `bindWorld`'s rejection logs "the world did not load, so the Drive page keeps its placeholder" for a world that is no longer the page's (the `w === world` guard skips the slot change, but not the log).
- Not run. Worth one headless row if O touches page.js again.

## The diff against the claims (item 3)

Every claim in O's "What it does now" and "Files" is in the code at 13da503df. checked, by reading:
- loading.js (the whole file);
- the page.js, controller.js, home.css, index.html, CHANGELOG.md and MAP.md hunks;
- 9 `test(` rows in `app/test/home-loading.test.js`.

Each claim, matched:
- **The wipe lands into the screen:** page.js `launchOut`. With the FX off it opens at `waiting` (the loading block's subscriber).
- **The 28 s bar:** home.css `.ld-run i`, `1.4s … 20`.
- **Back or any tab leaves the screen:** `$('back')`, and the tabs' click listeners.
- **The screen goes when the launch stops being `starting`/`waiting`.**
- **The wipe out:** `loadingOut`.
- **Release and restart:** `raceMode`, with the tach reset in `bindWorld`. Its `worldShows` matches the rule as stated.
- **`outline`/`outlinePath`:** read only by loading.js. checked: `grep -rn "outlinePath|\.outline\b" app/home` outside loading.js and demo.js → only the controller line that sets them.

The one wording gap is the changelog's (finding 7). O's own hand-back says the world "starts a new world … comes in when ready", which is accurate.

## How this was run

- **Scripts:** `C:\consonance-scratch\b-l333\bench\shots.cjs` (item 1) and `race.cjs` (item 2), both scratch.
  - Both serve the tree and patch `demo.js`/`index.html` in the served copy only.
  - Neither changes the worktree. checked: `git -C C:/consonance-scratch/b-l333/wt status --short` → clean.
- **race.cjs:**
  - 1707 × 1040 at a device ratio of 1.5;
  - his 7 T-180 cars, read only; a skin's DDS is not shrunk, as in O's bench;
  - run under `heavy-run --run --exclusive --timing --priority belownormal`.
  - It ran 07:30:09 to 07:31:11Z, after E's stale hold was taken over (E's pid 4044 not running) and before E's next hold at 07:31:22Z.
- **shots.cjs:** CPU-drawn pages, no world. Its 8 runs ended by 07:28:01Z, before E's hold from 07:28:22Z. I had not checked `--status` before them. They fell outside any hold by luck, not by the gate (my correction, below).
- **No app run:** no AC, no CM, no WebView2.

## Corrections (mine)

- I ran item 1's shots without first checking `heavy-run --status`. They ended 21 s before E took an exclusive hold, so nothing was spoiled, but by timing, not by the gate. Every GPU figure after that was taken under my own hold.
- Each page logged two console 404s (O saw one, `favicon.ico`). I did not identify the second, because E's hold stood by then.

## Bias and falsifier

- **Bias:** item 2's harness is mine, not O's, so its clock and reader differ on purpose. The ring-time gap in finding 3 is partly that.
- **Falsifier for finding 1:** in the app, with the FX on, if the car is still drawn under the start lights until the wipe, finding 1 is wrong for the app. That would mean `launch_race` answers after the lights end, or the release waits.
