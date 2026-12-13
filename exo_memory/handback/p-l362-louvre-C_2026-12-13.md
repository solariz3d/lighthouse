# p-l362-louvre, pane C, 2026-12-13: THE LOUVRED CANOPY (a showroom concept, NOT for landing)

Order: the chair's L362 order of 23:16:38Z (Ledger D713, his 17:15 "lets do it") and its addendum of 23:38:46Z (the five real-time terms).
Plan: `exo_memory/loop/plan_showroom_concepts_2026-12-13.md` lines 11-36. Tier: just do it. Seat: pane C (sibling-0845a868).

## 1. What was built

Builder branch **c-l362-louvre `698aaf232`** (one commit on main 1ac673161, pushed), 4 files, 216 insertions, 3 deletions:

- `app/home/world/themes/solar_louvre.js` (new). The world `solar_louvre`. `build` calls `og.build(ctx)` and keeps og's ring unchanged: turntables, fixtures, the one bay light set, the glide, SSR. It builds a room round the ring, all in code:
  - **The shell:** a board-formed concrete drum (boards, seams, tie-holes, mottle) at the ring's circle + 24 m, 16 m high. The roof is a concrete slab with a round opening at the centre and one band of ribbon louvres (fins on a 1 m pitch).
  - **The sun:** one fixed direction, about 38° up. Through the louvres it is combed into parallel additive sheets of lit air, brightest edge-on and faded at the roof and the floor. It lands on og's floor as the same stripes. A leaf-gap picture drawn on a canvas breaks both (komorebi).
  - **The green:** four terraced concrete treads stepping up from the ring's circle + 13 m to the wall. Each tread has a terracotta lip and instanced leaf fans in three greens, with the leaf's outline cut in the shader.
  - **The rain:** two curtains falling through the roof opening into a round pool with a curb and a mist. The rain is lit warm where it crosses the sheets.
  - **The car:** the bay light is og's and wins. The sun reaches the chosen car only as a warm directional accent.
  - `W.solar.view('wide' | 'close')` and `W.solar.info()` serve the stills.
- `app/home/world/world.js`: imports the module, adds it to `WORLDS`, and adds it to the `world` doc line.
- `app/home/world/entry.js`: adds it to `WORLDS_BUILT`.
- `MAP.md`: one line, after the billows line.
- **og.js is untouched**, by import only: checked `git diff --stat 1ac673161..698aaf232` → 4 files, og.js not among them.
- **No CHANGELOG entry:** this is a concept branch, not for landing. The landing of a chosen concept writes the entry.
- **A pinned test reads red on this branch:** `test/home-world-pick.test.js:164` pins `T180World.worlds` at `['og', 'reflection']`. Not run (just do it). It is expected red here and is the porting pane's to amend if this concept is chosen.

## 2. The addendum's five terms (23:38Z)

