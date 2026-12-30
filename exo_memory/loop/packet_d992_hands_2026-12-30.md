# Packet D992, the hands on wheels that end at 40 degrees: pane B: ASSETTO

LAP: D992 — the hands, on wheels that end at 40 degrees and may follow late (graph D992)
INQUIRY: our driver drives the real Mach 6 as an AI car on Thunderhead; small finds go on its list
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Charlie the wheels; Bravo the hands on wheels that end at 40 degrees; Alpha his tune and the spring preload; Echo the seat, then the whole car; Harmonia the one join; Oscar and Papa rest

## His words
- 30 December, 07:12: "i dont want it to drive the players literal car, but as an AI driving the real car"
- 30 December, 06:59: "its all about geometry, finding the right angle to move the stick into the turn"

READ FIRST (under `C:/Users/nname/Desktop/lighthouse/exo_memory/`):
- `loop/seams_d992_ai_car_2026-12-30.md` whole
- your own `handback/p-l417-hands-B_2026-12-30.md`
- `loop/seams_l417_real_car_2026-12-30.md`, the part on December's two reds: the swing that grew
- the author's `script_wheelsteerctrlr.lua` in `Z:/consonance/ohyeah-4136004c6/Source/base/data/`: from stick to four wheel angles
- no research found on a wheel's reach — searched: `exo_memory/research/`, for steering, drift
Name in the hand-back what you opened.

## Known
Your `ANSWER` was measured on wheels that turn right round. In the AI car each wheel ends at 40 degrees, and nobody knows yet how fast it gets there. Your trial car has no wheels at all (your own "Weakest").

## What must come out
1. **Do the hands hold the road at share 0.7 when the wheels end at 40 degrees, and when they follow late?** Put the author's own steering between the stick and the car of your trial, with the end at 40 and a wheel that turns at 200, 100 and 50 degrees a second. Say from which speed of the wheel on it begins to swing.
2. **What the hands need for it,** in `t180_hands.lua`: if more stick gives no more turning, they must not push on and swing back. The smallest change that holds. If none is needed, change nothing and say so.
3. **What to read first after the first drive:** a short reader, `hands_drive.js`, that takes the car's log and prints how fast the nose turned for the stick, by speed, beside `ANSWER`, and where the swing begins if one does. The first drive's lines are `REAL` (columns in `t180_real.lua`).
**The one look:** the long bend, rows 440 to 1560, wheels free beside wheels held to 40, slide and distance from the line.
**Wrong if** the trial says it holds because the steering was left out of it.

## How to work
A new worktree `C:/consonance-scratch/b-d992` of `C:/Consonance/t180-ai-driver`, a NEW branch `b-d992-hands` from 98f53f4. Records in `C:/consonance-scratch/b-d988-rec`, a NEW branch `b-d992-rec` from 5b27a5c28. His lap: `C:/consonance-scratch/lib-s125/his_1230`, read only. Scratch in `Z:/consonance/b-d992`. Yours: `t180_hands.lua` and `hands_…`. Commit by named paths, push nothing; no lap id, room path or word of his in the repository's code.
Not now: one angle held through the arc. It comes after the first lap, as one change by itself.
You may refuse or change any of this: say why, with what you saw. Some forty minutes of work.

## Hand-back
`exo_memory/handback/p-d992-hands-B_2026-12-30.md`, headed ASSETTO, half a page: `VERDICT:` first (GREEN: Echo can join it); the three answers; what is weakest; lines for `driver/README.md` and CHANGELOG.md; both BASE lines; `## MAP.md lines for Harmonia`, one line for every file added.

BASE: C:/consonance-scratch/b-d992 98f53f4759f99d82bf359361b5e49fa88939e227
BASE: C:/consonance-scratch/b-d988-rec 5b27a5c28
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/seams_l417_real_car_2026-12-30.md · Z:/consonance/ohyeah-4136004c6/Source/base/data/script_wheelsteerctrlr.lua
NEXT: B hand_on exo_memory/handback/p-d992-hands-B_2026-12-30.md when the trial has run with the steering in it at 40 degrees
