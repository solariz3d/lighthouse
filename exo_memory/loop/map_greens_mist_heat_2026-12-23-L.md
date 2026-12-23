# Map: the greenery that jumps, the mist and the heat (librarian, L, 2026-12-23 02:0x)

**HIS, 01:58:** "also noticed a bug in a clip i noticed of the hub, the shubry , the greenery, it needs to render in at a further distance fully by a solid amount to avoid pesky pop in with it, also i had the idea, i want water effects, like watering some of the plants or like a general air mist too to cool down the air above the hub like how they do in china. you know what I mean? It could be a cool effect during the day hot hours, even simulate the shimmer of heat during the day in some areas that would make sense extra effect"

## READ FIRST
1. His words above. 2. T-180 `app/home/world/hub/garden_leaf.js:97-116`, `hub/garden.js:27`, `hub/garden_wild.js:8-10, 20`. 3. `handback/p-d760-garden-B_2026-12-22.md` and `p-d760-sun2-B_2026-12-22.md` on `origin/b-d760-rec` (leaf counts). 4. The world's own moving water and air: `areas/nuclear/steam.js`, `areas/dam/index.js:146-172`, `themes/smoke.js` (his "SUBTLE" on spray).

## A. The jump (a bug: right after D760 lands, beside the cost sheet)
**Read, not yet seen on a screen:** the hub's own green swaps in one frame at 55 m plus the group's radius (`garden.js:27` FAR). All leaves become one in four at 1.8 times the size, vines one in three at 1.6, and their shadow goes. There is no fade. The desert's shrubs change at 175 m and do fade, over 22 m. The build on main has no garden, so his clip is of D760's look.

**Must do**
- A1 First the test that shows it: one group, one camera just inside and just outside the switch, two pictures. The green's share of pixels, its brightness and its shadow jump now; after the fix they do not.
- A2 Every leaf drawn to at least 160 m, about three times today's.
- A3 No switch at all past that. The leaves are already in shuffled order, so any first part is a fair sample: draw fewer little by little as the distance grows, and let those left grow a little to match.
- A4 The same look at the other plain swaps in green: the grandstand's tufts at 45 m (areas/grandstand/index.js:27), the farms' trees and the tower's tufts at 170 m (areas/solartower/block.js:50; the chair caught these two swapped here), and the desert shrubs' 22 m fade.
- A5 Cost: 14 cars, 481,038 triangles whole against 151,039 thinned. Time it on the bench, before and after.

**Standard way:** Pixar's "stochastic simplification" (Cook and others, 2007): take a random part away and enlarge the rest; on The Good Dinosaur the share followed the distance smoothly. From a search's summary; the paper itself would not open for the helper.

## B. Mist and watering (after the cost sheet, so its cost is known)
**The real thing:** in Yuncheng, Shanxi, high-pressure nozzles on apartment roofs; "thick clouds of mist drifting down from rooftops"; on near 38 °C; "people and roads stay dry". The cooling, 5 to 8 °C, is Chinese media's figure, checked by nobody independent. https://www.businesstoday.in/latest/trends/story/chinas-viral-rooftop-mist-is-cooling-entire-neighbourhood-heres-the-science-behind-it-540584-2026-07-02 · https://www.slashgear.com/2212132/china-rooftop-rain-mist-system-extreme-heat/

**Must do**
- B1 A line of nozzles one can see, on the roof's upper ring; the mist drifts down and is gone before the floor. By the user's clock, 11:00 to 17:00, all year (in winter the sun would never be "hot").
- B2 It takes the sun and the shade: bright with the light behind it, the shafts show in it. Nothing flat or grey over a car: the chosen car is never seen through thick mist from the hub's own camera.
- B3 Watering is a separate thing: some beds, a few minutes at a time, early and late in the day. Leaves and soil go dark and wet, then dry.
- B4 Within the time the sheet leaves for it on L's card; off in one setting; still under reduced motion.

## C. Heat shimmer (after the cost sheet)
**Must do**
- C1 Only far off, low over hot ground, in the same hours: the roads, the runway, the rows of panels, the open sand. Never on a car in the room, never at night, never where the mist falls.
- C2 It bends what is behind the hot air, never what stands in front (the picture's own depth tells).
- C3 One pass with the finish that is there already, not a second drawing of the world.

**Standard way:** the picture read a hair to the side by moving noise, held in place by a mask and by depth. From search summaries (forum posts, no first-hand page read).

## Falsifiers
- A: "Wrong if: in a slow flight out from the hub, played at his speed, he can point at the moment the plants change."
- B and C: "Wrong if: he notices the effect before the place, or a car looks worse with it on."