| term | what this concept does |
|---|---|
| HAZE | The sheets are the fake additive shaft volumes. Every room surface (wall, roof, fins, treads, lips, leaves) also fades toward a dim air colour with distance (`HAZE_K` 0.009 per m), more low down and warmer inside the sun's band. No froxel or ray-march. |
| CONTACT SHADOW | og's own: each car's contact shadow is drawn from its footprint (og.js header, lines 17-18). This world keeps og's floor light and multiplies it (`was × tone × joint`), so the shadow stays. |
| THE PAINT REFLECTS THE ROOM | The environment is one PMREM captured inside the room at build (`pmrem.fromScene`, from 3 m above the pool), replacing og's sky. The rain and every mesh carrying its own MRT output are hidden for the capture. `environmentIntensity` is 0.75. The close still shows the bay's bars, the floor and the sun's stripes in the paint. |
| BOUNCE | A warm term round the sun's floor patch (a Gaussian of 12 m) on the floor, treads, lips, wall foot and leaves. It also reaches the chosen car as a low warm point light at the patch. No lightmap. |
| SHIMMER | Seen in the stills: the floor's leaf-gap stripe edges stair-step (`L5_3_wide`, right half), and the far sheets thin to hairlines. inferred: both will shimmer in motion. Not seen: the fins' edges (above the hub view's frame) and the leaf cards' cut edges (soft at this distance in `L5_1_hub`). TAA is the build stage's question. |

## 3. The stills (1692×889 @1.5, headless, --mute-audio, under an exclusive hold, his hub closed)

They show real cars, so they stay in scratch, cited by path. Run: `C:/consonance-scratch/c-l362/run/stills-louvre.sh L5`. Log `louvre_L5.log` sha256 671d1672217e, `smoke_L5_louvre.json` sha256 6d46efd51128.

checked: `node -e "require('./smoke_L5_louvre.json').errors"` → 1, the 404 every run of this harness logs.

| plan item | still | sha256 |
|---|---|---|
| (1) the hub view on a chosen bay | `C:/consonance-scratch/c-l362/run/shots/L5_1_hub.png` | 65016b2fd859 |
| (2) the glide's midpoint | `.../shots/L5_2_glide.png` | 5ae81e92ef90 |
| (2) a second bay, the glide landed | `.../shots/L5_2b_bay.png` | e2f90d8391c4 |
| (3) wide: the room, the ring, unlit bays | `.../shots/L5_3_wide.png` | bfa3f8ce4275 |
| (4) close of the car in its bay light | `.../shots/L5_4_close.png` | 4ed78e3cd1c2 |

Read by eye:
- **Wide:** the sun reads as parallel beams crossing the room from the louvre band, with leaf-broken stripes on the floor through the centre and two unlit bays. The rain column falls through them, and the terraces ring the room.
- **Hub and bay:** the beams show against the concrete and the green behind the chosen car, and the bay light is the car's key.
- **Close:** the bay's overhead bar runs along the paint as a line.
- **Glide:** og's cut lowers the bay light at the midpoint, so the moving car is dark there, as in og itself.

## 4. The GPU row (E's gpucost.cjs, P's train-40 copy pointed at a `WORLD`)

checked: `node -e "require('C:/consonance-scratch/c-l362/gpu/gc_louvre.json').sets.none"` → n 1077, **gpu mean 1.258 ms, p50 1.208, p95 1.43**, scene mean 1.027, output 0.046, at canvas 2538×1333.
- The world measured was this one: the pieces probe reads `instanced912`, this world's leaf count (`info().leaves` 912 in `louvre_L5.log`).
- Under the ~2.6 ms budget.
- `gc_louvre.json` sha256 0b0eb60bd253; `gc_louvre.out` sha256 68c81b62f3bb.
- Run `C:/consonance-scratch/c-l362/gpu/run.sh` (MODE=time, SETS=none, ROUNDS=4, BLOCK=2) under `--exclusive --timing`, with E's abort guard beside it. The log shows hub before 0 and after 0, abort none, 23:42:02Z to 23:42:30Z.
- For context only, a different world: P's train-40 row on 1ac673161 (reflection) was gpu mean 1.845 (`p-d708/gpu40/t40_merge.out`).
- og alone was not measured in this harness.
- One row, as ordered; no repeat.

## 5. The falsifier (the plan's), and how it reads

"wrong if the sun reads as patches with no beam, if the chosen car is lit by the sun alone, or if it costs past the budget."
- **Beam:** reads as beams in `L5_3_wide` and `L5_1_hub` (by my eye; his eye is the check).
- **Car:** lit by the bay light, with the sun an accent.
- **Cost:** 1.258 ms mean.

Unwelcome outcomes still open, his to call:
- the haze greys the far terraces;
- the canvas leaves read as cartoon cards;
- the black fixture bars of og's ring cut across the beams in the wide view.

## 6. Corrections

- The first stills run (L1) failed: "no world "solar_louvre" is built". The world must also be listed in `entry.js` `WORLDS_BUILT`. Added.
- Pass b's edit script threw on a multi-line anchor written LF against a CRLF file. The `;` after it let that run render the unchanged look (L3). The script was rewritten to take both sides of each anchor to CRLF.
- Pass c's room capture raised "structures must have at least one member" (14 errors). og's decks and paint carry their own MRT output, which a one-target cube cannot take. Pass d hides those meshes for the capture: errors back to the one 404.
- Pass c's haze (0.022 per m) washed the far terraces out. Pass d uses 0.009.

## 7. Scripts (scratch, `C:/consonance-scratch/c-l362/`)

- Edits: `edit-c.js`, `edit-d.js`, `edit-docs.js`. Pass b is folded into c.
- Stills: `run/mk-louvre.js` (made `run/louvre.cjs`), `run/stills-louvre.sh`.
- GPU: `gpu/patch.js`, `gpu/run.sh`.
- Commit message: `commit-louvre.txt`.

Gates on the builder push (1ac673161..698aaf232):
- keyscan `{"terms":9,"lines":216,"hits":{},"control":3}`
- names grep 0
- push-gate allow
- ls-remote `698aaf232e2a1ef9b8a76500029195d339e243ea refs/heads/c-l362-louvre`
