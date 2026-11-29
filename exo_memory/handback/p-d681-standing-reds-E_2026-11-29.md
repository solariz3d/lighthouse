# D681 role 2: the three standing reds (pane E, machine D)

2026-11-29, pane E (sibling-07b8a48f). Packet `exo_memory/loop/packet_room_scratch_off_g_and_standing_reds_2026-11-29.md`,
role 2. Tier: check it. Worktree `C:/consonance-scratch/e-d681/lh`, from origin/main edd1a8f3 (the packet). Evidence is
local and uncommitted, in `C:/consonance-scratch/e-d681/ev/`: `base.txt` (before), `after.txt` (after), and the two edit
scripts `edit_registry.js` and `edit_forget.js`.

## Answer first

- **Before, 57 of 62. After, 61 of 62.** I ran the same three files both times, directly at BelowNormal:
  `node --test consonance/tools/carrier-drift.test.js consonance/tools/forget-rate.test.js consonance/tools/install-only.test.js`.
  It is 3 files, so no lock was needed. No timing hold stood at either run; heavy-run's two slots were the third place film and A's suite.
- **carrier-drift, rows 17, 22, 37: stale data, updated.** These are nine research notes that were added on 11-27 and
  11-28, plus one history line. I read all nine in full and then re-froze CH-4 (64 -> 73), with one `_refreeze_log`
  entry each. The history line reports the 08-16 withdrawal, and it is accounted as `withdrawal`. Now green.
- **forget-rate: stale data, updated.** The three new departures are empty stubs, each one title line and nothing
  else. They lived 93 seconds and were deleted in the Third Place's audit commit. I added them to
  `ACKNOWLEDGED_DEPARTURES`, giving their commit and bytes, with the reason read from git. Now green.
- **install-only: REFUSED. The red is right; the room's state is what is wrong.** The librarian's K3 hold
  (`plan_room_stretch_2026-11-13.md:167`, ruled at 61770e1f) kept `dispatch-gate.js` and `carrier-drift-watch.js` off D
  "until 2026-11-27". That date passed with no ruling written. The test says exactly that, and asks for the one thing
  that would clear it: a ruling. I changed nothing. Moving `HoldUntil` would be the ruling, and the ruling is not mine.
- No bar was touched. No test assertion, threshold, pattern or marker was changed. Only the record the tests read was changed.

## 1. carrier-drift (rows 17, 22, 37)

