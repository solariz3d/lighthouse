# Packet D762, node clear: pane P: the clear-out he said yes to

LAP: D762 — clear: the clear-out he said yes to
TIER: prove it (deletes) — seen at once: no; cheap to undo: no
WHO HAS WHAT: B, C, E the folder list. P the deleting, after the list. A the janitor, read by E. O the bench system, tried by C. Harmonia lands once.

## The job
**What his yes covers, and nothing else:** the 133 worktrees and 23 build folders in `exo_memory/loop/d762_shares_2026-12-22.tsv`, by name. Nothing is added, however clean it looks.
**What it does not cover:** the 30 worktrees with changes or a commit only here, anything with a hold, `.build/<letter>`, the 5.4 GB stand-in game folder, and every row marked `KEEP`.

1. **The list first.** The three lists: `C:/consonance-scratch/b-d762-list/exo_memory/handback/p-d762-listB-B_2026-12-22_evidence/folders.tsv`, `C:/consonance-scratch/c-d762-list/exo_memory/handback/p-d762-listC-C_2026-12-22_evidence/folders.tsv`, `C:/consonance-scratch/e-d762-list/exo_memory/handback/p-d762-listE-E_2026-12-22_evidence/folders.tsv`. Every one of the 156 folders has a row, or nothing is deleted. Open 15 folders, five from each list, and compare them with their rows. If a list is wrong in more than one of its five, stop and raise your hand.
2. **Check again now, by script, for each folder:** still clean, no untracked file, its commit on GitHub, no hold (ask `holdOf()` in `consonance/tools/scratch.js`, and also look for a hold written only in a hand-back or packet: search those for the folder's name; section 6 of the sealed-scratch plan says such holds were missed before), no running program using it, no builder working in it, and **no link or junction at any depth** (removing one can empty what it points to; t180's `reads/` was lost that way). Mine at 15:1x found none, but only looked five levels down. Print the list and what each check said before the first delete. A folder that fails any check stays, with its reason.
3. **Write the undo first:** for each worktree its path, commit and branch, in your evidence folder.
4. **Delete.** Worktrees one at a time with plain `git worktree remove`, never `--force`; if git refuses, it stays. Branches are kept. A build folder only when its contents are cargo's (`CACHEDIR.TAG`; `b-d727/target` has only `.rustc_info.json` and cargo's lock files, so open it and judge). Name each folder in full; no wildcards. Stop at the first surprise.
5. **After:** free space before and after, how many went and stayed, `git worktree list` against the disk, `git fsck --connectivity-only` on the room's repository, and one removed worktree made again from your undo list, to show that it works. Remove that one again.
**The score:** about 176 GB freed, and nothing gone that is not on the list.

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
- **Your own worktree `C:/consonance-scratch/p-d762-clear`, branch `p-d762-clear`, made at 420e83049.** Commit there by named path, with your line in `exo_memory/map/P.md`.
- **Delete nothing** that is not on the list below. Write only your own files. Needed in another builder's file: put the lines in the hand-back, or raise your hand at MAIN if it stops you.
- The app is not restarted, no AC run, and `board.jsonl` and the pane logs are left alone. The repository is public: no key, token, email or private project name in anything you commit. G: is not touched except `G:/consonance-temp`.
- If C: has under 30 GB free, start no build and say so. Helpers: 3 at most. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d762-clear-P_2026-12-22.md`, on your branch, first line `VERDICT: GREEN`, HOLD or RED. At most 12000 bytes; the rest goes in `exo_memory/handback/p-d762-clear-P_2026-12-22_evidence/`. Every figure with the command that made it.

BASE: C:/consonance-scratch/p-d762-clear 420e8304967a048b78f617a172bb425fbad9e1f1
SOURCES: exo_memory/librarian/2026-12-22.md; exo_memory/handback/p-d761-lists-P_2026-12-22.md; exo_memory/handback/p-d761-landing-R_2026-12-22.md
NEXT: P hand_on exo_memory/handback/p-d762-clear-P_2026-12-22.md when the folders are gone and the checks after it are done
