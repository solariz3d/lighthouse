# L382 packet: the first T-180 graph lap (chair, L, 2026-12-15 05:5x)

LAP: L382 — the first T-180 graph lap and the work graph's first live run: axle (A), reflect read (E) then reflect (O), desert (C); Harmonia lands
PARALLEL: "yes. so now we get two birds stoned at once, testing the graph, while also continuing t-180 hub work" (2026-12-15 05:48 L, exo_memory/loop/LAP.md row L382)
L381 (the attic, P, lighthouse `sync_launch.rs`) runs beside this lap; no file is shared.
TIER: prove it (install) — seen at once: yes; cheap to undo: yes
(The nodes build on branches; the landing installs into his hub and pushes the builder's main, so the tier is the install's.)

Graph: `exo_memory/loop/graph_L382.json`. Plan, the why: `exo_memory/loop/plan_l381_first_t180_graph_2026-12-15.md` (its header still says L380/L381; the lap is L382). Read in, before this file was written: A's read `exo_memory/handback/p-l379-nightread-A_2026-12-15.md`.
The chair dispatches the roots: axle (A), reflectread (E), desert (C). The app delivers reflect (O) when E's read is green.

His words, verbatim (plan :3, and LAP.md row L382): 01:01 "yes do it the way you seen and then when its done we test the usage over the night building more t-180 hub"; 02:2x "well damn lets get this shit built and finished right"; 05:48 "yes. so now we get two birds stoned at once, testing the graph, while also continuing t-180 hub work".

What "prove it" means here:
- It is seen at once on his screen, in the hub.
- It is cheap to undo: each node works on a branch, and the builder's main moves only at Harmonia's landing.
- Red first in every node that builds.
- Any node may refuse its order, as badly posed or contradicted by the code, and say why in its hand-back. A refusal hands on red, and the red comes to the chair.

