# BEFORE timing: tier-gate tests (base bb6badbb8, node v24.18.0)

All commands ran from `C:/consonance-scratch/e-l398-base/consonance`. `$W` is this folder. The tree was clean afterwards (`git status --short`).
Wall time is from `date +%s%N` around the command. Other helpers share this machine; its load was not recorded.

## 1. Wall time
| command | run | wall s | tests / pass / fail |
|---|---|---|---|
| `node --test --test-reporter=tap hooks/tier-gate.test.js` | 1 (first) | 45.04 | 72 / 72 / 0 |
| same | 2 | 15.38 | 72 / 72 / 0 |
| same, with `NODE_OPTIONS="--require $W/preload.js"` (spawn counter) | 3 | 15.71 | exit 0 |
| `node --test --test-reporter=tap hooks/tier-gate.lap.test.js` | 1 (first) | 1.55 | 10 / 10 / 0 |
| same | 2 | 1.55 | 10 / 10 / 0 |
| same, with the spawn counter | 3 | 1.79 | exit 0 |

**Use 15.4 s, not 45 s, as the BEFORE for tier-gate.test.js.** In run 1 the extra time is in three tests near the end of the file: 21.4 s
(line 804), 5.9 s (754) and 2.9 s (776). Each took about 1 s or less in run 2. The other 69 tests sum to 13.8 s in run 1. A cold start would slow the
early tests, so this looks like a stall on the machine (inferred; cause not found). A before/after taken from one run each could be wrong by 3x.

## 2. Slowest tests, `node $W/top.js <run>.tap`
tier-gate.test.js, ms, ordered by run 2:

| line | test | run 2 | run 1 |
|---|---|---|---|
| 353 | PowerShell Set-Location and aliases | 2092 | 2516 |
| 322 | denies a git commit with no TIER | 1818 | 1497 |
| 609 | passes L307 once L306 landed | 1275 | 1345 |
| 673 | openSet through the hook | 1053 | 1058 |
| 754 | F10 ledger fault | 1004 | 5933 |
| 622 | judges a commit, second lap | 981 | 963 |
| 689 | the machine: env, tag, none | 780 | 911 |
| 658 | pane LAP.md differs from the room's | 766 | not in its top ten |
| 701 | B1 new packet, earlier date | 713 | 876 |
| 286 | denies a Write with no TIER | 563 | not in its top ten |

50 of the 72 tests take under 20 ms each.

tier-gate.lap.test.js (all ten tests; the six rule tests take 0-2 ms):

| line | test | run 2 | run 1 |
|---|---|---|---|
| 111 | Edit keeps its lap id after landing | 406 | 457 |
| 130 | reader unloadable, tier deny plus off line | 300 | 261 |
| 121 | Edit moves an undated packet | 329 | 321 |
| 142 | openSet row with no id | 290 | 269 |

Start-up and exit (run 2 wall minus the sum of test times): main file 15377 - 14791 = 586 ms (4%); lap file 1551 - 1327 = 224 ms (14%).
For scale, `node --test $W/empty.test.js` took 159, 182, 180 ms and `node -e 0` took 80, 95, 107 ms.

## 3. Why: child processes
`node $W/count.js $W/<file>.spawns hooks/<file>.js`, from run 3. The test process that `node --test` starts is not counted.

| | tier-gate.test.js | tier-gate.lap.test.js |
|---|---|---|
| hook runs (node) started by the tests | 61, 8.40 s | 4, 0.41 s |
| git started by the tests | 109, 6.57 s | 17, 1.04 s |
| of those, `git init` | 26 | 4 |
| git started inside the hook (included in the hook time) | 88, 3.32 s | 2, 0.08 s |
| **total child processes** | **258** | **23** |

- Main file: 8.40 + 6.57 = 14.97 s of a 15.71 s run is waiting on child processes. No sleeps in either file.
- Repeated set-up is the largest avoidable part: `lapRoom()` (line 568) runs init, add, commit and rev-parse, about 243 ms, and is called 22 times.
- A hook run that uses no git has a median of 72 ms (37 runs); one that uses git, 216 ms (24 runs). The Set-Location test makes 9 of the latter.

