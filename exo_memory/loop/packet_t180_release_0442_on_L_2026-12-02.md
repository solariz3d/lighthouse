# Packet L275 (on L; three builds in parallel, then one landing): his three answers, the comment sweep, release 0.4.42, install on L

**His word, 00:24** (verbatim in `briefs/lighthouse_the_room.md`): "do the new release when all of this is in, then i am
testing it by making a new track."
- "All of this" is four things: Q1, Q3, Q4 and L274 (the changelog without his quotes).
- **Q2 (the bankplan cache, 57c2a96) is NOT in.** It is unanswered.
- His answers of 00:15 and 00:22 are verbatim in `briefs/t180_sculpt_even.md` and `briefs/t180_unmakeable_shapes.md`.
- **Every changelog line and release note in this packet: no quote of him and no paraphrase of him as him**
  (memory no-quotes-in-changelogs; L274). His words stay in the room only, never in a builder file or commit message.
- Base for every builder role: builder origin `main` **98ff3b0** (v0.4.41). Each role works on its own branch in its own
  worktree.
- Each builder registers its proving rows before the code, runs the tests of the files it touches plus the harnesses
  those name, and does not run the whole suite. The whole suite runs once, at the landing.

## Role Q1 (builder A; reader B): the apron's slope is measured from level

- **His answer:** level. Today the slope is measured "down from the road's lateral" (`app/core/coreshell.js:1272`), so on a
  banked turn 0° tilts with the bank. B measured it on D683: §4 of `handback/p-d683-read-B_2026-12-01.md`, "a banked turn
  at 0° (road-relative, as built)".
- **The change:** the apron's Slope is measured from level, against gravity. 0° is a flat, level shelf on either side
  of any bank; 30° drops 30° below level on either side.
  - On a flat road, every export is byte-equal to today's.
  - The Track ▸ Edge apron menu text says "from level".
  - The CHANGELOG line states the change plainly.
- **Questions to answer in the plan:**
  - Is a saved track that set a slope under the old meaning re-read, or kept? Say which, and why.
  - On a cupped road, where is the edge measured?
  - Does a slope steeper than the road's own fall on the low side still catch a wheel? B §4 said about 60° on a 30°
    bank under the old meaning.
