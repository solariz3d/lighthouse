# Change for L418: flat out, or all of the brake; the table is a limit, not a speed to keep (librarian, L, 2026-12-31 01:26)

HIS, 01:25, watching Sakura: "it lands and does sakura consistently, but is so slow, it even slows down before the jump, its just too overly careful, it needs to find the curve at max throttle most of the time, then use max brakes to find the lines"
And 01:20, on Thunderhead: "it eases off accelerator before some turns, instead of letting off for a split second and flat out some corners to be quicker"

REPLACES: in the feet, holding the asked speed with part gas (`t180_feet.lua`:330 on, `want`, `need / full`) while the car is on the ground and THROW is on; in the speeds, the lip asked at the least the jump takes (`speeds.js`:249 and 250, `least * UNDER`).

## Seen on Sakura, drive 3 (table 0.9, still driving when read)
- **The jump:** 336 km/h at row 17728, braked to 250, and 249 to 250 held on part gas for the last 150 m to the lip (row 17967). The table asked just that: the jump takes 238 at the least, times 1.05 is 249, laid 150 m back. A rule of tonight, for a thrown car only.
- Foot flat 0.63 of the time on the ground, half way 0.07, off without brake 0.17, brake 0.13. While on the brake it was over 3 km/h UNDER the speed asked where it stood in 0.65 of the moments (some of that is right: a slower place comes).
- One stop went 57 km/h under what was asked there (row 17422: 223 of 280).

## The cause, one for all of it (my reading)
The foot FOLLOWS a table of speeds; where the table is level or falls, following means part gas. He does not hold a speed with his foot: he stays flat and the nose takes the speed off, and where that is not enough he stops hard, late, once.

## What to build, for every track
1. **Two states on the ground: flat, or the whole brake.** Between them only the short lift as the nose goes out (his 0.2 to 0.4 s). No part gas to hold a speed.
2. **The table is a limit.** Under it: flat, even where it falls ahead, until the last place from which the whole brake still makes it. A little over it in a bend: more nose first, the brake after.
3. **When it brakes, it brakes to the speed that is needed and no lower,** then flat at once.
4. **The jump: as fast as it bears, not as slow as it takes.** The most from which it comes down on the landing's road and still makes the next bend; the foot flat to the lip. If it comes too fast, the brake goes on early and is off well before the lip, never a held speed on the ramp.

**Wrong if** the car with two states is no quicker over the same stretch than with part gas; or it stops later than the brakes allow; or it overshoots the landing's road.
Numbers to watch on every track: foot flat (his 0.81 on Thunderhead), half way (his 0.05), and the seconds.
A fall is an answer. The next drives are for this, not for one more round of the careful table.
TIER: check it — seen at once: yes; cheap to undo: yes
