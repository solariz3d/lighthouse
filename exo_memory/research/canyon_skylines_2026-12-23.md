# Why real canyon skylines are uneven over flat beds, how to build that in our 12 km height field, and how to measure it

Web research for the taller canyon (D767, T12). Nothing was run: no build, no test, no reading of a land file. READ = page opened (long ones through a page reader or by text search, so not every line). SUMMARY = search result only. OWN = my reasoning or sum.
Our side was read in: `c-d765-patch/tools/hub-land.cjs`; and in `c-d767-out/`: `plan_rock.md`, `edit_rock.js`, `edit2.js` to `edit4.js`, `rock.mjs`. Heights below are world metres, after the times 1.4.

## Short answer
- Real tops are uneven because **whole beds are missing in some blocks and present in the next**, and because the beds lean by 1 to 3 degrees. The tops are not random: they sit on a few shared levels.
- The first try kept the right idea (remove a bed) but probably lost it from the hub, for four reasons in section 2. The number used (10th to 90th spread in degrees) could not have shown it either way.
- The recipe: blocks with one level each, cut by canyons; low blocks deep enough along the line of sight; no "crown"; a lean of 1 degree; a new test that reads the height of the rock that makes the skyline.

## 1. How the real places do it
**Two plateaus, one on the other, both cut up.**
- West of Monument Valley the upland is "two westward-sloping plateaus separated by cliffs about 1,200 feet high" (366 m). Rivers cut both into mesas and buttes; some mesas are remnants of the higher one, others of the lower. READ https://pubs.usgs.gov/bul/0865/report.pdf This is the closest match to what we want.
- Same report: tops have low relief and near-vertical edges; one mesa is about 9 miles (14 km) long; canyon floor to wall top is commonly 1,500 to 2,000 ft (457 to 610 m); one long edge stands up to about 800 ft (244 m). READ, same page.

**A hard bed makes a cliff and a bench; a soft one makes a slope.**
- Monument Valley's rock: De Chelly sandstone (cliff) 300 to 375 ft where thick (91 to 114 m), thinning to nothing north-west; Organ Rock below it (soft) 385 to 696 ft (117 to 212 m). The Shinarump is the cap, with steep slopes under it and a ledgy bench on it. READ, same report.
- Canyonlands has three levels: mesa top; the White Rim bench 1,000 to 1,200 ft lower (305 to 366 m); rivers about 2,000 ft below the overlooks (610 m). Wingate 210 to 340 ft (64 to 104 m), Kayenta 160 to 300 ft (49 to 91 m). A few feet of Kayenta are enough to protect the Wingate. READ https://gutenberg.org/cache/epub/51048/pg51048-images.html
- The bench is about halfway down. READ https://www.nps.gov/articles/nps-geodiversity-atlas-canyonlands-national-park.htm
- Zion: sheer cliffs about 610 m above the floor. READ https://www.nps.gov/articles/nps-geodiversity-atlas-zion-national-park.htm The canyon widens where the river reaches soft Kayenta and the sandstone above falls. READ https://www.nps.gov/zion/learn/nature/geology.htm

**The beds are not level over kilometres.** Broad fold sides dip 1 to 3.5 degrees; short steep sides reach 18, 24 and 30 or more. READ, Bulletin 865. One degree is 35 m over 2 km, two degrees 70 m (OWN). Seen from the ground a bed still looks flat, but the rims drift.

**Cracks set the block size.** Zion's slot canyons lie about 500 m apart in sandstone about 500 m thick: spacing about equal to thickness. READ https://www.searchanddiscovery.com/abstracts/html/2001/annual/abstracts/0679.htm For our 100 to 130 m cliffs that suggests slots every 100 to 150 m inside a block, and larger canyons between blocks (OWN).

**Slopes.** The upper sheer face is 10 to 75 % of a scarp's height; the rest is a rubble-covered foot. A thin cap gives low cliffs that retreat fast, a thick one high cliffs. Plateau rates are 0.5 to 6.7 km per million years. READ https://en.wikipedia.org/wiki/Scarp_retreat Loose rock rests at 30 to 35 degrees, very angular blocks more, seldom over 45. READ (MIT course notes) https://ocw.mit.edu/courses/12-090-the-environment-of-the-earths-surface-spring-2007/ab6d240ac88d9c3c222f09fbea7fc615_earthsurface_10.pdf Our rubble (rise 1, run 1.45) averages 34.6 degrees, so it is right already (OWN).
- Gap: I found no measured rubble angle for these buttes themselves.

