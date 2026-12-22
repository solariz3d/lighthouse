# h4: which of the 229 JS test files disturb each other when run 16 at a time

Read at bb6badbb8 in C:/consonance-scratch/b-l398-jssuite. Static read only: no test was run by me. consonance/tools/js-suite.js and js-suite.test.js
were being edited during the read (585 -> 674 lines; `--jobs` and `JS-SUITE: SHARES` appeared). SHARES names below are suggestions.
Paths: `tools/`, `hooks/`, `ui/`, `launch.*` are under consonance/. [seen] = read in the source or on disk. [inferred] = my reasoning, not observed.

Short answer: one real in-tree collision (group A), one shared-.git writer that nothing in the suite reads (B), three files that write the live
machine even when run alone (section 2), and a larger set that is only sensitive to load (section 3). I expect load to cause more reds than sharing.

## 1. Groups that share one thing, with at least one writer

### A. The checkout, as `git status` sees it. Suggested name: `tree`
Writers, both unignored (`git check-ignore` exits 1 for both paths) [seen]:
- tools/shelf-recursion.test.js:161-172 makes exo_memory/loop/attic/PROBE.md, walks loop/, then removes both. Window = one walk of loop/.
- exo_memory/loop/d121_relay/harness.test.js:114-115 writes harness.lock beside harness.js (harness.js:25,28), then removes it. Window about a millisecond.

