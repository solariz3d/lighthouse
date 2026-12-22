# L398: where the JS suite's seconds go (helper 1, by running and measuring)

"Base" = seconds in `../base-serial.log` (`node h1/base.js 40`): 229 files, 2,177 s, 227 green, 2 failed (`actors.evidence`, `carrier-drift`, both red in that checkout already).
My own runs are one file at a time through `h1/run.js`, which copies `runFile`'s TEMP handling; most use the tracer `h1/trace.js`. The base run and other helpers shared the machine, so single figures move a lot (`sessionstart-body` took 60 s once and 27 s later). Read savings as +/- 25%.

**The checkout changed while I worked.** Someone edited test files in it from 01:13 on. Runs marked [edited] used the edited file; the others used a file as at HEAD (or, for gen-consumer's first run, HEAD plus 3 comment lines). I changed no repo file.

## Ten biggest cuts
| # | file | base s | where the seconds go | evidence | cut | saves | changes what is tested? |
|---|---|---|---|---|---|---|---|
| 1 | gen-consumer.test.js | 275 | 57 generator builds in one process, many with the same arguments: 87k file reads (46 s), 33k writes (42 s), git 33 s | `sum.js out/*tools_gen-consumer.test*.trace` | share one read-only dry build; run independent builds beside it | 200, MEASURED: 279 s before, 75 s [edited] | No, if the shared tree is proved unmodified. The edit freezes the report and hashes the tree; I did not review it further |
| 2 | forget-rate.test.js | 178 | one test (171.6 s) runs the tool on full history: 5,880 separate `git cat-file -s` = 149 s | trace; `node forget.js` | forget-rate.js: one `git cat-file --batch-check` | 120-150, MEASURED: tool 142 s to 20.5 s, output byte-identical (`cmp`) | No |
| 3 | corpus-age.test.js + shelf-recursion.test.js | 108 + 37 | `review()` searches the whole repo's text 3 times per file name, 1,821 names; 3 calls + 1 call | cpu profile: 82.7 of 94.9 s in `review`; `node corpusage.js` | corpus-age.js:193: `includes(base)` alone is equivalent (name and path contain it); better, one pass for all names | about 108. MEASURED per call: 26.9 s to 16.5 s (one includes) or 4.0 s (one pass), rows identical | No |
| 4 | carrier-drift.test.js + dream-gate.test.js | 108 + 29 | 10 scans of the real tree at about 11 s; 60% is garbage collection, from a per-character JS array in `collapse()`. dream-gate runs the same tool twice via carrier-drift-watch | `prof/cd1.cpuprofile`; `node collapse.js` | carrier-drift.js:313: typed array and slices | about 88 (73 + 15). MEASURED per scan: 10.8 s to 3.5 s, result JSON identical; the file totals are inferred | No. Also peak memory 3.5 GB to 0.66 GB, which matters in parallel |
| 5 | launch.park.test.js | 124 | 35 s and 22 s are two tests of the real 20 s fetch ceiling; 14 others are PowerShell launches and git fixtures, one after another | `tests.js out/*park.test.js.log` | run its 16 tests at once; each has its own world | about 85, INFERRED (floor is the 35 s test) | No, if timing bounds still hold under load. Shortening the ceiling WOULD change it |
| 6 | install-only.test.js | 92 | 76 PowerShell installer runs, 1.3 s each, in series at HEAD | trace | run them concurrently, each with its own repo copy and home | 72, MEASURED: 19.5 s [edited] against base 92 | No (50 passed; I did not compare test names with HEAD) |
| 7 | second-vantage.test.js | 64 | two tests make and remove a real worktree of the whole 24k-file repo: 70.1 of 73.4 s | `verbs.js`; second-vantage.test.js:88, :103 | point those two at a small two-commit repo, as the D632 test does (0.59 s) | about 60, INFERRED | Slightly: same code and real `git worktree`, no longer on the real repo |
| 8 | every process that runs the generator (scratch x3, identity-diff, fixture-scope, consumer-fork-wiring, gen-consumer) | in 41, 18, 17, 17 | `publicLinks` asks git 293 questions, one process each | `node pubgit.js` | gen-consumer.js:1458-1470: one `cat-file --batch-check` + one `rev-list origin/main` | about 51 outside row 1. MEASURED: 10.2 s to 0.19 s per process, same answers; file totals inferred | No |
| 9 | state-sync.test.js | 143 | 1,641 git processes = 132 s (clone 170x/32 s, push 68x/23 s, config 283x/11 s, init 104x/10 s); 4 waits of 1.5 s | `verbs.js`, `sum.js` | build one fixture and copy it; split the file so its cases can run beside each other | about 20 from config and init, INFERRED; splitting saves wall time only | No, if each case still gets its own copy |
| 10 | ledger-union.test.js | 25 | 14 waits of the tool's 1.5 s settle time (21 s), 11 of them in one loop over file kinds | trace; ledger-union.js:324 | run that loop's 11 children concurrently | about 16-18, INFERRED | No. Shortening the settle time would |

## Other slow files (no measured cut)
| file | base s | where |
|---|---|---|
| heavy-run | 71 | 67 PowerShell probes (33 s) plus deliberate real-process waits |
| sessionstart-body | 67 | 504 git, 60 node; my first run had single `git commit` calls of 4-8 s, the second did not: machine load |
| landing-train / handoff-check / janitor | 45 / 40 / 23 | 743 / 582 / 606 git processes, mostly fixture building |
| tier-gate, push-gate, close | 29, 22, 22 | git fixtures and node hook starts |
| librarian-cite | 27 | one test over the real notes: 18 s, 114 `git blame` |
| state-block | 22 | 60 `git log`, 14 s |
| dispatch-gate | 20 | 360 node starts; its mutation test runs the whole suite twice more |
| launch.fuse | 17 | a fixed 8 s wait proving a killed update stays dead; it can overlap other tests, not shrink freely |

Not examined: worktree-sweep 27, touched-tests 27, install-failclosed 26, stop 17, install-holds 16, third-place-gate 16.

## The suite in general
- It is process starting, not test logic: 50 traced files started 18,722 processes, 16,482 of them git and 1,979 node (MEASURED). A node start is about 70-90 ms here, git 25-35 ms, PowerShell about 550 ms (`node boot.js`).
- The runner is strictly serial. 144 of 229 files take under 2 s and total 61 s; the cost is in about 40 files.
- **Parallel running alone cannot reach 4 minutes: gen-consumer alone is 275 s.** Ideal packing of the base times (`node sched.js`, contention NOT modelled, so a floor):

| jobs | now | after the ten cuts |
|---|---|---|
| 1 | 2177s | 1412s |
| 4 | 544s | 353s |
| 8 | 275s | 177s |
| 12 | 275s | 118s |
| 16 | 275s | 117s |

- What did NOT help (MEASURED): node's compile cache (84 against 88 ms a start); turning off git fsync, gc and maintenance (handoff-check 46.4 against 47.7 s).
- Which git is first on PATH matters: `Git/cmd/git.exe` 38 ms a call, `mingw64/bin/git.exe` 23 ms (`node gitways.js`). At 16,000+ calls that is about 4 minutes of serial time (INFERRED). I do not know which one the base run used.

## Noticed
- dream-gate runs the real `checkpoint.py --write` in C:/Consonance/lighthouse (precompact.js:69), so every suite run rewrites the live, gitignored `exo_memory/loop/CHECKPOINT.md`. My one run of that file did so too, twice, at about 01:07. Something rewrote the file again at 01:19.
- second-vantage and shelf-recursion touch the shared checkout (worktrees; a probe file in `exo_memory/loop/attic`), so a parallel runner must keep them apart from files that read `git status`.
