# Hand-back: L379 piece 4, the night's lap read before it is needed (A, L, 2026-12-15 03:5x)

Order: `[chair:MAIN]` 09:33:29Z, from `loop/plan_l379_solid_before_the_night_2026-12-15.md:51-56`. Reads only; nothing built.
Read: `loop/plan_l380_first_t180_graph_2026-12-15.md` (32 lines) against the builder repo at origin/main `908bf51`.
All builder commands ran in `C:\Users\zackn\Downloads\t180-track-builder` (git reads only) or in two detached worktrees under `C:\consonance-scratch\a-l379\`.

## The four answers

**1. Yes: `test/world_steer_axle.test.js` on `origin/a-l372-axle` (5f141e8) runs 4 red, 1 green.**
- checked: `node --test --test-reporter=tap test/world_steer_axle.test.js` in a worktree at 5f141e8, node v24.18.0 → `# tests 5, # pass 1, # fail 4`, exit 1.
- checked: `grep -c ERR_ASSERTION axle_tap.txt` → 4; `grep -cE "TypeError|ReferenceError|MODULE_NOT_FOUND"` → 0. All four are assertion reds, none a thrown error.
- Red: 1 (front shaft steers), 2 (rear shaft steers), 4 (`[wheel.meshes, wheel.verts, wheel.held]` is `[4, 12, undefined]`, wanted `[3, 9, 1]`), 5. Green: 3 (tyre, rim, nut roll with the wheel; the hub steers).
- Test 5 is red only on the new field: its stack is `world_steer_axle.test.js:69:10` (`wheel.held` undefined, wanted 0). inferred: its line 68 (the one-sided shaft keeps tags `[1, 3]`) already passes on today's code, since the failure is the next line.
- What the test pins, for plan :16 ("a hub or axle node is parented to the steering pivot", not checked): the shaft mesh sits under the `WHEEL_` dummy (inside its rim dummy), so it takes the wheel's tag. The hub under `SUSP_` is meant to keep steering (test 3).

**2. `og.js` mixes the floor reflection at `app/home/world/themes/og.js:276`** (at 908bf51):
`const lit = vec4(mix(col.rgb.mul(reflT.g), ssrPass.rgb, clamp(ssrPass.a.mul(reflT.r).mul(1.2), 0, 1)), col.a);`
- checked: `git grep -nEi 'reflect|ssr|mirror|screen.?space' 908bf51 -- app/home/world/themes/og.js` → 10 lines; the one `mix(` with `ssrPass` is :276.
- Around it: :274 builds the pass (`ssr(col, dep, sceneNormal, …)`), :273 limits where it traces (`reflT.r` above 0.5/255), :270 reads the `refl` target.
- The floor's side of the mix: `deckFor` at og.js:160-169, the deck material; :166 writes `refl` (clearcoat Fresnel, AO).
- Outside og.js: the default `refl` writer is `app/home/world/world.js:416`; the SSR node is `app/vendor/three/addons/tsl/display/SSRNode.js` (imported og.js:32). checked: `git grep -nE '\brefl(T)?\b' 908bf51 -- app/home/world`.
- I did not judge whether SSR is the turntable's cause. That is E's node.

**3. Yes: `c-l376-desert` (0174a3c) merges onto 908bf51 with no conflict.** It is 4 ahead, 0 behind, so the merge is a fast-forward in content.
- checked: `git merge --no-commit --no-ff origin/c-l376-desert` in a worktree detached at 908bf51 → exit 0, "Automatic merge went well", 0 unmerged, 7 files, +470. Then `git merge --abort`.
- checked a second way: `git merge-tree --write-tree 908bf51 origin/c-l376-desert` → exit 0, tree 42832b5abbe7, the same tree as the branch tip.
- The plan's landing order, rehearsed as real merges in the same detached worktree: `c-l365-spots`, `c-l372-leftovers`, `a-l372-axle`, `c-l376-desert` → exit 0 and 0 unmerged at each of the four steps. (`c-l365-spots` is 20 behind main, base 25183fb; it still merges clean.)
- **One red on the desert branch as it stands:** `node --test --test-reporter=tap app/test/world-desert.test.js` on that tree → `# tests 12, # pass 11, # fail 1`, exit 1. Test 9, "each set time holds exactly at its anchor height": `dusk.night` is 0.44999999999999996, wanted 0.45 (deepStrictEqual on a float).

**4. No: one allow path as the plan writes it matches nothing, and seven exist only on their branches.**
Counts are `git ls-tree -r --name-only <tree> -- <path> | wc -l`: at 908bf51 | at the node's branch tip | on the rehearsed landing tree.

| node | path in plan :19-23 | base | tip | landed |
|---|---|---|---|---|
| axle | `app/home/world/kn5car.js` | 1 | 1 | 1 |
| axle (allow and tests) | `test/world_steer_axle.test.js` | 0 | 1 | 1 |
| reflect | `og.js` (as written at :22) | 0 | 0 | 0 |
| reflect | `app/home/world/themes/og.js` (the real path) | 1 | 1 | 1 |
| desert | `CHANGELOG.md` | 1 | 1 | 1 |
| desert | `MAP.md` | 1 | 1 | 1 |
| desert | `app/home/world/outside/desert.js` | 0 | 1 | 1 |
| desert | `app/home/world/outside/scatter.js` | 0 | 1 | 1 |
| desert | `app/home/world/outside/sizes.js` | 0 | 1 | 1 |
| desert | `app/home/world/outside/sky.js` | 0 | 1 | 1 |
| desert (allow and tests) | `app/test/world-desert.test.js` | 0 | 1 | 1 |
| desert | `app/home/world/outside/**` | 0 | 4 | 4 |