Reader that goes red:
- tools/gen-consumer.test.js:964-1007. It runs `git status --porcelain` itself (:965), then compares with fresh status calls inside
  commitIdentity (:969-973, gen-consumer.js:1187) and two builds (:980-983, :990-992), plus the CUTOFF text of a third (:1004-1009). A file that is
  there for some of these calls and not others is a red. In a tree that is already dirty, :973 (the count) can still go red.
  The exposed span is several seconds (a build is about 1.9 s by js-suite.js's own comment), so shelf-recursion is the likely hit, harness an unlikely one.

Readers of the same status that do not go red on it [seen in source, outcome inferred]:
- gen-consumer.fixture-scope, identity-diff:76, consumer-fork-wiring:28, scratch:92 and :101: each builds once with allowDirty or dry and does not compare status.
- state-block (state-block.js:75), sessionstart-state (runs state-block), chain-status (chain-status.js:462): they print a count; I found no assert on it.

Walkers of exo_memory/loop that skip `attic` by name, so PROBE.md cannot reach them: corpus-age (corpus-age.js mdFiles), shelf-tier:118, shelf-recursion's own walk (:39).
`git ls-files` readers list tracked files only, so neither plant reaches them: portable-paths, text-census, librarian-notes:102, corpus-age.js:142.

Minimum fix: keep shelf-recursion and harness from running beside gen-consumer.test.js. They need not avoid each other.

### B. The shared git repository. Suggested name: `git-worktrees`
- Writer: tools/second-vantage.test.js:88-112 (two tests) makes second-vantage.js:432 run a real `git worktree add --detach` and :442 `worktree remove --force`
  against sv.REPO, i.e. C:/Consonance/lighthouse/.git. The folder is private (:429); the .git/worktrees entry is not. It checks out the whole repo twice.
- Readers in the suite: none found. janitor, worktree-sweep, leftovers, handoff-check, landing-train and mutant-harness tests use their own temp repos.
- Outside the suite: any live `git worktree list` / `prune` sees the entry; a file killed at the timeout leaves it behind.
- Everything else on the real repo is a read (show, log, cat-file, grep, ls-tree, hash-object without -w): carrier-drift, claimrec, s40-strip, install-manifest,
  landed-live, corpus-age, attached:141, consumer-relabel:140, forget-rate, jev-variants, push-gate:234. They depend on HEAD not moving during the run.
- `git status` may refresh the index under index.lock, but skips that when the lock is held, so status calls do not fail each other [inferred from git's behaviour].
  No test does add, commit, stash, checkout or config on the real repo.

### C. js-suite / heavy-run on the live data folder: no pair found
heavy-run.test.js gives every row its own CONSONANCE_DATA; landing-train injects its hold; js-suite.test.js and touched-tests.test.js set JS_SUITE_ROOT, which takes no lock.

### D. CPU, disk and process ids (no file, but a real coupling)
- Heaviest neighbours: big-transcript (writes and reads 541 MB, its header), heavy-run, gen-consumer and its build variants, second-vantage (two full checkouts),
  pane-hidden (headless browser), launch.fuse / launch.park and the install-* files (PowerShell).
- Process-id reuse: a test takes the pid of a child that has exited and relies on it staying dead. More processes make reuse likelier:
  tools/relaunch.test.js:115 and :131 (a reused pid makes relaunch.js wait, then the 30 s limit kills it), jev-shadow-runner:126 and :138, heavy-run:1782.
  Low chance per run [inferred].
- No test counts or kills node/chrome by name on the real machine: leftovers and janitor get injected process lists.

### E. Ports, pipes, mutexes: no collision
Every listener uses port 0 (launch.park:272, heavy-run:1195, pane-hidden:153; the browser uses --remote-debugging-port=0). Pipe names in send-gate and inbox-token are strings.
gen-consumer.build's mutex carries its pid (:659); its other row only reads the app's mutex and accepts either answer (:680).

## 2. Files that write somewhere not private, even when alone

| file | writes | evidence |
|---|---|---|
| hooks/precompact-preserve.test.js | appends rows to the LIVE C:/Consonance/data/precompact.jsonl | runs at :33, :41, :47 and :84 set neither CONSONANCE_DATA nor the log path; the hook appends at precompact-preserve.js:175. The live file holds 456 rows with session_id "s1"; the last two are 07:05:18Z and 07:06:43Z today [seen] |
| hooks/dream-gate.test.js | (a) `<room_path repo>/exo_memory/loop/CHECKPOINT.md`, here in C:/Consonance/lighthouse | it runs every installed hook ungated (:414); dev/shell/hooks/precompact.js finds the repo from ~/.consonance.json and runs `py checkpoint.py --write` (checkpoint.py:554). USERPROFILE is not redirected (:330-341). File mtime 01:09:58 today, which fits but does not prove a test wrote it |
| same | (b) ~/.claude/shell/pulse_state.hooks.json | userprompt_pulse.py:51-54,277 ignores CONSONANCE_SHELL_DIR and names the file after its cwd (hooks/). File exists, mtime 01:07:08 today [seen] |
| tools/second-vantage.test.js | the shared .git (group B) | second-vantage.js:432, :442 |
| tools/shelf-recursion.test.js, d121_relay/harness.test.js | the checkout (group A) | above. A kill inside the window leaves the file behind |
| hooks/delete-gate, push-gate, tier-gate, tier-gate.lap | the machine's real %TEMP%, by design | CONSONANCE_OS_TMP (delete-gate:16-17, push-gate:20-21, tier-gate:16-17, tier-gate.lap:21-22). mkdtemp names, so no collision; a killed file leaks its folder |

Nothing else in the suite reads precompact.jsonl, CHECKPOINT.md (gitignored) or pulse_state.hooks.json, so these pollute the machine but do not redden another file.
One exception to check: when the suite runs in the room_path checkout itself, CHECKPOINT.md is an .md inside loop/ that shelf and corpus-age walks count [inferred].

## 3. Timing-sensitive files

Idle figures: "file" = whole-file seconds from base-serial.log (another helper's serial run, unfinished when read). Per-call idle times were not measured; room is my estimate.

### 3a. Tight: an upper bound on a fresh node or PowerShell process
| file:line | bound | room when idle |
|---|---|---|
| hooks/second-reader-note.test.js:56, :106 | hook < 1500 ms | wide for one node start (file 8.3 s) |
| hooks/second-reader-note.test.js:75 | < 2500 ms | about 1 s: the hook waits a 1500 ms grace itself (second-reader-note.js:29). TIGHTEST |
| hooks/second-reader-note.test.js:72 | < 4000 ms | about 2.8 s less a node start; the wait is 1200 ms |
| hooks/second-reader-note.test.js:66 | row added at 1 s, hook must still be waiting | hook wait is 3000 ms; a slow start helps, a stalled test process hurts |
| hooks/second-reader.test.js:83 | < 1500 ms | one node start plus a spawn (file 10.8 s) |
| hooks/second-reader.test.js:257 | < 2000 ms | in process, 60 ms timeout |
| tools/state-sync.test.js:204 | < 150 ms (SETTLE_MS, state-sync.js:106) | in process, a few file calls; one long stall is enough |
| jev/test/judge.test.js:259 | < 3000 ms | one node start plus a spawn |
| tools/heavy-run.test.js:170 | holder_start within 2000 ms | in process |
| launch.park.test.js:347 | 2500-8000 ms | expected about 3-5 s by its own comment; PowerShell plus node |
| launch.park.test.js:357 | < 6000 ms | 1500 ms ceiling plus start |
| tools/usage-ledger.test.js:213 | < 6000 ms, kill at 8 s | the hook's own watchdog is 3000 ms |
| hooks/release-chime.test.js:150 | < 5000 ms | one hook run |

### 3b. A limit inside the tool, so load gives a wrong answer rather than "too slow"
- hooks/sourced-stop.test.js:236-262: the hook gives git 1000 ms (sourced-stop.js:208) and drops the repo on a timeout; the test then finds 0 heads, not 1. Easiest to miss.
- Hooks that exit silently at a watchdog, so a deny or a line is missing: 3 s release-chime, model-switch-note, usage-ledger; 5 s ask-ending, claim-check, reply-slot;
  6 s sessionstart-pinned, sessionstart-body (git 3 s and handoff check 3.5 s inside it); 8 s delete-gate, wake-gate, sources-gate, graph-write-gate, send-gate, push-gate.
  delete-gate also stops its walk at 6 s and its hold check at 3 s; push-gate's cygpath call has 2 s and its git calls 6 s; dispatch-gate's git calls have 4 s.
- hooks/dream-gate.test.js:414-425: precompact.js allows checkpoint.py 30 s and is silent past it. If it speaks once and is silent the second time, the row fails ("no longer speaks ungated").
- tools/chain-status.test.js:2085: spawnSync limit 3000 ms. tools/attached.test.js:141: git limit 5000 ms.

### 3c. Waits on a child, with a limit
- tools/jev-shadow-runner.test.js:56: 5 s default wait, over 30-60 ms cadences, many rows.
- hooks/second-reader.test.js:45 (6 s, some 8 s) and hooks/sources-gate.test.js:455, :530 (6 s): a detached worker must have started.
- tools/heavy-run.test.js:57 (10 s; some 15 and 30 s), with real tasklist and PowerShell. tasklist has 8 s inside; a timeout reads "cannot tell" and the lock is not taken, so :271-281 (5 s wait) can fail.
  :1519 is < 30 s (its comment records 7.1 s under load).
- ui/pane-hidden.test.js: 20 s for the browser port, 10 s for the page, then fixed sleeps of 100-700 ms before reading the scroll position (:66, :75, :100, :272-326).
- launch.park.test.js:264, :286-287: fetch > 20 s, and 19-30 s; launch < 45 s. launch.fuse.test.js:135: < 30 s; :138 waits 8 s.
- tools/state-sync.test.js:275-290, :598-608 and tools/ledger-union.test.js:203-219, :476-505: a real second writer must get CPU. ledger-union needs more than 50 rows written, and one write inside a 1.5 s settle.
- tools/js-suite.js TIMEOUT_MS = 300 s for each file. gen-consumer.test.js took 123-125 s alone (js-suite.js comment), so 2.4x; it is the file most exposed to this limit.

Negative waits pass too easily under load, and cannot go red from it: second-reader:76, :124, :154, :171, :312 and sources-gate:526.

Suggested handling: run second-reader-note, second-reader, state-sync, sourced-stop, launch.park, launch.fuse, heavy-run, pane-hidden, jev-shadow-runner, usage-ledger and judge
in a small low-load lane (or after the crowd), and start gen-consumer.test.js first.

## 4. Files I could not judge fully
- hooks/dream-gate.test.js: it starts about 38 manifest hooks with the real home. I traced precompact.js and userprompt_pulse.py only; another hook may write to the real home or data folder.
  sourced_ledger.jsonl and return_ledger.jsonl resolve from ~/.consonance.json, not CONSONANCE_DATA (sourced-stop.js:98, findings-return.js:93); I did not establish whether its payload reaches those writes.
- tools/actors.evidence.test.js and dev/shell/hooks/userprompt_pulse.test.js: MACHINE-BOUND, read the live board / the installed Python. Live seats write the board during any run, parallel or not.
- tools/sourced.test.js:103 and landed-live.test.js:267-276: read live ~/.claude files; safe unless a seat or an install changes them mid-run.
- gen-consumer.build.test.js `--gate` and dev/diversity/score-portable's full run: opt-in paths, not reached by the runner as far as I read.
- Whether any 3a bound breaks at 16 at a time: needs a loaded run.

## 5. How I swept
- All 229 files were read by script. By eye I opened excerpts of roughly 60 test files and 30 tools; none end to end.
- Writes: a script took every fs write call and resolved its target to the variable's definition. 1668 resolved to a temp name; 4 to the tree (all shelf-recursion); 358 it could not
  resolve, which I read as a list. harness.lock came from that list. The same script ran over the 241 JS files the tests name, directly or through another tool.
- Greps: git commands; ls-files / porcelain / readdirSync; homedir / USERPROFILE; CONSONANCE_DATA removed or never set; child starts with no `env`; listen / pipe / Mutex;
  tasklist / taskkill / Get-Process / process.kill; schtasks / registry; absolute drive paths; Date.now differences; timeout and watchdog constants; CONSONANCE_OS_TMP.
- Weak spots: the script treats a name such as tmp, sandbox or fixture as private without proof (I read that list of 276, not each definition). A write made by a tool through a computed
  path, by PowerShell or by Python is seen only where I opened it; the two dream-gate writes were found that way, late, so another of that kind is the most likely miss.
