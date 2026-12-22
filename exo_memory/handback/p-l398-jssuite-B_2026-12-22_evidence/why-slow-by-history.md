# H3: the JS suite through its history (2026-12-22, read only)

Paths are relative to `C:/consonance-scratch/b-l398-jssuite` at bb6badbb8. `hb/` = `exo_memory/handback/`. D = 16-thread desktop, L = 32-thread laptop.
Nothing was run except `js-suite.js --list` and git/grep reads. Anything marked *inferred* is mine and unmeasured.

`TAP247` = `hb/p-l247-turbo-preset-A_2026-11-26_evidence/landing/tap.out`: the only committed record of every file's time (209 files, one at a time, L, 2026-11-26).
Its `### <file> exit N <ms>` lines are what I summed. No other complete per-file table was found.

## 0. Answer
- The suite is slow because it runs one file at a time and a few files are very slow. TAP247: 1,284 s over 209 files. 5 files are 486 s, 10 are 720 s, 20 are 937 s. 124 of 209 take under 1 s each.
- Running side by side has already been done here, five times, by accident: the landings' "TAP" step is plain `node --test <globs>`, which runs files in parallel. It took 260-375 s against 1,365-1,980 s for the serial suite in the same landing (section 2).
- With enough workers the floor is the slowest file. `gen-consumer.test.js` was 158 s in TAP247 and 188 s alone on 12-09, so it must shrink or split to leave margin under 240 s.
- Deleting tests buys little: every candidate in section 5 together is about 40 s of 1,284.

## 1. Growth
File counts: `git ls-tree` at the last commit of the day, minus the runner's skipped directories. Counts "of N" are the run's own summary.

| date | machine | files | wall s | source |
|---|---|---|---|---|
| 08-17 | - | 36 | none found | d76b1ce1d (runner created) |
| 09-05 | - | 74 | none found | git |
| 09-22 | D | 122 | 359 (354 the same day) | hb/p-d112-tripcheck-C_2026-09-22.md:127; exo_memory/map/C.md:1290 |
| 09-23 | D | 139 | 436 | hb/p-d123-install-B_2026-09-23.md:22 |
| 10-18 | D | 183 | 952, then 967 | hb/p-d387-landing-C_2026-10-18.md:18; hb/p-d387-relanding-C_2026-10-18.md:31 |
| 10-26 | D (inferred) | - | 993 | hb/p-d476-landing-B_2026-10-26.md:39 |
| 10-27 | D (inferred) | 188 | 967 | hb/p-d496-landing-E_2026-10-27.md:12 |
| 10-30 | D (inferred) | 189 | 1,174; 1,168; 1,047 | hb/p-d559-landing-E_2026-10-30.md:45; hb/p-d564-housekeeping-E_2026-10-30.md:195,209 |
| 11-04 | D (inferred) | 193 | 1,680 | hb/p-d640-landing-P_2026-11-04.md:24 |
| 11-11 | D (inferred) | 193 | 1,063 (includes lock wait); 883 | hb/p-d663-land-P_2026-11-11.md:23; hb/p-d670-land-P_2026-11-11.md:29 |
| 11-13..16 | D | 199-201 | 1,058 to 1,645 | hb/p-land-r-O_2026-11-13.md:25,96; p-land-six-O:30; p-land-five-O:19; p-land-p2-O:27; p-land-idx-O_2026-11-14.md:26; p-land-ip-O_2026-11-15.md:25,241; p-land-sbclip-O_2026-11-16.md:29 |
| 11-23..29 | D (inferred) | 206-209 | 1,318; 1,156; 1,190; 1,565; 1,169; 1,438; 1,213; 1,180; 1,245 | hb/p-d677-land-lh-P_2026-11-23.md:35, -25:36, -26:57; p-d677-room-suite-fce82d62-P_2026-11-26.md:20; p-d677-land-lh2-P_2026-11-27.md:39; p-d679-leftovers-landing-P_2026-11-28.md:113; p-d679-n6-landing-P:147; p-d679-second-vantage-landing-P:104; p-d681-standing-reds-landing-P_2026-11-29.md:84 |
| 11-26 | L | 209 | 1,387 (TAP one at a time: 1,284) | hb/p-l247-turbo-preset-A_2026-11-26.md:116-117 |
| 12-06 | L | 217 | 1,774; 1,687 | C:/consonance-scratch/p-l300/suite-times.txt; p-l301/suite-times.txt |
| 12-09 | L | 218 | 1,801; 1,980 | C:/consonance-scratch/p-l316/ and p-l316f/ times file |
| 12-14 | D | 220 | 1,365 | hb/p-l369-base-E_2026-12-14.md:20 |
| 12-20 | D | 228-229 | 1,362 alone, 1,420 beside cargo; landings 1,332-1,373 | hb/p-d751-slots-O_2026-12-20.md:25-26; p-d751-land-R:30; p-d752-land-R:39, land2:61, land3:48, land4:61 |
| 12-21 | D | 229-236 | 1,650; 1,383; 1,323; 1,336; 1,400 (all beside cargo) | hb/p-l397-land-R_2026-12-21_evidence/d756-check.out:16; full-run.txt in p-d757-land3-R, p-d757-land4-R, p-d758-land-R, p-d758-land2-R `_evidence` |

