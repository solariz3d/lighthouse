# Change L405, circuit (O): it is a race track, not a road, and it runs over the bridge in one piece

REPLACES: in `packet_l405_circuit_2026-12-24.md`, part 1 of "Make" ("The whole lap drivable") and the line "B's bridge" under "How"
FILES: app/home/world/areas/circuit/

## His words, 06:02 and 06:03
- "you also styled the race track like it was a regular road"
- "also the bridge crossing doesnt look continuous road, like you will clip driving over it not smooth"

He was looking at B's bridge and dive on his page (`C:/consonance-scratch/b-l405-out/dive/`; the two he means: the dive with cracked tar, patches, street lamps and marker posts, and the one on the deck, where a pale slab stands proud of the tar before it).

## Why it looks so (read from the pictures and the packet, not from a run)
The circuit was put in as a row of the road network to have something to look at, so the roadside dressed it as an old desert road. And the tar stops at the bridge's end while the bare deck goes on, a hand higher.

## Part 1 now
**The whole lap drivable, and a race track at first sight.**
- A surface of its own in `areas/circuit/`: smooth dark tar. No cracks, no patches, no sand over its edge, no centre line, no street lamps, no marker posts, none of the roadside's dressing.
- A white line down each edge; the dark rubbered line that swings from the outside of a bend to its inside and out again, with skid streaks where cars brake; kerbs, red and cream, on the inside of every bend and on the outside where a car runs out of it; grid boxes behind the start line. Widths from `WIDTHS`, height from `Q.y` and `fallAt`.
- **Over the bridge it is one ribbon.** The same strip of tar, the same width, line and paint, from land to deck to land with no seam, no slab showing and no lip. The line itself is straight and even there (0.45 % down, no lean), so nothing has to be bent: the deck lies `UNDER` (3 cm) below the tar from end to end, and the ground at both ends lies below it too.
- **The crossing is at metre 7726 of the finished line** (64.6 m high) over metre 9897 (37.7 m), at (-2483, -6622), measured on c4fa33d; the packet's 7784 belongs to the older line. The land drops away under the tar from metre 7690 to 7770.

**Wrong if** from the driver's seat at metre 7640 one can point at where the bridge begins by anything in the tar itself; or if a picture of any bend, with the kerbs and walls covered by a hand, could be the road to town.

One of the pictures: from the seat at metre 7640, looking along the bridge.

Written by the librarian seat, 06:08.
