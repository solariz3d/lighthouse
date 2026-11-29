# D681: landing E's standing reds and the K3 re-ruling (pane P, landing pane, machine D, 2026-11-29)

The chair's order of 11:12:53Z: land E's branch `e-d681-standing-reds` (c88365f0) over origin/main. In the same landing, change
install.ps1's two K3 entries: drop HoldUntil and point them at `plan_room_stretch_2026-11-13.md:252`, red first, then -Check green. Then the
full suite with TAP at the merge, a fast-forward to main, and a push after the credential scan. Tier: prove it.
My scratch folder is called S.

## 0. In one screen

- **Pushed:** see §5 for the sha read back from the remote. The landing tip is my hand-back commit over merge `07939028`.
- **E's three files at the merge: 62/62** (they were 57/62 on main this morning, and 61/62 with E's branch alone).
  - checked: `node --test carrier-drift.test.js forget-rate.test.js install-only.test.js` at 8de5c4cb → `tests 62 / pass 62 / fail 0`.
- **K3:** both hooks are HELD on D on `:252`, "off D for good", with no date, and never HOLD EXPIRED. A new row reads the real data. It was red
  before the change and is green after (§2).
- **The full suite at merge 8de5c4cb:**
  - js-suite: **206 green · 1 failed · 0 crashed · 0 silent · 1 canary · 1 not-run, of 209**.
  - TAP: **tests 3501, pass 3487, fail 6, skipped 8**.
  - All six TAP failures and the one js-suite failure are accounted for (§3). Five of the TAP failures and the js-suite failure come from MY
    role 1 change, which I had pushed to main 40 minutes earlier. I fixed it on main (26def03c) and merged the fix here.
- **install-holds mutants: 8 applied · 8 caught · 0 survived · 0 NOT APPLIED.**

## 1. E's delta, read before merging ("the re-frozen notes are wrong" was a possible result; it is not the result)

`git diff edd1a8f3 c88365f0 --stat`:
- `carrier-drift.registry.json` +31/-3;
- `forget-rate.test.js` +7;
- E's hand-back;
- `map/E.md`.

No assertion was touched.

- **carrier-drift, CH-4 (64 → 73).** The nine added files are research notes from 11-27 and 11-28 in `exo_memory/research`, a seeded folder of the
  CH-4 walk, so the walk reaches them, and re-freezing them is the registry's rule.
  - checked: `git log --diff-filter=A` for each → a39bb9bf, 86f2f031, 74e09578, fbccc701, e75a564d, e6fc1eac, 5bb63fd8, 837d1f51, 4e703b21.
  - E also classed one site in the Third Place's history note as kind `withdrawal`. I read `:76-84` of that note. `:80-81` is a dated item
    REPORTING the 08-16 withdrawal, quoting the claim beside its correction ("least-correlated reader"). It is a record of the withdrawal, not
    drift, so E's class is right.
  - `frozen_at` and `frozen_by` gain E's entry; nothing earlier was reworded.
- **forget-rate.** The three ACKNOWLEDGED_DEPARTURES rows are the three placeholder stubs deleted at be02b68a (86/79/79 bytes, one title line
  each, added at 101cd88e). The facts match git.
- **install-only.** E refused it: the K3 hold expired with no ruling. The librarian's ruling at d8a9c71c (`:252`) is what this landing applies.

## 2. K3: off D for good, no date (commit 8da73ca8)

- **Red first:**
  - At merge 8383994a, E's three files gave 61/62. The red row was install-only's `ON D (D105), both overseers ABSENT are EXCLUDED BY RULING,
    correctly absent, and -Check is GREEN`, failing on `HOLD EXPIRED dispatch-gate.js … until 2026-11-27`, and the same for
    carrier-drift-watch.js (`S/land_red.txt`).
  - The new row `K3 (RED FIRST) the real data on D: both hooks HELD on the :252 ruling with no date, and never HOLD EXPIRED, years on` reads the
    unmutated installer on D at 2026-11-29 and 2031-01-01. It was red before the edit (it found `:167` and a date).
- **The change (install.ps1):**
  - Both `$files` rows drop `HoldUntil`. `Hold` now reads `exo_memory/loop/plan_room_stretch_2026-11-13.md:252 - K3, off D for good`.
  - The comment above them says why and when, and that it is his to veto.
  - A bare run on D still neither copies nor registers either hook.