- **Rows:**
  - flat road unchanged, byte for byte;
  - on B's banked fixture, 0° level on both sides within 0.1°;
  - preview = export;
  - Undo and Redo bit for bit;
  - his 27 tracks (D's copies are on D; on L, his tracks folder copied to scratch first) save the same when they never
    set a slope.
- **B reads** and uses it like him: builds a banked turn and sets 0°, 15° and 30°, with pictures.

## Role Q3 (builder E; reader C after its L274 read): a new piece starts steady after a grab at the end

- **His answer: yes.** The drift: after a grab or nudge that reaches the road's end, Extend carries what the grab put
  there along the whole new piece. For example, 12 m sideways and 1.6 m up over 100 m after one width grab, or 40.5 m over
  1,000 m after a sideways nudge (`handback/p-l270-read-ghost-E_2026-11-28.md` §4;
  `handback/p-l270-n4a-files-C_2026-11-28.md` §5).
  - The width already holds (`l264-extend-holds-width-b` 15e7d62, in 0.4.41). Do the same for what a grab adds.
- **What must NOT change:** what the road itself was doing before any grab carries on. A circle with no handle touched
  stays a circle (`src/core/extend.js:2`, `:114`). Only the part a grab or nudge added stops at the end, held at its end
  value.
  - If the code cannot tell the two apart, stop and say so before building.
- **Rows:**
  - E's §4 cases at 0 drift after the fix, and red on 98ff3b0;
  - a constant turn with no grab, extended, byte-equal to today;
  - the ghost still lies on the placed piece (L270's 34 ghost cases at 0 m);
  - his tracks open and save the same.
- **C reads** it, varying what E fixed.

## Role Q4 (builder O; reader B after Q1): the builder's code comments, without his words

- **His answer:** "I think so". A found the scope (`handback/p-l274-changelog-plain-A_2026-12-02.md` §5): 159 files, 297
  dated references to the user, some quoting him.
- **The change: COMMENTS ONLY.**
  - Remove his words, references to him as a person, and room lap ids and room paths from comments in `src/`, `app/`,
    `test/`, `scripts/` and `src-tauri/src`.
  - Keep what a comment explains about the code, in plain words.
- **No code token changes.** Prove it: for each changed `.js` file, the file with comments stripped is byte-equal before
  and after. Use a tokenizer already in the repo, or node's own parser via `node --check` plus a strip script. Name the
  method. For `.rs` files, do the same with a comment-stripping pass, or leave `.rs` out and say so.
- **O starts now on 98ff3b0 and lands last.** At the landing it is rebased onto the merge of Q1 and Q3. Comment conflicts
  are O's to resolve, with the same strip-equal proof after the rebase.
- **B reads** it: samples 30 files, plus every file Q1 or Q3 touched; and greps the result for "the user", "his ",
  "keeper", "L2", "D6" and the room's paths.

## The landing (P)

1. **Merge onto `main` 98ff3b0, in order:**
   - L274 `l274-changelog-plain` (after C's read is CLEAN);
   - Q1;
   - Q3;
   - Q4 rebased last.
   
   Each is merged only after its reader says CLEAN.
2. **The whole suite once on the tip,** read by verdict. A functional red is a stop. A timing red is read against 98ff3b0
   under one exclusive hold, interleaved, by the L270 rule. D642 is known at its bar on L.
3. **His tracks** (copies in scratch): open and save the same as on 98ff3b0, except where Q1's answer above says a set
   slope changes.
4. **Version 0.4.42,** and a CHANGELOG section in plain words. B reviews the release commit (as at D684) for truth and
   for no words of his.
5. **Push `main`, tag `v0.4.42`, and `gh release create`** with the installer and the plain notes. Read each back, as at
   D684 §6.
6. **Then the release notes of v0.4.39 to v0.4.41 get C's plain text** (L274), each read back.
7. **Install 0.4.42 on L**, as at L273:
   - only after checking his app and game are not running;
   - backups `.before-l275-0441` first;
   - read back the hash and version.
   - Do not launch his app. He is testing it by making a new track.

Ring the librarian at each stop and at the end. Nothing is pushed to builder `main` before every reader is CLEAN.

## Ruled 01:0x, after E's Q3 build (`handback/p-l275-q3-steady-start-E_2026-12-02.md`, git-blob 4edcc3f6; §0, §4, Corrections read)

- **C reads Q3 now:** builder `l275-q3-steady-start` 52964f60, varying what E fixed (E §7).
  - C rules on E's three failed-as-worded items: R1's joint clause, R2(e)'s byte-equal, and R3's falsifier, which fired by
    0.78 to 1.56 mm. C says for each whether E's account (inside the joint rule, the same curve, the comparator) holds on
    C's own measurement.
  - CLEAN or NOT CLEAN.
- **Scope stands as E built it:** the height and sideways offsets hold at the end. The road's own turn and climb carry on.
- **The bank and cup after a grab (E §4) are NOT in 0.4.42.** They run on today too, on 98ff3b0 as well. It is the same
  kind of drift, but it needs its own guard (`extend.js:1156`, older tracks' rolling heads). It goes to him as a question
  after the release, held in `briefs/t180_sculpt_even.md`.

## Ruled 01:1x, after A's Q1 build (`handback/p-l275-q1-apron-level-A_2026-12-02.md`, git-blob 1e245de5; §1, §4 read)

- **A's fourth answer stands:** a track that never sets a slope keeps today's road-relative 25°, byte for byte. Only a SET
  slope is measured from level.
  - Reason: his 11-29 10:06 word that the aprons stay as they were until he tweaks them
    (`briefs/t180_unmakeable_shapes.md:185`).
  - The menu says it: unset follows the road's tilt.
- **Row 31: option 2, a cap, with the cap MEASURED rather than picked.**
  - The plank's fall from the road is capped where the hull rule still holds. On the fixture that is between 45° (passes:
    15° on a 30° bank) and 50° (fails).
  - A finds the largest fall at which row 31 and the three mutation harnesses' controls pass, on banks of 10°, 20°, 30°
    and the steepest bank in his tracks. A sets the cap 3° under the lowest of those, and names it.
- **When the cap binds, the plank is shallower than the set number.** The page must say so in plain words at that turn,
  in the Track ▸ Edge apron menu and the status line, with the angle it laid. The CHANGELOG line says it too, plainly.
- **Option 1 (a hull for steep planks) is not in 0.4.42.** It is a question for him later, held with the bank question.
- **Option 3 (land with a known break) is refused.** A hull rising into the skin is a broken export.
- **Then B reads:**
  - B uses it like him: a banked turn at 0°, 15° and 30°, set on both edges;
  - B sees the cap's message on a 30° bank;
  - B checks his tracks with no slope set are byte-equal;
  - pictures.

## Ruled 01:2x, after O's Q4 build (`handback/p-l275-q4-comments-O_2026-12-02.md`, git-blob d0ba515d; §1, §2, §5 read)

- **B reads Q4 NOW** (B is idle; A's Q1 is still on its cap). B reads Q1 when A rings again. Q4's read is as the packet
  says: sample 30 files, plus every file Q1 or Q3 touched, plus the greps, plus re-running O's strip proof on its own
  choice of files.
- **Q4b, new, to O now:** his QUOTED words outside comments, from O §5.
  - The 12 lines in 8 files that name him and open a quote (test names and strings; `incode_quotes_after.txt`), and the
    matching lines in `app/README.md`. Reword them plainly: the name says what the test checks, never his words.
  - **Proof:** each renamed test still runs and passes, with the same count of tests per file before and after. A grep
    shows no runner, `--test-name-pattern` or script names a changed title. O states the method.
  - Same branch line: on top of 8db0817, so it rebases with Q4. B's read includes it.
- **NOT in 0.4.42:** the other ~965 in-code lines in O §5 (lap ids, the identifiers `his`/`hisPiece`, "the user" in
  names). They have no quote of him. Held as a later sweep with its own proof, in the brief.

## Ruled 01:3x, after O's Q4b (`handback/p-l275-q4-comments-O_2026-12-02.md` "Q4b", git-blob cad7c3b1; read)

- **O's correction stands:** 2 of the 12 quote him; the other 10 are references, held for the later sweep.
- **`src/core/README.md:273` goes in, to O now,** on the same branch after d5fd06f. It is the same quote as
  `app/README.md:87-88`, a docs line. Reword it plainly, as O did there. Proof: `git grep -F` for the removed phrase finds
  none, and the docs tests that read src/core/README (if any, named) pass.
- **B's Q4 read covers 8db0817, d5fd06f and this one.**

## Ruled 01:3x, after B's Q4 read (`handback/p-l275-read-q4-B_2026-12-02.md`, git-blob 5848c981; §1, §4 read)

- **B's NOT CLEAN stands, all three lines taken,** the weak one too, since rewording two words costs less than asking him:
  `src/core/piece.js:56`, `app/test/share-install.test.js:176`, `test/export_apron.test.js:111`.
  - O rewords each one, with no quote marks: it says what the code does. One commit on top of f5a97b0, under the same strip
    proof.
  - B re-reads only that commit, by diff, and the grep for a quote with no app text behind it.
- **F1 and F2 go to A now,** on `l275-q1-apron-level` after 64c00f5, before B's Q1 read:
  - **F1:** take the 29 added lap ids ("L275 Q1", "L275", "D683") and the room path out of Q1's comments. Plain words,
    strip-proved as O does. Then nothing new reaches 0.4.42 behind the sweep.
  - **F2:** `app/test/export-apron-tunable.test.js:105`. The underside-depth `aria-label` assertion was swallowed into a
    comment. Put it back on its own line, and show the test asserts it: one mutant of the label goes red.
- **The rule for the rest of the landing:** P's merge greps the added lines of every merged branch for lap ids, room paths
  and quotes of him, before the suite. A hit is a stop.

## Ruled 01:4x, after A's cap (`handback/p-l275-q1-apron-level-A_2026-12-02.md` §6, §7, git-blob 5f6db7a5; §7.2, §7.8 read)

- **One cap per depth stands, as A built it.** The ruling's intent was "3° under where the hull breaks". A measured that the
  break moves with the underside's depth, not with the bank. A single 24.75° cap would break Q1-2 (0° level) at the default
  depth. The table steps down to the row at or under the depth, so a depth between rows takes the lower cap. 2,945
  bank×depth×slope cases pass, and the checks go red with the cap removed.
- **B's Q1 read waits for F1 and F2** ("Ruled 01:3x"), then reads Q1 on A's tip after them. B also checks the per-depth
  message on a 30° bank at 1.5 m and 3 m.

## Ruled 01:4x, after O's Q4d (`handback/p-l275-q4-comments-O_2026-12-02.md` "Q4d", git-blob c7845ced)

- **The six extra lines stay in.** They are the same kind as B's three (his quote with only the attribution removed), and
  his 00:17 word covers them. B re-reads the one commit f5a97b0..86764f2, all nine lines, and checks O's commit-message
  count against the diff (O flagged that it says "Seven").

## Ruled 01:5x, after A's F1/F2 (`handback/p-l275-q1-apron-level-A_2026-12-02.md` §8, git-blob 9c28e575)

- **The branch's commit messages are not rewritten.** The named shas stay as they are for B's read. At the landing, P
  brings each branch onto `main` as ONE squash commit with a plain message: no lap ids, no room paths, nothing of his.
  The last 20 subjects on main carry no lap id (librarian, `git log --format=%s 98ff3b0 -20`), so this keeps main's style.
  The same goes for Q3 and Q4 (Q4 is squashed after O's rebase, and keeps the strip proof).
- **A's `git commit -a` slip is checked harmless:** `git show --stat 0fe8e3c` lists exactly the 13 files A's proof names
  (librarian, read). Noted, not repeated.
- **B reads Q1 now, on 5a15701,** as "Ruled 01:1x" and "Ruled 01:4x" say.

## Ruled 02:1x, after B's Q1 read (`handback/p-l275-read-q1-B_2026-12-02.md`, git-blob 797903f2; §1, §4 read): THE LANDING STARTS

Every reader is CLEAN: L274 (ruled 00:3x, C's six lines to apply), Q1 5a15701 (B), Q3 52964f60 (C), Q4 86764f2 (B).
1. **P:** on `main` 98ff3b0, squash each branch in order with a plain message ("Ruled 01:5x"):
   - L274 fd81ec2 plus C's six lines (00:3x);
   - then Q1 5a15701;
   - then Q3 52964f60.
2. **O rebases Q4 (8db0817..86764f2) onto that tip.**
   - B's trial merge names 7 conflicted files (§4). In each, Q1's code and Q4's wording must both survive.
   - Take neither side wholesale: Q1's side still carries the base's quotes.
   - Also put back "z-fighting" at `test/export_apron.test.js:528` (B's Q4d nit).
   - Prove it with the strip proof against the Q1+Q3 tip, plus B's Q4 grep and the quote net on the merged tree. Then P
     squashes it.
3. **P runs the rest of the landing as written** (steps 2–7):
   - before the suite, grep the added lines of all four squashes for lap ids, room paths and quotes of him;
   - the whole suite once;
   - his tracks;
   - 0.4.42 with plain notes, and B reviews the release commit;
   - push, tag, release;
   - edit the v0.4.40 and v0.4.41 notes;
   - install on L with `.before-l275-0441`. Not launched.
- B's two nits stay as they are (both are honest to one decimal; the 0° wheel line is A's known §4 item, for later).

## Ruled 02:2x, after P's landing step 1 (`handback/p-l275-landing-P_2026-12-02.md`, git-blob 4cb32876; §0, §2, §3 read)

- **P's CHANGELOG resolution stands:** both bullets kept whole, Q1's first. It removes 0 lines and adds Q3's bullet byte
  for byte. This is the expected both-add, within the packet. b354083 is not redone.
- **The grep holds:** 686 added lines plus 3 messages, a planted control, 4 hits and 2 near-quotes read by hand, none
  new and none his.
- **Now, in parallel:**
  - O rebases Q4 onto **b354083**, as "Ruled 02:1x" step 2 says;
  - C re-reads cc19720, the six-line diff only (C §2.1 and :687 applied as ruled 00:3x).
- P squashes Q4 when O's proof is in and B's quote net on the merged tree is clean. Then the suite.

## Ruled 02:3x, after O's Q4 rebase (`handback/p-l275-q4-comments-O_2026-12-02.md` "Q4 rebased for the landing", git-blob 3a5d4420)

- **The rebase holds,** at c41ca0f on b354083:
  - 8 conflicts resolved, 0 markers;
  - strip proof 452 of 456, with the 4 outside being Q4b's by-design code lines, each differing on exactly its one line;
  - B's grep on 667 files, 0 unparsed;
  - B's quote nets give the same 25 and the same 40 as B's CLEAN read at Q4d, a set difference of 0.
- **c41ca0f stays.** It takes a room reference ("the hand-back §7") out of a Q1 comment that P's grep passed. That is the
  no-room-paths rule, comment-only and inside the proof.
- **P squashes c41ca0f onto landing-0442 now** with a plain message, runs the added-lines grep on that squash, then the
  whole suite once ("Ruled 02:1x" step 3).

## Ruled 03:2x, after P's STOP (`handback/p-l275-landing-P_2026-12-02.md` §00, §5, §6, git-blob aa9548ba)

- **The B4 anchor: O fixes it, now,** on `l275-q4-rebased` after c41ca0f, one commit, test-only. Drop " (D677)" from the
  anchor at `app/test/core-bank-carry-mutation.test.js:27`, as P found it. Q4's sweep made the break and O owns Q4.
  - Show B4 APPLIED and CAUGHT, run that file alone (all rows green).
  - O also runs the anchors check against f4df27f's tree for EVERY mutation harness: each anchor occurs exactly as its
    harness expects. That is the check that missed this one, so name why it missed.
- **P then re-squashes Q4 (c41ca0f plus the fix) and does NOT re-run the whole suite.** The suite ran on f4df27f at the
  same code. The fix changes one string in one test file, and the other 5,451 tests' results stand. P re-runs:
  - `core-bank-carry-mutation.test.js` alone, on the new squash;
  - the two timing rows (drag-frame 8, release-frame 1) read against 98ff3b0 under one exclusive hold, interleaved, by
    the L270 rule.
  - **This is the librarian's deviation from "the whole suite once",** with that reason. It is named in the release
    review for B.
- **The 86 unquoted lines: not a stop, and not in 0.4.42.** I read P's examples ("the car clipped and went …", "light
  leaks into the tube", "the tracks can be under 2m apart as long as …"). They describe bugs in plain words, carry no
  attribution, and read as ordinary comments. His 00:17 concern was quoting him and looking unprofessional. They join the
  held in-code sweep ("Ruled 01:2x"), and I tell him plainly.
- Then P goes on: his tracks, the version, B's review, push, tag, release, notes, install.

## Ruled 03:3x, after O's B4 fix (`handback/p-l275-q4-comments-O_2026-12-02.md` "B4", git-blob de54a822, read)

- **8f2accf stands.** It is one line, test-only, and I read the diff. B4 is applied and caught, 15/15. O's parser-based
  recheck of all 43 harnesses finds that Q4 changed only B4. The other 3 "not exactly once" anchors are as their harnesses
  expect.
- **P goes on as ruled at 03:2x:**
  - re-squash Q4 as c41ca0f plus 8f2accf on b354083, with a plain message;
  - check that the tree equals 8f2accf's;
  - run core-bank-carry-mutation alone, then the two timing rows against 98ff3b0 under one exclusive hold;
  - then his tracks, the version, B's review, the release and the install.

## Ruled 04:0x, after P's release commit (`handback/p-l275-landing-P_2026-12-02.md` §000 and §7, git-blob 4e28185f, read)

- **B reviews now:** release commit 8fd2c20 (on 21dd23d), the notes `p-l275-landing-P_2026-12-02_evidence/notes_v0.4.42.md`,
  and P §000 and §7. B reads:
  - every notes line against the code it claims, with the two inferred Known-issues sentences (§7.5) checked against the
    code or a run;
  - no quote of him, no lap id, no room path (memory no-quotes-in-changelogs);
  - the librarian's deviation from the whole suite (§000), held to its reason: is anything since f4df27f outside what was
    re-run?
  - CLEAN or NOT CLEAN, in a hand-back. Nothing pushed.
- **On CLEAN, P goes on without another ruling:** push main, tag v0.4.42, release with these notes, edit the v0.4.40
  and v0.4.41 notes to C's text, read each back, back up as `.before-l275-0441`, install on L, read back the hash and
  the version, and ring.

## Ruled 04:1x, after B's review (`handback/p-l275-release-review-B_2026-12-02.md`, git-blob 91217ce5): CLEAN, read §1 and §4

- **Remark 1 (Changed 1's last sentence, compressed): the notes stay as written.** B finds the sentence true. The exact
  form goes into the builder brief, for whoever next edits that line.
- **Remark 2 (the Seat lines): they come out before the push, since nothing is published yet.** The 01:5x ruling asked
  for plain messages, and a pane letter is an internal name, the kind of thing 21dd23d's own message says it removed.
  - P rewrites only the messages of the four squashes, and of the release commit if it carries one. The rewrite drops
    each "Seat: …" line.
  - P checks, per commit, that each new tree equals the old one (`git rev-parse <old>^{tree} <new>^{tree}`). Because the
    trees are equal, every run already made stands, and nothing is re-run.
  - From now on, no Seat line goes into a builder commit message. The 18 already published stay; history is not rewritten.
- Then P goes on as ruled at 04:0x: push, tag, release, notes, back up, install, read back, ring.
