# Packet D963, node click: pane O: the engine starts at the click, joined for the build after the next

LAP: D765 — click (graph D963)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Bravo only what is seen is loaded, joined onto the build after this one (D960); Alpha the one red bench row (D961); Echo what the slow frames along the palms are (D962); Harmonia the next hub build and its checks; Oscar the engine at the click, joined and its frames compared (D963); Charlie free for what comes of these; Papa the next Assetto world, after his drive

## His words
26 December, 14:09, the mark this has to keep: "having the idle shots be perfectly smooth, and all movement in the hub is perfectly smooth".

## Where it stands
Your D932, `o-d932-sound` 5351e71e, is in no build. Harmonia's quiet run at 15:20 gave the click in 6 to 17 ms. It also gave, in the 5 s after car 2 was chosen, 742 frames, middle 6.0 ms, longest 28.7, 7 over 25. The old way was not run beside it, so nobody knows whether the sound is the cause. That is why it was kept out, and the only reason. A dry merge onto 6cb0dab9 clashes in `themes/solar_carpark.js` and the changelog; your hand-back has the answer to the first.

## What must come out
1. 5351e71e joined on 6cb0dab9.
2. The same choosing of a car, 6cb0dab9 beside your join, by turns and more than once each: frames over 25 ms, the longest, the middle; and click to engine for both. The return after a race is in 6cb0dab9: the engine starts at the click there too.
3. If the slow frames are the sound's: cut up or moved, and the same comparison again. If they are there without it: say so, name what runs in them if the trace shows it, and it goes in.
**Wrong if** a car change grows less even than in 6cb0dab9; or a car sounds another way than before; or the engine is silent after a race.

READ FIRST: exo_memory/research/frame_rate_standards_and_beyond_2026-12-23.md, then C:/consonance-scratch/r-d927-land/exo_memory/handback/p-d932-sound-O_2026-12-26.md

## How to work
- Code: `C:/consonance-scratch/p-d769-small`: `git switch -c o-d963-click 6cb0dab9`.
- The figure needs the machine alone: one hold, six minutes at most, behind Harmonia's looks and any run already in line, with his builder and acs.exe closed; one line on the board before it and after it. Echo (D962) needs a hold too: the first of you in line goes first.
- Your own logs moved to `Z:/consonance-archive/laps/o-d932-out`; the old path still opens them. `click.cjs` is there.
- The Fumee's two new voices stay out: they wait for his ear.
- Bravo's D960 also changes `world.js`: touch no more of it than your own lines.
- Runs hidden, muted, BelowNormal, through heavy-run, `--on C:/consonance-scratch/one-hidden-hub`: one hidden hub at a time, and Harmonia's checks run tonight, so expect to wait in line. While acs.exe is open: no hidden hub, browser or Blender, nothing over 3 GB; code goes on. No helpers, no new worktree. Push nothing, put nothing on his machine.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d963-click-O_2026-12-26.md` in `C:/consonance-scratch/o-d807-stand-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`, alone on its line; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/p-d769-small 6cb0dab9636a0b5a81e99981e395070b901bc4ce

BASE: C:/consonance-scratch/p-d769-small 6cb0dab9636a0b5a81e99981e395070b901bc4ce
SOURCES: C:/consonance-scratch/r-d927-land/exo_memory/handback/p-d932-sound-O_2026-12-26.md
NEXT: O hand_on exo_memory/handback/p-d963-click-O_2026-12-26.md when the two stand compared and the join is ready