**How uneven are real tops?** Summit elevations. READ https://en.wikipedia.org/wiki/List_of_rock_formations_in_Monument_Valley
- The two Mittens and Merrick Butte: 1,882, 1,898, 1,892 m. **Three neighbours within 16 m.**
- Sixteen larger mesas and buttes there run from 1,774 to 2,051 m: a range of 277 m, standard deviation about 85 m (OWN sum), where the largest stand about 300 m over the floor. **Neighbours agree, regions differ.** That is the pattern to copy. (Part of it is ground and dip across a wide area.)

## 2. Why the first try looked like plain scaling (OWN, from the code, not run)
1. **A low front shows the level tops behind it.** Eye at 10 m, angle of a top seen from the hub:

| top, m | at 1,850 m | at 2,300 m | at 2,700 m | at 4,000 m |
|---|---|---|---|---|
| 322 (second bench) | 9.6 | 7.7 | 6.6 | 4.5 |
| 445 (main top) | 13.2 | 10.7 | 9.2 | 6.2 |
| 560 (one bed more) | 16.6 | 13.4 | 11.5 | 7.8 |

   A front lowered to 322 m gives 9.6 degrees, but any 445 m rock nearer than about 2,570 m still shows above it. So a low block must be **at least 720 m deep** along the sight line, or have a canyon behind it.
2. **The "crown".** All rock within 2,050 m of the hub gets 46 x 1.4 = 64 m extra, fading out by 2,750 m. That is one level horizon by design. The new high beds take the larger of the two (62 against 46), so near the hub they gain only 22 m, about 0.6 degrees.
3. **Lean too small.** `dip` is two waves of 9 and 7 m: at most 16 m either way.
4. **The spread counts the wrong thing.** 10th to 90th of all angles over 5 degrees mixes near walls, far walls and gaps. A perfectly level rim at 1,850 and 4,000 m already spans 13.2 to 6.2, 7 degrees. So 6.6 on the plain land is mostly distance.

## 3. Methods
- **Strata with hardness.** Height field, heights sorted into materials, each a hardness 0 to 1, worn by E / (1 - hardness); hardness 1 is the cap. Published values: 3 to 9 materials, for example 0.75, 0.95, 1.0; E 0.25 to 0.75; hardness should not fall going up. READ https://www.mdpi.com/2076-3417/9/11/2352/html Its cap sits at one maximum height, so **used alone it gives our fault again** (OWN).
- **One worker per mesa,** then shared erosion and levelling. READ https://github.com/TeoNikolov/PCG-Mesa-Landscape Take the first half: each block owns its top.
- **Drainage first** (Génevaux and others, SIGGRAPH 2013). Rivers are laid first and can be sketched by hand. Land is split into cells round river points; a crest is the highest of its three river points plus slope x distance, slope 0 to 0.25. READ in part https://www.cs.purdue.edu/homes/bbenes/papers/Genevaux13ToG.pdf It makes ridges, not flat tops: use it to place blocks between canyons, then stop the height at a bed (OWN).
- **Terraces with bent beds.** Houdini's Strata: strata size, amplitude, tilt, tilt variance, layers (five look real, seven or more for cliffs), and noise of 850 element size into the base height to bend them. READ https://www.sidefx.com/docs/houdini/heightfields_cop/strata.html Terracing alone changes the faces, not the skyline (OWN).
- **Uplift and river erosion** (Cordonnier and others 2016): erosion from drainage area and slope, driven by a painted uplift map. SUMMARY; the PDF would not download. Level hard and soft beds give the most complex, longest unsettled land (Forte and others 2016). SUMMARY https://repository.lsu.edu/geo_pubs/1266 Not for us now: canyons would move under the dam and roads (OWN).
- **Masks.** Houdini's canyon lesson shields the mesa from erosion by a mask. READ https://www.sidefx.com/docs/houdini/heightfields/painting.html Same idea as `hold` below.
- Not found: a game talk that says how mesa tops got different heights.

