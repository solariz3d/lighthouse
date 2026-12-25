# Packet D841, node archive: pane B: finished work goes to the 12 TB drive by itself

LAP: D841 — archive (graph D841)
TIER: prove it (it deletes from C: what it has copied) — seen at once: no; cheap to undo: no

## His words
- 12:35, on our old build folders: "why are there going on C? thats why 12tb exists" (C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d819_red_and_c_drive_2026-12-25.md:13)
- 11-29: finished work goes over "as an automatic process" (same map, line 15)

## What must come out
**The nightly janitor moves what has gone idle from C: to `archive_dir` (Z:/consonance-archive), and nobody has to think of it.** The task is there already: "Consonance Janitor", 05:40 every night, `janitor.js --apply`. Two things are missing in it:
1. **The seats' build folders** (`<scratch>/.build/<seat>`): `.build` is on its never-touch list, `consonance/tools/janitor.js:49` and `:90`, and has grown to 51 GB. One that has been idle for some days is moved. You name the number of days and say why; the price of a wrong one is a slow first compile.
2. **Finished laps' folders** in the scratch root: moved with the seal that exists, `consonance/tools/scratch.js`. Write no second one. First find out why nothing has gone over since 11-29: is the seal never called, or does it refuse? Say which, with the line.
3. **Moved means:** copied, count and bytes compared, and only then taken off C:. A copy that does not agree leaves C: as it was and says so. A run killed half way loses nothing and the next one finishes it.
4. **Never:** a folder in use (the janitor's own `paneUses`), a worktree git still knows, a link's target, a folder with a hold on it, anything at all while a timing hold stands (`heavy-run.hold`) or while Z: is absent, anything of his.
5. **C: under 60 GB free says so on the board,** once a day at most, with the largest things of ours on it. The janitor already runs without a window; use what it has for reaching the board, and if it has nothing, a line in its own log and say so.
**Wrong if** C: falls under 60 GB in the next two weeks with Z: empty beside it; or one file is on neither drive after a run.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d819_red_and_c_drive_2026-12-25.md, part 2; the heads of `janitor.js` (lines 1 to 75) and `scratch.js`; `exo_memory/third_place/plan_sealed_scratch_2026-12-13.md`, the parts on the seal and the hold.

## Yours
`consonance/tools/janitor.js`, `janitor.test.js`, `janitor.mutants.js`, `scratch.js` and `scratch.test.js`; `janitor-task.ps1` only if it must change; `consonance/GATES.md` for the lines that describe them.

## How to work
- `C:/consonance-scratch/b-d799-hall-rec`: `git switch -c b-d841-archive c717cd887a483176b104f3f0463fb0eb9a580568`. Code and hand-back both there.
- Test first, on small made-up folders with a made-up Z:. **No `--apply` on the real C: or Z: by you, at any time:** the first real run is the nightly one, after it has landed. A dry run on the real drives is wanted, and its list goes in the hand-back: he should be able to read what would move.
- Its two test files and its mutants, once at the end; not the whole suite.
- **Echo is timing on this machine now.** Read and write; run nothing until `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --status` shows no hold, and not while his hub or game is open. Every run goes through `heavy-run.js` and ends by itself within 6 minutes.
- The librarian is moving C, M, O and P of `.build` by hand today: leave those alone.
- No helpers. No new worktree. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` first.

## Hand-back
`exo_memory/handback/p-d841-archive-B_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; why nothing moved since 11-29; the days you chose; the dry run's list with sizes; tests and mutants, with their command; what is weakest. This BASE line only:
    BASE: C:/consonance-scratch/b-d799-hall-rec c717cd887a483176b104f3f0463fb0eb9a580568

BASE: C:/consonance-scratch/b-d799-hall-rec c717cd887a483176b104f3f0463fb0eb9a580568
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d819_red_and_c_drive_2026-12-25.md, C:/Users/nname/Desktop/lighthouse/consonance/tools/janitor.js, C:/Users/nname/Desktop/lighthouse/consonance/tools/scratch.js
NEXT: B hand_on exo_memory/handback/p-d841-archive-B_2026-12-25.md when the dry run's list has been read through