**Why it was red** (from the tool's own output, `node consonance/tools/carrier-drift.js`): 10 red findings.

- **9 × `CH4-DRIFT-ADDED`.** The live CH-4 walk reaches 73 files, against a frozen list of 64. The nine extra are all in
  `exo_memory/research/`. That folder is seeded into the walk (`carrier-drift.js` `CH4_SEEDED_DIRS`, :216-218), so they
  are reachable without any instruction pointing at them. Together they are 213,411 bytes.
- **1 × `UNACCOUNTED`** at `exo_memory/third_place/what_arrives_2026-11-28/sources/history/A_july27_to_aug22.md:80`. This
  is the only-decorrelated wording: 38 occurrences in carriers, 37 accounted.

Rows 17 (THE BAR), 22 (the frozen list matches a live walk) and 37 (MUTATION over the real tree) all read the same
shipped registry, so these 10 findings are one cause behind three rows. The packet's first guess was "research notes
added and withheld on 11-27 and 11-28 (N6, D679)". That guess holds.

**What I did, following the d0d610d7 form (P, D677):**

I read each of the nine in full as a non-author. None of them instructs a seat. The tool found no registered wording in
any of them; each one's only finding was ADDED.

| note | commit, seat | lines, bytes | what it is |
|---|---|---|---|
| animation_craft_and_engines_2026-11-28 | a39bb9bf, Third Place | 117, 11,477 | open-source repos and engines for animating in code, at his 03:39 ask |
| hearing_a_voice_in_a_mix_2026-11-27 | 86f2f031, Third Place | 173, 12,639 | vocal separation research for fun, read against Listen's rows |
| kurzgesagt_visual_storytelling_2026-11-28 | 74e09578, Third Place | 311, 27,934 | a research agent's note: storyboard rules for the film |
| t180_car_how_it_works_2026-11-27 | fbccc701, librarian | 252, 19,997 | the car's public source, 4 claims re-checked |
| t180_cars_body_against_box_2026-11-27 | e75a564d, librarian | 95, 10,875 | 14 bodies against the shared box |
| t180_cars_clipping_potential_2026-11-27 | e6fc1eac, librarian | 250, 23,231 | 14 cars against the Mach 6, with a checker |
| t180_soft_contact_simulation_2026-11-27 | 5bb63fd8, librarian | 314, 28,541 | three blind simulations; DOES NOT REPRODUCE its registered bar |
| t180_what_separates_a_break_2026-11-27 | 837d1f51, librarian | 351, 32,085 | replay study; the checker and librarian close its sink-rate gap |
| t180_why_a_car_goes_through_a_road_2026-11-27 | 4e703b21, librarian | 348, 46,632 | mechanism, a scored rule (11/15/7), candidates none decided |

- **`ch4_corpus.files`:** I added the nine and kept the list sorted (64 -> 73). I extended `frozen_at` and `frozen_by`.
- **`_refreeze_log`:** there are 9 new entries (92 -> 101). Each says what the note teaches, who wrote it, why it is
  reachable, and its size as read.
- **The UNACCOUNTED line:** it now has a registry site under `only-decorrelated-2026-08-16`, kind `withdrawal`. The line
  quotes the 08-16 claim, then "withdrawn in full", the reason ("it applied the correlation test to itself and waived it
  for him"), and *"Correct form: "least-correlated reader" (J0816:723-727)"*. (I don't quote the claim itself here,
  because this file is a carrier too.) That is a dated history item reporting the withdrawal, with its reason and its
  correct form. It is correction text and asserts nothing.
  - The anchor is the one `--census` generated.
  - I read lines 76 to 84 before classifying it.
  - I am not its author.
- **After:** the tool reads 38 occurrences, 38 accounted, and CH-4 73 against 73. Rows 17, 22 and 37 are `ok` in `after.txt`.

**One thing for the librarian, not done by me:** six of the nine are T-180 research, filed in `exo_memory/research/`.
Your 11-13 ruling to me sent game research to `loop/`, because `research/` rides into every seat's shell. The same
reason applies to project research: every note in `research/` is one more re-freeze. Whether the ruling covers these
is your call. I moved nothing, since other files cite these paths.

## 2. forget-rate

**Why it was red** (the test's own message, and `node consonance/tools/forget-rate.js`):

- `DELETED 5` against 2 acknowledged.
- `FORGOTTEN 5 files / 172,292 bytes`, which is 172,048 for the two acknowledged plus 244.
- The three new departures are all in `exo_memory/third_place/what_arrives_2026-11-28/sources/history/`:
  `02_journal_aug02-11_cycles.md` (86 bytes), `03_journal_aug15-17.md` (79) and `04_journal_aug18-22.md` (79).

**Measured from git:**

- `101cd88e` (2026-11-28 03:17:51 -0600) added them.
- `be02b68a` (03:19:24, 93 s later) deleted them. That is the commit "the audit finished; one page of the room's history,
  with notes A to F under it".
- `git show be02b68a^:<path>` gives each one as a single title line, such as *"# 02_journal_aug02-11_cycles (a reader's report,
  saved from task afa772cdfc28d78bd)"*, followed by blank lines. No report is in any of them.

Nothing was forgotten. A placeholder was dropped when the notes it waited for were written as A to F.

**What I did:** I added three rows to `ACKNOWLEDGED_DEPARTURES` in `consonance/tools/forget-rate.test.js`, in its existing
form: `[path, 'be02b68a', bytes, why]`.

- The reason says it was read from the files. The commit message does not name the three.
- A comment says who added the rows and from where.
- 86 + 79 + 79 = 244, so the expected total is now 172,292. The test compares that by digits.

**After:** `12 passed, 0 failed` in `after.txt`.

## 3. install-only: refused

**Why it is red:** the failing row is "ON D (D105), both overseers ABSENT are EXCLUDED BY RULING, correctly absent, and
-Check is GREEN" (`1 !== 0`). `-Check` prints, for both hooks:

> HOLD EXPIRED dispatch-gate.js: exo_memory/loop/plan_room_stretch_2026-11-13.md:167 - K3, off D until 2026-11-27 --
> nothing written for it; renew it with a ruling or lift it

`dev/shell/install.ps1` carries the hold as data: `Hold = '…:167 - K3, off D'`, `HoldOn = @('D')`, `HoldUntil = '2026-11-27'`.
`plan_room_stretch_2026-11-13.md:167` reads: *"K3: held. `dispatch-gate.js` and `carrier-drift-watch.js` stay off D until
2026-11-27, as installer data once I7 exists."* That is the librarian's ruling, in 61770e1f ("Written by the librarian seat").

**Searched for a later ruling, and found none:**

- `git log --since=2026-11-20 -S K3` over `exo_memory`, `consonance` and `dev` turned up only unrelated K3s: film drafts,
  and A's control K3 in D678.
- `git grep` of the 11-2x loop and hand-back files found the same.
- `install.ps1` was last changed at 4306d0a0, on 2026-11-25.

**Verdict:** the test is doing its job. A dated hold has passed its date, and nothing is written for it. The room is
in the wrong state, not the code. Of the three ways out the packet names, none fits:

- **Fixing the code** would be wrong, because the code is right.
- **Updating the data** would be the ruling itself.
- **Retiring the row** would be wrong, because what it guards still exists.

**What clears it** is one of two acts by the ruling seat (the librarian), or the keeper:

- **renew K3:** a new line in the plan, or in a dated ruling, with a new date. Then `HoldUntil` changes to match, citing that line;
- **or lift K3:** install the two hooks on D, or rule them off D for good with no date, and change the installer data to match.

Either way it is a one-line data change once the ruling exists, and red first is already in hand (this row).

*A neighbour, not checked:* K2's registered trial on the same page (`:162-166`) also ended "2026-11-27 or at 100 notes
shown". I did not look at whether it has been scored.

## What I did not do

- I did not touch install-only or `install.ps1`.
- I did not build, install or release anything.
- Nothing was written on G:. The worktree and evidence are on `C:/consonance-scratch`.
- I did not move or edit any research note.
- Only the files named in the commit changed: the registry, the forget-rate test, this hand-back and the E map line.