- Not comparable: hb/p-l202-guard-landing-O_2026-11-13.md:18, 3,604 s, "mostly waiting for a slot".
- "28 min" in `exo_memory/loop/map_lap_speed_2026-12-20-D.md:12` was later corrected to 24.5 (hb/p-d751-slots-O_2026-12-20.md:28).
- 09-22 to 10-18 on D: files x1.5, time x2.7. The slow files grew, not just the count.
- The growth driver in several files is the repo itself. Commits: 1,844 (09-19), 3,026 (10-18), 7,221 (11-26), 12,991 (12-21) by `git rev-list --count`. Tests that read the real repo get slower with no edit to them.

## 2. Side by side: what was tried, what broke

**Measured.** Command: `node --test --test-reporter=tap consonance/tools/*.test.js consonance/hooks/*.test.js`, no concurrency flag (C:/consonance-scratch/p-l300/suite.sh, p-l301/suite.sh; hb/p-l369-base-E_2026-12-14.md:23).

| run | machine | side by side | serial js-suite, same landing | reds only in the parallel run |
|---|---|---|---|---|
| L300 12-06 | L | 355 s | 1,774 s | second-reader "LOCK: an unreadable lock file is stale"; second-vantage L085 |
| L301 12-06 | L | 282 s | 1,687 s | second-vantage L085 |
| L316 12-09 | L | 331 s | 1,801 s | none (same files red in suite-js.out and suite.tap) |
| L316f 12-09 | L | 260 s | 1,980 s | none (hb/p-l316-followupland-P_2026-12-09.md:25-29); gen-consumer CRASHED at 300 s in the serial run and finished here |
| L369 base 12-14 | D, capped to 8 of 16 CPUs (:15) | 375 s | 1,365 s | none (:42-54, red files match) |

- Durations are `# duration_ms` at the end of each `suite.tap` (L369: hb/p-l369-base-E_2026-12-14.md:34).
- **Limit of this evidence:** the globs were 153 of 217 files at a1825e8fd. `ui/`, `dev/`, `jev/`, `exo_memory/loop/` and the two `consonance/launch.*` files were not in them. In TAP247 the tools+hooks files are 1,056 of 1,284 s; the rest is 228 s, of which `launch.park` is 79 and the since-deleted `tail-carry` 51.
- **second-reader:** "Unexpected end of JSON input"; 33/33 alone; green in L301. Labelled a flake under parallel files, inferred there (hb/p-l300-sync-P_2026-12-06.md:95).
- **second-vantage was not a concurrency red.** EPERM on the shared folder `%TEMP%\consonance\vantage_cell`; it stayed red when run alone, and again after a restart (same file :96; hb/p-l302-close-P_2026-12-06.md:33-40). js-suite was green because it gives each file its own TEMP (D287, b03d73205). **So a parallel js-suite must keep the per-file TEMP; plain `node --test` lacks it.**

