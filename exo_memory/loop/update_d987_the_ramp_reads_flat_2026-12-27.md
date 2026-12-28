# D987, for Oscar's jump: Thunderhead's ramp is read about 2 degrees too flat (librarian, 12-27 21:2x)
Adds to the packet; replaces nothing. The chair saw it first (5.2 in the log, 7.3 in your table).

**Measured, from the cars' own path** in the 12 to 36 m before they leave the ground: 7.6 and 7.3 to 7.6 degrees (O-6, two passes), 7.4 to 7.7 (E-1, car21), 7.6 (B-3). The height over the road stays level there, so it is the road's climb. `see()` reads **5.2**, the same on all three laps.

**What it does:** at 435 km/h, 2.1 to 2.4 degrees are 4.4 to 5.1 m/s of climb the sum before the lip does not know. It foresaw 1.40 to 1.48 s and 14 to 19 m; it came 1.98 to 2.00 s and 61 to 64 m. Once in the air it takes the car's real speed, and there it said 79 to 83. How much of the miss this is, I have not worked out: a first sum of mine was no good. The plain road's ramps have the true angle, so O-5 could not show it.

**Where it may come from (inferred, not run):** `t180_jump.lua` `see()`: the walk to the lip takes any step whose height is within 0.25 m, down to steps of 0.03 m. A rounded or bevelled edge lets it walk down past the true lip, and `climbDeg` is one line from there to 8 m back: 0.3 m too low at the end is 2.1 degrees. `lipY` and `drop` would then be out by the same.
**A look that settles it:** print the ray heights each metre from 30 m before the lip to its end, on Thunderhead, Sakura and Hazen Loop. The climb the car leaves with is the road's under its wheels just before the edge, not the edge's.
**Wrong if** the heights run straight at 5.2 to the lip.

Also seen: the speed foreseen at the lip was 464, 454 and 443 km/h, and it came 434 to 435. That error works the other way.
