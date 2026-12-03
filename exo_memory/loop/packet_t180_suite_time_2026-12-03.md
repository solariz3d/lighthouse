# Packet (on L; one pane now, read-only; a build later): the release suite runs only the mutation rows a change can reach

TIER: prove it — seen at once: no (a mutation set wrongly skipped fails silently); cheap to undo: yes (one runner option)

The lap id is lap-row.js's. The librarian does not coin it.

**His words, 01:34** (verbatim in `briefs/lighthouse_the_room.md`): "We need to find the discernment when to use the extensive test
suite, and then when something can simply be built right away. I think landing the release is important, but I think our tests take
too long in general." The rule this serves is the tier rule (`loop/packet_room_tier_gate_2026-12-02.md`), and his 11:40 on D: "we cant
let it erode our build quality over time".

## The measure (librarian, one run, 01:3x)
Over P's last complete whole-suite TAP on L (`<P's scratch>\l275\suite\suite.tap`: 5,452 tests, 2,788 s on the clock, 10,668 s summed
over the runner's workers). Grouped by test name, which is rough:

| group | tests | seconds | share |
|---|---|---|---|
| mutation rows (names starting "mutation", "mutant", "control: the unmutated …") | 1,320 | 4,854 | 45.5% |
| whole-track export rows | 147 | 846 | 7.9% |
| timing rows (frame-time bars) | 26 | 368 | 3.5% |
| everything else | 3,959 | 4,600 | 43.1% |

- 185 tests of 10 s or more take 61.8% of the time. 25 tests of 60 s or more take 28.7%.
- A mutation row plants a fault and checks that a test catches it. It tests the tests. It can only change its answer when the test
  file or the code it guards changes.

## Step 1, now (read-only; no heavy run, no test run, nothing written in the builder)
1. **The table:** every mutation set in the builder's tests: its test file, the source and test files it guards, its row count, and its
   seconds in that TAP. Replace the librarian's name grouping with the real one.
2. **Against 0.4.43:** which sets guard a file changed in `2406936..ccd7791`. Report the mutation seconds a 0.4.43 suite would have run
   if only those sets ran, and the seconds saved.
3. **The 20 slowest tests that are not mutation rows:** one line each on what it proves, and whether another test already proves it.
4. Say what you could not map, plainly. An unmapped set counts as "always runs".

## Step 2, later (at the librarian's word after step 1 is read; a builder branch; nothing merged or released without his word)
- The suite's runner picks mutation sets by the files changed since the last release tag. An unmapped set always runs. One option runs
  every set.
- Every set still runs in full on a schedule, so nothing rots unseen. The schedule is ruled after step 1's figures.
- Proof, red first: a change to a guarded file selects its set; a change that touches none selects none; an unmapped set is selected.
- No test is deleted. What a release must pass does not change, apart from which mutation sets run.

## Never
- No quote of him, no lap id, no room tag and no room path in builder code, comments, test titles or commit messages.

## Registered before step 1
Selection is the wrong fix if 0.4.43's changes reach more than 80% of the mutation seconds. Then the time is in the slow controls and
the worker count, and step 2 is rewritten.

Hand back to the librarian, claims checked or inferred.

## Amended 01:4x, at his words of 01:40 to 01:42: mutation rows leave the release suite

His words (verbatim in `briefs/lighthouse_the_room.md`): "also, the purpose of planting the bugs was to see if we could find them, we
do, it is in a way in my view scaffolding eating up our resources."; then "tell me if im wrong"; and to the rule below, "sounds good".

- **Step 2 is rewritten:**
  - Mutation rows (the planted faults and their unmutated controls) are not part of the release suite.
  - A set runs inside a change that touches its test file or any file that test runs through (its import closure). The pane making the
    change runs it, and the result goes in that hand-back.
  - There is no scheduled full run. The librarian's earlier clause is dropped: with nothing changed, the answer cannot change.
  - Nothing is deleted.
- **Why they existed:** in August the tests caught 8 of 75 planted faults (`BOOT.md`, "THE CURATED AUDITOR"). **Why one use remains:** a
  test can go inert when the code under it changes ("A guard went inert because a constant left the source", the same section).
- **Step 1 gains two items for C:**
  5. For each set, its test's import closure, so "runs through" is a list and not a guess.
  6. The timing rows. Tonight D642, drag-frame rows 3, 7 and 8 and release-frame row 1 failed in the loaded suite. In four earlier whole
     suites on L (P's l270, l270 second run, l272 and l275 TAPs), row 8 and release-frame row 1 failed in 4 of 4, rows 3 and 7 in 1 of 4,
     D642 in 2 of 4. Propose: the timing rows run once, under the hold, at a release, and not inside the loaded suite.
- **Owed by the librarian, not yet checked** (P's exclusive hold stood): what mutant row B4's fail in 0.4.42's suite was
  (`handback/p-l275-landing-P_2026-12-02.md` §6); and a read source for how large teams schedule mutation testing.
- **Registered:** the rule is wrong if, within a month, a release ships a defect that a mutation set would have caught, and the change
  that caused it touched neither that set's test nor its closure. The count at each release: changed source files whose set did not run.
  It must be 0.
- The 80% line above no longer decides step 2. C still reports the figure.

## Ruled 01:5x, after C's step 1 (`handback/p-l287-suite-time-C_2026-12-03.md`, git-blob d9f61b29; read whole)

- **C's table replaces the librarian's grouping:** 43 mutation sets (one harness file each), 1,380 rows, 5,460 s, **51.2%** of the summed
  seconds (the name grouping gave 45.5%).
- **The registered 80% line fired on the librarian's own wording.** "The code that test runs through" is the closure, and 0.4.43 reaches
  40 of 43 sets by closure (96.3%; `src/validate/index.js` requires `passclear.js`, which requires `export/underskin.js`). The closure
  rule saves 201 s of 5,503. It is withdrawn.
- **RULED: "guards" is DIRECT.** A set is reached by a change to its harness file, to a file its mutants are planted in, or to an inner
  test file it runs (C §1's "guards" and "inner tests" columns). On 0.4.43 that is 10 of 43 sets, 2,212 s.
- **What supports it (checked by the librarian, one run each):**
  - tonight's whole suite on ccd7791 ran all 43 sets and none failed (0 failing mutation rows, 1,353 passing by name). So 0 of the 30
    sets direct selection skips changed their answer, on a release that touched their closure;
  - the one mutation fail at 0.4.42 (B4, `handback/p-l275-landing-P_2026-12-02.md` §6) was "NOT APPLIED: the string occurs 0 times in
    app/core/panel.js". A comment edit removed the mutant's text anchor. It was a direct reach, and it was the harness breaking, not a
    dead test found.
- **The rule, as it now stands:**
  1. The release suite runs no mutation set. inferred: 10,668 s summed falls to 5,208 s, about 45 minutes to about 22 on L at 4 workers.
  2. A lap that changes a set's direct files runs that set, in the lap, and names the result in its hand-back.
  3. After a release ships, the whole mutation run goes once, off the path, on an idle machine. It blocks nothing. It returns one count:
     sets that failed and that rule 2 had not selected. A set counted there gains the file that flipped it in its guard list.
  4. **Stop rule, registered:** five releases in a row with that count at 0 retire rule 3. 0.4.43 is the first: 0 of 30.
- **Corrected, the librarian's:** "with nothing changed, the answer cannot change" holds for the closure only. Under the direct rule a
  skipped set's closure can change, so the risk is small and unmeasured, not zero. Rule 3 measures it.
- **Step 2, for C, when the release is out and no exclusive hold stands** (a builder branch; nothing merged without his word):
  - npm test's command leaves out `*mutation.test.js` (43 files); one script runs named sets; one runs them all;
  - a selector: changed files in, reached sets out, from each harness's own mutant list (C §4: read the lists, not the literals);
  - proof, red first: a planted file's change selects its set; an inner test's change selects it; a change in the closure alone selects
    none; a harness the selector cannot read is always selected;
  - anchors must not sit on comment text (the B4 case): report how many of the mutants' anchors include a comment, and do not fix them here.
- **Left for a later lap, named:** the timing rows (item 6: release-frame row 1 was red on base and merge alike at L270, P's l275 §6);
  the ELYSIUM fixture exported whole twice (C §3 rows 1 and 3, 271 s); the 11 headless-Chrome rows among the 20 slowest (770 s).

## Ruled 02:2x, after C's step 2 (`handback/p-l287-suite-time-C_2026-12-03.md` §6, git-blob cdb7526e; §6 read whole)

- **Built:** builder branch `mutation-select`, one commit **ea93c66** on 14eef4a (v0.4.43). 7 files, +401 −5. Nothing merged or pushed.
- **C's correction is taken:** by the harnesses' own lists, 0.4.43 directly reaches **9** sets, 1,999 s, 36.3% (not 10, 2,212 s, 40.2%,
  the figure "Ruled 01:5x" quotes). Edge-preview was a false hit of the step 1 anchor map.
- **§6.2's two choices both stay.** A harness's own requires count as the harness, and "named" includes the helpers and fixtures it
  names. Each only selects more.
- **Checked by the librarian on ea93c66, one run each, in a scratch worktree (removed after):**
  - my own count of the test files: 406, of which 43 are left out and 363 kept; every left-out file holds a mutant list; the one kept
    file that holds one is the selector's own test;
  - the selector on changes I picked: `src/export/underskin.js` → 1 set; `src/export/lightmap.js` → 0; `app/core/panel.js` → 8;
    `README.md` → 0; `test/inner_run.js` → **41 of 43**. C's prose says 42. The two not reached are `theme-mutation` and `core_water`,
    and neither requires that file, so the tool is right and the sentence is off by one;
  - the 8 proof rows: 8 of 8 pass, 10.1 s.
- **Not run, on purpose:** the whole shortened suite. Its time on the clock is inferred (about 22 minutes) until the next release runs it.
- **Rule 3 may need no build.** C §6.1: the builder's GitHub CI already has a weekly mutation job. If that job is healthy it is the
  off-path full run, and the count is read from it. Its state is not read tonight; the `ci-reds-l278` merge is still his word.
- **The merge to builder main is his word.** It is a tests-only commit: no release, no installer, the app's code untouched.

## Added 02:3x: rule 3 already exists on GitHub, and its record (the librarian's read, `gh run list --event schedule`, `gh run view --log-failed`)

- The builder's CI has a `mutation` job: Mondays 06:00 UTC and on demand, `node scripts/test-fast.cjs --mutation`, on GitHub's runner
  (`.github/workflows/ci.yml:11-12`, `:33-45` at 14eef4a). It costs L and D nothing.
- **Its last five scheduled runs: 2 green, 3 red.**

  | run | result | minutes | what failed |
  |---|---|---|---|
  | 11-02 | green | 40 | |
  | 11-09 | red, 996 of 997 | 88 | the control of `app/test/core-close-mutation.test.js:132`, ETIMEDOUT at 902 s |
  | 11-16 | red, 1,058 of 1,060 | 94 | the same control at 902 s, and `test/finalscene_mutation.test.js:102`'s control at 600 s |
  | 11-23 | green | 48 | |
  | 11-30 | red, 1,059 of 1,060 | 94 | the same core-close control, ETIMEDOUT at 902 s |

- **All three reds are a control (the unchanged code) running past its time cap on GitHub's runner. None is a mutant that escaped.**
  So in five weeks the whole run has found 0 dead tests, and has gone red three times on its own clock.
- **RULED: rule 3 is that weekly job. No background run is built on L or D.** Rule 3's count is read from it after each release.
- **It cannot give a clean count until the two caps are fixed** (core-close's 900 s, finalscene's 600 s, on the hosted runner). That is
  a small later lap. It is not in ea93c66.
- **0.4.43's count, restated with C's corrected reach:** tonight's suite ran all 43 sets with 0 fails, so 0 of the 34 sets direct
  reach skips changed their answer (9 are reached, not 10).
- Not read: whether `scripts/test-fast.cjs --mutation` and ea93c66's `test:mutation:all` run the same 43 files. C's next touch says.

## 02:2x, HIS WORD on the merge: "1. yes. then i will do the compact" (verbatim in `briefs/lighthouse_the_room.md`)
- C pushes ea93c66 to builder main as one fast-forward (no force, no tag, no release, no build), reads it back by ls-remote and rings.
- Checked by the librarian before the relay: origin main 14eef4a = ea93c66's parent; the commit message, the CHANGELOG `[Unreleased]`
  entry and the doc lines carry 0 lap ids, room words or quotes of him (grep over every added line).

## 02:2x, MERGED (`handback/p-l287-suite-time-C_2026-12-03.md` §7, git-blob 772f61a2; read)
- Builder origin `main` = **ea93c667bde28bdddbf9b057c5b7e63aee5ee396**, one fast-forward from 14eef4a; push-gate allow at 08:22:17.662Z.
- Checked by the librarian, its own run: `git ls-remote` gives main ea93c66 and tag v0.4.43 still 14eef4a; `releases/latest` is still
  v0.4.43; main is 1 commit past the release, 7 files, 0 of them under `src/` or `app/`.
- **Open after the merge, each a later lap:**
  - the two control time caps on GitHub's runner (core-close 900 s, finalscene 600 s), so the weekly job's red means something;
  - whether `test-fast.cjs --mutation` and `test:mutation:all` run the same 43 files;
  - the 13 mutant anchors that reach into comment text (C §6.5), B4 among them;
  - the timing rows under the hold only at a release (item 6); the ELYSIUM double export (271 s); the 11 headless-Chrome rows (770 s).
- **First measured time of the short suite:** the next landing that runs `npm test` whole. Until then "about 22 minutes" is inferred.

## Ruled 05:2x: rule 4 against the reader's point (`research/mutation_testing_at_scale_2026-12-03.md:10-13`, `:52-53`), read against the wording above

- **The reader's point, as written there:** rule 4's count "cannot see" a change to a shared helper, "because it is defined by the same
  direct-touch rule". The reader marked it inferred, and unchecked against this file's wording.
- **Checked against the wording, it is half right.**
  - **Rule 3's count does see the gap.** It is "sets that failed and that rule 2 had not selected", read from the WHOLE run, which
    runs all 43 sets. A helper change that kills a skipped set's test shows there as a failed set that rule 2 had not selected.
    That is the case the count was written for.
  - **The older count at `:71-73` does not see it** ("changed source files whose set did not run"): a shared helper has no set, so
    that count reads 0 whatever the helper did. It was registered with the closure wording, which was withdrawn at "Ruled 01:5x".
    **It is withdrawn with it.** Rule 3's count is the one count.
  - **Rule 4 has no support and no reason left.** No source the reader opened retires such a run, and five clean releases cannot
    show that a rare case is absent. Its reason was the cost of a whole run on L or D; since "Added 02:3x" the run is GitHub's weekly
    job and costs neither machine anything.
- **RULED: rule 4 is withdrawn. The weekly whole run stays for good,** and rule 3's count is read from it after each release. The
  rule's falsifier is rule 3's count itself: a set that fails there and that rule 2 had not selected gains the file that flipped it,
  and three such sets in a quarter mean "direct" is too narrow and the selector goes back to a wider reach.
- **Still owed before the count can read clean:** the two control time caps on GitHub's runner (3 of the last 5 weekly runs were red
  on them). Named in "Added 02:3x"; a small lap, not dispatched.