**Other parallel attempts**
- D751 ran the suite beside `cargo test` under one lock: 2,177 s became 1,420 s, same 11 reds both ways, tree clean after (hb/p-d751-slots-O_2026-12-20.md:20-37). JS slowed 4%.
- state-sync, 8 copies plus 6 CPU burners on D: 19 of 24 failed (hb/p-six-reds-B_2026-09-19.md:194-210), reproduced 15 of 24. Cause was starvation of a helper process, not a shared path. Raising its priority gave 0 of 96 (hb/p-race-and-bytes-C_2026-09-19.md; af2f716ca). `state-sync.test.js:602` still depends on `setPriority` HIGH.
- In the t180 repo (not this suite), forcing inner test runs to concurrency 1 cost 482 s against 278 s, and was left out (hb/p-d504-E_2026-10-28.md:64,87).

**Reds and hangs from two things at once in one tree**
- 09-23: a chair suite, a second suite and a mutant run on one tree; one hung, and a 122/1 red was another seat's half-written file (exo_memory/loop/stall_trace_2026-09-23.md, stall 2 and "one root"). The answer was `heavy-run.js`, one heavy run per tree (bbd56ad34). It guards against other seats, not against files of one run.
- 11-11: `gen-brief-gate.test.js` deleted the tracked `consonance/src-tauri/brief/BOOT.md`, and 8 other files went red after it (hb/p-d663-land-P_2026-11-11.md:69-86). Fixed 0e661cf1e: it now writes to temp only.
- Load timeouts: forget-rate and gen-consumer killed in the suite, green alone at 125 s and 211 s (hb/p-l202-guard-landing-O_2026-11-13.md:25-26). The same file says landing-train is load-sensitive.
- 12-06: an `index.lock` stop came from other seats committing in the shared checkout, not from a test (hb/p-l300-sync-P_2026-12-06.md, "Other seats committed").
- **Wrongly blamed on load:** second-vantage D632. The real cause was a short sha that is all digits, about 1 in 26; fixed 0cfbc2d4f. board-digest: load did not reproduce it (hb/p-d677-land-lh-P_2026-11-23.md:121-127).
- No port clash is on record for this suite. The listeners I grepped use port 0 (`launch.park.test.js:272`, `heavy-run.test.js:1195`, `ui/pane-hidden.test.js:153`).

**What the record says to watch when running side by side** (*inferred* from the above and from grep)
- Tests that read the real tree's `git status`, e.g. `gen-consumer.test.js:946-973`. They need no other test to write in the tree. My grep for writes into the repo root found only temp copies, but it matched variable names, so it is not proof.
- Tests with short real-time bounds: heavy-run (`:266`, `:749`), second-reader (6 s waits, `:45`), sources-gate (`:455`), release-chime (`:150`), launch.park, landing-train, state-sync's deleter.

## 3. Slow files on record

TAP247 seconds (L, 11-26), other figures, and what was tried.

| file | TAP247 | other figures | history |
|---|---|---|---|
| gen-consumer | 158 | 104.6-124.8 (10-17/18, D); 157.5 in suite (10-18); 211 (11-13); 188 (12-09, L) | limit raised 120 s to 300 s (d41c90002) instead of splitting or sharing a build; reasons at hb/p-d390-suite-timeout-B_2026-10-18.md:29-43 |
| forget-rate | 99 | 67 (10-18); 125 (11-13); 150-158 (12-20/21) | never sped up. `--full-history` added for correctness (af2f716ca) |
| state-sync | 84 | 83 (10-18); 71-78 (12-21) | never split |
| launch.park | 79 | none earlier | real waits: 33.3 s and 21.6 s rows (TAP247:3798, :3804) |
| install-only | 65 | 54-62 (12-02..16); 69.6 (loop/map_swarm_laps_2026-12-22-L.md:93) | one PowerShell process per run of install.ps1 (`install-only.test.js:101`) |
| corpus-age | 54 | 137.7 to 4.8 (09-07) | fixed once by batching `git log`; **regrew 11x** |
| tail-carry | 51 | 46.4 (10-18) | deleted with the USB mode (a0aee9680) |
| heavy-run | 50 | 41 (12-16/19, D) | none |
| carrier-drift | 41 | 90 (12-16) | none |
| landing-train | 39 | | none |
| scratch | 33 | 126 at BelowNormal (10-25) | three rows run the whole generator, ~10 s each (TAP247:19130-19142) |
| second-vantage | 28 | 10 (11-14) | two rows are 12.8 and 10.4 s (TAP247:19276, :19270) |
| ledger-union | 25 | | one row 17.4 s (TAP247:16456) |
| librarian-cite | 23 | | one row 15.8 s over the real notes (TAP247:16732) |
| worktree-sweep 21, dream-gate 18 (25-27 in December), shelf-recursion 18, janitor 17, close 17, install-failclosed 17 | | | |

