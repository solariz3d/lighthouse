# Packet D770, node review: pane A: the week's review: a list of what to mend

LAP: D770 — review: the week's review: a list of what to mend
TIER: just do it — seen at once: yes; cheap to undo: yes
SPLIT: one reader, you, in the gaps between your timing runs; helpers read, you judge.

**This stands behind your open pieces.** D765 (why his hub runs badly) has first call on you and on the machine, then D767. Work on this while those wait for a run or for another pane.

## His words
- His rule since 2026-10-19: before each release, and at least weekly while work flows, a reviewer reads the changes that landed as "just do it" or "check it" and lists what they would fix.
- 12-23 13:45, on helpers: "but make sure they plan right". 04:14: "over relying on tests again there is no way?" So: build, one check that can fail, hand on.

## What must come out
**A list, no repair:** what landed since 12-16 without a new test, read as diffs, not run again.
- T-180, 200fe70f9 in `C:/Users/nname/Downloads/t180-fresh`: 201 commits. The room's own code, `consonance/` in `C:/Users/nname/Desktop/lighthouse`: everything there that is not notes.
- At most 15 rows, worst first: `path:line`, what goes wrong and for whom, how you would mend it, how sure you are. Check that a row still holds on today's code before it goes in.
- What only looks untidy goes in one last line, if at all.
- Say how much was read and what was not. Work you made yourself is read by a helper that is not told so.
- D765's files are being changed right now (`hub/sun.js`, `areas/index.js`, `themes/og.js`, `world.js`): a row there goes to its owner on the board, and into the list too.
**Wrong if** a row is mended already, or would not be noticed by anybody.

## READ FIRST
`exo_memory/loop/queue_day_2026-12-23-D.md`, item 10, and the CHANGELOG.md of T-180 since 12-16.

## Yours
No code. The hand-back and your map line only.

## How to work
- The hand-back and your map line: worktree `C:/consonance-scratch/a-d770-review-rec`, from `C:/Users/nname/Desktop/lighthouse` at 601770f0d. Named paths; all committed or removed before you hand on.
- Inside another's timing hold run nothing, light or heavy. A browser, a build or more than three test files go through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes. No browser of ours while `t180-track-builder.exe` or `T-180 hub preview.exe` is open; close neither, nor `acs.exe`. Browsers headless, muted, titled `zz-headless-test`; no window on his screen.
- Never: push, install, land on main; his cars, tracks, saves or AC folder; his words, lap ids or room paths in code or commits; another maker's name. The game's repository is public.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d770-review-A_2026-12-23.md`, in your `-rec` worktree: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each must with its command; what is weakest; the list. Its first block at most 15 lines, the whole at most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/a-d770-review-rec 601770f0dc983e934cb95ce8564e61b55c22115f

BASE: C:/consonance-scratch/a-d770-review-rec 601770f0dc983e934cb95ce8564e61b55c22115f
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/queue_day_2026-12-23-D.md
NEXT: A hand_on exo_memory/handback/p-d770-review-A_2026-12-23.md when both repositories are read