## Rules for every node (the gates check these)
- **Base:** builder origin/main `908bf51` (checked 05:5x on L). Work in your own worktree, `C:\Consonance\t180-wt-<node>`, on the branch named below. The existing branches are on origin only (`origin/a-l372-axle`, `origin/c-l376-desert`): make the local branch from them. His checkout (`C:\Users\zackn\Downloads\t180-track-builder`) is read-only. Never close his `t180-track-builder.exe`.
- **One BASE: line only:** `BASE: C:\Consonance\t180-wt-<node> 908bf51`.
  - Don't carry a lighthouse BASE line, even though your hand-back is committed in lighthouse. The gate refuses a BASE commit that is not the graph's base (`graph_gates.rs:173-205`, A's read). Lighthouse main also moves under other seats, so its diff would never be yours alone.
  - This is a deliberate exception to COMMITTEE.md's "one line per repository", for this graph.
- **Before you hand on:** the worktree must have no uncommitted change to a tracked file (the gates' `clean_tree`).
- **Sinks** (axle, reflect, desert) are checked by `land_gates` `["scope","tests"]`:
  - your diff `908bf51..HEAD` must stay inside your `allow` (in the graph);
  - your `tests` (in the graph) run `node --test` in your worktree, and must exit 0.
- **CHANGELOG.md:** every builder may add its own line, as the repo's habit is. State the change; no quotes of his, no lap ids, no room paths. Harmonia merges the lines at the landing.
- **Hand-back:** write `exo_memory/handback/p-l382-<node>-<pane>_2026-12-15.md` (the exact path is in the graph) and commit it in lighthouse by path. Add one line in `exo_memory/map/<pane>.md`.
  - Then call `hand_on` with the hand-back path. Not call_librarian: the app runs the gates and delivers onward. When the last sink is green, it rings Harmonia once.
  - This is the graph's first live run. If `hand_on` refuses or a gate misreads, do not work around it: hand back red by `call_chair` with the refusal text, verbatim. That is a finding, not a failure.
- **Heavy runs:** in the background, at BelowNormal, under `heavy-run.js`. Headless browsers run with `--mute-audio` and the title `zz-headless-test`. His game never pauses a run, and no frame-time figure is taken while it runs.
- USAGE: read files by section (grep, sed -n), never whole long files.
- USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
- USAGE: prefer a command that returns a number to one that returns pages.

## axle (A): root and sink
His words (`briefs/t180_home_launcher.md:721`): "the type a, and fumee wheels have a bug in reflection point, when they turn, part of the axel is moving with the wheel point out like a knee capper lol".
- **Branch:** `a-l372-axle` (origin 5f141e8; your red test is on it, and 908bf51 is its ancestor).
- **The fix:** in `app/home/world/kn5car.js` (`assemblyOf`, :137). The test's four reds go green, and `app/test/world-kn5.test.js` stays green.
- **Measure against:** `node --test test/world_steer_axle.test.js`. Today it gives 4 fail and 1 pass (A's read §1). Give the before and after counts.
- **Allow:** `kn5car.js`, the test, `CHANGELOG.md`. If the fix needs another file, hand on red and say which.
- **Show it:** a still of the Type A and the Fumee with the wheels turned, before and after, under the hand-back's `_evidence/` folder.
- NEXT: A hand_on exo_memory/handback/p-l382-axle-A_2026-12-15.md when the branch is committed, the tree is clean, and the 4 reds are green.

## reflectread (E): root, commits nothing to the builder
His words (`briefs/t180_home_launcher.md:735`): "how the reflections work in the showroom, the cars reflection on the turntables, it isnt a real reflection how it used to be, when the car is facing or looking away from the camera, the reflection bugs out."
- **The claim to test (inferred, not checked):** the floor's screen-space reflection mix, `app/home/world/themes/og.js:276` (A's read §2), mirrors only what is on screen.
- **Bisect first,** against the kept exes, for when it changed (the brief's first step). Then name the cause with path:line, or say it is not SSR.
- **Name every file the fix must touch.** If it is more than `og.js`, or it touches vendored `SSRNode.js` (`c-l372-leftovers` pins vendor digests), say so plainly. Your green delivers O with the graph's `og.js`-only allow-list, and anything wider means the chair replans: then hand on red.
- **Name the test O should write** (`app/test/world-og-reflect.test.js`): what it can pin in node, without a GPU.
- Your edge's gates are lap, digest and private. No BASE line is needed.
- NEXT: E hand_on exo_memory/handback/p-l382-reflectread-E_2026-12-15.md when the cause is named with path:line and the fix's files and test are listed.

## reflect (O): sink, delivered by the app after E's read
- **Read** E's hand-back, `exo_memory/handback/p-l382-reflectread-E_2026-12-15.md`, in full.
- **Branch:** `o-l382-reflect` from 908bf51.
- **Red first:** `app/test/world-og-reflect.test.js`, the test E names. Then the fix E names, in `app/home/world/themes/og.js`.
- **Allow:** og.js, that test, `CHANGELOG.md`.
  - If E's read says the fix needs any other file, don't widen it yourself. Hand on red, and the chair replans.
  - Likewise if no node test can pin it without theatre.
- **Show it:** stills of the car facing the camera and facing away, before and after (and the old build's, if E's bisect found one), under the hand-back's `_evidence/` folder. His eyes are the check of the look.
- NEXT: O hand_on exo_memory/handback/p-l382-reflect-O_2026-12-15.md when the branch is committed, the tree is clean, and the test goes red→green.

## desert (C): root and sink
- **Branch:** `c-l376-desert` (origin 0174a3c, WIP, 4 commits on 908bf51).
- **Finish stage 1** of `exo_memory/loop/plan_world_in_builder_2026-12-14.md`: the high desert as the base.
- **Allow:** `app/home/world/outside/**`, `app/test/world-desert.test.js`, `CHANGELOG.md`, `MAP.md`.
- **Measure against:** `node --test app/test/world-desert.test.js`. Today it gives 12 tests, 11 pass and 1 fail. Test 9 fails because `dusk.night` is 0.44999999999999996, wanted 0.45, under deepStrictEqual (A's read §3).
  - Decide whether the code should land exactly on the anchor, or the test is wrong to compare floats exactly, and say which with the evidence.
  - Don't loosen the test without that.
- **Show it:** a still of the desert at the hub's day and dusk, under the hand-back's `_evidence/` folder.
- NEXT: C hand_on exo_memory/handback/p-l382-desert-C_2026-12-15.md when the branch is committed, the tree is clean, and the desert test is 12 of 12.

## Harmonia lands (rung once by the app, with every hand-back)
- **Merge order:**
  1. `c-l365-spots` 7b3b3f0 first (his "land it first thing", `handoff_lighthouse_2026-12-14-L.md:109`);
  2. `c-l372-leftovers` 3867fc6;
  3. then axle, reflect, desert.
  A rehearsed all four branches except reflect and found no conflicts (A's read §3).
- **Tests:** the full builder JS set, against the base by name.
- **Evidence:** show him the before and after stills before the install. Announce the hub window to him, through the librarian, before it opens.
- **Push,** then ring the librarian once.

BASE: C:/Users/zackn/Downloads/t180-track-builder 908bf51
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\plan_l381_first_t180_graph_2026-12-15.md · C:\Consonance\lighthouse\exo_memory\loop\graph_L382.json · C:\Consonance\lighthouse\exo_memory\loop\LAP.md (row L382) · C:\consonance-scratch\main\packet_l380_first_t180_graph_2026-12-15.draft.md · builder `git rev-parse` origin/main 908bf51, c-l365-spots 7b3b3f0; `git branch -a -v` origin a-l372-axle 5f141e8, c-l372-leftovers 3867fc6, c-l376-desert 0174a3c
NEXT: each root hand_on its hand-back path (above) when its node's condition holds; the app delivers O on E's green and rings Harmonia on the last sink
