# Packet D930, node poles: pane C: the light poles' shadows, thrown truly

LAP: D765 — poles (graph D930)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Charlie the light poles' shadows (D930), his fountains (D922) finish in the line; Echo the protos in Change car and the Sports-125 (D931); Alpha the trees' bark and leaves (D929), then the wind; Bravo the frames after the hub shows (D926); Oscar the hub kept through a drive (D914); Papa the Well and the dam in the Assetto world (D924); Harmonia the timing and the landings

## His words
26 December, 13:51: "also the shadows from the light poles we tried to fix multople times yesterday are still bugged out bad". His picture: `C:/Users/nname/Pictures/Screenshots/shadow bug on these lights.png`.

## Where it stands
Point 1 of the librarian's map (exo_memory/loop/map_s125_wind_lamp_shadows_2026-12-26.md): these are no shadows but flat strips laid on the land (`roadside/castshade.js`), patched four times, twice against each other. There is no fifth patch.

## What must come out
1. **The strips are gone.** Poles, rails and signs throw a true shadow, on land, tar, rock, wall, bridge and water alike. How is yours; the map has a lean, not proven.
2. **First, within the half hour:** his own view, old beside new. Then a road on a slope, a pole by rock, one on a bridge, and a low sun.
3. **What it costs** at rest and while the eye moves. The hub has 2.77 ms a frame in all, so a way that is redrawn only when the sun or the eye has moved is worth the looking.
**Wrong if** a pole's shadow bends where the ground does not, breaks, floats, stops short or crosses another that it should not; or he says it again.

READ FIRST: exo_memory/research/csp_far_scenery_and_trees_2026-12-23.md, then exo_memory/loop/map_s125_wind_lamp_shadows_2026-12-26.md, point 1, and his picture.

## How to work
- Code: `C:/consonance-scratch/c-d799-roads`: `git switch -c c-d930-poles 7ed2777621fdb6b52ce163accff7175fb23e09b6`. NOT `c-d807-card`: your four D922 runs in the line read that one, so leave it on its branch. If you touch `held.js`, `replay.js` or `world.js`, merge c-d922-replay first; it joins without a clash.
- His view on the bench: `world/map-stills --places shot69 --at 0.2 --lights "his=2026-12-25T13:18" --areas farms,dam`.
- Yours: `roadside/castshade.js` and what reads the new shadow. Alpha is in the hub's trees, Bravo in `outside/desert.js`: a line needed there goes on the board first.
- When D922's figures come in, write its hand-back and hand it on, then go on here. The sand waits.

- Runs hidden, muted, BelowNormal, through heavy-run. **His builder or his game open stops nothing: runs go on hidden and at low priority; only a frame-time figure and an install wait for it. First thing to see within 15 minutes.** Look for a timing's hold before a run; reading, writing and small tests never wait. No helpers, no new worktree. Push nothing, put nothing on his machine.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d930-poles-C_2026-12-26.md` in `C:/consonance-scratch/c-d799-roads-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/c-d799-roads 7ed2777621fdb6b52ce163accff7175fb23e09b6

BASE: C:/consonance-scratch/c-d799-roads 7ed2777621fdb6b52ce163accff7175fb23e09b6
SOURCES: exo_memory/loop/map_s125_wind_lamp_shadows_2026-12-26.md
NEXT: C hand_on exo_memory/handback/p-d930-poles-C_2026-12-26.md when his own view and the four others show true shadows
