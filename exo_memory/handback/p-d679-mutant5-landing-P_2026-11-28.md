# D679 mutant 5 landing: C's re-anchor merged and pushed to main; the anchor is right, and the harness reads 26 / 26 / 0 at the merge (pane P, 2026-11-29)

Seat: pane P (sibling-372c8abc), the landing pane. Tier: prove it. C wrote the change; I wrote none of it.
- No consumer build was generated.
- **S** names this seat's scratchpad folder `d679m5/`. It is not committed. Every figure below names the file in S it was read from.

## 0. The answer first

- **The merge:** `d679-mutant5-c` 379a3f88 over origin/main a6345084 gives **86598974**, with no conflict.
- **The anchor is right.** It occurs once in today's generator, and the mutation it makes is the one its name describes (§1).
- **At the merge:**
  - `gen-consumer.test.js`: **119 of 119**;
  - the generator's harness, all 26 mutants: **applied 26 · caught 26 · NOT APPLIED 0** (§2).
- **The whole suite: not run, by choice.**
  - The one code file changed is `dev/mutation/mutate-gen-consumer.js`.
  - No test loads it. checked: `git grep` → `gen-consumer.test.js:113` names it in a comment only.
  - js-suite does not list it. checked: `js-suite.js --list | grep -c mutat` → 0.
  - So the suite runs the same code at the merge as at a6345084.
- **The push:** §4. origin/main moved to 37dea2b3 meanwhile (exo_memory only) and was merged in.

## 1. The delta, read

`dev/mutation/mutate-gen-consumer.js` +5/-2: mutant 5's `from` and `to`, and a comment saying when and why it went stale (L038,
103cd0bf). The rest of the branch is C's hand-back, evidence and map line.

**Checked by me, from the harness's own strings** (`node -e`: the MUTANTS array evaluated from the harness file at the merge, not
retyped):
- mutant 5's `from` occurs **once** in `gen-consumer.js` (`:1355`), and its `to` replaces it;
- what the mutation does, on the two regexes:
  - `exo_memory/journal/` (a bare directory): not flagged today; **flagged** under the mutant;
  - `exo_memory/journal/2026-11-28.md`: flagged under both.
- That is the case the row at `gen-consumer.test.js:181` guards ("a bare directory reference is not dangling; a dated file is"), as C says.

**Something the same check showed that predates this change.** Mutant 10's anchor, `  if (kind === 'fixture') {`, occurs **twice** in
the generator (`:1870` and `:2571`).
- The harness checks `includes` and then `replace`s the first match (`mutate-gen-consumer.js:153-159`), so only `:1870` is mutated. That is
  the transform's fixture branch, which is what the mutant's name describes ("fixtures lose their exemption — DANGLING/MACHINE rewrite test
  data again").
- So it guards the right site today. If the two ever swap order, it will silently mutate the other. Not a lap on its own. A one-line
  harness check ("anchor occurs exactly once") would close it for all 26. Noted for whoever next touches the harness.

## 2. The runs at the merge

Each ran under its own heavy-run slot at BelowNormal, from my worktree (S/seq.sh, S/seq.log). The chunk runner is C's `gc_chunk.js` with
only its hold label changed. It refuses unless the generator is the green file `7da76eb1…`, and checks it again after.

| run | result | source |
|---|---|---|
| `gen-consumer.test.js`, TAP | **tests 119, pass 119, fail 0** | S/gc_test.tap |
| harness 0-6, with a control | CONTROL exit 0; **applied 7 · caught 7 · NOT APPLIED 0**; mutant 5 "a bare directory counts as dangling again" **CAUGHT** | S/mut_0_6.txt |
| harness 7-12 | **applied 6 · caught 6 · NOT APPLIED 0** | S/mut_7_12.txt |
| harness 13-19 | **applied 7 · caught 7 · NOT APPLIED 0** | S/mut_13_19.txt |
| harness 20-25 | **applied 6 · caught 6 · NOT APPLIED 0** | S/mut_20_25.txt |

- Every chunk ends "generator is the green file after: true".
- E's exclusive timing holds (S11, S12, S13) parked chunks 7-12, 13-19 and 20-25, by design. Each waited, then ran; none ran inside a
  timing session (each of those three `mut_*.txt` opens with heavy-run's "waiting on an exclusive hold" line). The sequence ran 02:16Z-04:17Z.

## 3. Mutant 5's history, briefly

C's account re-derives (§1). The anchor matched nothing from 103cd0bf (2026-09-06) until this change. My N6 base check and C's D679 run
both read it NOT APPLIED. It now applies and is caught.

## 4. The push

- **origin/main moved while the harness ran**, a6345084 → 37dea2b3: eight commits by A, B, E and the librarian.
  - checked: `git diff --stat a6345084 37dea2b3 -- . ':!exo_memory'` → empty. None touches C's files or mine.
  - So I merged it in as **944cd46f** (parents 86598974, 37dea2b3), with this commit on top.
  - checked: `git diff --stat 86598974 944cd46f -- . ':!exo_memory'` → empty. The code the harness ran at 86598974 is the code that lands.
- **The credential scan** covers origin/main 37dea2b3 .. HEAD (C's commit, the two merges and this commit). It covers emails other than the
  noreply, account paths, key shapes and the reference key's track names, in the added lines and the messages. Its result is in the ring.
  Paths outside exo_memory/ are only `dev/mutation/mutate-gen-consumer.js`.
- **The push** is `git push origin HEAD:main` from my worktree, a fast-forward. Its sha and the push-gate decision go in the ring and
  the board line, since this file cannot carry its own commit's sha.
- **The shared checkout is not touched.**

## Corrections

None to C's figures.

BASE: Desktop\lighthouse a6345084 (origin/main) + 379a3f88 (d679-mutant5-c), merged at 86598974

SOURCES: git show 379a3f88 (C's hand-back, evidence, the harness diff); dev/mutation/mutate-gen-consumer.js:41-50, 150-162 and its MUTANTS
evaluated at the merge; gen-consumer.js :1355, :1866-1874, :2568-2575; js-suite.js --list; S/seq.log, gc_test.tap, mut_*.txt

NEXT: librarian read this hand-back and collate mutant 5 as landed when it rings
