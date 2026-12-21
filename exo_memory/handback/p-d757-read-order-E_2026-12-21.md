# D757 read-order (E): an adversarial read of C's `c-d757-order` (the private refusal before the credit switch)

VERDICT: GREEN

No BLOCKING finding. Four non-blocking notes are below; none of them is C's regression.

## Pass 2 (D757 reword, 2026-12-21): the record carried onto `e-d757-reword`, its private-folder paths described instead of named
Packet: `exo_memory/loop/packet_d757_reword_E_2026-12-21.md`, graph node `reword` (a sink, so its hand_on goes to Harmonia). Tier: just do it. The record was carried from `e-d757-read-order` (ead96dc76) with its evidence onto a new branch, `e-d757-reword`, off 02c59c43f5277f5fe9a6625346031577921629b8, in the worktree `C:/consonance-scratch/e-d757-reword`. The verdict, the checks and their figures, and the notes are as they were. Only the wording that named a path changed.

- **What changed in the text.** The gate's rule found five lines, not two. checked: the rule run on the pass-1 text → lines 26, 32, 34, 38 and 43 of that text: check 4 (the sweep's fixture files and the Third Place form), check 7 (the CLI smoke's path), check 9 (C's missing-file test line), N2 (the sibling folder's name), and correction 1 (the smoke's path). Each path is now described, not written out. That five matches Harmonia's count (`p-d757-land-R_2026-12-21.md:93`, "E's record has 5 hits"). The packet named checks 4 and 7, but 9, N2 and correction 1 had to change too for the gate to pass.
- **MEASURE, the private gate's own check.** The gate (`graph_gates.rs:339-348`) calls `mcp::points_into_private` on the hand-back's whole text. I compiled that function verbatim, `mcp.rs:38-63` at base taken with `sed -n 38,63p`, together with a `main` that reads a file and prints the result for the whole text and for each line (`rustc -O --edition 2021`, a scratch exe, not committed). Run on this record: `whole-text points_into_private: false`, `lines hit: 0 []`. On the pass-1 text: `true`, 5 lines. Control: a planted file whose one line names the private folder by a Windows absolute path → `true`, 1 line.
- **Varied check, a second implementation.** The JS port `pointsIntoPrivate` (`consonance/tools/haiku-reader.js`, exported at :432) was run on this record → `false`, 0 lines. On the same planted control → `true`.
- **N1 done.** `consonance/src-tauri/src/MAP.md:230`: "24 node tests" changed to "37 node tests". checked: `node --test --test-reporter=tap consonance/tools/haiku-reader.test.js` at base 02c59c43f → rc 0, `# tests 37`, `# pass 37`, `# fail 0`. Varied: `grep -cE "^\s*test\(" consonance/tools/haiku-reader.test.js` → 37. N2-N4 stay as notes.
- **For Harmonia: the evidence still names fixture paths.** The gate reads only the hand-back. Run on each evidence file, the same rule hits `sweep-off-vs-base-on.txt` (18 lines) and `sweep.cjs.txt` (8 lines). Those lines are the sweep's made-up fixtures, created in a temp tree (`note.txt`, `t.txt`, `missing.md`): the same kind of literal as C's shipped test line, and not names from the real private folder. I kept them, because rewording evidence output would change the evidence. If your varied scan over added lines should be clean too, the only change needed is to drop those two files from the land. The other 15 evidence files hit 0. The pass-1 map line also hit (the sibling folder's name), and its carried copy is reworded.
- **READ FIRST opened.** 4: §4-§5 of `handback/p-d757-land-R_2026-12-21.md`, read through `grep` at :8, :27, :92-93 and :99. 6: my own record, all of it. Items 1, 2 and 3 I read only as the packet quotes them. 5 (A's follow-on list) and 7 (the t180 research) I did not open, because neither bears on rewording this record.
- **My correction.** I first took the packet's "checks 4 and 7" as the whole of it. The first run of the gate's own rule showed five lines. The general form: before rewording to pass a gate, run that gate's own rule on the whole file, rather than trusting the list of what tripped it.
- **Pushed.** `git push origin e-d757-reword` → new branch; checked: `git ls-remote origin refs/heads/e-d757-reword` → 9f96c43cf45603583d387c12cbfb120c4c5bfba8, the commit that carries this record. The credential scan's row is push-gate.jsonl 2026-12-21T20:33:22.317Z, `"decision":"allow"`, scanned `e-d757-reword`. This line was added in a second commit, pushed the same way.
- **Left on disk:** the worktree `C:/consonance-scratch/e-d757-reword` (branch `e-d757-reword`, pushed), which holds this record until the land. The pass-1 worktree `C:/consonance-scratch/e-d757-read-order` and its branch are still there, superseded by this one. I removed neither, because removing them is the lander's call once this lands. Nothing is left running.

Packet: `exo_memory/loop/packet_d757_read-order_E_2026-12-21.md`, graph node `read-order` (a sink, so its hand_on goes to Harmonia). Tier: prove it (a read; I built nothing). What I read: C's branch `c-d757-order` at **ded07dd1183c07526109413e73b2ed72cc016e47** (checked: `git ls-remote origin` → refs/heads/c-d757-order is that sha), against base 1036e1e399c355101e2bb78a2aa4eecb58e31c2e. I ran everything in a detached worktree at C's head, `C:/consonance-scratch/e-d757-c-head`. I did not quote any of C's figures; every figure below is my own run.

READ FIRST opened: 2, 4 and 5 (`handback/p-l397-land-R_2026-12-21.md:158-162`, the haiku_read cause), and 6 in part (`research/api_credit_lane_2026-12-21.md:43`, the Must line, plus a grep for "private" in that file → no line). Items 1 and 3 I read only as the packet quotes them; I did not open the memory or `map_l397_fix_2026-12-21-D.md`, because neither bears on the reader's order. From the map I read piece 3 (`map_after_l397_2026-12-21-D.md:20`).

## What C changed (checked: `git diff 1036e1e39 ded07dd11 -- consonance/tools/haiku-reader.js consonance/tools/haiku-reader.test.js`)
- `privateGuard(given, root)` sits at the top of `read()`, ahead of `readSwitch`. It checks the path as given, then its real path; a path that doesn't resolve is passed on to `loadFile`, which repeats both checks.
- Two tests: a private path with the switch off, and a junction into the private folder with the switch off.
- The order is still right against the research. checked: `research/api_credit_lane_2026-12-21.md:43`, "with the switch off, no request reaches the API and no credential is read (a test)". The guard reads no file content and no key, so that Must still holds. The research says nothing about the private refusal (grep -n -i private → 0 lines), so nothing in it puts the switch first on purpose. C read this correctly.

## The checks (evidence in `p-d757-read-order-E_2026-12-21_evidence/`)
1. **Green at C's head.** `node --test --test-reporter=tap consonance/tools/haiku-reader.test.js` → rc 0, **37 pass / 0 fail** (`green-c-head.tap`).
2. **Red with the base reader under C's tests.** I swapped `haiku-reader.js` back to base's blob, ran the same command, then restored it (`git status --short` → clean) → rc 1, **35 / 2**. The two failures are exactly C's new tests, #28 and #29 (`red-base-code.tap`).
3. **My own mutants**, six that differ from C's mutA-C. Each one replaces an exact string that matches once, runs the same command, and restores the file (`restored identical: true`). Script: `mut.cjs.txt`; output in `mutants-E.txt` and `m*.tap`. **All six were killed:**
   - mD, the guard drops its as-given check → 36/1, #28 red.
   - mE, the guard resolves against cwd instead of `root` → 36/1, #29 red.
   - mF, the guard rethrows on a path that doesn't resolve → 36/1, #17 red (an existing test: "a directory, a missing file and a binary file are each refused before any call"). So C's correction 3 is covered by a test.
   - mH, the guard's real-path check reads `given` instead of `real` → 36/1, #29 red.
   - mK, the key's variable read before the guard → 35/2, #25 and #28 red. So the new test's "never reads the key" (`touches.n` 0) measures something real.
   - mL, the guard skips relative paths → 35/2, #28 and #29 red.
4. **Differential sweep, 30 path forms** (`sweep-off-vs-base-on.txt`, script `sweep.cjs.txt`). I compared C's reader with the switch off against base's reader with the switch on, in a temp tree with one file in the consonance private folder, one in the Third Place's subfolder of it, and three junctions (`door`, `cdoor`, `pdoor`). Forms: case, backslashes, `%2f`/`%5C`, `..`, `./`, `//`, trailing dot and space, `:$DATA` streams, absolute (both slash kinds), the Third Place subfolder written relative, the junctions, missing files, directories, NUL, empty.
   - Refused as private at base with the switch on but not by C with the switch off: **0 of 30**.
   - Ordinary paths newly refused as private: **0**.
   - One change: `door`, a junction to the private *folder*, now gets the private refusal instead of base's "door is a directory". That is stricter, and correct.
5. **Cargo at C's head**, switch unset on D (checked: `grep -c api_credit_helpers ~/.consonance.json` → 0). Command, from `consonance/src-tauri` with `CARGO_TARGET_DIR=C:\consonance-scratch\.build\E`: `node ../tools/heavy-run.js --run --priority belownormal --cmd "…" -- cargo.exe test haiku_read` → rc 0, `mcp::haiku_read_tests` **3 passed / 0 failed** (`cargo-c-head.txt`). The tests run the checkout's own reader: `repo_root()` under `cfg(test)` is `CARGO_MANIFEST_DIR/../..` (`main.rs:511-519`).
6. **Cargo control, varied from C's.** C's control swapped in base's whole file; mine swaps only the order (the switch's two lines moved above the guard) in C's head. Same heavy-run command, filter `haiku_read_tests` → rc 101, **1 passed / 2 failed**, panicking at `mcp.rs:6930` and `:6938`. Then I restored the file (`git diff --quiet` → restored-clean) (`cargo-control-mutant.txt`).
7. **CLI smoke** at C's head with the live config (switch unset): `node consonance/tools/haiku-reader.js --path <a made-up .md file in the private folder> --question q` → "haiku-reader REFUSED: the path points into the private folder (the path is not echoed)", exit 2. Control: a plain path (`--path consonance/tools/haiku-reader.js`) → the off answer, exit 2. Both rerun after the cargo control restored the file (`cli-smoke.txt`).
8. **Callers.** `grep -rln haiku-reader` over consonance and dev (js, cjs, mjs, rs, ps1, sh, json, html) → mcp.rs (`haiku_read_run`, which spawns the CLI and is covered by 5 and 6), credit-pace.js (the ledger path only, :12-13 and :41), and portable-paths.baseline.json (a line key of the test file). `ask()` takes no path, so the "reads the switch first" text about it (`haiku-reader.js:56`, `MAP.md:232`) is correct and not stale.
9. **Portable-paths gate**, at base (my worktree) and at C's head, each `node consonance/tools/heavy-run.js --run --priority belownormal … -- node consonance/tools/portable-paths.js` → rc 0 at both, the same "46 baselined site(s)" line, no new site (`portable-paths-*.txt`). inferred: C's new test lines (a missing file in the private folder, the junction) need no baseline row. I ran no planted-site control for this gate, so the claim rests on its rc and an output identical to base.

## Non-blocking notes (none is C's regression; each holds at base too)
- N1. `MAP.md:230` still says "24 node tests". At base there were 35; at C's head there are 37. The count was stale before C, and C didn't reshape the file, so the rule didn't require C to change that line. A one-word fix for whoever next touches MAP.md. (Done in pass 2, above.)
- N2. `pointsIntoPrivate` matches by substring, so a file in a sibling folder whose name is the private folder's name plus one letter is refused as private, at base and at C's head (sweep row). That over-refuses and is safe, and it is a port of mcp.rs's `points_into_private`. Leave it unless he wants it narrowed.
- N3. With the switch on, `door/missing.md` (a junction into the private folder, missing file) gets "no such file: door/missing.md" from `loadFile`. That tells the caller a name is absent from the private folder, through a junction; it was the same at base. With the switch off, it now gets the off answer. A guard on the parent directory's real path would close it. Out of this piece's scope.
- N4. The guard does a `realpathSync` (filesystem metadata only) before the switch. That keeps the research's Must (no request, no credential), but it is a disk touch with the lane off. Recorded, not a finding.

## Corrections, mine
1. My first CLI smoke (`--path` to the made-up file in the private folder) printed the **off** answer, not the refusal. The cause was mine, not C's: the cargo control from check 6 was running in the background and had the switch-first mutant in that same file at that moment. I reran the smoke after the control restored the file → the refusal, exit 2 (check 7). General form: never smoke-test a file that a background mutant run is still holding.
2. The first fetch for `origin/c-d757-order` in the room checkout found no ref, because the room's remote-tracking refspec doesn't carry it. `git ls-remote origin` showed the branch at ded07dd11. I fetched it by explicit refspec in my worktree.

## Left out, and why
- I built nothing and edited no file of C's (packet: "You build nothing").
- No full suite: that is the lander's job. I ran the touched file's node tests, the cargo filter, and the portable-paths gate.
- READ FIRST 1 and 3 were not opened (above).

## Left on disk
- `C:/consonance-scratch/e-d757-c-head`: a detached worktree at ded07dd11, clean (checked: `git status --short` → empty). Removed before the hand-on (`git worktree remove` → removed-c-head).
- `C:/consonance-scratch/e-d757-read-order`: my branch `e-d757-read-order`, holding this record until the land.
- The build dir `C:\consonance-scratch\.build\E` (cargo test profile), reusable.
- Nothing is left running: both cargo jobs and both portable-paths runs exited.

BASE: C:/consonance-scratch/e-d757-reword 02c59c43f5277f5fe9a6625346031577921629b8
NEXT: R (Harmonia) land e-d757-reword (this record, its evidence, MAP.md:230 and map/E.md) when D757 pass 2's other nodes are in
