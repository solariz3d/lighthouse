# How real roads meet (librarian, L, 2026-12-25 05:50)

**HIS, 05:38:** "they are better the connections, but i think we might need to do a research pass on how it is done in real life to make them better. clearly look vibe coded. You do the single road paths so good, but connecting them together is tbh horrible"

**The page he sees:** https://claude.ai/artifact/TwmwTCA7mJutT6PNxGKtyn (two of ours now and redrawn, six real ones). Pictures: `C:/consonance-scratch/lib-l406/realjoints/` (`real/`, `new_*.svg`, `today_*.svg`). Scripts: `loop/evidence_joints_2026-12-25/redraw.mjs`, `get.cjs`, `find.cjs`.

## Why ours look made up (read in the code, `hub/roads_joins.js`)
A mouth is a patch laid over two finished roads: `cornersOf` puts one circle of the same `r` (7 to 14 m) in both corners, the main road never changes, and the paint belongs to each road by itself. The square sample (`b-l406-square`) opens both roads and has clean paint; it still has one radius for both corners.

## Seen in the photos (NAIP, 240 m across; pixels measured by eye, so "about")
| | what it does |
|---|---|
| highway 316 on 261, 37.198771 -109.878999 | meets at 46 degrees (from the open map's lines) and was left so. Tight nose on the sharp side, a long sweep on the open side. The middle line of 261 is out for about 36 m. Side road's middle line runs to a stop line across one lane. Far edge line unbroken |
| highway 128 at county 96 | tar opens to a wide fan; paler gravel outside it |
| highway 24 at county 1012 | main road widened, a lane for turning left with arrows; edge line runs round both corners in one piece; tar seam across the side road some 35 m back |
| highway 211 on 191 | near square; turning lanes both ways on the main road |
| Harts Draw road on 211 | small road: tight corners, a pale apron, main road's edge line straight past. The dirt road opposite fans out in gravel, no paint |
| highway 313 on 191 | the big kind, several lanes |

## From the manuals (read by a web reader unless marked)
- **Corners are not one circle.** Texas, table 13-7: a car at 90 degrees 30 ft simple, or 100-20-100 ft in three curves, 2.5 ft in; a truck 120-40-120. Three curves or a taper "are preferred". txdot.gov, 13.10.1. The table's columns came through flat: look at it before a figure is used.
- **Slant:** 90 to 75 degrees desirable, 75 to 60 acceptable, below that they straighten; about 100 ft (30 m) of straight before the main road; the bend before it 165 ft (50 m) or more. iowadot.gov, 6A-8. **Highway 316 is the counter-case:** below 60, and left.
- **The red lines of the meetings page break this:** they still bend as they reach the main road (seen on 16, 28).
- **Islands:** 7 to 9 m2 at least; painted ones preferred on country roads. iowadot.gov, 6A-11.
- **Paint** (read by me, Texas manual part 3, `realjoints/pdf/tx3.txt`): an edge line is not carried across a mouth except dotted, and does run on along the far side of a T (3B.09, 3B.11); a middle line across is dotted or out; stop line 12 to 24 inches wide, 4 to 30 ft from the main road's edge (3B.19).
- **Heights** (search summaries of Maine and Maryland, pages not opened): the main road keeps its shape and the side road is warped to it; 2 to 3 % at most for the first 15 m.

## How to build one: as one piece
1. Take both lines as they are. **Keep the slant** from about 45 degrees up, unless the ground or the view says otherwise.
2. Sharp corner: tight nose, 9 to 14 m. Open corner: long sweep, 40 to 75 m. Each eases in and out; the tar opens 28 to 37 m before. (My figures in `redraw.mjs`, chosen by eye against the photos.)
3. One outline: main edge, round the corner, side edge. Gravel outside it, 1.5 to 2 m. No sand over the tar here.
4. Paint from that outline: one white line round each corner, a little in; far line unbroken; middle line out across the mouth; side road's middle line to a stop line across the lane that waits.
5. Darker where wheels turn. A tar seam across the side road where the new tar begins.
6. **Dirt road on tar:** a gravel fan, no paint, the main road's line straight past. **Small tar road:** tight corners, same rule. **Busy one:** the main road widens for a turning lane. Merges (1, 9) stay a kind of their own.

**Wrong if** he looks at the first one built and still sees a patch; or two corners of one meeting look the same where the road comes in slanted.

## Not known
Heights in the drawings: none. Whether the wide tar needs new ground on each side: a slant kept needs far less than a road moved, not measured. The middle line is yellow in the drawings, as in the photos; ours are white, and that is his to say for all roads.