## 4. The test: is the skyline neither level nor random?
**I found no published measure for this, and no published value from a real place.** Fractal numbers exist for liked images (1.3 to 1.5, READ https://pmc.ncbi.nlm.nih.gov/articles/PMC4877522), but those were abstract patterns, not skylines. All targets below are OWN starting values.

From the hub, eye as in `rock.mjs`, one ray each 0.25 degrees, 1,000 to 6,000 m in 5 m steps. Keep for each ray the angle AND the distance and height of the point that makes the skyline. Leave out gaps (under 5 degrees).
1. **Level share:** the largest part of the rays whose skyline height falls in one 30 m band. Level land is near 100 %. Target: at most 45 %.
2. **Longest level run:** widest stretch of bearing where the angle stays within 0.5 degrees. Target: at most 15 degrees.
3. **Steps:** places where the angle changes by 1.5 degrees or more within 1 degree of bearing, gaps not counted. Target: 12 to 30 round the hub.
4. **Not random:** the part of the rays in flat pieces (within 0.3 degrees over at least 2 degrees of bearing). Target: at least 55 %. Noise fails this; plain land passes it but fails 1.
5. **Few levels:** at least 75 % of skyline heights, lean taken out, within 15 m of a bed top.

It must come out red on `land_plain14.bin`, and red on a copy with pure noise added to the tops. Repeat from the drive's end and the lookout, so it is not tuned to one spot.
**To get real values:** run the same five on public 10 m elevation data from two real viewpoints. That is the missing calibration.

## 5. Recipe (OWN; numbers are starting values)
1. **Test first** (section 4), on the plain land. If plain is not red on 1 and 2, my reading in section 2 is wrong: stop and look again.
2. **Hold mask, 0 to 1.** 1 = as in the plain land: dam (its 300 m and the 513 m width), lake arms to 380 m fading out at 620, the three raised passes, the lookout, gaps, pads, and 60 m each side of every road fading out by 200. Everything below is multiplied by (1 - hold). Seeds of the side canyons stay pinned.
3. **Remove the crown** outside the hold. This alone should break the common horizon.
4. **Blocks.** Scatter points about 700 m apart (500 to 1,000), move each up to 30 %, give every place to its nearest point. Bend the borders by 40 to 60 m of noise. Where a side canyon runs within 150 m of a border, use the canyon as the border. At 1,850 m a 500 m block fills about 15 degrees.
5. **One level per block, from the beds there are:**
   - 204 m (first bench): 10 %. Never where it could drain the lake (must hold 303).
   - 322 m (second bench): 25 %.
   - 445 m (main top): 40 %.
   - 560 m (one bed more: 25 m slope, 90 m cliff): 25 %. The file at step 0.01 holds 615.
   Deal these **by bearing as seen from the hub**, not by free noise: no more than two blocks in a row on one level; every low block 720 m deep or backed by a canyon; put 560 m blocks at the front, or behind a low one within 3,200 m, where they show above it.
6. **Wear each bed back on its own.** For each upper bed: distance = the smaller of (distance behind the wall's foot less that bed's set-back) and (distance to the nearest block without that bed). Height added = the bed's rise over 12 to 17 m of run. So an inner edge is a cliff with a bench, like the outer wall. At its foot, rubble 20 to 35 % of the step's height at 34 degrees. Never blend two levels with a smooth ramp.
7. **Lean the beds 1 degree** in one direction, low side away from the lake: about 35 m at 2 km either way, on top of today's waves. `desert.js` colours the beds by the same sum, so both must change together, or the colour bands will cross the ledges.
8. **Single buttes** in front of low blocks: 4 to 6, tops on a bed level within 5 m, never a height of their own.
9. **Then the existing order:** rain, the places' own ground, roads. Compare with the plain land: inside the hold no height may differ by over 0.5 m. Rain can cross the edge of the hold, so put held heights back after it.
10. **Check:** the five numbers, the lake at 303, dam profile, shadow on solar farm and tower at noon, tiles at most 10 % up (new inner cliffs want fine tiles; if over, use larger blocks, not softer edges). Then a picture from the hub: the eye decides.

**Order if time is short:** 3, then 5 with bearings, then 7. Step 6 is what stops it looking like stacked boxes.

## 6. Weak points
- Section 2 is arithmetic on code, not a run. The script files may be newer than the land that gave 6.4.
- The five targets are mine. No real skyline has been put through them.
- Holding dam, lake and roads still may keep a large part of the ring at the plain height. **Measure how many degrees of skyline the hold covers first;** if over a third, fade its height part (not its walls) sooner.
- 560 m blocks cast longer shadows and may crowd the hub: 16.6 degrees at the front against 13.2.
