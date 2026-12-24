# Map: the roads round the hub, done right for real cars (L405, 2026-12-24, librarian)

TIER: check it — seen at once: yes; cheap to undo: yes (land.bin and the line files are in git)

## READ FIRST
1. **His words, 03:47:** "damnit, looking at the structure of the roads is decent, but i think, we should redo the landscaping for the roads, look uup real research and techniques for how people terraform for roads in real life, and how to make road network realistic in a way that would be fun for driving regular cars on it, bc thats the idea, in assetto u can spawn in regular cars too, which can even be taken on the t-180 track, but will be slow, the real world is where real cars will be better, and can even drive t-180s there too a big mix of all cars. I think it will be worth it, very worth it to do the roads around the map right". Earlier ones that bind here: `research/roads_for_real_cars_2026-12-24/01_what_we_have.md:243-280`; above all 12-23 03:2x ("before you lay the roads, you need to landscape into the world mesh"), 07:24 (the top "just all stops and becomes straight unnaturally like it hit a limit"), 02:54 (the park up the canyon is a dead end, by hairpins), and 12-22 13:15 (the race track is his to place).
2. **The research:** `research/roads_for_real_cars_2026-12-24.md:22-54`, the answer in twelve lines, whole; then the lines named in each piece.
3. **The land from above:** `C:/consonance-scratch/lib-l405-roads-out/today.png` and `new.png`.

## What he will see
From above, a road map that follows the rock instead of a circle with spokes. From the driver's seat, corners that lean and open up, banks and ditches and cut faces that look dug by people, and a different kind of road in each part of the map. Every place stays where it is.

## What is there now (from the research, and seen in the picture)
- The main road is a circle, 9.66 km round at 1,536 m, and everything else is a spoke off it. 80 % of the length is straighter than a 1,000 m bend; nothing is banked.
- 31 of the 32 roads lie on the desert like tape: a level shelf, one smooth blend, the same for a cut and a fill.
- The mountain road stands on a block of rock, 72.6 degrees on both sides, and stops dead at the top.

## What the land already offers (mine, found with a search over the baked land)
Three ways nobody uses. They need no new canyon:
- **The west valley:** a floor that winds in an S between the two mesas behind the power plant and back to the ring, 1.9 km, nearly level.
- **The east valley:** from the foot of the mountain road, round behind the mesa, to the solar farm, 2.2 km. One saddle, about 54 m high at its top, stands in the way: that is the place for a deep cut or a short tunnel.
- **The south loop:** down the river between the cliff and the water, out of the map's rock by the river's gate, across open desert, back in by the south gap, and round the mirrors: 13.7 km, wide and fast.

## The kinds of road
| road | for | bends | leans | speed |
|---|---|---|---|---|
| the ring, reshaped (9.9 km): straight past every stop, a real bend at each gap and each nose of rock | everybody | 170 to 420 m | up to 6 % | 80 to 130 km/h |
| the west and east valleys (4.1 km) | road cars | 40 to 150 m, linked in threes and fives, no two alike in a row | 4 to 7 % | 60 to 110 |
| the mountain road (4.6 km, stays a dead end at the park) | road cars; the one people come for | its five hairpins, wider in the turn; a kink or a sweeper in each long leg | 6 to 8 % | 30 to 80 |
| the south loop (13.7 km) | T-180s and fast cars | 400 to 1,500 m, with two or three real corners at 150 to 300 | 5 to 7 % | as fast as they go; long soft crests |
| dirt tracks | as they are | | none | |

About 53 km in all, from 35. **Nothing new goes inside the ring: that ground is for his track.** Figures: 05 `:440-530`, 02 `:392-429`.

