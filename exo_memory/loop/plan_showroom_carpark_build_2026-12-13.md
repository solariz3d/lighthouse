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

## Amended on L, 2026-12-14 00:3x: his go, the bigger room, the cameras' centre, day and night (librarian)

**His words (L, 2026-12-14):**
- 00:31: "yes do all of that, plan it out and then add the idle dozen camera angles from the research done, they will take place within the show room, also I think we need to make the show room bigger for the center piece, its like stair way or drive way? Too thin and too steep for a car to drive up that, but if that is supposed to be a stairway to walk it is chill. Im torn if the idle camera angles should still be centered around the car you have currently selected, or the whole showroom. pretty sure the whole showroom would be good?"
- 00:32: "day and night cycle for showroom depending on users time IMAGINE, and enhanced lighting and even outside environment at night"

So the 23:02 hold is lifted. Lap **L365**, packet `loop/packet_l365_carpark_showroom_2026-12-14.md`.

**The ramp, measured from the code** (`themes/solar_carpark.js:38`, `:46`, `:61`, `:371`, at f20467359):
- Floor to floor is 7.85 m (CEIL 7.4 + SLAB_T 0.45), and the helix climbs one floor per turn.
- The deck runs from radius 1.6 m (the core) to 7.25 m: a lane 5.65 m wide.
- Grade at the centre line (r 4.4 m): 7.85 / 27.8 m = 28%. At the inside edge (r 1.6 m) it is 78%. That is why it reads as a stair.
- Real curved car ramps, from local design guides (sourced, they differ by place): inside radius at least 5.5 m (Kitchener) or 15 ft (Evanston); a one-way lane 4.57 m (Kitchener); grade at most 12% (Kitchener), and transitions where it meets a floor.
- To drive at 12% or less with one turn per 7.85 m floor, the centre line needs about 65 m per turn: a centre radius of about 10.4 m, so roughly 8.1 m inside to 12.7 m outside, plus the upstand.
- The bays sit at `rr` = 16.13 m and the helix is capped at rr − 8.5 (`:61`). So the ring must grow to about 21.5-22 m to fit it. That is "make the showroom bigger".
- `ringRadius` is shared through `ringlayout.js:14` and `frameAt` (`:21`), which the hub camera's glide uses. The car park's bigger ring must not move the other worlds' cars. How to do that is O's first question.

**The cameras' centre, decided (his lean, the librarian agrees):** the whole showroom.
- The shots are world-fixed shots of the room. The six car-relative shots in the research (2, 3, 6, 7, 8, 12) become room shots, and the new drivable ramp is the centrepiece the loop returns to.
- The chosen car is not ignored: only its bay is lit (og's light set), so it is the brightest thing in any shot that passes it. Shot 1 (establishing) and the last shot frame its bay.
- One setting can flip the loop to follow the chosen car later. That is a later choice, not built now.

**Day and night, by his clock (new part 6):**
- The sun's place comes from the PC's local clock and the date only. No location is read; latitude is a fixed constant.
- Night means: the sun off, a night sky, the moon by its real phase (from the date alone), the city outside lit (windows, streets), and the bays' own lights becoming the key light. His 17:15 already asked for "the dedicated lights for each bay".
- **The cost to hold:** the car park's look is baked for one sun about 11° up: the footprint shadow map, the planting map and `bayVis` (C's hand-back :20, :44, :73). A moving sun must not add a bake per hour to the load.
  - The cheap form: bake once at open for the current time, which is the same cost as today.
  - Then re-bake in the background every 10-15 min (the sun moves about 15° an hour) and crossfade.
  - Night needs no sun bake at all.
- The four outward camera shots' exposure (research "Looking out") must hold at night too. B and O agree the EV table.

**Parts now (one pane each):**

| Part | Pane | What |
|---|---|---|
| 0. The read | O | the packet against f20467359: how the car park's ring grows alone; where the glide reads bay positions; where the idle timer can listen for input; where the sun and its bakes are set |
| 1. The port + the bigger room | C | the car park becomes the default Showroom (og kept); the ring grows; the helix becomes a drivable ramp (numbers above); the green brought inward; the tiers |
| 2. Shimmer | E | unchanged |
| 3. The load | A | unchanged, plus the bigger slab's leaves and the open-time bake counted |
| 5. Idle cameras | B | the twelve shots, whole showroom, framed from `W.solar.info()` so they follow C's room; finalised on C's room |
| 6. Day and night | O, after part 0 | the clock sun, the night sky, the moon, the city at night, the bays as key light; bake at open, background re-bake with crossfade |
| 4. Landing | P | one train when ruled |

**Falsifier, added:** this amendment is wrong if, after the landing, a car could not plausibly drive up the ramp (grade over 12% at the centre line, or inside radius under 5.5 m, measured from the code). It is also wrong if the open at night or by day is slower than today's open by more than A's stated target, or if any other world's cars moved.
