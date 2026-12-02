# Q4: the builder's comments, without the person's words — rules for one file group

The tree is the git worktree `C:\Consonance\t180-wt-o-l275`, on branch `l275-q4-comments` at base `98ff3b0`. It holds
T-180 Track Builder, a public open-source repository. Its code comments carry a history that belongs to a private room:
- the words of the one person who asked for the features, quoted, often with a date and a time;
- references to that person ("the user, 2026-10-22", "the keeper", "his track", "he slid");
- the room's own ids, which are lap and decision numbers such as L249, L135, D381, D678 repair, D677 (2) and D604 hull;
- the room's own words: pane O, pane B's read, the librarian, the chair, a packet, a hand-back, a seat, the room;
- paths into the room: exo_memory/..., handback/..., briefs/..., loop/..., the lighthouse repo, G:\Consonance-tools\..., C:\Consonance\....

Your job: rewrite the COMMENTS in your files so that none of that remains. Keep everything a comment explains about
the code, in plain words.

## Hard rules

1. **Change comments only.** A comment is `// …`, `/* … */` and `/** … */` in .js, .cjs and .rs files; `/* … */` in
   .css files; and in .html files, `<!-- … -->` plus the JS and CSS comments inside `<script>` and `<style>`.
   - Never change a string, a template literal, a regex, a test name, an identifier, whitespace between code tokens, or
     anything else outside a comment, even when it holds an id or his words. Leave those as they are.
   - A proof checks every file: with its comments stripped, it must be byte-equal to the base. Any file that fails is
     reverted, and its work is lost.
2. **Leave none of his words**, quoted or reworded as his. You may describe the BEHAVIOUR the code implements, as a fact
   about the code ("Undo shows the ghost of the piece it takes back"). You may not write "he asked for", "at his request",
   "his rule" or "the user wanted".
3. **Leave no reference to him as a person.** "The keeper", "the user, <date>", "the user's call", "the user's pick",
   "his track", "his screenshot", "his ruling" and "he drew it" all go.
   - Use neutral words: "a saved track", "a reported case", "left open", "where it was drawn", "a 1,000 m S".
   - A GENERIC "the user" may stay: present tense, the person running the app, with no date, no quote and no history
     (e.g. "the user is told what to do", "a field the user emptied").
4. **Leave no room ids.**
   - Drop L### and D### lap and decision numbers, and the room finding labels that hang on them, such as "N5", "F1",
     "RD1", "X4", "C1", "review 4" and "row-6 fix" when the row is a room hand-back's.
   - Keep what is the code's own: a test row's number inside this repository ("row 6", "rows 1-9"), a commit sha, a
     version number, a constant's name.
   - Judge by context. "L1 norm" and "D2 continuity" are maths, not ids.
5. **Leave no room paths and no room words.**
   - References to documents INSIDE this repository stay (app/..., src/..., test/..., CHANGELOG.md, MAP.md).
   - References to documents OUTSIDE it go: the lighthouse repo, exo_memory, hand-backs, briefs, "the spec §5" when the
     spec is the room's, and scratch paths on G: or C:\Consonance.
   - Room words go when they mean the room: pane X, the librarian, the chair, packet, hand-back, seat, the room.
   - "lap" is a race-track word here and stays. So do "pane" for a UI panel and "the room" meaning space on the road.
6. **Keep the code's own conventions**, minus the room parts:
   - "AMENDED", "AMENDED BY NAME" and "RE-ANCHORED BY NAME" markers stay, with their reason in plain words.
   - Dates that date a change to the code may stay, e.g. "AMENDED (2026-11-02, the pass clearance): …".
   - Times of his messages ("22:01", "01:33", "10:44") go along with the quote.
7. **Track names in comments** (e.g. TEST 10, ELYSIUM) may stay as names of test data, and fixture paths in this repo stay.
   Only the person goes: "his saved document" → "a saved document", "the user's T-180 TUBE OVAL" → "the T-180 TUBE OVAL
   track".
8. Don't invent explanation that isn't there; don't add new comments; don't reflow text you aren't changing; keep the
   comment's style (// vs /** */, indentation, the ── banners). Tidy punctuation the removal leaves ("()", ", :", "(; ").
   If a comment is only room history with nothing about the code, delete that comment (a whole-line comment may go
   whole).
9. Edit with the Edit tool. Never run git add, commit, checkout, stash, reset or restore. Never run the test suite, cargo,
   or a browser. Touch only the files in your list.