Sources: hb/p-d387-relanding-C_2026-10-18.md:35-38; hb/p-d390-suite-timeout-B_2026-10-18.md:21-25; hb/p-d757-forget-O_2026-12-21_evidence/green_on_branch.txt:43; hb/p-d758-words-P_2026-12-21.md:21; hb/p-corpusage-ratchet_2026-09-07.md:93-95; hb/p-d733-web-C_2026-12-16.md:37; hb/p-d455-publish-A_2026-10-25.md:168; hb/p-d689-pinned-carry-C_2026-12-02_evidence/landing_rows.tap.

**Why corpus-age regrew.** `referenceBlob` (`corpus-age.js:141`) joins every tracked .md/.js/.rs/.ps1 outside `loop/` into one string and `review()` searches it per loop note.
- 09-07: 497 files, 10.3 MB, 484 notes. 11-26: 7,436 files, 79.6 MB, 1,453 notes. Now: 9,801 files, 105.7 MB, 1,821 notes (`git ls-tree -l`).
- Files under `*_evidence` are 5,493 files and 38.2 MB of that.
- `review()` runs three times in `corpus-age.test.js:120,121,127` and once more in `shelf-recursion.test.js:144` (17.1 s).

**Splitting has a trap.** A new test file under `consonance/tools/` ships in the consumer build unless `gen-consumer.js` EXCLUDEs it by name (hb/p-d390-suite-timeout-B_2026-10-18.md:31-35).

**Faking a process, caching a build.** Fakes are already used (fake `claude.cmd` in launch.fuse; stub workers in second-reader). Sharing gen-consumer's dry build was proposed and declined for that lap: ~28 identical calls, ~50 s, and needs an audit that no test writes in the shared folder (same file :36-40). A grep today finds 14 calls of the exact one-line form; I did not count variants.

## 4. The ten biggest cuts
Seconds are TAP247's. Savings are *inferred* unless a source is given.