## 4. Cut proposal (savings are ESTIMATES; nothing was changed or tried)
| # | cut | saves |
|---|---|---|
| 1 | `lapRoom()` skips git unless asked. 16 of the 22 rooms never use it: only `open`/`dropped`/bad-status rows, read from a Write or Edit. Keep git in the three rooms at 609, the one at 622, the pane room at 658, and 701. | 16 x 243 ms = ~3.9 s |
| 2 | Same in tier-gate.lap.test.js: lines 121, 130 and 142 need no git; 111 does. | 3 x 250 ms = ~0.75 s |
| 3 | Set-Location test (353): one spelling through the hook, the other eight in-process through the exported `packetsInCommit(command, cwd)`, asserting it finds the packet. | 8 x ~72 ms = ~0.6 s |
| 4 | B3 (717): move its room-wide-note assertion onto the "no tag" deny already run at 693. | ~0.1 s after cut 1 |

Main file: about 15.4 -> 10.8 s. Lap file: about 1.55 -> 0.8 s.

- **Do not copy a ready-made repo per room.** `node $W/copycost.js <base>/tools/lap-open.js`: build 237 ms, copy 308 ms (medians of 7).
- Sharing one room between tests is riskier than cut 1: tests read the room's ledger, replace its reader and commit into it.
- Further, but needs a change in tier-gate.js: export the judging step of `main()` so most of the 37 no-git hook runs go in-process. Ceiling
  37 x 72 ms = 2.7 s, less whatever is kept. `LAP_STATE` is cached per process and would need a reset. Keep the fail-open and stdout tests as real runs.

Tests that mostly pin wording: none pins only wording, since each also asserts a decision. Closest, where another test already proves the decision:
- lap.test.js:72, no-LAP refusal names the open lap (deny proven at tier-gate.test.js:508).
- lap.test.js:99, malformed PARALLEL quoted with its form (deny proven at tier-gate.test.js:487).
- tier-gate.test.js:717 (B3), an exact note (deny proven at 689); it does prove the note is absent when a machine is set.

The first two take about 0 ms, so removing them saves nothing. They were written to catch named mutants (5 and 23), so removing them would let those survive.
tier-gate.test.js:542 (F2) repeats 482 and 487, also at no cost.

## 5. Mutation runners (read, not run)
Both work the same way. For each mutant: make a temp tree with copies of the named files, replace one exact string in the copy (it must occur exactly once,
else NOT APPLIED), run the suite(s) whole and serially with `--test-concurrency=1`, count any failure or hang as caught, delete the tree. Limit 180 s per run.
An unmutated control runs first per suite group. Both take the heavy-run lock, and a wait for it is not in the estimates.

| | tier-gate.mutants.js | lap-gate.mutants.js |
|---|---|---|
| mutants listed | 63 | 95 |
| tier-gate.js | 56, runs tier-gate.test.js only | 46, runs tier-gate.test.js + tier-gate.lap.test.js |
| other | 7 in tier-time.js, runs tier-time.test.js | 49 in dispatch-gate.js, runs dispatch-gate.test.js |
| anchors that match on this base (`node $W/anchors.js <base>`) | 63 of 63 | **81 of 95** (43 + 38) |
| ESTIMATE, full run | 57 x 15.38 + 8 x 0.27 = 879 s, **~15 min** | 44 x 16.93 + 39 x 25.69 = 1747 s, **~29 min** (~35 min if all 95 applied) |

Extra timings, one run each: `node --test --test-reporter=tap tools/tier-time.test.js` 0.27 s (11/11/0);
`node --test --test-reporter=tap hooks/dispatch-gate.test.js` 25.69 s (81/81/0).

- The estimates assume a mutated run takes as long as a clean one. If every run were as slow as run 1, tier-gate.mutants.js would take ~43 min.
- Cuts 1-4 would save about 4.6 s x 57 = ~4 min on the first runner and about 5.3 s x 44 = ~4 min on the second (estimates).
- **lap-gate.mutants.js already has 14 stale anchors on the base, so a full run exits 1 whatever the tests do:** 24, 33, 42, 46, 47, 48, 64, 65, 66, 80, 86, 87, 88, 89.

## Not checked
- What stalled run 1. Whether either runner's control is green in its temp tree. Whether the cuts keep every mutant caught.
