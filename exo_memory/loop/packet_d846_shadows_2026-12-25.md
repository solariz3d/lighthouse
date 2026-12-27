# Packet D846, node shadows: pane B: shadows creep, they never jump

LAP: D846 — shadows (graph D846)
TIER: check it — seen at once: yes; cheap to undo: yes
For the build after the one Harmonia is making now. The archive's runs (D841) wait: your branch there is committed, and I ring you for them after the build.

## His words
13:09: "ALSO going through the idle shots, there is a lot of random pop in with shadows and the canyon walls, do the shadows update every like 15 seconds?" (C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_idle_popping_2026-12-25.md:3)
10:31, the same thing: "the reactors behind the hub, shadows and the long haul plus the reactors in the back glitch and pop around" (C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_d830_the_reactor_shot_2026-12-25.md:3)

## What must come out
**In an idle shot no shadow steps.** Today the light moves every 10 s (`hub/sun.js` `keep`), the canyon's shadow is worked out again and sent to the card some rows a frame, so it sweeps across the land, and the places' own shadows are taken again at a limit of their own (`REDRAW` in `kit/index.js`, 0.15 degrees, and in `sun.js`, 0.1), so they jump apart from it.
1. The librarian's way: the sun's step is taken at a cut and not inside a shot. Where a shot is held long, the old picture runs into the new one over a second or two, all of them together: canyon, building, places.
2. Outside the idle shots the light may go on as it does, but the canyon's shadow must not show its sweep there either, if that costs nothing.
3. No more work in any one frame than today: the pictures are taken one a frame because together they stuttered.
**Wrong if** he still sees a shadow jump in a shot, or the hub stutters at a cut.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_idle_popping_2026-12-25.md, whole; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_d830_the_reactor_shot_2026-12-25.md, whole; the head notes of `hub/sun.js` and `outside/landdraw.js`.

## Yours
`hub/sun.js`, `kit/index.js`, `kit/shadow.js`, `kit/light.js`, `makeShade` in `outside/landdraw.js` (above `NEAR_K`; the rest of that file is Alpha's), and their tests.
**Shared by both pieces,** so that neither waits: `app/home/world/shotnow.js`, exactly this one line in both branches, so they merge: `export const shot = { on: false, n: 0, fov: 0 };` (`on`: an idle shot is running; `n`: one more at each cut; `fov`: the lens in degrees). Alpha's piece writes into it from the idle camera; Bravo's only reads it.

## How to work
- Code: `C:/consonance-scratch/b-d799-hall`: `git switch -c b-d846-shadows 50af2916926d846a8d06ad0a6c93e2d8edfb5492` (the coming build's land and lamps). Hand-back: `C:/consonance-scratch/b-d799-hall-rec`: `git switch -c b-d846-shadows-rec b342bd09a61618f50ae901d58a1f2b1c885f8d59`.
- **Slots:** Harmonia's build and install go first and need one of the two. If his hub opens, every run stops: code and reading only, until I ring.
- No frame-time figure from you: Echo times the same shots afterwards, alone on the machine.
- No helpers. No new worktree. Delete nothing but your own scratch. Push nothing, install nothing.
- T-180 is public: no lap ids, room paths or his words in code or commits. A new file's `MAP.md` line goes in the commit on the code branch.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` first.
- Alpha films three shots first and posts "D846 CAUSES". Do not wait for it to begin; read it before you hand back.
- One film of your own when the code stands, with `world/film`: one shot over a sun's step, frame by frame, before and after.

## Hand-back
`exo_memory/handback/p-d846-shadows-B_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; the film's paths; the largest change of one frame to the next at a step, before and after; the work in the heaviest frame, counted; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/b-d799-hall 50af2916926d846a8d06ad0a6c93e2d8edfb5492

BASE: C:/consonance-scratch/b-d799-hall 50af2916926d846a8d06ad0a6c93e2d8edfb5492
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_idle_popping_2026-12-25.md, C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_d830_the_reactor_shot_2026-12-25.md
NEXT: B hand_on exo_memory/handback/p-d846-shadows-B_2026-12-25.md when the film is looked at
