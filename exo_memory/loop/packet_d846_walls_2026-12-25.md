# Packet D846, node walls: pane A: no wall and no place changes shape inside an idle shot

LAP: D846 — walls (graph D846)
TIER: check it — seen at once: yes; cheap to undo: yes
For the build after the one Harmonia is making now.

## His words
13:09: "ALSO going through the idle shots, there is a lot of random pop in with shadows and the canyon walls, do the shadows update every like 15 seconds?" (C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_idle_popping_2026-12-25.md:3)
10:31, the same thing: "the reactors behind the hub, shadows and the long haul plus the reactors in the back glitch and pop around" (C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_d830_the_reactor_shot_2026-12-25.md:3)

## What must come out
**In an idle shot nothing jumps: a wall keeps its shape from the shot's first frame to its last.**
1. **First the film, before any mend:** three of his shots, "the cliff homes over the hub", "the reactors behind the hub" and "the stands down the road", with a line for each swap and each shadow step (which tile or place, when, how large in the picture), so that each pop has a named cause. One run, one slot. Post "D846 CAUSES" with the list: Bravo reads it for the shadows.
2. **Then the mend.** By reading: `outside/landdraw.js` picks a wall's detail by distance alone (`NEAR_K`: 1,500 m, 3,600 m), and the lens is not asked, so a long lens shows a coarse wall and a camera that passes a limit swaps it in view. The librarian's way: the detail chosen once at the cut, by distance and lens, and held; the same for the places' near and far. What a shot needs is ready before its first frame, or the shot waits.
3. Outside the idle shots, when he flies or drives, everything stays as it is.
4. Long lenses with finer walls draw more: count draws and triangles of the three shots before and after.
**Wrong if** the film shows pops that none of the map's four causes explains, or he still sees one in the build after it.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_idle_popping_2026-12-25.md, whole; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_d830_the_reactor_shot_2026-12-25.md, whole.

## Yours
`outside/landdraw.js` from `NEAR_K` down (`makeShade`, above it, is Bravo's), `areas/index.js`, `idlecam.js`, `idleview.js`, `idleshots.js`, their tests, and the bench `world/film` if it needs the lines.
**Shared by both pieces,** so that neither waits: `app/home/world/shotnow.js`, exactly this one line in both branches, so they merge: `export const shot = { on: false, n: 0, fov: 0 };` (`on`: an idle shot is running; `n`: one more at each cut; `fov`: the lens in degrees). Alpha's piece writes into it from the idle camera; Bravo's only reads it.

## How to work
- Code: `C:/consonance-scratch/a-d805-join`: `git switch -c a-d846-walls 50af2916926d846a8d06ad0a6c93e2d8edfb5492` (the coming build's land and lamps). Hand-back: `C:/consonance-scratch/a-d805-join-rec`: `git switch -c a-d846-walls-rec b342bd09a61618f50ae901d58a1f2b1c885f8d59`.
- **Slots:** Harmonia's build and install go first and need one of the two. If his hub opens, every run stops: code and reading only, until I ring.
- No frame-time figure from you: Echo times the same shots afterwards, alone on the machine.
- No helpers. No new worktree. Delete nothing but your own scratch. Push nothing, install nothing.
- T-180 is public: no lap ids, room paths or his words in code or commits. A new file's `MAP.md` line goes in the commit on the code branch.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` first.
- One film after the mend, the same three shots, beside the first.

## Hand-back
`exo_memory/handback/p-d846-walls-A_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; the causes, by shot; both films' paths; swaps in view before and after; draws and triangles before and after; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/a-d805-join 50af2916926d846a8d06ad0a6c93e2d8edfb5492

BASE: C:/consonance-scratch/a-d805-join 50af2916926d846a8d06ad0a6c93e2d8edfb5492
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_idle_popping_2026-12-25.md, C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_d830_the_reactor_shot_2026-12-25.md
NEXT: A post_board "D846 CAUSES" when the first film is read; A hand_on exo_memory/handback/p-d846-walls-A_2026-12-25.md when the second film is looked at