## The pieces, each its own file
**1. The lines.** A new `outside/roadline.js` (straights, bends that ease in, the lean run in over 40 to 66 m, heights with soft crests), used by `outside/network.js`. Start from my draft: `loop/map_l405_roads_draft.mjs`, its corner list for the ring below, its result in `C:/consonance-scratch/lib-l405-roads-out/new.json`. It is a start, not a rule: the search gives the way through, the bends are the builder's to make good. The five flats, the two river bridges on the ring and every mouth stay where they are; what reads `rimAt` asks the new ring instead. Each road carries its kind, its lean at every point and its heights, so the Assetto export can use them later (today 27 roads' heights are worked out and thrown away). Real junctions: near square, off the bends. Read 02 `:60-185` and `:186-269`, 04 `:163-197`.
   Ring corners, [bearing, metres out, bend]: [-174,1590,260] [-161,1470,220] [-146,1560,300] [-131,1430,240] [-118,1555,320] [-100,1590,420] [-84,1545,380] [-68,1500,300] [-52,1570,260] [-38,1430,230] [-22,1600,240] [-9,1470,220] [4,1640,240] [17,1550,420] [29,1520,260] [44,1400,240] [60,1520,300] [75,1500,300] [91,1590,300] [103,1800,170] [116,1540,260] [131,1500,300] [146,1420,220] [159,1530,300] [172,1560,320]
**2. The ground beside every plain road.** `withRoads` in `tools/hub-land.cjs:349-360` gives way to a new file, `tools/land/earthwork.cjs`. The slope goes by height (10:1 when low, 2:1 when tall); a ditch between the road and every cut; the top of a cut rounded by a third of its height; the slope changes along the road, laid back in hollows and steep on noses; cuts and fills fade in over 20 to 60 m; on open desert a low bank with a shallow trough each side, and dips through washes. It can start now on today's lines. Read 03 `:272-339`, the whole section: it says what 1.25, 2.5 and 5 m tiles can carry.
**3. The mountain road's rock.** `wallRoad` and `onWall` (`hub-land.cjs:206-239`) and the legs (`network.js:89-100`) into files of their own. A cut face on the inside, a stone wall or spilled rock on the outside, not one slope for both; legs that differ in grade; a ramp up a fan at the foot; at the top a gap in the rim with a shallow draw behind it, so the road arrives somewhere. Read 07 `:16-42`, `:461-516`, `:566-587`.
**4. The road itself and its junctions.** `outside/landdraw.js` and `roadside/lay.js`: tar that leans in a bend and has a crown on a straight, a paved shoulder and a gravel edge, rounded junction corners with a level landing. Joins with `p-l405-roads` (fceacff), which owns the sand on the far roads. Read 03 `:15-79`, 04 `:163-197`.
**5. What stands beside it.** After piece 1. Posts with reflectors that close up in the bends, curve arrows, a fence line on the open desert, pipe ends at the dips, pull-outs with a view, a stopping bed of gravel at the mountain's foot. Lamps only on the ring and in the town: the new 18 km go by headlight and reflector, which is true to life and costs next to nothing to draw. Read 03 `:237-271`, 07 `:518-541`.

**First thing to show him: the west valley, finished end to end** (pieces 1, 2 and 4 on 1.9 km): one pair from above, one pair from the driver's seat. Then the rest in the same manner.

## What it touches
- One land file: pieces 2 and 3 meet in `tools/hub-land.cjs`, so one of them joins and bakes (about a minute).
- The stops being filled out stand on the same flats, so they are not in the way. The VISITORS stop stands on the narrow way, whose line does not change.
- New ground at 2.5 m tiles along 18 km makes the land file bigger; far tiles draw coarse as they do now.
- Base: T-180 271ebac with `p-l405-roads` joined. Nothing goes on main before his yes.

## Prior attempts
- `research/land_shaped_for_roads_2026-12-23.md` section 5: its recipe was built for the mountain road only; the list of spots that need a wall was never written out.
- `loop/drive_and_dam_concept_2026-12-23/touge.mjs`: a search for a climb at 9 % found none anywhere, so the mountain road has to be cut, not found.

## Not known
- How any of this drives: nobody has driven it. The road-car grip in the tables (0.85 g) is the reader's assumption.
- The T-180's own cornering grip was not looked up, so the south loop's bends are sized on round numbers.

**It goes wrong if** he looks at the west valley from the driver's seat and it still reads as a road laid on a table.
