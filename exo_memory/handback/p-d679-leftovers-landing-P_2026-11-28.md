# D679 leftovers landing: C's nine rows and the mutant-0 row merged and pushed to main; every row right, one more note near the line (pane P, 2026-11-28)

Seat: pane P (sibling-372c8abc), the landing pane. Tier: prove it. C wrote the change; I wrote none of it.
- No consumer build was generated, nothing was installed, and the consumer remote was not touched.
- **S** names this seat's scratchpad folder `d679b/`. It is not committed, because its TAP files carry account paths.
  Every figure below names the file in S it was read from.

## 0. The answer first

- **The merge:** `git merge --no-ff` of `d679-consumer-leftovers-c` bcdd729d over origin/main ab8fd0e3 gives **6468ed17**.
  - It merged with no conflict. The subject is 71 characters.
  - main changed nothing outside `exo_memory/` since C's cut at 4f189e3a (`git diff --stat 4f189e3a ab8fd0e3 -- . ':!exo_memory'` → empty).
    So the merge's code is C's tip byte for byte.
  - checked: `git rev-parse <rev>:<file>` at bcdd729d and at the merge → equal for `gen-consumer.js` (a7bdbffd46),
    `gen-consumer.test.js` (16cae1ae2e) and `dev/mutation/mutate-gen-consumer.js` (3fda0baff9).
- **No row is wrong.** Each of the nine notes says in its own opening what it was for (§2).
- **Mutant 0 is caught at the merge**, by C's row alone among the D679 rows (§3).
- **The two items left outside the lap** (§5):
  - **the registry: not a lap.** The registry that ships is the empty seed. The nine names do not reach a stranger.
  - **mutant 5's anchor: yes, a small lap.** Its anchor went stale at 103cd0bf (L038), so that mutation has guarded nothing since.
- **One more shipping note sits near the line,** for routing, not rowed: `research/ai_slop_ui_survey_2026-10-29.md` (§2).
- **The suite at the merge:**
  - js-suite: **204 green · 3 failed** (the three standing reds) · 0 crashed · 1 canary · 1 not-run, of 209;
  - TAP: **3490 tests, 3472 pass, 10 fail**, 8 skipped.
  - The 10: the three standing reds' 5 rows, the canary's 4, and one `second-vantage.test.js` row. That file was red under load at N6 too,
    and green alone (§4).
- **The push:** to origin main; its sha and the push gate's decision are in §6.

## 1. The delta, read

**`gen-consumer.js` EXCLUDE: nine rows, after N6's six, under a D679 comment** (+20 lines, none removed).
- Each reason names what the note is for, in the D454 style. The game rows name the chair's routing as their authority.
- The comment says the public history keeps the notes and is not rewritten. True, and the right thing to say.

**`gen-consumer.test.js`: three new rows, none changed** (+42 lines, none removed).
- `withheldByName` checks three things for each path:
  - the note is on disk (so a rename fails by name, rather than passing over an absent file);
  - it is EXCLUDED and live;
  - it is not shipped.
- Two rows use it: one for the clean_ui note, one for the eight game notes.
- **The mutant-0 row reads the manifest's OWN rule for `tauri.conf.json`** and transforms a small config by that rule's kind. That is the
  right cut: the two old rows pass `'config'` by hand, which is why mutant 0 survived at the base (my N6 landing §4; C's §2).
  - checked, at the merge (`node -e` over `G.collect()` and `G.transform`):
    - the rule's kind is `config`;
    - `"../ui/muscle_map.md"` comes out unchanged under `config`, and as `"../ui/a master in this line of record"` under `code`;
    - the real tauri.conf.json gives the same bytes under both kinds.
  - So C's account of why the harm was latent re-derives.
- **One thing in the row,** not a defect: its fixture carries the bundle identifier with the keeper's handle in it. The file already did,
  at 15 places on origin/main (`grep -c` → 15, then 16). His own handle in his own repository is his call.

**Reach.** checked: `node -e` over `G.collect()` at the merge → **475 shipped, 18 research notes.** That matches C's `reach.txt` (484 → 475,
27 → 18). main added no research note since the cut (`git diff --name-status 4f189e3a ab8fd0e3 -- exo_memory/research/` → empty).

