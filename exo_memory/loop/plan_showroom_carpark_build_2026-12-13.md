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
