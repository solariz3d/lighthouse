# Packet D903, node ownac: pane A: one's own environment goes along into Assetto

LAP: D765 — ownac (graph D903)
TIER: prove it (export) — seen at once: no; cheap to undo: yes
SPLIT: Alpha one's own environment into Assetto (D903); Oscar the .blend picked as it is, and more than one piece (D904); Bravo the light and the places on one branch (D902); Charlie the stops while it loads (D900); Echo the idle views (D897); Papa the writer for Assetto (D896); Harmonia the build (D899)

## His words
25 December, 05:10: "wait. make it so, players can upload their own environments, say from blender, so it keeps what we made, but for us there will be the desert since we made one, the empty world, then add environment, sound good?" 05:12: "most creators prob use blender", and "but idk if they make the whole world, or just pieces, i have no clue"

## Where it stands
D891 is in the build being made now: a scene from Blender comes in, a track is laid in it. The export writes the track and leaves the scene behind, so in the game the road hangs in nothing. The map (exo_memory/loop/map_own_environments_2026-12-25.md) left that for later on purpose: the same work as our desert needs, done once for both. You have just made half of it: the table of looks and the trial track (D901).

## What must come out
1. **The export writes the environment beside the track:** its shapes, its pictures, its materials, turned into the game's by your table's rules; its place exactly under the road he drew. A file of its own in the track folder, so that the track's own file stays what it was.
2. **The ground of the scene can be driven on;** walls stop a car. What is ground and what is wall: decide by a plain rule, and say it in the program in one line.
3. **Nothing heavier than the game takes** without a word: the game's own limits for a mesh and a picture kept by splitting and shrinking, and the count said before the export begins.
4. **A track without an environment, and one in the desert, export as before, byte for byte.**
5. One picture of the exported folder drawn without the game, beside the builder's own view of it.
**Wrong if** the road does not lie on the scene's ground in the file as it does in the builder; or an old track's export differs in one byte; or a scene that came in cannot go out and nobody is told why.

READ FIRST: exo_memory/research/world_into_assetto_2026-12-23.md, then exo_memory/loop/map_own_environments_2026-12-25.md, then your two hand-backs.

## How to work
- Code: `C:/consonance-scratch/a-d805-join`: `git switch -c a-d903-ownac 8f09d6d30816edcbe5b3da1c6129009fbc5aaf3f` (Harmonia's join, with D891 in it), then `a-d901-look` joined in.
- Yours: the export's own files for this and `src/export/look/`. Papa has `src/export/world*`; Oscar has how a scene comes in (`app/core/environmentfile.js`, `environments.js`, `src-tauri/src/blender.rs`): read, not changed, or a word on the board.
- The byte-for-byte check before the first change, from exports of three made-up tracks; none of his own is opened.
- The game is not opened. Nothing goes into the game's folder.

- Runs hidden, muted, BelowNormal, through heavy-run. **His track builder or his Assetto Corsa open: no runs; look at the path first, a program from consonance-scratch is ours.** Look for the hold before each command. No helpers, no new worktree. Push nothing, put nothing on his machine.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d903-ownac-A_2026-12-26.md` in `C:/consonance-scratch/a-d805-join-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/a-d805-join 8f09d6d30816edcbe5b3da1c6129009fbc5aaf3f

BASE: C:/consonance-scratch/a-d805-join 8f09d6d30816edcbe5b3da1c6129009fbc5aaf3f
SOURCES: exo_memory/loop/map_own_environments_2026-12-25.md, C:/consonance-scratch/a-d805-join-rec/exo_memory/handback/p-d891-own-A_2026-12-26.md, C:/consonance-scratch/a-d805-join-rec/exo_memory/handback/p-d901-look-A_2026-12-26.md
NEXT: A hand_on exo_memory/handback/p-d903-ownac-A_2026-12-26.md when a scene laid under a road stands in the exported folder as in the builder