## Worked examples (before → after)

- `// (the user, 2026-10-22: "if one is blank auto set it to 0"): a field the user EMPTIED (blank where it showed a value) is 0, …`
  → `// A field the user EMPTIED (blank where it showed a value) is 0, …`
- `/** D572: the edge apron's width in metres, as every export of this track lays it: …` → `/** The edge apron's width in metres, as every export of this track lays it: …`
- `// AMENDED (D581, the rule changed: the box reads "early" …, the user 2026-10-31)` → `// AMENDED (2026-10-31, the rule changed: the box reads "early" …)`
- `// D678 N5 (pane B's read of Even, exo_memory/handback/p-d678-even-read-B_2026-11-27.md 2.1, "the lavender wash"): after a grab …` → `// After a grab …`
- `// Left out after they were run (D678; the numbers are scratch measures beside the hand-back, lighthouse exo_memory/handback/p-d678-even-build-A_2026-11-27.md):`
  → `// Left out after they were run (their numbers were scratch measures, not kept here):`
- `// The user, 2026-11-25 01:33: "you should see the ghost of the piece you undo every time you undo". Through the panel …`
  → `// Every undo shows the ghost of the piece it takes back. Through the panel …`
- `// (his screenshot, 2026-11-10: "no preview of this piece: BAD_LENGTH: …" under a length field reading 125)` (the quote here is the APP's message, which may stay)
  → `// (a reported case, 2026-11-10: "no preview of this piece: BAD_LENGTH: …" under a length field reading 125)`
- `// … stay there, his to rule on: …` → `// … stay there, left open: …`; `(held for his ruling: his corkscrew needs full rolls)` → `(left open: a corkscrew needs full rolls)`
- `// … (380 m on his 1,000 m S, marks at 500)` → `// … (380 m on a 1,000 m S, marks at 500)`
- `// AMENDED: the drag tick is the user's pick of batch 9, Eiano tik (G:\Consonance-tools\b9\page\batch9\tick_eiano_tik.wav, copied byte for byte)`
  → `// AMENDED: the drag tick is Eiano tik, copied byte for byte`
- `// AMENDED (L258, pane B): the right width (D677 b) changed this string; the mutant is the same` → `// AMENDED: the right width changed this string; the mutant is the same`
- `// D352: a crashed inner run is no verdict.` → `// A crashed inner run is no verdict.`
- `// … (pane O measured 0.012 m and up clean).` → `// … (measured: 0.012 m and up exports clean).`
- `/* L249, THE CHROME REFACTOR (the user, 2026-11-26 04:49: "the refactor looks good enough"; the spec is the lighthouse repo's briefs/t180_ui_refactor_spec.md):`
  → `/* THE CHROME REFACTOR:`
- `/* L249 (spec §5): focus is a ring, never a glow: …` → `/* Focus is a ring, never a glow: …`

## Your loop

Scripts live in `C:\Users\zackn\AppData\Local\Temp\claude\b4c3e73775322006\8bcb0f46-5279-406c-9bac-2ee3a83b1e0e\scratchpad\l275`
(call it SP).

1. Read your hit list, `SP\hits_group_NN.txt`. Each entry is a comment that matched a pattern (file:line, the categories,
   and the comment). The patterns over-match: "pronoun" catches every he/his/him, and "user" catches the generic "the
   user". Judge each entry. Then read around the hits in each file: a quote can run over several comment lines, and some
   lines will not have matched.
2. Edit the comments.
3. Run the proof on your files, from SP:
   `node --experimental-vm-modules --no-warnings o_check.js C:/Consonance/t180-wt-o-l275 98ff3b0 --files group_NN.txt`
   It must print `"failed": []`. Fix any failure by restoring the code bytes you changed.
4. Run the residue finder:
   `node o_find.js C:/Consonance/t180-wt-o-l275 group_NN.txt --json residue_NN.json`
   Look at every remaining entry. Each one must be either fixed, or something you judged to keep (generic "the user",
   "lap", a code-own id, a UI pane, "the room" on the road).
5. Report back in under 25 lines:
   - the files you changed, as a count;
   - the proof's line;
   - the residue count and its kinds, with what you kept and why;
   - up to 10 file:line places you were unsure of;
   - any of his words you saw in code (strings, test names) that you could not touch, as file:line only, with no quote.
