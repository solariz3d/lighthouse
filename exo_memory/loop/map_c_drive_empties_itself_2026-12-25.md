# C: empties itself every night (librarian, D, 2026-12-25 14:1x)

**HIS, 13:59:** "why do you guys keep filling up C when the 12 tb one exists". 12:35: "why are there going on C? thats why 12tb exists". 11-29: "auto copies to store on the HDD as an automatic process".
**What he will see:** C: stays free without anyone moving anything by hand.

## READ FIRST
- His words above. `consonance/tools/janitor.js:13-78`, its classes and safety rules. `exo_memory/loop/map_d819_red_and_c_drive_2026-12-25.md`.

## Checked
- `C:/consonance-scratch`: 732 folders; 190.6 GB without `.build` (182 folders untouched for 3 days or more hold 38.1; 550 newer hold 152.5), and `.build` 37.9.
- C: 60 GB free of 931. Z: about 11 TB free.
- `~/.consonance.json` `worktrees_dirs` names three folders and not the scratch root, so classes (d) and (e) never look there. Its last run (12-25 08:33) freed 0.05 GB and ended with 0.
- Rehearsed with the scratch root added (no delete): it finds 460 worktrees and keeps every one, because "a heavy-run lock records no tree". So one such lock at 05:40 makes the whole night do nothing. How many it would remove without the lock is NOT known.
- (g) only lists idle laps; `.build` is never touched. No class moves anything of ours but logs to Z:.

## The build, one piece
1. The scratch root into the owned folders, so landed, clean, idle worktrees go (branch kept, never forced), as the rules already are.
2. A lock without a tree must not stop the night: it records its tree, or the job waits and tries again, and a night that did nothing says so.
3. New: a finished folder idle 3 days, and a build folder idle 2 days, go to `Z:/consonance-archive` by themselves: copied, compared, then taken off C:. Held, in-use and unlanded work stays, with its reason. A worktree is not moved as a plain folder: git would lose it.
4. A worktree made for a hand-back holds the whole repository, 0.8 GB, for one text file: made sparse. This is the largest source of new ones.
TIER: prove it — seen at once: no; cheap to undo: no
**Wrong if** C: has less free after a week of work than today, counted by the job's own record.
Do 1 to 3 before 4. No bulk copying while Echo times frames.
