# Packet L274 (on L; one builder pane and one reader): take his own words out of the public CHANGELOG and release notes

**His word, 00:17** (verbatim in `briefs/lighthouse_the_room.md`): "bro stop quoting my goofy ass in the changelogs lmfao
people will see how unprofessional we are".
- That is both a fix for what is already public and a rule for every changelog from now on.
- This file holds his words. The builder repo never will, so do not copy them into any builder file, commit message or
  release note.

## What is quoting him now (counted by the librarian, 00:2x)

- **`CHANGELOG.md` on builder origin `main` (98ff3b0):** 33 lines carry a parenthesised quote (`("…"`). Some of these quote
  him, for example :32 "yes handle colors per theme", "I like the blur i think...", "way too cluttered". Others may quote
  the app's own UI text, which is fine.
- **GitHub release notes:** v0.4.41 (4 lines), v0.4.40 (2) and v0.4.39 (1) carry the same quotes. Older releases: none,
  by the same pattern.
- The pattern can miss a quote without parentheses. **Read the whole of each file, not only the grep.**

## The builder role

1. On a branch `l274-changelog-plain` from origin `main` 98ff3b0. Edit **`CHANGELOG.md` only**.
2. Every phrase that is the user's own words comes out, quoted or paraphrased:
   - a reported request ("asked for as …");
   - a reaction ("the turns were …");
   - his spelling, his slang.
   
   Say what changed, and why, in the changelog's own plain voice. Keep:
   - every fact, figure, file path and the meaning of each line;
   - quotes of the app's own text (a message, a label, a menu item).
   
   If unsure whether a quote is his or the app's, `git grep` the quote in `app/` and `src/`: found means it is app text.
3. **List every line changed, old and new, in the hand-back** (the room's copy may hold the old wording; the builder
   repo will not).
4. Run the docs tests that read CHANGELOG (`git grep -l CHANGELOG -- test app/test`), and name them.
5. **Do not push, and do not edit any release.** Ring the librarian with the hand-back path.

## The reader role (a different pane)

- Read the branch's diff against the old file, line by line:
  - nothing left that is his;
  - no meaning lost;
  - no app quote removed.
- Then grep the new file for first-person, chat-like words (`i think`, `rlly`, `tho`, `ye`, `lol`, `kinda`, `u `). Name any
  hit.
- CLEAN or NOT CLEAN, in a hand-back.

## Then (the librarian rules; a landing pane does it)

- Push the commit to builder `main`, a docs-only change; his 00:17 word covers it.
- Edit the three releases' notes (v0.4.39, v0.4.40, v0.4.41) with `gh release edit --notes-file` to the same plain lines.
  The assets are not touched.
- Read each back.

**Standing from tonight on:** a changelog line or release note never quotes him or paraphrases his words as his. It states
the change.

## Ruled 00:2x, after A's builder role (`handback/p-l274-changelog-plain-A_2026-12-02.md`, git-blob 0770816e; §3 to §5 read)

- **A's class-B edits stand** (him named as a person: "the S he drew", "the user's … lap", "the author's judgment"). C can
  still name one it would reverse.
- **The near-the-line lines stay as A left them.** They are the changelog's own reasons, an unnamed suggestion, and an
  audio model's words.
- **The reader role goes to C now,** on builder `l274-changelog-plain` fd81ec2 against 98ff3b0, as this packet says.
  - C also reads the three release notes on GitHub (v0.4.39 to v0.4.41) against A's new lines, and names the text each
    should carry. The landing uses C's text.
- **The 159 source files with his words in comments (A §5) are NOT this lap.** They are his Q4, "clean up the internal
  notes in the code comments", answered "I think so" at 00:15. They get their own packet after L274 lands, with the
  same reader rule.

## Ruled 00:3x, after C's read (`handback/p-l274-read-C_2026-12-02.md`, git-blob 1cf3d8a8; §1, §2.1, §2.2 read)

- **C's NOT CLEAN stands, and all five of §2.1 are taken as C proposed:** :407, :427, :582, :598, :700.
  - :582 reverses my 00:2x "near-the-line lines stay". C traced it word for word to his sentence in `src/core/finish.js:2`.
    That is new evidence, so the ruling goes with it.
  - **:687's "(a 10 s freeze reads as broken)" comes out too.** It is a claim about him, and C would drop it.
- **A's nine changes stand.** C's two wording nits (§3) are the landing's to take or leave, in one edit with the above.
- **The landing (P, under L275) applies these to `CHANGELOG.md`** on top of fd81ec2, in one commit. That merge carries C's
  re-read of exactly those six lines (diff only).
- **Release notes:** v0.4.41 and v0.4.40 get C's text (`handback/p-l274-read-C_2026-12-02_evidence/notes/`), each read
  back. The other notes have none of his words (C §2.1, checked).
