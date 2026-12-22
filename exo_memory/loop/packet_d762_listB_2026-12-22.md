# Packet D762, node listB: pane B: what each old folder was for

LAP: D762 — listB: what each old folder was for
TIER: just do it — seen at once: yes; cheap to undo: yes
WHO HAS WHAT: B, C, E the folder list. P the deleting, after the list. A the janitor, read by E. O the bench system, tried by C. Harmonia lands once.

## The job
**52 folders are yours:** the rows marked B in `exo_memory/loop/d762_shares_2026-12-22.tsv` (23 build folders first, then worktrees). They will be deleted after your list is in. It is the only record of what we kept setting up, and the first benches are built from it.

One row for each folder, in `exo_memory/handback/p-d762-listB-B_2026-12-22_evidence/folders.tsv`, tab-separated, with this header:
`path  kind  lap  purpose  what the job was  set up with  differs from its neighbours in  where you read it`
- **purpose**: what the folder was for, in general words that fit another job too ("check somebody's branch without touching it", "build and run the app's own tests"). Use the same words for the same purpose: these are the words the rows get grouped by.
- **what the job was**: this one time (whose branch, which review).
- **set up with**: commit and branch; node_modules or not, and how it got there; build folder and its settings; environment variables; data copied in; anything started from it.
- **where you read it**: the packet, hand-back or transcript, by path. A name alone is a guess: mark such a row `guess`.

Open every folder. A script can fill the commit, branch and contents columns; the purpose is yours to read. If a folder had a setup its hand-back does not explain (a script, a patched config, a fixture), copy the small files into your evidence folder first, after checking them for keys and private names.
If you find anything that exists nowhere else, or that someone may still be using, write `KEEP` at the start of its row and say why. P skips it.
Then, in the hand-back: how many rows for each purpose, the variations you saw within each, and what builders lost time setting up again and again.
**The score:** no folder without a row, and a sample opened by P agrees with your rows.

## His words (12-22, through the librarian's note)
- 14:40: "bruh i think we should just delete them and then moving forward, design a DESIGN lul that makes all builders work benches they make, have a specialized purpose that can then be reused again and again, but then it also continues to make more benches when it needs to, uses the ones it has when it needs it, etc, you get what I mean? The only problem i imagine now is retrieval once its like fucking massive"
- 14:47: "wait its not designing the benches directly, its making a system that when making a new bench, isnt just made purely for the one built it is required for, but rather can be used universally anywhere to replicate the intended purpose more broadly, you get what I mean"
- 14:49: "and then with this, they wouldnt need to spam make so many benches for similar work, but slightly different remixes or versions of a table. The first time the bench is made, it is all of those remixes of the purpose of the bench in one. But anyway if this is done right, there wont be a spam or flood of new benches every day if we are smart and make efficient benches that can be used effectively for a broader array of activities or builds."
- 14:51: "new benches arent rare at first, but once we accumulate them over weeks of working, they should stop being made almost completely"

## READ FIRST
1. `exo_memory/librarian/2026-12-22.md`, the sections 14:31, 14:40, 14:47, 14:49 (with its 14:51 line). A struck line there is overruled.
2. `exo_memory/handback/p-d761-lists-P_2026-12-22.md`, the part "What could go", and its evidence folder.
3. `exo_memory/third_place/plan_sealed_scratch_2026-12-13.md`: the older plan for old scratch: keep results, drop build output.
4. `exo_memory/research/INDEX.md`: open what bears on your piece, and name in the hand-back what you opened.

## How to work
- **Your own worktree `C:/consonance-scratch/b-d762-list`, branch `b-d762-list`, made at 420e83049.** Commit there by named path, with your line in `exo_memory/map/B.md`.
- **Delete nothing**. Write only your own files. Needed in another builder's file: put the lines in the hand-back, or raise your hand at MAIN if it stops you.
- The app is not restarted, no AC run, and `board.jsonl` and the pane logs are left alone. The repository is public: no key, token, email or private project name in anything you commit. G: is not touched except `G:/consonance-temp`.
- If C: has under 30 GB free, start no build and say so. Helpers: 3 at most. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d762-listB-B_2026-12-22.md`, on your branch, first line `VERDICT: GREEN`, HOLD or RED. At most 8000 bytes; the rest goes in `exo_memory/handback/p-d762-listB-B_2026-12-22_evidence/`. Every figure with the command that made it.

## Amended
TOUCHES: deletes — seen at once: yes, this piece only reads and tries, and its product is a report; cheap to undo: yes, nothing outside your own folders changes

BASE: C:/consonance-scratch/b-d762-list 420e8304967a048b78f617a172bb425fbad9e1f1
SOURCES: exo_memory/librarian/2026-12-22.md; exo_memory/handback/p-d761-lists-P_2026-12-22.md; exo_memory/handback/p-d761-landing-R_2026-12-22.md
NEXT: B hand_on exo_memory/handback/p-d762-listB-B_2026-12-22.md when every row is in