1. **Run files side by side in js-suite, keeping the per-file TEMP.** 1,365-1,980 s to 260-375 s measured over the tools+hooks files.
2. **gen-consumer (158, now nearer 188).** Share the identical dry build (~50 s by B's estimate) and/or split it. It is the floor.
3. **forget-rate (99, now ~150).** One row runs the tool over all history (`forget-rate.test.js:305-306`); the other rows use small fixture repos. Find the slow git call there. I did not profile it.
4. **state-sync (84).** 131 rows; split it. Keep the deleter's priority boost.
5. **launch.park (79).** Two rows wait out a real 20 s ceiling. `launch.ps1:537` already takes `$FetchCeilingMs`, and row W5 (iv) already passes a short one. About 45 s. The row at `:264` asserts `fetch_ms > 20000`, so that bound must move with the ceiling.
6. **corpus-age plus shelf-recursion (54 + 17).** One `review('loop', 0)` per file, and a search that is not notes x 105 MB. About 50 s.
7. **install-only (65).** Split; each row starts PowerShell.
8. **scratch (33).** Three full generator runs, ~30 s.
9. **heavy-run (50), carrier-drift (41), landing-train (39).** Many mid-size rows; side by side absorbs them. Load-sensitive ones may need to run alone.
10. **second-vantage, ledger-union, librarian-cite (28 + 25 + 23).** Four rows are 56 s of the 76.

Arithmetic, not a measurement: TAP247's 201 surviving files packed longest-first give 305 s at 4 workers and 158 s (gen-consumer) at 8 or more. The real parallel runs were 100-200 s slower than that, so contention is large. Items 1 and 2 together are the plan; 3 to 7 are the margin.

## 5. Candidate deletions
The USB-mode tests are already gone (a0aee9680 and 846b7f5aa, 12-21): 8 of TAP247's files, 62 s.
A check of each test's own-name source file found no test whose subject is missing. Tests with no same-named file read `main.rs`, `term.js`, `launch.ps1` or `install.ps1`; I did not check their every row.

**A. Subject switched off or parked by the owner (the code is still in the tree)**

| test | s | added | reason |
|---|---|---|---|
| consonance/hooks/second-reader.test.js | 9.3 | aadcc10ae (D203) | reader turned off 11-25 at his green light (4306d0a01; `install.ps1` Excluded, R1). "The code stays", and sources-gate.test.js:16-20,521 loads it, so delete tests only with a ruling |
| consonance/hooks/second-reader-note.test.js | 8.1 | acbc2a607 | same ruling |
| consonance/tools/imprint-measure.test.js | 6.1 | 5d651cf64 | imprint work parked at his word 08-30 (exo_memory/loop/pfic_parked_2026-08-30.md); no code uses the tool |
| consonance/hooks/jev-flags.test.js | 0.8 | 3e189eca7 | registration retired, D273 ruling 5 (`install.ps1:327-333`) |

**B. One-off instruments nothing in `consonance/`, `dev/` or `jev/` calls**

| test | s | added | reason |
|---|---|---|---|
| exo_memory/loop/claimrec/*.test.js (6: draw 5.1, frame 4.3, asof 1.8, others under 0.2) | 11.7 | dbfa931e2, 9d1acd28b and others | scoring of finished registrations; last change 10-11. Check that H3's draw (d2f9ec885) is done |
| exo_memory/loop/fixarms/arms.test.js | 3.2 | 60236fa09 | D311 text builders, one measure |
| exo_memory/loop/run2/rig/score, d121_relay/harness | 0.2 | | finished experiment rigs (inferred) |
| consonance/tools/root1-score.test.js | 0.1 | b81a4e284 | registered-number script; last touched 08-02 |
| consonance/tools/vantage-disposition, vantage-sealed-scope | 0.2 | 0e221f934 | its own commit says "WIRED TO NOTHING". Both are named in consonance/README.md |

**C. Pins wording or document agreement only**

| test | s | added | what for |
|---|---|---|---|
| consonance/ui/about-readme.test.js | 0.1 | 5ced140ba | README and About tab word for word |
| consonance/hooks/compact-bullets-agree.test.js | 0.1 | cc369e36e | two copies of the room's bullets |
| jev/test/readme.test.js | 0.1 | 93c19ae8c | parts of Jev's README |
| consonance/tools/front-door-links.test.js | 0.2 | d41663043 | links resolve in four docs; real defects, cheap: I would keep it |

- **Total A+B+C is about 40 s of 1,284**, and less than 10 s once files run side by side. The gain is upkeep, not time.
- **Not candidates:** `research-index` (added yesterday), `core-names` (also holds a size cap), `ambient-default-claim` (guards a private location), the `*-wiring` tests (dead-button defects), and all gates, push, delete and stored-data tests.
- **Unclear, his to say:** the rest of Jev. `install.ps1:327` calls it retired "in dev too", yet `main.rs:21423` still names the runner and README.md:485 presents it. All `*jev*` files together are 15.3 s.

## 6. Bearing of the selection research
`exo_memory/research/running_only_the_tests_a_change_needs_2026-11-25.md` measures the t180 builder's suite (330 files, 1,114 s at four at a time), not this one. Its point that every system keeps a full run matches the ruling of one full run per release batch (loop/map_suite_speed_2026-12-21-D.md). Selection here exists: `touched-tests.js` (ac360f3ad). It does not shorten the full run.

## 7. Not checked
- `consonance/tools/js-suite.js` in this worktree has uncommitted edits (a side-by-side runner, `git status`). I read them and left them; claims about the runner's past use the committed history.
- No per-file time after 11-26 for the whole suite. 28 files are newer than TAP247 and have no figure here.
- D rows marked inferred, and 11-13..16, are read from the `Users\nname` paths, the seat or the date, not a stated machine.
- I matched parallel against serial reds by file, not by row.
- Whether any test writes in the real tree during a run. D751 found the tree clean after, and says itself that this does not rule out writes in between.
