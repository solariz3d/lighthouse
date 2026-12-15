# Plan: L380, the night's first T-180 graph lap (librarian, L, 2026-12-15 02:3x)

His words, verbatim: 01:01 "yes do it the way you seen and then when its done we test the usage over the night building more t-180 hub"; 02:2x "well damn lets get this shit built and finished right".
Opens as L380 only after: L379 (loop/plan_l379_solid_before_the_night_2026-12-15.md) has landed and the restart is checked. Before that, L378's landing is verified on origin, L378 is filed in `loop/LAP.md`, and the ONE restart is done (`plan_l378_graph_split_join_2026-12-15.md` "Amended 01:4x"). The chair writes `loop/graph_l380.json` from this plan in the schema `brief/BUILDING.md` "Writing a graph" (L378, B) gives, registers it, and dispatches the roots.

## The restart wakes every fixed seat fresh
The restart starts this seat and the chair on their cores, without their threads (the 01:45:54 retire, `librarian/2026-12-15.laptop.md` "01:45:54"). This file and that note are the restore point.

## Facts, checked 02:3x on L
- Builder repo `C:\Users\zackn\Downloads\t180-track-builder` (worktrees `C:\Consonance\t180-wt-*`), after `git fetch`: origin/main `908bf51`. Unlanded, each 0 merged into origin/main:
  - `c-l365-spots` 7b3b3f0, 1 commit, finished (C's idle shots 4 and 7);
  - `c-l372-leftovers` 3867fc6, 1 commit, finished (three.js digests pinned; the no-water row skips the hub's world; `handback/p-l372-leftovers-C_2026-12-14.md`);
  - `a-l372-axle` 5f141e8, 1 commit, RED ONLY: `test/world_steer_axle.test.js` (70 lines), 4 of 5 fail; the fix (`app/home/world/kn5car.js` `assemblyOf`) is not written;
  - `c-l376-desert` 0174a3c, 4 commits, WIP: 7 files, +470, incl. `app/test/world-desert.test.js` (the desert follows the hub's clock).
- His turntable words: `briefs/t180_home_launcher.md:731-735`. The cause is INFERRED, not checked: the floor's screen-space reflection mix in `app/home/world/themes/og.js` can mirror only what is on screen.
- His axle words: `briefs/t180_home_launcher.md:723`. Likely cause, not checked: a hub or axle node is parented to the steering pivot.

## The graph (base: the builder checkout at 908bf51)
- **axle** (A), root and sink: write the fix on `a-l372-axle`; the 4 reds turn green; no other test regresses. allow `app/home/world/kn5car.js`, `test/world_steer_axle.test.js`; tests `["test/world_steer_axle.test.js"]`.
- **reflect-read** (E), root, commits nothing: check the inferred SSR cause against `og.js` and the brief, and name the cause with path:line, or say that it is not the cause. Edge → **reflect** with gates `["lap","digest","private"]`.
- **reflect** (O), sink: red first, then the fix E's read names. allow = the files E names (the chair fills them in at registration, from E's read).
  - Because of that, E's read comes before the graph is registered, OR the chair registers with `og.js` alone and replans if E names more. Lean, unweighed: the latter (a replan is cheap).
- **desert** (C), root and sink: finish `c-l376-desert` against `loop/plan_world_in_builder_2026-12-14.md` stage 1 (the high desert as the base). allow = the branch's 7 files plus any new file under `app/home/world/outside/`; tests `["app/test/world-desert.test.js"]`.
- **Harmonia lands**, in this order: `c-l365-spots` first (his "land it first thing", `handoff_lighthouse_2026-12-14-L.md:109`), then `c-l372-leftovers`, then the sinks. Run the full builder JS set against base by name. Push, then ring the librarian once.
- **Left out on purpose:**
  - the L365 frame rows under load and the 1-in-6 late-frame run are open questions, so they stay on the loop, not a graph;
  - the corporate hub: research only, his 06:3x "no build yet".
- **TIER:** prove it. Seen at once: yes, the hub on his screen (announce the window before it opens). Cheap to undo: yes (branches; main moves only at the landing).

## Measured (read in the morning, window from the restart's launch in persist.log)
- All-seats median per request, bar ≤ 93,792: `node consonance/tools/usage-median.js --since <launch> --until <end>`.
- Falsifier (`loop/plan_graph_workchain_2026-12-14.md` "Falsifier"): price-weighted tokens per landed change at least 30% under the 6.06M baseline, AND hub turns per landed change ≤ 12.95. If either misses, the graph goes back to the loop.
