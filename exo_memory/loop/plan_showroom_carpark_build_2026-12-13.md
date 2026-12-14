# Plan: the Open Car Park becomes the Showroom (librarian, D, 2026-12-13 23:0x)

**His pick, 23:01:** "open car park is my fav". The page: https://claude.ai/artifact/LSdGRHJe1GBAsafyLdhqF7 (v5).
**His words that set it:**
- 17:15: the showroom in solarpunk + brutalism, "sun shafts and beams that illuminate parts of the show room, but as you move around, there is also the dedicated lights for each bay".
- 19:26: the open car park tower; the ring, the lights and their colour are free; the Louvre's greenery was "way too cartoonish".
(Both verbatim in `exo_memory/briefs/t180_home_launcher.md`.)

**Base:** builder branch `c-l362-carpark` d24df34 (pass 2; `handback/p-l362-carpark-C_2026-12-13.md`, "Pass 2").

**Reading, stated so he can correct it:** it replaces og's look as the Showroom, the world the hub opens in. og stays in the code, unselected. If he wants both selectable, that is one row in Settings.

**SOURCE: what produces it, and what limits it.** It is produced by `themes/solar_carpark.js` over og's ring. It is limited by:
- motion shimmer: hard leaf alpha, thin vines and far stall lines, with no temporal AA (C's §5 terms);
- the load: 117,531 leaves plus the bakes, against his load-time ask (17:22);
- "every setting must look good": nothing below his own tier has been seen yet.

## Parts, one pane each, run in parallel

| Part | Pane | What | Done when |
|---|---|---|---|
| 1. The port | C | `solar_carpark` becomes the Showroom (the default world); og kept; the green brought further in (the centre deck still reads bare); the pinned `home-world-pick.test.js:164` amended by name; the quality tiers set (leaf count, the shaft march's steps) so every tier looks good | 4 stills at each tier + the glide; the touched tests green |
| 2. Shimmer | E | the crawl in motion: leaf edges (alpha-to-coverage, or a fade by size), vines, far stall lines; measured in a short clip, not stills | a before/after clip on one glide; GPU row inside the budget |
| 3. The load | A | pick → intro lift and open → lift for the car park, traced like E's L362 load; its bakes and the leaves itemised; cut if anything stands out | a before table, a target stated first |
| 4. Landing | P | one train from 1+2(+3) when ruled | installed, the hash read back |

**TIER: check it** (a visible world switch; timing rows for 2 and 3 only, by the 12-12 rule: one timing row when a design is chosen).

**Not in this plan, offered to him (the librarian's grafts, his veto):** the Heliostat's mirror aiming the low sun at the chosen car, and more haze. Proposed after he has seen the port.

**Falsifier:** wrong if, after the landing, he opens the hub and the car park reads worse in motion than in the stills (crawl, stutter on the glide), or if the load is longer than the Showroom's today.

## Part 5, added at his 23:11: idle cameras

**His words:** "i love it, i wonder, could there be like, TEST DRIVE UNLIMITED camera angles that take over and show the whole car park when idle? like a dozen different angles". (The mechanic, an idle attract camera in a dealership, not that game's shots or look.)

| Part | Pane | What | Done when |
|---|---|---|---|
| 5. Idle cameras | A (it holds the hub camera's glide and the chase view) | after an idle time with no input, the camera hands over to about 12 authored shots of the car park, each 6-8 s of slow eased motion, cut or crossfaded: e.g. a dolly along the parapet fins with the city behind; low across the deck to the chosen car; a crane up the helical ramp; a shaft shot through the columns at the low sun; down through the ramp's hole; a slow orbit on the car's flank; outside looking in between the fins. Any input glides the camera back to the hub view. The shots stay on the chosen car's bay or show the whole floor, never an empty corner. | a 60-90 s clip of the loop; the idle time and the shot list in one table he can edit; a GPU row on the widest shot (more of the room, and its 117k leaves, in view) |

TIER: check it. Lands with or after part 1, since the shots are framed on the ported room.

**Read first (his 23:13, "research good angles before building"):** `research/showroom_idle_cameras_2026-12-13.md`, the twelve-shot table, four of them looking OUT to the sky (his 23:14). It replaces the e.g. list above. Before fixing the per-shot EV offsets, measure the sky-to-concrete range in the engine (its "still unknown"). The outward shots need the far side checked for gaps: the hub camera has never looked there.
