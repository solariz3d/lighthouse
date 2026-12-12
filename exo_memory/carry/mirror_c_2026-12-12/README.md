# MIRROR, variant C: the Reflection Point bench, carried off L

Carried by pane B, machine L, at the close order (13:38Z) so the desktop (D) picks up exactly here. It is a scratch design bench, not product code.

## His pick

"i think C is the best?" (07:24)

Variant C is the third column of `C:\consonance-scratch\b-l357\page\clip_360_ABC.mp4` on L. The look and its history are in these hand-backs:
- `exo_memory/handback/p-l351-mirror3-B_2026-12-12.md`: the car travelling, with drift;
- `exo_memory/handback/p-l356-mirror4-B_2026-12-12.md`: one car and its trail;
- `exo_memory/handback/p-l357-mirror5-B_2026-12-12.md`: the variants, and §defaults.

## The defaults (a plain run with no flags is C)

- `mirror.js` :164: the echoes at 0.2, 0.6 and 1.2 s back, while travelling.
- `mirror.js` :310: the feedback with no zoom (`ZR` 0) and a 2.6 s life (`FADE`).
- Already on by default:
  - the travel: 20 m/s, the heading lagged 3 s;
  - the near-camera fade on the echoes;
  - no car images in the mirrors (`&mimg` brings them back);
  - no glow (`&bloom` brings it back).

## E's timing row

One row on the defaults, turning and travelling, without glow, by E's method: 49.1 % and 50.3 %, mean 49.7 %. The source is `exo_memory/handback/p-l359-mirrortime-E_2026-12-12.md` :12-15. It sits at the 50 % bar.

## The files

These are the current bench files from `C:\consonance-scratch\b-l357\bench\`, copied whole:

| file | sha256 |
|---|---|
| `mirror.js` | 0d4527ec8fbcb59c… |
| `reflection.js` | 991a29bb492d3524… |
| `core.js` | 13bfb627e69c0d5b… |
| `run.cjs` | 1786d0700c1a59e8… |
| `bench.cjs` | b81d60474850b634… |
| `rp.html` | 93c5745921ec9c85… |

What each one is:
- `mirror.js`: MIRROR's surround, the travel and the trail.
- `reflection.js`: A's L337 Reflection Point theme, with B's changes.
- `core.js`: A's stand-in for the hub core. It reads the cars from the player's AC folder through the bench server.
- `rp.html`: the page.
- `bench.cjs`: the headless server and GPU sampler.
- `run.cjs`: the commands `shot`, `measure`, `drive` and the rest.

What is not carried:
- no pictures;
- no car assets;
- no `out/`;
- not the `.l350`, `.orig` or `.v1` copies.

## Rebuilding the bench on D

- **A's L337 tree is a copy of a t180 checkout's `app/` folder.** The bench serves it as `/app/...`, for three.js (`app/vendor/three`) and the world's car reader (`app/home/world/kn5car.js`, `parse-worker.js`).
  - checked: `diff -q` of `a-l337/tree/app/home/world/kn5car.js` against `t180-wt-e-l355/app/home/world/kn5car.js` → the same.
  - The whole `app/` differs in 21 files: `diff -rq … | wc -l` → 21.
  - inferred: those are later builder commits, not changes the bench needs. If something fails, take the t180 commit nearest 2026-12-12 06:00 local.
- **To set up:**
  1. Copy any t180 checkout's `app/` to a folder, for example `C:/consonance-scratch/mirror-tree/app`.
  2. Set `TREE` in `bench.cjs` :11 to that folder; it is the folder holding `app/`.
  3. Put these six files in one folder, the bench folder; the server serves it as `/bench/`.
- **Assetto Corsa:** `bench.cjs` :10 reads the cars from `C:\Program Files (x86)\Steam\steamapps\common\assettocorsa\content\cars`. Change `AC` if D's install is elsewhere. The bench reads only; nothing is written.
- **The car:** `core.js` defaults the cars to three T-180s. MIRROR is piece 2, which wears the third car, his pick of car.
- **Headless Chrome:**
  - `bench.cjs` :9 requires `puppeteer-core` from `C:/consonance-scratch/a-l318/node_modules`. On D, `npm i puppeteer-core` anywhere and point that line at it.
  - :68 launches `C:/Program Files/Google/Chrome/Application/chrome.exe`.
- **Run it:**
  - `set B_NOHOLD=1` (or in bash, `B_NOHOLD=1`): a design render with no heavy-run hold.
  - The clip's frames: `node run.cjs drive c 2 - "pre3,turn:0.36:17.45,hold:6,turn:1:3.1416,hold:7"`. It writes `out/c_NNNN.jpg` at 30 fps. Then: `ffmpeg -framerate 30 -i out/c_%04d.jpg -c:v libx264 -pix_fmt yuv420p clip_360.mp4`.
  - One still: `node run.cjs drive still 2 - "pre3,turn:0.36:5" big`.
  - A timing row: `node run.cjs measure <name> 2`, without `B_NOHOLD`. This takes the exclusive timing hold, so it stops every seat.
  - The bench refuses to run while `acs.exe` is up.