- `og.js` alone matches no file. inferred from reading `consonance/src-tauri/src/graph_gates.rs:246-266` and its test at :631-637: a glob is anchored at the repo root (`"a/**"` does not match `"b/a/c"`), so the allow entry has to be `app/home/world/themes/og.js`.
- The 0-at-base rows are not a fault. Registration checks a path's form, not that it exists (`graph_register.rs:241-250`). The gates run in the checkout the hand-back's `BASE:` line names (`graph_gates.rs:330-334`), so each path is real once the node's worktree is on its branch.
- "Any new file under `app/home/world/outside/`" needs the glob `app/home/world/outside/**`. The seven files need no glob.

## What the read found beyond the four (for graph_l380.json)

- **The nodes' `tests` lists run only if `land_gates` names `tests`.** The default is `["scope"]` (`brief/BUILDING.md:308`; `graph.rs:62-66`). All three builds are sinks. If `tests` is named: axle is 4 red and desert 1 red today, and reflect has no test named, which the gate answers "names no tests", red (`graph_gates.rs:323`).
- **Every `BASE:` line in a hand-back must resolve to one of the graph's base commits, or scope and tests are red** (`graph_gates.rs:173-205`: `if !matched { return Err(…) }`). The file's header comment says a line "counts only when" it matches, but the code refuses instead of skipping. A builder hand-back that carries a lighthouse `BASE:` line beside the builder one needs both shas in the graph's `base`, or only the builder line in the file.
- **The axle allow-list has no `CHANGELOG.md`.** checked: the last 5 commits on main that touch `kn5car.js` all touch `CHANGELOG.md` (5 of 5). A fix that follows that habit is red on scope as the plan stands. inferred: three sinks each adding a changelog line can conflict at the landing; today's four branches do not.
- **The axle's existing test is not in its `tests`.** `app/test/world-kn5.test.js` names `assemblyOf` 8 times; it is the test that "no other test regresses" most likely means. `assemblyOf` is `kn5car.js:137`; other users are `parse-worker.js`, `themes/mirror.js`, `world.js`.
- inferred, not opened: `c-l372-leftovers` adds `test/vendor_patches_digest.test.js`, so a reflect fix inside the vendored `SSRNode.js` would likely trip it once leftovers lands.
- checked: his checkout's local `main` is 4da9526; 908bf51 is `origin/main`. `git ls-remote origin` → main 908bf51, a-l372-axle 5f141e8, c-l376-desert 0174a3c, c-l365-spots 7b3b3f0, c-l372-leftovers 3867fc6: all five as the plan :10-14 states, and equal to the local tracking refs. No fetch was run.

## Before the runs
- checked: `node consonance/tools/heavy-run.js --wait-game` → "no game of his running"; `--status` → EXCLUSIVE HOLD none, both slots free.
- checked: `tasklist | grep -Eic 't180|acs\.exe'` → 0. His `t180-track-builder.exe` was not running; nothing of his was closed.
- Two test files run in all, one at a time. No browser, no AC, no hub, no window.

## Corrections
- My first repo command failed (`git rev-parse --short HEAD origin/main` chained into a branch listing, exit 128). Rerun as separate commands; no state changed.
- `scratch_dir` read straight from `~/.consonance.json` came back undefined. I used `C:\consonance-scratch`, as the order names it, without resolving it through `scratch.js`.
- The desert test ran on the uncommitted trial merge, not on a checkout of 0174a3c. The two trees are the same (42832b5abbe7), checked after.

## Left out, and why
- The full builder JS set, and the two leftovers tests on the rehearsed tree: the lander's, at the landing.
- Whether SSR is the cause of the turntable fault: E's reflect-read node.
- Writing the axle fix: L380's node, not this read.

## Left on disk or running
- Running: nothing.
- Worktrees: both removed (`git worktree list | grep -c a-l379` → 0). His checkout after: HEAD 4da9526, branch main, 0 changed files.
- `C:\consonance-scratch\a-l379\`: 7 small text files (`axle_tap.txt`, `desert_tap.txt`, `merge_out.txt`, four `seq_*.txt`). Scratch only.
- In his repo's object store: 4 trial merge commits from the rehearsal, reachable from no ref. No branch, tag or stash was made.
- Held commit 44b83f485 (a-l378-starthook): not touched.

BASE: C:\Consonance\lighthouse 241abf67b
SOURCES: exo_memory/loop/plan_l379_solid_before_the_night_2026-12-15.md · exo_memory/loop/plan_l380_first_t180_graph_2026-12-15.md · consonance/src-tauri/brief/BUILDING.md · consonance/src-tauri/src/graph_gates.rs · consonance/src-tauri/src/graph_register.rs · consonance/src-tauri/src/graph.rs · exo_memory/map/README.md
NEXT: MAIN write graph_l380.json when this read is folded in (the `og.js` path, `land_gates`, the BASE rule, the axle allow-list)