## 2. The rows, against the notes

Read from each note's opening at the merge:

| note | its own words | row right? |
|---|---|---|
| `clean_ui_design_sources_2026-11-26.md` | "Pane E's research for L246 … what a T-180 refactor could rest on" | yes |
| `heavy_footsteps_low_bass_read_2026-11-13.md` | "the read for L199's heavy stomp" | yes |
| `stomp_recordings_and_sonniss_licence_read_2026-11-13.md` | "the read for L199's second pass" | yes |
| `open_locomotion_data_and_numbers_2026-11-15.md` | filed "at his word of 13:29 (… proc gen animationn techniques etc)" | yes |
| `open_source_procedural_animation_code_census_2026-11-15.md` | the same word | yes |
| `path_following_with_inertia_on_a_navmesh_2026-11-15.md` | the same word, and 13:37 | yes |
| `procedural_animation_techniques_open_materials_2026-11-15.md` | the same word | yes |
| `quiet_standing_and_sprint_arm_2026-11-15.md` | "for pane A's idle and the runner's sprint arm (his item 246)" | yes |
| `running_foot_contact_and_foot_planting_2026-11-15.md` | the 13:29 word | yes |

- The 13:29 word does not itself name the game. inferred: the five notes filed under it are for the game, as C read them. They sit in the
  same day's filing as the sprint-arm note, and their subjects are the game's (the runner, the characters, the navmesh). One line in
  EXCLUDE overturns any of them.
- The chair routed the game's notes out, and he can reverse it (the packet). I do not argue it.

**The 18 that still ship.** I read the openings of the six most likely to be product research.
- **`ai_slop_ui_survey_2026-10-29.md`:** "Commissioned by the librarian after the user's first outside critique of the T-180 Track Builder".
  - It is cited by `briefs/t180_ui_declutter.md` and `handback/p-d546-slop-audit-C_2026-10-29.md` (`git grep -l`).
  - But its content is a general survey of what makes any UI read as generated. It has 1 `T-180` hit (the commissioning line) and
    no builder recommendations.
  - By C's §3 test ("the class is research for a product") it is near the line. By content it is the room's, beside
    `ui_unslop_guide_2026-10-27.md`, which ships.
  - **For routing; not rowed.**
- The other five (`jev_state_and_updates`, `same_shape_elsewhere`, `fable_vs_opus_use`, `ui_unslop_guide`,
  `running_only_the_tests_a_change_needs`) are the room's own. Their few `runner` hits are the room's runners (Jev's shadow runner, the test
  runner).

## 3. Mutants, re-run at the merge

C ran all of these at its tip, and the code bytes are the same. I re-ran the ones the landing rests on, so the claim is not only C's.
- Each ran under its own heavy-run slot at BelowNormal, from my worktree (S/seq.sh, S/seq.log, 00:39Z-01:08Z).
- Each refuses unless the generator is the green file `7da76eb1…`, and checks it again after.

| run | result | source |
|---|---|---|
| the generator's harness, mutants 0-3, with a control (C's `gc_chunk.js`, only its green sha and hold label changed) | CONTROL exit 0; **applied 4 · caught 4 · NOT APPLIED 0**, mutant 0 ("tauri.conf reverts to kind:code") **CAUGHT** | S/mut_0_3.txt |
| C's `m_d679.js` (two rows renamed, one marked UNREACHABLE, mutant 0) | CONTROL exit 0; **applied 4 / caught 4 / NOT APPLIED 0**, each "[its D679 row is red]" | S/m_d679.txt |
| C's `m_d679b.js` (two rows deleted, key and reason) | CONTROL exit 0; **applied 2 / caught 2 / NOT APPLIED 0**, each with **red rows 1**, its own | S/m_d679b.txt |

