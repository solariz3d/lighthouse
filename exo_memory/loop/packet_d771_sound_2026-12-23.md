# Packet D771, node sound: pane B: the hub's soundscape, the silent part and one page for his ears

LAP: D771 — sound: cars that start and rev, speakers in the hub that play music: silent work, then one page
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: one builder, you. E has the world in the builder (D768), P the first pieces for Assetto (D769), A the week's review (D770).

**This stands behind your open pieces.** D765 (`sun`, `sun2`, `flight`) has first call on you and on the machine. Most of this needs no machine.

## His words
- 12-23 14:13: "remember the soundscape idea, sound can come from reving the car you have chosen, starting it up. And then, i had this idea, that when hub is open, it can reroute spotify or user files music in the ub through real speakers being placed down that emit sound that reverberates around the space."
- 12-22 15:08, whole, in `exo_memory/librarian/2026-12-22.md:189`.
- 12-23 13:45, on helpers: "but make sure they plan right".

## What must come out: the map's steps 1 and 2, not 3 and 4
**Nothing makes a sound on his machine, at any time.** Everything is worked out into sound files and checked as numbers. The page is silent until he presses play.
1. **The cars.** Which of his T-180s' sound banks read cleanly, and which hold a starter, an idle and revs: a table, "car 1" to "car N". Read only, the car's own sound bank and nothing else in its folder.
2. **The hub's echo from its own shape:** the ring, the spiral, the roof, outside. S2: three different echoes, and no step on the way between them.
3. **S1:** a recorded walk and turn. Left and right follow the angle, and the car and each speaker stay where they stand.
4. **S3:** start, idle, two revs, off: no click, no gap, and the pitch follows the revs.
5. **S5:** the sound's own time on the page, under 0.2 ms a frame, sums on the sound thread. Rough is fine; say it is rough.
6. **The page for his ears,** last: `C:/consonance-scratch/b-d771-out/ears/index.html`, opened by him. One car with start and rev, two speakers with one track of the room's own making, a walk between them, one volume slider (S4). It starts quiet. The librarian puts it to him.
**Wrong if** it sounds like a filter over the music and not like speakers in a hall, or the engine sounds like a loop. His ear says that, not ours: write down what you could not judge.

**The cars' sounds stay on this machine.** No sample, bank, name or picture of a car in a commit, a hand-back or a log that is committed. What is decoded for the page stays in `C:/consonance-scratch/b-d771-out/`. The code reads the player's own installed car when it runs.

## READ FIRST
1. `exo_memory/loop/map_soundscape_2026-12-23-D.md`, whole: its "READ FIRST" and "What carries over" say what is solved already, with paths. Do not work those out again.
2. `C:/Users/nname/Desktop/blackbox/ui/audioengine.js`, `fsb5.js`, `eventmap.js`, and `make_eventmap.js` one folder up from `ui/`: the heads first. Read only.
3. `app/sound.js` in the game: the app's own sounds and how they are switched off.

**Research on this piece, read before building (added 14:35):** `exo_memory/research/hub_soundscape_2026-12-23.md`. The hand-back says what you took from it.

## Yours
`app/home/world/sound/**/*.js`, `app/test/hub-sound*.test.js`, `tools/hub-sound*.cjs`. New files only. Nothing in the hub loads them yet: that is step 4, after the speed work. The hub's shape (`app/home/world/hub/`) is read, not changed.

## How to work
- Plan first: half a page by the six points of `exo_memory/loop/start_new_land_2026-12-23-D.md`, "Added 13:47", in `C:/consonance-scratch/b-d771-out/plan_sound.md`, its path on the board. **A reads it before a helper goes out.** Parts that split cleanly: the banks, the echo, the placing of sources, the page.
- The game: worktree `C:/consonance-scratch/b-d771-sound`, branch of that name, from `C:/Users/nname/Downloads/t180-fresh` at 200fe70f9 (that checkout itself is never built in or changed). The hand-back and your map line: worktree `C:/consonance-scratch/b-d771-sound-rec`, from `C:/Users/nname/Desktop/lighthouse` at aa9f2fb87. Named paths; all committed or removed before you hand on. Notes and logs go in `C:/consonance-scratch/b-d771-out/`: the gate counts a stray file in the worktree.
- Inside another's timing hold run nothing, light or heavy. A browser goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes, headless, with `--mute-audio`, titled `zz-headless-test`. None while `t180-track-builder.exe` or `T-180 hub preview.exe` is open; close neither, nor `acs.exe`. No window on his screen.
- One check that can fail for each point, once.
- Never: push, install, land on main; his tracks, saves or AC folder changed; his words, lap ids or room paths in code or commits; another maker's name. The game's repository is public.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d771-sound-B_2026-12-23.md`, in your `-rec` worktree: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each point with its command; what is weakest; the page's path; `## MAP.md lines for Harmonia` for each new file, and the changelog line. Its first block at most 15 lines, the whole at most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/b-d771-sound 200fe70f9b453df1319e4433bb0708c7b2e143dc

BASE: C:/consonance-scratch/b-d771-sound 200fe70f9b453df1319e4433bb0708c7b2e143dc
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_soundscape_2026-12-23-D.md; C:/Users/nname/Desktop/blackbox/ui/audioengine.js
NEXT: B hand_on exo_memory/handback/p-d771-sound-B_2026-12-23.md when the page for his ears is ready and the files are checked
