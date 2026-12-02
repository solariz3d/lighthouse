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