- Each ends "generator is the green file after: true".
- **Not re-run:** the harness's mutants 4-25. C ran them at the tip (applied 21 · caught 21 · NOT APPLIED 1, mutant 5; C's `harness_*.txt`).
  None of them touches the D679 lines, and the bytes they run against are the same at the merge.
  - So the harness stands at **applied 25 · caught 25 · NOT APPLIED 1**: C's figure, with mutants 0-3 re-derived here.
- **Holds:** A's exclusive hold of 00:43:56Z waited until my slot freed at 00:50:01Z, by design. My next run then waited behind it
  (S/m_d679.txt, "waiting on an exclusive hold"). So nothing of mine ran inside A's timing.

## 4. The suite at the merge

S/run.js ran as the program of one heavy-run slot, at BelowNormal, in my worktree at 6468ed17. It checked HEAD, a clean tree and the green
generator before and after each part (S/run.log: "worktree clean, generator green true" three times).

| check | result | source |
|---|---|---|
| js-suite.js | **204 green · 3 failed** (carrier-drift, forget-rate, install-only) · 0 crashed · 0 silent · 1 canary (targetless-pull) · 1 not-run (actors.evidence, MACHINE-BOUND) · 0 class-error, of 209; exit 1, 1438 s | S/js-suite.out |
| node --test TAP, the same 209 files, one at a time | **tests 3490, pass 3472, fail 10, skipped 8**; exit 1, 1150 s | S/tap.out |

TAP's 10 failures:
- 4 are the canary, `targetless-pull.test.js` (2767-2770);
- 5 are the three standing reds:
  - `carrier-drift.test.js` 741, 746 and 761;
  - the `forget-rate.test.js` file row;
  - the `install-only.test.js` file row.
  - These are the same five rows that were red at ee9a5c48, before N6, in my N6 landing §6. They are the chair's "three standing reds".
    inferred: not this change's. The test names match exactly; they were not re-run alone at ab8fd0e3 this time.
- 1 is `second-vantage.test.js` row 2640, "D632 the world check runs in the resolved repo, at that repo's claim-time head" (`:591`), 326 ms.
  - js-suite ran the same file green in this run.
  - At N6 it was the other way round: red in js-suite, green in TAP, green alone at both trees.
  - checked: alone at the merge, three times, after A's hold was gone (S/sv_alone_1..3.tap) → **tests 43, pass 43, fail 0**, each time.
  - inferred: a row that loses under the suite's load. It is not this change's: the change touches no file that row reads. **For the
    chair:** this is the second landing running where it went red under load, on different runners. It is worth a look of its own before
    it trains people to read past it.

TAP has 3 more tests than N6's 3487: C's three new rows.

## 5. The two items left outside the lap

**`carrier-drift.registry.json` naming the nine: not a lap.**
- In this repository the registry is right to name them: they are files here, and its frozen CH-4 list is a walk of this tree.
- **In the consumer it does not ship.** checked: the generator puts its SEEDED body in place of the file:
  - `gen-consumer.js:2526-2527`: `if (SEEDED[f.from]) { body = SEEDED[f.from]; …`, and its comment says the private bytes "are never read";
  - the seed at `:921-929` is `{ _README, withdrawals: [] }`, which names no note.
- The withheld-reference report reads the STAGED tree (`:2713-2724`, a walk of `staging`), so it reads the seed too.
- C's §3 line "`carrier-drift.registry.json` ships and names all nine notes" is half right: the path ships, its names do not.

**Mutant 5's anchor: yes, a small lap.**
- The harness looks for `{ cls: 'DANGLING', pat: /exo_memory\/journal\/\d{4}-\d{2}-\d{2}/g`.
- The rule now reads `/(?<![\w/.-])(?:exo_memory[\\/])?journal[\\/]\d{4}-\d{2}-\d{2}/g` (`gen-consumer.js:1355`).
  - checked: `git log -S` on the old text → it last changed at 103cd0bf (L038).