- **install-holds.test.js, amended by name** (each change is marked `AMENDED (D681)`, because the rule changed):
  - `RULING` → `:252`.
  - The rows that test the DATED-hold mechanism (HELD until a date, HOLD EXPIRED after it, the summary's dated count) now put the old date back
    on their THROWAWAY copy (`DATED`, which refuses unless it finds both K3 rows), so the mechanism keeps every row it had.
  - `ONE_DATED` builds on `DATED`.
  - The real data has its own row, the new K3 row.
- **Green:** checked: `node --test install-holds.test.js install-only.test.js landed-live.test.js` → `tests 25 / pass 25 / fail 0`
  (`S/land_green.txt`).
- **-Check on this machine:**
  - checked: `CONSONANCE_MACHINE=D powershell -File dev/shell/install.ps1 -Check` (the landing tree) →
    `HELD dispatch-gate.js: exo_memory/loop/plan_room_stretch_2026-11-13.md:252 - K3, off D for good`, the same for carrier-drift-watch.js, and
    no HOLD EXPIRED line.
  - `~/.claude/settings.json` is byte-for-byte unchanged (sha256 before and after).
  - Its exit is 1 for a reason that is not K3: `DRIFT sessionstart-ambient.js` (the installed copy differs). No install was ordered, so I
    reported it and left it.
  - The summary still calls the two "HELD BY A DATED HOLD … until the date it names", which is now the wrong word for an undated hold. That is
    cosmetic, so I left it out of this landing.
- **Mutants:**
  - checked: `node consonance/tools/install-holds.mutants.js` → control `pass 8 fail 0`; **8 applied · 8 caught · 0 survived · 0 NOT APPLIED**
    (`S/land_mutants.txt`).
  - Row 5, "HoldUntil ignored", is still caught: the dated copy's EXPIRED row turns red.

## 3. The suite at the merge

`S/run.js` ran as the program of one heavy-run slot at BelowNormal, in my worktree at merge 8de5c4cb. It refused unless HEAD was the merge and
the tree clean (`S/run.log`: "worktree clean" before, after js-suite and after TAP).

| check | result | source |
|---|---|---|
| js-suite.js | **206 green · 1 failed** (portable-paths) · 0 crashed · 0 silent · 1 canary (targetless-pull) · 1 not-run (actors.evidence, MACHINE-BOUND) · 0 class-error, of 209; exit 1, 1245 s | S/js-suite.out |
| node --test TAP, the same 209 files, one at a time | **tests 3501, pass 3487, fail 6, skipped 8**; exit 1, 1342 s | S/tap.out |

TAP's 6 failures:
- **4 are targetless-pull** (TAP 2777-2780), the declared EXPECTED-RED canary. js-suite counts it as canary and not as a failure. It has 7 rows,
  and these are its 4 red ones.
- **2 are portable-paths** (TAP 2503, 2504). This is also js-suite's one failure, and **it is mine.**
  - Role 1's FLOOR rows in heavy-run.test.js (84e8826d) use the literal fixture drive `C:\` and a fake root `C:\scr`.
  - portable-paths counts every drive-letter literal, so main went red on 5 unbaselined BENIGN-TEST sites when I pushed role 1 at 29eb38fe. I
    had run heavy-run.test.js, not the guard.
  - The fix is the guard's own route for a genuine fixture, `portable-paths.js --update`: +5 baseline rows, BENIGN-TEST 432 → 437. I pushed it
    to main at once as 26def03c.
  - checked: guard green at 26def03c (481 files, 499 known sites, 0 new); portable-paths.test 43/43; the three other tests that read the baseline
    (transcript-watch, chain-status, gen-consumer) 292/292.
- **The landing's last merge, 07939028, brings in only that baseline file** (`git diff --stat 8de5c4cb 07939028` → 1 file).
  - checked: guard green, and portable-paths + transcript-watch + chain-status + gen-consumer under heavy-run → `tests 335 / pass 335 / fail 0`
    (`S/land_delta.txt`).
  - I did not re-run the full suite for that one data file. The tests that read it ran at the tip. inferred: no other test reads it
    (`git grep -l portable-paths.baseline -- '*.js'`: those four, plus actors.evidence, which is NOT-RUN here, and three tools whose tests are
    among the four).

## 4. Corrections

- **Mine:** main was red on portable-paths from 29eb38fe (12:45Z) to 26def03c (13:22Z), because my role 1 hand-off ran the touched file's tests
  and not the guard that reads every file. Anyone who pulled main in that window would see it red. Lesson that could be wrong: a new
  drive-letter literal anywhere, even in a test fixture, owes a `portable-paths.js` run before the push.

## 5. The push

- fetch, then checked: `git merge-base --is-ancestor origin/main HEAD` → a fast-forward over 26def03c.
- The scan of the 333 added lines and 84 message lines: emails other than noreply 0, account paths 0, key shapes 0, track names 0.
- checked: `git push origin HEAD:main` from my worktree → `26def03c..993c770c HEAD -> main`.
- checked: `git ls-remote origin refs/heads/main` → `993c770cea59d7f853529ac2cd95e8eb09442971`, equal to my HEAD.
- **The push gate's decision:** checked: `push-gate.jsonl`'s last row → `2026-11-29T13:35:50.136Z`, `"decision":"allow"`, the scan of
  `C:\consonance-scratch\p-d681-land`.
- This §5 is a follow-up commit on top of 993c770c.

BASE: C:\consonance-scratch\p-d681-land d8a9c71cf7982088fb5784913ba6b3fe1f625fe1
SOURCES: S/run.log; S/js-suite.out; S/tap.out; S/land_red.txt; S/land_green.txt; S/land_mutants.txt; S/land_delta.txt; S/check_real.txt; git diff edd1a8f3 c88365f0; git log --diff-filter=A; exo_memory/third_place/what_arrives_2026-11-28/sources/history/A_july27_to_aug22.md:76-84; portable-paths.js
NEXT: librarian give the all-clear on this landing when it reaches you; P moves mts to C: now (the chair's order of 13:16Z)
