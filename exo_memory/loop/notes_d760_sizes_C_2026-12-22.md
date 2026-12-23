# D760 sizes (C): notes at the pause, 2026-12-22 13:23

WIP, not a hand-back. Stopped while reading. `sizes.js`, its test and the three empty parts are NOT written.
T-180 worktree `C:/consonance-scratch/c-d760-sizes`, branch `c-d760-sizes`, clean at its base d95215de7.
Packet: `packet_d760_sizes_2026-12-22.md`. The chair's additions below came after it.

## To build into sizes.js (chair, 13:20 and 13:21)
1. Also export: the roof opening's radius; the angle where the spiral reaches the roof and which way a car leaves it; the upper ring's inner and outer radius, underside height, pillar radius, count and angles; the deck's outer radius.
2. In the header, who draws what at the roof: B the top surface, from the opening to the slab's edge. A the spiral to its end, and the landing across the opening's edge. C the slab's underside and outer edge, no top face. The landing's outline as numbers A and B both read.
3. The spiral stands (A's run): 16.2 m, lane 6.9, one turn, ends 3.6 m, 0 folds, rise 7.850 m, 7.995 % on the centre line, 10.16 % at the inside edge. Ends of 4.0 m would need 8.03 %: do not.
4. A's ends are one smooth curve from 1.8 m before to 1.8 m after the turn. So the landing's outline begins at least 1.8 m past the spiral's end angle; the foot needs the same 1.8 m.
5. The way in, loop to spiral (A's sums, not laid): an S-bend of two 8 m centre-line radii, straight across the car ring from about r 31.3 to 22.8 at rr 30. Clear for 6.9 m plus kerbs. Leave out or move the inner column that stands in it, keep the ribs above carried, keep the blades beside it clear. Put this way in the overlap test for every N.

## What I found (my arithmetic, from ringlayout.js's figures; not laid, no test)
- **The blades reach 6.2 m inward, not 8.1.** They stand 6.2 m in and 5.2 m to each side (`buildSlot`); 8.1 is the straight distance from the car. Their feet are 0.7 m wide.
- **The way in needs far more than one wider 14 m gap.** The blade feet of the two bays beside it close in on it. For a straight radial lane of 6.9 m plus 0.25 m kerbs each side, bay centre to bay centre along the ring:

| N | rr today | needed across the way in | arc left for each other bay |
|---|---|---|---|
| 1 | 30.00 | no second bay | - |
| 2 | 30.00 | 22.9 m (43.7 deg) | 165.6 m |
| 7 | 30.00 | 22.9 m | 27.6 m |
| 12 | 30.00 | 22.9 m | 15.06 m |
| 14 | 31.46 | 22.6 m (41.2 deg) | 13.46 m |
| 18 | 40.31 | 21.7 m (30.8 deg) | 13.63 m |
| 24 | 53.63 | 20.8 m (22.2 deg) | 13.75 m |

- So from N = 14 up, either rr grows a little to keep 14 m between the other bays, or they stand slightly closer. I would grow rr (about 1.1 m at N = 14: (14 x 13 + 22.6) / 2 pi = 32.56): the next line is already tight.
- **Inner columns midway between bays, at rr - 6.8, only just clear the blade feet** with even spacing and a 1.05 m column: 0.73 m at N = 12, 0.38 at 14, 0.40 at 18, 0.48 at 24. Closer bays would use that up.
- The S-bend was not checked against the blades, only the straight radial part.
- **Uneven bays reach further than `slotPhi`.** Its callers: themes/og.js:242, 298, 310, 318; themes/solar_carpark.js:125, 199, 210, 270, 681; tests home-drive-arrows:187, home-world-ringlight:63, 131. og.js:310 also counts slots by dividing by an even step, and solar_carpark.js:125 and 210 assume the middle of a gap is PI / N past a bay: changing `slotPhi` alone will not fix those three.

## Next
Write `hubSizes(N)` with the gap solved first, then the overlap test (N = 1, 2, 7, 12, 14, 18, 24, the way in included), then the three empty parts and the contract in the header.