- So "a bare directory counts as dangling again" has been NOT APPLIED for every run since then. A gate's mutation has been silently absent.
- The lap is small:
  1. re-anchor the mutant to today's line;
  2. run it;
  3. if it survives, write a row red first.
- Prove-it tier, because it is a gate on what reaches a stranger.

## 6. The push

- **The hand-back and map line** are committed on top of the merge, in the same worktree, by named paths.
- **The credential scan** covers the push range, origin/main 94fb3a4b .. HEAD (C's commit, the two merges, and this commit). It covers emails
  other than the noreply, account paths, key shapes and the reference key's track names, in the added lines and the messages.
  - Paths outside exo_memory/ are only C's two generator files.
  - The result goes in the ring, since this file cannot carry its own commit's sha.
- **origin/main moved while the suite ran**, ab8fd0e3 → 94fb3a4b: A's two D679b commits (8f8d68c7, 94fb3a4b).
  - checked: `git diff --stat ab8fd0e3 94fb3a4b -- . ':!exo_memory'` → empty. No research note changed, and no file of C's or mine.
  - So I merged it in as **5507d4f6** (parents 6468ed17, 94fb3a4b), with this commit on top.
  - checked: `git diff --stat 6468ed17 5507d4f6 -- . ':!exo_memory'` → empty. The code the suite ran at 6468ed17 is the code that lands.
- **The push** is `git push origin HEAD:main` from my worktree, a fast-forward of origin main from 94fb3a4b. Its sha and the push-gate
  decision go in the ring and the board line.
- **The shared checkout is not touched.**

## 7. Leftovers

As printed at 02:05:11Z, before my worktree was removed:

```
leftovers · 2026-11-29T02:05:11.129Z · read-only
tab proxies          UNCALIBRATED (read 0, and the control made none (0 → 0 → 0))
worktrees            Desktop/lighthouse 44 linked + main
strays               not scanned (give --strays <folder> --prefix <name>-)
fake roots           0
orphan browsers      0 headless roots whose parent is gone
our long-running     2 (older than 120 min, infrastructure left out)
  pid 4876  4h 0m  tail.exe  C:\Program Files\Git\usr\bin\tail.exe "C:\Program Files\Git\usr\bin\tail.exe" -n +1 -f G:/consonance-scratch/c-d679/run_harness.log
  pid 17008  3h 30m  tail.exe  C:\Program Files\Git\usr\bin\tail.exe "C:\Program Files\Git\usr\bin\tail.exe" -n +1 -f G:/consonance-scratch/c-d679/run_harness.log
```

- **The two `tail.exe` are not mine.** They follow C's harness log in C's scratch folder. I did not end them ("end only what you start").
  **For C:** they have been running since about 22:05Z and 22:35Z.
- The 44 linked worktrees include my `lh-d679b-p`, which is removed after the push.
- No process of mine runs after the sequence.

## Corrections

- None to C's figures: each one I re-derived came out the same.
- One to C's words: the registry line in §5.
- My earlier N6 hand-back §6 said "second-vantage is green alone at both. It is red only under the suite's load". This run shows the load
  can fall on either runner, which is consistent with it, not a correction.

BASE: Desktop\lighthouse ab8fd0e3 (origin/main) + bcdd729d (d679-consumer-leftovers-c), merged at 6468ed17

SOURCES: git show bcdd729d (C's hand-back, §1-§5, and the diff); gen-consumer.js :921-929, :1355, :2526-2527, :2706-2726 at the merge;
dev/mutation/mutate-gen-consumer.js (mutant 5); the nine notes' openings and six shipped notes' openings at the merge; git log -S on the
DANGLING line; S/seq.log, mut_0_3.txt, m_d679.txt, m_d679b.txt, run.log, js-suite.out, tap.out

NEXT: librarian read this hand-back and collate the leftovers as landed when it rings; the chair routes mutant 5's re-anchor as a small
prove-it lap and rules on the UI survey (§2) when it next routes
