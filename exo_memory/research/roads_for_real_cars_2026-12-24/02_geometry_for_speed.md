# How road engineers set a road's geometry for a chosen speed: the rules and their numbers (2026-12-24)

Part 2 of the roads-for-real-cars research. It does not repeat `research/land_shaped_for_roads_2026-12-23.md` (cut and fill, hairpins, walls, tunnels, carving a height field).

Marks:
- READ = I got the document itself, turned it to text and saw the passage.
- SUMMARY = a search result, or a page read only through a page summariser.
- OWN = my reasoning or arithmetic. Every metric conversion of a US table is OWN arithmetic on a READ figure.
Letters in [ ] are the sources at the end. US figures are given metric first, original in brackets.
Several tables came out of the text conversion with columns shifted. Where I had to re-seat a column I say so.

## The short of it
1. **A design speed is a comfort speed, not a grip speed.** A curve built to the least radius for its design speed asks about 0.10 to 0.32 g of the tyres. A road car on dry asphalt holds about 0.8 to 0.9 g. So a keen driver can carry about 1.7 times the design speed on a slow road and about 2.2 times on a fast one before sliding. (OWN, from READ figures; section 2)
2. **Ordinary drivers already overdrive curves.** Measured: on a curve whose comfortable speed is 64 km/h (40 mph), drivers arriving at 97 km/h (60 mph) take it at 80 km/h (50 mph). (READ [H])
3. **Crests built to the book never make a car go light.** At design speed the car loses about 2 to 3 % of its weight. A crest that lifts a road car needs a K of 1 to 3 m per percent, far under any standard. But a crest built for 64 km/h is nearly a take-off ramp at 400 km/h. (OWN; section 4)
4. **The best single rule for a fun two-lane road is British:** make each stretch either nearly straight or a clear bend, and avoid the long vague curve between. (READ [E]; section 3)
5. **What every manual forbids is surprise:** a sharp curve after a long straight, a curve starting just over a crest, a dip hidden on a straight, two same-way curves with a short straight between. (READ [A][B][E][F])

## 1. Design speed

**What it is.** "The speed variable used in determining geometric dimensions" of a project, "the highest speed at which vehicles are reasonably expected to operate" there (READ [A] ch. 1103). The designer picks it first; radius, banking, sight distance, crest and sag lengths and grade all follow from it.

**How it is picked.** By the road's class, its traffic and its terrain. Terrain classes (READ [A] ch. 1103):
- Level: few or no obstacles to an unrestricted alignment.
- Rolling: hills and foothills, slopes rise and fall gently, some steep slopes restrict the line.
- Mountainous: rugged foothills, steep divides, ranges.
A road in a valley or pass inside mountains is usually classed level or rolling.

**Rural collectors and local roads** (the national figures, as quoted by READ [A] exhibit 1103-4), km/h (mph), by daily traffic:

| terrain | collector, under 400 a day | collector, 400 to 2,000 | collector, over 2,000 | local, under 250 | local, 251 to 400 | local, over 400 |
|---|---|---|---|---|---|---|
| level | 64 (40) | 80 (50) | 97 (60) | 48 (30) | 64 (40) | 80 (50) |
| rolling | 48 (30) | 64 (40) | 80 (50) | 32 to 48 (20 to 30) | 48 (30) | 64 (40) |
| mountainous | 32 (20) | 48 (30) | 64 (40) | 32 (20) | 32 (20) | 48 (30) |

Rural arterials (the main two-lane highways): 72 to 113 km/h (45 to 70 mph) (READ [A] exhibit 1103-3; that table's columns were scrambled in my copy, so take the range, not the cells).

**Park roads and rural parkways** (READ [F] table 1, preferred / least, mph; km/h is 1.61 times):

| daily traffic | flat | rolling | mountain |
|---|---|---|---|
| under 200 | 40 / 30 | 35 / 25 | 30 / 20 |
| 200 to 400 | 50 / 40 | 40 / 30 | 30 / 20 |
| 400 to 1,000 | 50 / 40 | 40 / 30 | 35 / 25 |
| 1,000 to 4,000 | 55 / 45 | 45 / 35 | 40 / 30 |
| 4,000 to 8,000 | 60 / 50 | 50 / 40 | 40 / 30 |
| connector and special roads, under 400 | 30 / 15 | 30 / 15 | 30 / 15 |

So a mountain park road is designed for 32 to 64 km/h (20 to 40 mph), a flat one for 64 to 97 km/h.
- Posted limit on a park road: 72 km/h (45 mph) at most. Design speed may be up to 16 km/h (10 mph) over the posted speed (READ [F]).
- A drop in design speed along a road must not come abruptly; spread it over distance (READ [F]). The state rule: successive curves should differ by no more than 16 km/h (10 mph) of design speed (READ [B] 203.3).

**The British way is different and useful for a generated world.** Design speed is worked out from the road's own bendiness (READ [E] section 2):
- Bendiness B = total change of direction in degrees, divided by length in km. A 3 km road turning 180 degrees in all has B = 60.
- For a two-lane road: constraint Ac = 12 - VISI/60 + 2B/45, where VISI is the harmonic mean sight distance in metres (700 for a long straight road, 300 for a new road with frequent overtaking stretches, 100 to 200 for an old road with sharp bends).
- Ac and a width-and-junctions figure are read off a chart to give one of the bands 120, 100, 85, 70, 60, 50 km/h. (The chart is a picture; I could not read values off it.)
So bends per kilometre and how far one can see set the speed drivers will really choose. Both can be measured on a generated network. (last sentence OWN)

## 2. Horizontal curves

**The formula** (READ [A] exhibit 1250-2, [B] 202.1):
- e + f = V^2 / (127 R), with V in km/h and R in metres. (US form: V^2 / (15 R), mph and feet.)
- e = banking (superelevation) as a fraction; f = side friction factor, the share of the car's weight the tyres must hold sideways.
- Least radius: R = V^2 / (127 (e max + f max)).

**Side friction used for design** (READ [A] exhibit 1250-3; the same values in SUMMARY [I] and READ [H]):

| design speed km/h (mph) | 24 (15) | 32 (20) | 40 (25) | 48 (30) | 56 (35) | 64 (40) | 72 (45) | 80 (50) | 89 (55) | 97 (60) | 105 (65) | 113 (70) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| f | 0.32 | 0.27 | 0.23 | 0.20 | 0.18 | 0.16 | 0.15 | 0.14 | 0.13 | 0.12 | 0.11 | 0.10 |

These are comfort limits: the sideways pull at which drivers start to feel pushed (READ [H]). They fall with speed because drivers accept less at speed.

**Least radius by design speed and greatest banking**, metres (feet):

| design speed km/h (mph) | banking 4 % | 6 % | 8 % | 10 % |
|---|---|---|---|---|
| 24 (15) | 13 (42) | 12 (40) | 12 (40) | 12 (40) |
| 32 (20) | 26 (86) | 26 (85) | 24 (80) | 23 (75) |
| 40 (25) | 47 (154) | 44 (145) | 41 (135) | 40 (130) |
| 48 (30) | 76 (250) | 72 (235) | 66 (215) | 62 (205) |
| 56 (35) | 113 (371) | 105 (345) | 96 (315) | 90 (295) |
| 64 (40) | 163 (533) | 149 (490) | 137 (450) | 126 (415) |
| 72 (45) | 217 (711) | 197 (645) | 180 (590) | 166 (545) |
| 80 (50) | 282 (926) | 256 (840) | 232 (760) | 213 (700) |
| 89 (55) | 362 (1,186) | 325 (1,065) | 294 (965) | 268 (880) |
| 97 (60) | 457 (1,500) | 408 (1,340) | 367 (1,205) | 334 (1,095) |
| 105 (65) | | 507 (1,665) | 454 (1,490) | 410 (1,345) |
| 113 (70) | | 625 (2,050) | 555 (1,820) | 500 (1,640) |

6, 8, 10 %: READ [A] exhibits 1250-4 to 1250-6. 4 %: OWN, from the formula with the friction row above.

**Where sources differ.**
- The 1984 park standard gives larger radii at low speed, because it used older, lower friction (0.17 at 32 km/h against 0.27 now). At 8 % banking: 33 m (107 ft) at 32 km/h, 51 m (166 ft) at 40, 77 m (252 ft) at 48, 143 m (468 ft) at 64, 368 m (1,206 ft) at 97 (READ [F] table 5).
- Britain asks much more. Its "desirable least" radius is set by V^2/R = 14.14 with 5 % banking: 180 m at 50 km/h, 255 at 60, 360 at 70, 510 at 85, 720 at 100. One step below (7 % banking, V^2/R = 20): 127, 180, 255, 360, 510 m. Two steps below (V^2/R = 28.28): 90, 127, 180, 255, 360 m (READ [E] table 2.10; I re-seated two shifted rows by their V^2/R keys).
- OWN: at Britain's desirable least the tyres hold only about 0.06 g and the banking the rest. At the US least they hold 0.12 to 0.27 g. British main roads feel easier at the same number on the sign.

**Which greatest banking.**
- 10 % wanted on open highways; 8 % allowed; 6 % with reasons in towns and mountains. Where snow and ice lie, 6 % or less, since slow or stopped cars slide down the banking (READ [A] 1250.03).
- 12 % for two-lane highways and ramps; 10 % for freeways; 8 % where snow and ice prevail (usually over 900 m (3,000 ft)); 6 % for urban roads of 56 to 72 km/h; 4 % for urban roads under 56 km/h. More than 12 % is "beyond practical limits" (READ [B] 202.2).
- Britain: 7 % at most on rural roads, 5 % in towns. Banking needed: S % = V^2 / (2.828 R) (READ [E] 4.2 to 4.4).
- Park roads: up to 12 % where there is no snow and no development; 6 % suggested where people drive slowly; under 32 km/h design speed banking "may not be warranted" (READ [F]).
- A desert world has no ice, so 8 to 10 % is the honest choice on the open road. (OWN)

**When a curve needs no banking at all.** Keep the normal 2 % crown when the radius is at least (READ [A] exhibit 1250-1): 288 m (945 ft) at 24 km/h; 512 m (1,680 ft) at 32; 741 m (2,430 ft) at 40; 1,013 m (3,325 ft) at 48; 1,690 m (5,545 ft) at 64; 2,534 m (8,315 ft) at 80; 3,559 m (11,675 ft) at 97. Britain: the outward-sloping half may stay while V^2/R is under 5, that is R over 520 m at 50 km/h, 1,020 at 70, 2,040 at 100 (READ [E]).

**Running the banking in and out.**
- "Runoff" is the length over which the outer lane turns from flat to full banking. "Crown runoff" or "tangent runout" comes before it: the outer lane turns from its normal 2 % fall to flat (READ [B] fig. 202.5B).
- Rule: the outer edge may rise against the centre line no faster than about 1 in 200 at 80 km/h and over, 1 in 175 at 64, 1 in 150 at 48, 1 in 125 at 32 (SUMMARY [I], [J], same table in both).
- Runoff lengths for a two-lane road turned about its centre line, 3.66 m (12 ft) lanes, metres (feet) (READ [A] exhibit 1250-8):

| banking | at 40 km/h (25 mph) | at 64 (40) | at 97 (60) |
|---|---|---|---|
| 4 % | 21 (70) | 26 (85) | 32 (105) |
| 6 % | 32 (105) | 38 (125) | 49 (160) |
| 8 % | 41 (135) | 50 (165) | 66 (215) |
| 10 % | 52 (170) | 62 (205) | 81 (265) |

- Runout before it = runoff x (crown / full banking). With 2 % crown and 8 % banking that is a quarter of the runoff (SUMMARY [I]).
- Where it goes when there is no spiral: two thirds on the straight, one third in the curve (READ [B] 202.5); 70 % on the straight, with 50 to 80 % allowed (SUMMARY [I]); 0.7 to 0.9 (SUMMARY [J]); Britain a half to two thirds on the straight (READ [E] 4.9). So the car is already at two thirds of full banking where the curve begins.
- Tight mountain two-lane roads that cannot fit this: the cross fall may change by at most 6 % per 30 m (100 ft) (READ [B] 202.5(3)).
- Britain: the edge should not differ in grade from the pivot line by more than 1 %, and the road should keep at least 0.5 % lengthways fall wherever banking is being turned, or water stands (READ [E] 4.6 to 4.8).
- Banking plus grade can make a hump or dip in the road's edge. Plot the edge profiles and smooth them (READ [A] 1250.06, [B] 202.5).
- On a desert road with long level straights before curves, turn the banking about the inside edge, not the centre: the outer edge rises more and the curve shows itself better (READ [B] 202.4).

**How far inside the tyre's limit a design speed is.**
- Design friction: 0.10 to 0.32 (table above).
- New tyres on wet concrete, measured: about 0.5 at 32 km/h (20 mph) down to about 0.35 at 97 km/h (60 mph) (READ [B] 202.2, quoting the national policy book).
- Road cars on dry asphalt, magazine skid-pad tests: about 0.84 to 0.93 g for family saloons, 0.95 to 1.0 g for sports saloons and sports cars, near 1.2 g on track-day tyres (SUMMARY, search results of published tests; no primary source read).
- What ordinary drivers really do: comfortable friction is 0.30 down to 0.10 for 40 to 113 km/h. But on a curve of 152 m (500 ft) radius with 6 % banking, comfortable at about 64 km/h, the 85th-percentile driver takes 80 km/h if arriving at 97, 71 km/h if arriving at 80, 63 km/h if arriving at 64. "They accept a level of lateral acceleration that exceeds the comfort limit." Crash rate climbs fast once the friction asked passes about 0.20. The yellow advisory-speed sign's old test (16 degrees on a ball-bank gauge) equals friction 0.26 (READ [H]).
- OWN: speed at which the tyres let go on a curve of least radius = design speed x square root of ((e + mu) / ((e + f)(1 - e x mu))). With 8 % banking:

| design speed km/h (mph) | least radius m | ordinary keen driver (0.27 friction) | very brisk (0.37) | road car limit, dry (0.85) | limit, wet (0.5 to 0.35) |
|---|---|---|---|---|---|
| 32 (20) | 24 | 33 km/h | 37 | 55 | 43 |
| 40 (25) | 41 | 43 | 48 | 72 | 56 |
| 48 (30) | 66 | 54 | 61 | 91 | 68 |
| 64 (40) | 137 | 78 | 89 | 132 | 95 |
| 80 (50) | 232 | 102 | 115 | 171 | 118 |
| 97 (60) | 367 | 128 | 145 | 216 | 143 |

- So: dry limit is about 1.7 x design speed on a 32 km/h road and 2.2 x on a 97 km/h road. In the wet 1.3 to 1.5 x.
- A curve that must really slow a road car to 60 km/h at its limit has a radius of about 30 m, not the 110 m a 60 km/h design speed would give. (OWN)
- A race car with wings holding 3 g would take the 367 m curve at about 400 km/h. The road's curves will not slow it; its sight lines and crests will. (OWN)

## 3. Transition curves, and curves that follow one another

**The spiral (clothoid).** Curvature grows evenly from zero on the straight to 1/R at the arc.
- Without one, the sideways pull would have to appear in an instant where the straight meets the arc. A driver cannot turn the wheel in no time, so the car makes its own spiral inside its lane, drifting out then in. The wider the lane and the bigger the radius, the less it matters. (OWN; the park standard says spirals give "a natural, easy-to-follow driving path", READ [F])
- One state no longer uses spirals on new roads at all; old ones "may remain" (READ [A] 1210.02(2)). It relies on wide lanes, large radii and the runoff on the straight.
- Another uses them when the lane is under 3.66 m (12 ft), the posted speed is over 72 km/h (45 mph) and banking is over 8 %. Length = the banking runoff length, so the banking grows exactly as the curvature does and is full where the arc begins (READ [B] 203.8).
- Britain requires them on every curve tighter than V^2/R = 5 (under 520 m at 50 km/h, 720 at 60, 1,020 at 70, 1,440 at 85, 2,040 at 100). Length L = V^3 / (46.7 q R) metres, V in km/h, with q, the growth of sideways acceleration, at most 0.3 m/s3 wanted and 0.6 allowed. L need not be longer than the square root of 24R (READ [E] 4.13 to 4.15; my copy lost the root sign, the standard's cap is root(24R)).
  - OWN examples at q = 0.3: 85 km/h on R 510 m gives 86 m. 60 km/h on R 255 m gives 60 m. 50 km/h on R 127 m gives 70 m, capped at root(24 x 127) = 55 m.
  - OWN: a spiral of length L moves the arc inward by L^2 / (24R). The root(24R) cap is the length that moves it exactly 1 m.
- US national formula: L = 3.15 V^3 / (R C) feet, V in mph, C from 1 to 3 ft/s3; or the distance travelled in 2 seconds at design speed (SUMMARY, search result quoting a course page and a state example; not read).
- Park roads: spirals "may be used"; many historic parkways used them (READ [F]; SUMMARY for the historic use).
- For a builder: a road without spirals looks kinked from the driver's seat where a long straight meets an arc, and a car on rails (an AI line, a fast race car) gets a step in sideways force there. Spirals cost nothing in a generated mesh. Use them on every curve under about 500 m. (OWN)

**Rules for curves in a row.**

| thing | rule | source |
|---|---|---|
| Sharp curve after a long straight | "Using gentle curves at the end of long tangents." "Sharp horizontal curves should not follow long tangents because some drivers tend to develop higher speeds on the tangent and could over drive the curve." Nor after a steep downgrade, nor after a long run of flat curves. | READ [A] 1210.02, [B] 203.3, [F] |
| Step-down | Between open-country big radii and tight radii, put a zone of middling curves. Design speed of successive curves within 16 km/h (10 mph). | READ [A], [B] |
| Curve must be seen | "Making horizontal curves visible to approaching traffic." Not hidden behind a crest. | READ [A], [B] 203.3 |
| Least radius | Avoid the least radius and short curves unless forced. | READ [A], [B], [F] |
| Compound curve (two radii, same way, touching) | Avoid: the driver settles to the first and overdrives a tighter second. If used, shorter radius at least two thirds of the longer; total arc at least 152 m (500 ft). On one-way roads the larger radius should come after the smaller. | READ [A] 1210.02, [B] 203.5 |
| the same, park roads | ratio up to 2 to 1 at low speed, 1.5 to 1 over 80 km/h | READ [F] |
| Reverse curves (S-bend) | A straight between, long enough to run the first banking out and the second in. If that will not fit, stretch both runoffs until they meet: one continuous roll through flat, with no crowned stretch. | READ [A] 1250.06 |
| the same | 122 m (400 ft) of straight "when feasible"; in tight country the 6 % per 30 m roll rate governs | READ [B] 203.6 |
| OWN arithmetic on that | at 6 % per 30 m, going from 8 % one way to 8 % the other takes 80 m. From the runoff table: 2 x 41 = 82 m at 40 km/h, 2 x 50 = 100 m at 64 km/h, 2 x 66 = 132 m at 97 km/h. | OWN |
| Broken-back (two same-way curves, short straight between) | "unsightly and undesirable"; use one bigger curve instead. If kept apart, straight of at least 15 x design speed in mph, in feet: 183 m at 64 km/h. | READ [A], [B] 203.7, [F]; SUMMARY [J] for the 15 V |
| Shortest curve | Small turns look like a kink. Curve at least 152 m (500 ft) long; 244 m (800 ft) when the turn is under 10 degrees. On two-lane roads no curve longer than 0.8 km (half a mile). | READ [A] 1210.02(3), [B] 203.4 |
| Angle with no curve at all | allowed up to: 2 deg 17 min at 40 km/h, 1 deg 55 at 48, 1 deg 26 at 64, 1 deg 09 at 80, 0 deg 57 at 97, 0 deg 49 at 113. (Caltrans: over 30 minutes always needs a curve.) | READ [A] exhibit 1210-1 (column re-seated), [B] 203.4 |

That last row is the test for a road drawn as a polyline: neighbouring segments must differ by under about 1 degree or the joint reads as a kink. (OWN)

**The British two-lane rule** (READ [E] section 9). On a two-lane road, radius decides whether people try to overtake:
- Band A, V^2/R under 1.25: straight or nearly so (R over 2,040 m at 50 km/h, 2,880 at 60, 4,080 at 70, 5,760 at 85, 8,160 at 100). Overtaking both ways.
- Band C, V^2/R from 3.53 to 10: "should not be used". Long middling curves stop overtaking for one direction without clearly saying so.
- Band D, V^2/R from 10 to 20: the clear bend, for stretches where nobody should overtake. Aim for the middle, V^2/R = 14: 180 m at 50 km/h, 255 at 60, 360 at 70, 510 at 85, 720 at 100.
- At least 30 % of a new two-lane road should be overtaking stretch, and no stretch without overtaking longer than 3 km.
- Crests the same way: either so long that one sees the full overtaking distance, or one step under the desirable K so the crest is clearly a no-overtaking place. In between is "counter productive".

## 4. Vertical curves, grades, and fitting profile to plan

**K.** Vertical curves are parabolas. K = curve length / grade change in percent. Length L = K x A. A parabola of K metres per percent has a radius of 100 x K metres. (formula READ [A], [E], [F]; radius OWN)

**Stopping sight distance and K by design speed** (READ [A] exhibit 1260-1, grades under 3 %; metric is OWN: feet x 0.3048):

| design speed km/h (mph) | stopping sight distance m (ft) | crest K, m per % (ft) | sag K, m per % (ft) |
|---|---|---|---|
| 40 (25) | 47 (155) | 3.7 (12) | 7.9 (26) |
| 48 (30) | 61 (200) | 5.8 (19) | 11.3 (37) |
| 56 (35) | 76 (250) | 8.8 (29) | 14.9 (49) |
| 64 (40) | 93 (305) | 13.4 (44) | 19.5 (64) |
| 72 (45) | 110 (360) | 18.6 (61) | 24.1 (79) |
| 80 (50) | 130 (425) | 25.6 (84) | 29.3 (96) |
| 89 (55) | 151 (495) | 34.7 (114) | 35.1 (115) |
| 97 (60) | 174 (570) | 46.0 (151) | 41.5 (136) |
| 105 (65) | 197 (645) | 58.8 (193) | 47.9 (157) |
| 113 (70) | 223 (730) | 75.3 (247) | 55.2 (181) |

- Basis: 2.5 seconds to react, then braking at 3.4 m/s2 (11.2 ft/s2), about 0.35 g. "Very conservatively calculated" (READ [A] 1260.03).
- Eye 1.07 m (3.5 ft) high; object 0.61 m (2.0 ft) high (READ [A]). California and the 1984 park standard use a lower object, about 0.15 m (6 in) (READ [F]; READ [B], where the fraction sign was lost in my copy). A lower object needs a longer crest: the park standard's crest K at 64 km/h is 18 to 24 m (60 to 80 ft) against 13.4 m now; at 97 km/h 58 to 94 m (190 to 310 ft) against 46 (READ [F] table 4).
- Britain: eye 1.05 m, object 0.26 m to 2.0 m. Stopping distance 70 m at 50 km/h, 90 at 60, 120 at 70, 160 at 85, 215 at 100, 295 at 120. Crest K desirable 10, 17, 30, 55, 100, 182; one step below 6.5, 10, 17, 30, 55, 100. Sag K 9, 13, 20, 20, 26, 37 (READ [E] table 2.10, two rows re-seated).
- Downhill needs more: at 97 km/h, 182 m on a 3 % downgrade, 194 m on 6 %, 209 m on 9 % (READ [A]). Or add 20 % on sustained downgrades over 3 % and longer than 1.6 km (READ [B] 201.3).
- Sag curves are set by headlights at night: lamp 0.61 m (2 ft) high, beam spreading 1 degree upward. By day a sag hides nothing. Grade changes under 1.75 % need no check (READ [A] 1260.03(3), [F]).
- Sag comfort floor: L = A V^2 / 46.5 in feet and mph, which is 0.3 m/s2 of extra downward push (READ [A] exhibit 1220-1; the acceleration is OWN).
- Shortest vertical curve: 3 x design speed in mph, in feet (37 m at 64 km/h), and for looks two to three times the sight-distance length is wanted (READ [A] 1220.02; READ [F] same 3 V). California: 10 x design speed (122 m at 64 km/h) when the grade change is 2 % or more and speed 64 km/h or more; otherwise 61 m (200 ft). No curve needed for a change of 0.5 % or less (READ [B] 204.4).

**What a crest feels like** (all OWN). Loss of weight over a crest = v^2 / (100 K g).

| crest | at 64 km/h | at 97 km/h | at 130 km/h | at 300 km/h | at 400 km/h |
|---|---|---|---|---|---|
| K 13.4 (the 64 km/h standard) | 2 % lighter | 6 % | 10 % | 53 % | 94 % |
| K 46 (the 97 km/h standard) | under 1 % | 2 % | 3 % | 15 % | 27 % |
| K 3 | 11 % | 25 % | 44 % | airborne | airborne |
| K 1.5 | 21 % | 49 % | 89 % | airborne | airborne |

- A crest to the book is never felt. The "car goes light" feeling in a road car needs K of about 1 to 3 m per percent. That is a hump-backed bridge or an old farm road, and it hides the road beyond: at K 1.5 a driver sees about 30 m ahead over the crest, which is a safe speed of about 30 km/h. A fun crest needs open sight beyond it or it is a trap.
- Wings do not save a race car over a crest: grip falls with the weight on the tyres just where the road also disappears from view. Any road the fast cars use needs crests of K 50 or more, or a posted reason to lift.
- Sags press the car down by the same sum. At K 8 and 130 km/h it is 0.17 g more weight; at 300 km/h it is 0.9 g, enough to ground a low car.

**Greatest grades.**

| road | level | rolling | mountainous | source |
|---|---|---|---|---|
| rural highway, 40 km/h (25 mph) design | 5 % | 8 % | 10 % | READ [A] exhibit 1220-2 |
| rural highway, 64 km/h (40) | 5 | 6 | 8 | READ [A] |
| rural highway, 80 km/h (50) | 4 | 5 | 7 | READ [A] |
| rural highway, 97 km/h (60) | 3 | 4 | 6 | READ [A] |
| rural highway, any speed (California) | 4 | 5 | 7 | READ [B] table 204.3 |
| British two-lane road | 6 wanted, 8 allowed | | | READ [E] table 5.1 |
| park road, 32 km/h (20) | 8 | 11 | 16 | READ [F] table 3 |
| park road, 64 km/h (40) | 7 | 9 | 12 | READ [F] |
| park road, 97 km/h (60) | 4 | 5 | 6 | READ [F] |
| rural local road, low speed, rolling | | 11 to 12 | | SUMMARY [J] |

- "Maximum design grade should be used very infrequently." Under 152 m (500 ft) long, or one-way downhill, 1 % steeper is allowed; low-volume roads 2 % steeper (READ [F]).
- Cars "can readily negotiate grades as steep as 5 % without appreciable loss of operating speed" (READ [A] 1220.02(6)). In the 1920s 6 % was the limit because cars had to drop to second gear at 7 % (READ [G]).
- Least grade for drainage: 0.3 %, or 0.5 % in snow country and on kerbed roads. Flat is fine where the crown drains the road, but never inside a banking transition (READ [A], [B], [E], [F]).
- At a junction on a steep road, flatten the main road; the side road arrives at 6 % or less, about 1 % at the stop (READ [F]).

**Length of grade.** The limit is a loaded lorry losing 16 km/h (10 mph).
- A worked example in the manual: on 4 % a lorry entering at 97 km/h is down to 80 km/h after 366 m (1,200 ft) and to 56 km/h after 1,220 m (4,000 ft) (READ [A] exhibit 1270-3). The full chart is a picture I could not read.
- Britain: consider a climbing lane on grades over 2 % (READ [E] 5.1).
- California: look at a climbing lane on any sustained climb over 2 % that rises more than 76 m (250 ft) (READ [B] 204.5).
- Park roads: on a long climb put the steepest part at the bottom and ease it near the top, or break it with short easier lengths (READ [F]).
- Flatten the grade near the top of a long steep climb with a long vertical curve (READ [A] 1220.02).

**Fitting profile to plan: the coordination rules** (READ [A] 1220.03 and its figures, [B] 204.6, [F]).
1. Do not design the two apart. Plot the horizontal curves on the profile.
2. Balance them. "Using steep grades to achieve long tangents and flat curves or excessive curvature to achieve flat grades are both poor designs."
3. Put vertical curves on top of horizontal curves. A crest inside a bend, or a sag inside a bend, looks right and hides nothing.
4. The horizontal curve should begin before the crest and be longer than the vertical curve at both ends, so the driver sees the road turning before losing sight of it. Never begin or end a horizontal curve at or near the top of a crest.
5. No sharp horizontal curve at or near the bottom of a marked sag: the road ahead is foreshortened, speeds are highest there, and at night it is worst.
6. No "hidden dip" and no "roller coaster": on a straight, a run of humps or a dip hides cars and looks bad. Cure it with more cut and fill, or by adding some horizontal curve to the vertical one.
7. No dip in an otherwise long even grade.
8. No broken-back profile: two crests or two sags with a short even grade between, worst in sags.
9. No reversal of curve on a crest with a short straight: the second curve is hidden, the straight is too short for the banking, and the flat spot of the banking falls on the flat of the crest and holds water.
10. A horizontal curve that begins behind a crest while its far end shows beyond gives a "disjointed" picture.
11. On long open curves keep an even grade; a rolling profile through one looks poor.
12. Where a crest and a curve sit together in hills, the curve's design speed should be at least that of the crest, and no more than 16 km/h under the speed cars arrive at.
13. Keep the flat of a vertical curve away from the flat of a banking transition (water).
14. Two-lane roads still need passing stretches, and that need can outrank rules 3 and 4.
15. Line the road up on what is worth seeing: "rivers, rock formations, parks, and outstanding buildings."

## 5. Cross-section

**Lanes.**
- State highways: 3.35 to 3.66 m (11 to 12 ft) at 64 km/h and over; 3.05 to 3.66 m (10 to 12 ft) at 56 km/h and under. 3.66 m gives room between large vehicles on two-lane rural roads; the safety difference between 3.35 and 3.66 "can be negligible" (READ [A] exhibit 1231-1; column re-seated).
- Britain's standard two-lane road: 7.3 m carriageway, so 3.65 m lanes; a wide single is 10 m (READ [E] table 2.3).
- Park roads, by daily traffic (READ [F] table 10; column re-seated):

| daily traffic | lane m (ft) | shoulder each side m (ft) | surface |
|---|---|---|---|
| under 50 | 2.4 (8) | 0.3 (1) | dirt, gravel or paved |
| 50 to 200 | 2.7 (9) | 0.3 (1) | dirt, gravel or paved |
| 200 to 400 | 2.7 (9) | 0.6 (2) | gravel or paved |
| 400 to 1,000 | 3.0 (10) | 0.9 (3) | paved |
| 1,000 to 4,000 | 3.4 (11) | 0.9 (3) | paved |
| 4,000 to 8,000 | 3.4 (11) | 1.2 (4) | paved |
| over 8,000, four lanes | 3.7 (12) | 2.4 (8) | paved |

- Recreation areas with caravans and boat trailers: two 3.66 m lanes plus 1.2 m shoulders. One more foot of lane where coaches run (READ [F]).
- The Natchez Trace Parkway is 6.7 m (22 ft) wide for both lanes (SUMMARY, park service page).

**Shoulders.**
- State highways: 1.2 to 3.0 m (4 to 10 ft) at 80 km/h and over; 1.2 to 2.4 m at 64 to 72 km/h; 0.6 to 2.4 m at 56 km/h and under. To stop clear of the lane needs 2.4 to 3.7 m. Over 3 m invites use as a lane (READ [A] ch. 1239; column re-seated).
- Park roads keep them narrow on purpose: wide shoulders "may be environmentally and aesthetically objectionable, or may encourage undesirable random stopping or parking". Material: "dirt, gravel, paved, turf, stabilized turf or a combination" (READ [F]).
- Shoulders slope the same as the lane, up to 6 % with reasons. On the high side of a banked curve the shoulder may fall the other way, with at most 8 % of difference from the lane (READ [A] 1250.02(2)).

**Crown.** 2 % each way from the centre on straights and large curves (READ [A] 1250.02). Britain 2.5 % (READ [E]). Park roads 1 to 3 % paved, 4 to 6 % on dirt and gravel (READ [F]). Steeper crown is felt in the steering and makes cars drift to the low side.

**Widening on curves.** Long vehicles' rear wheels cut inside, so the travelled way is widened.
- Total width of a two-lane, two-way road by centre-line radius, for 3.66 m lanes and the largest articulated lorry (READ [A] exhibit 1240-1):

| radius m (ft) | 914 (3,000) and up | 610 (2,000) | 305 (1,000) | 183 (600) | 122 (400) | 91 (300) | 76 (250) | 61 (200) | 46 (150) |
|---|---|---|---|---|---|---|---|---|---|
| width m (ft) | 7.3 (24) | 7.9 (26) | 8.2 (27) | 8.8 (29) | 9.4 (31) | 10.1 (33) | 10.7 (35) | 11.3 (37) | 12.5 (41) |

- Put the widening on the inside, or half each side, never only outside. Carry it through the whole curve. Taper 1 in 25 for up to 1.8 m, 1 in 15 for more. Skip widening under 0.15 m a lane (READ [A] 1240.02(5)).
- Britain: 0.3 m a lane for radii of 90 to 150 m on standard-width roads; on narrower roads 0.6 m a lane at 90 to 150 m, 0.5 m at 150 to 300 m, 0.3 m at 300 to 400 m. Apply it along the spiral (READ [E] 4.10 to 4.12).
- These are lorry figures. A cars-only world could halve them; the hairpin widths in yesterday's file stand. (OWN)

**Passing lanes** (READ [A] 1270.03).
- Length 0.8 to 3.2 km (0.5 to 2 miles), tapers not counted: 0.8 km at 100 cars an hour one way, up to 1.6 to 3.2 km at 700. Over 3.2 km the driver forgets it is a two-lane road.
- Widen in at 1 in 25 or flatter. Merge out at (posted speed in mph) to 1: 1 in 55 at 89 km/h.
- Between two opposing passing lanes: 152 m (500 ft) when they end toward each other's backs, 457 m (1,500 ft) when they end head to head.
- Best on an upgrade, and carried over the crest so slow vehicles regain speed before merging. End it where the merge can be seen from afar.
- Not on a straight already long enough to pass on (READ [B] 204.5(3)).

**Climbing lanes** (READ [A] 1270.02; READ [E] section 7). Begin where the lorry has lost 16 km/h; end 91 m (300 ft) beyond where it has regained it. Same width as the lane beside it; shoulder may drop to 1.2 m. Britain: full width from 100 m uphill of the point where the sag reaches 2 %, behind a taper of 1 in 30 to 1 in 40.

**Slow-vehicle turnouts.**
- 30 to 400 m (100 to 1,320 ft) long without tapers, 2.4 to 3.7 m (8 to 12 ft) wide, hard surfaced, placed where the stopping sight distance exists so a car can rejoin (READ [A] 1270.04).
- 61 to 152 m (200 to 500 ft) long including a taper of about 15 m (50 ft) at each end; paved width 4.6 m (15 ft) on fill, 3.7 m (12 ft) in cut, measured from the lane edge; wider or railed on the outside of curves over drops (READ [B] 204.5(4)).
- The law behind them: a slow vehicle with five or more behind it must pull off where it safely can (READ [A], [B]).
- Scenic pull-outs: no length or taper figure found in the standards read. The park standard only says to give extra sight distance at "decision points (intersections, overlooks, etc.)" and to make the first 3 m (10 ft) of fill slope 1 in 4 "to provide emergency pull off, yet discourage random parking" (READ [F]).

**Runaway lorry ramps** (READ [A] 1270.06).
- Best kind: an arrester bed, a lane of smooth, rounded, free-draining gravel, usually uphill. Others: a plain uphill "gravity" ramp (least liked: the lorry rolls back), or a sand pile no more than 122 m (400 ft) long.
- Length L = V^2 / (0.3 (R + G)) feet, V in mph, G the ramp's grade in percent (minus if it falls), R the drag of the surface as an equal grade: road 1, loose crushed stone 5, loose gravel 10, sand 15, pea gravel 25. (The formula came out garbled in my copy; this is its standard form and it fits the table of R.)
- Design entry speed 145 km/h (90 mph). OWN example: pea gravel on a 10 % upgrade: 8,100 / (0.3 x 35) = 771 ft = 235 m. Level pea gravel: 329 m.
- At least 61 m (200 ft) long. 7.9 m (26 ft) wide at least, 12.2 m (40 ft) wanted. Bed depth from 75 mm at the entry to 0.46 to 0.76 m over at least 30 m. A service road beside it, with anchors every 91 m for the recovery truck.
- Place: leaving the road on a straight, before a critical curve or near the bottom, at least 4.8 km (3 miles) down from the top; a brake-check pull-off at the summit.

## 6. Sight distance

**Stopping:** the table in section 4. It must exist at every point of every road (READ [A], [B] 203.1).

**Passing**, on two-lane roads. Sources differ widely:

| design speed km/h (mph) | current state table m (ft), READ [A] | older table m (ft), READ [B] | 1984 park table m (ft), READ [F] |
|---|---|---|---|
| 48 (30) | 152 (500) | 335 (1,100) | 335 (1,100) |
| 64 (40) | 183 (600) | 457 (1,500) | 457 (1,500) |
| 80 (50) | 244 (800) | 549 (1,800) | 549 (1,800) |
| 97 (60) | 305 (1,000) | 640 (2,100) | 640 (2,100) |
| 113 (70) | 366 (1,200) | 762 (2,500) | |

- The short set is the newer research; the long set assumes the oncoming car appears just as the pass starts and holds full speed. Eye and object both 1.07 m (3.5 ft) (READ [A]); the older rule used an object of about 1.3 m (4.25 ft) (READ [B]; the fraction was lost in my copy, 4.25 ft is the park standard's figure for the same object).
- Britain's full overtaking sight distance: 290 m at 50 km/h, 345 at 60, 410 at 70, 490 at 85, 580 at 100. Crest K to give it: 100, 142, 200, 285, 400 (READ [E]).
- A crest long enough for passing sight is 7 to 17 times longer than one for stopping, so it is not built; passing is put on straights, even grades or sags (READ [B] 201.2).

**At junctions.**
- A car waiting on the side road needs a gap in the main road's traffic: 7.5 s to turn left across (US), 6.5 s to turn right or cross; 9.5 and 11.5 s for lorries (SUMMARY [J]). Distance = main-road design speed x gap: 0.278 x km/h x seconds, in metres. OWN: for 7.5 s, 83 m at 40 km/h, 133 m at 64, 202 m at 97.
- The 1984 park table: 10 ft for each mph, measured from 4.6 m (15 ft) back from the main road's edge: 122 m (400 ft) at 64 km/h, 183 m (600 ft) at 97 (READ [F] table 9).
- Along the main road, at least the stopping distance to the junction. No junction on a sharp curve. Side roads meet at 60 to 90 degrees. No two side roads slightly offset from each other (READ [F]).
- Bridges, junctions and lane drops belong on straights in clear view, and a lane drop on the near side of a crest, never just over it (READ [A] 1210.02, 1210.05).

**Inside of a curve: laying the cut back.**
- The driver looks across the inside of the bend. Anything there higher than 0.61 m (2 ft) above the centre of the inside lane blocks the line: "median barrier, guardrail, bridges, walls, cut slopes, buildings or wooded areas" (READ [A] 1260.03(4)).
- Clear offset from the centre of the inside lane: M = R x (1 - cos(28.65 x S / R)), S the stopping sight distance, the angle in degrees (READ [A] exhibit 1260-8).
- OWN, for curves of least radius at 8 % banking: 40 km/h, R 41 m, S 47 m: M = 6.6 m. 64 km/h, R 137, S 93: M = 7.8 m. 97 km/h, R 367, S 174: M = 10.3 m. From the lane's centre that is about 5 to 8.5 m beyond the edge of the lane.
- So on the inside of a tight curve in cut, the rock face cannot rise from the ditch. Up to about 0.6 m above the road the ground must stay low for 5 to 8 m out; then the slope may rise. That low shelf is the sight bench. (OWN reading of the rule)
- "Cuts may be widened where vegetation restricting horizontal sight distance is expected to grow on finished slopes" (READ [B] 201.6). Britain: on curves in cutting "verges ... can be widened" for sight; at the tightest overtaking curves a verge of 10.65 m is needed (READ [E] 3.4, 9.24).
- If the offset cannot be had, the sight distance, not the friction, sets the least radius (READ [B] 201.6, 203.2; [F]).
- A crest inside the curve makes roadside things block more; a sag, less (READ [A] 1260.03(5)).
- I found the word "bench" for this in none of the manuals read; they say widen the cut or the verge.

## 7. Scenic roads and parkways: what they do differently on purpose

From the 1984 park road standard (READ [F]):
- The road is for the visit, not the trip. Design speed is "largely determined by the character of the terrain, the resource traversed, and the planned visitor experience". If the standard road will not fit the land, limit the traffic, do not enlarge the road.
- "Curvilinear alignment" is named as "the most distinctive traditional characteristic of park roads": horizontal and vertical curves handled together to fit the terrain.
- "Long flowing curves fit to the topography are preferable to long tangents which slash artificially across the land."
- Low design speeds (section 1), a 72 km/h posted cap, narrow lanes and shoulders (section 5).
- Banking kept modest where people dawdle (6 %).
- Guard walls only "at points of unusual danger", and of one kind along the whole road. Barrier kerbs avoided.
- Earthwork that hides itself: cut and fill ends "warped" into the land; generous rounding at the top of cuts; ditch fore-slope 1 in 4; in rock cuts "drill holes or tool marks should not be visible from the roadway".
- "In desert country where fill-slopes do not vegetate readily, embankments or slopes should be overlaid or 'painted' with rock or soil of matching color."
- Turnouts in place of passing lanes. Where a crest and a bend are both needed, the crest goes inside the bend.

Named roads, what I could confirm:

| road | figure | mark |
|---|---|---|
| Blue Ridge Parkway | designed speed and posted limit 72 km/h (45 mph), lower on marked curves | SUMMARY (search result of a park service page and a 1961 paper) |
| Blue Ridge Parkway | banking up to 10 on tight curves, with spirals | SUMMARY (search result; its unit was given as "degrees", probably percent) |
| Blue Ridge Parkway | the designers' first rule was variety: stream side, then hill pasture, then bottom land, then woods; close views set against far ones; no long unbroken panorama | SUMMARY (park service page) |
| Natchez Trace Parkway | 6.7 m (22 ft) two-lane road, built from the 1930s for "recreational use at moderate speeds"; long curves, easy grades, no commercial traffic | SUMMARY (park service page, 1969 leaflet in a search result) |
| Going-to-the-Sun Road | 6 % ruling grade from the Loop to Logan Pass; one switchback where the first survey had 15; 82 km (51 miles); tunnels 124 m and 59 m (408 and 192 ft) | READ [G] |
| Zion-Mt Carmel Highway | 40 km (25 miles); switchbacks up 244 m (800 ft) to a 1.8 km (1.1 mile) tunnel; built 1927 to 1930 | SUMMARY (park service page: seven switchbacks) |
| Zion-Mt Carmel Highway | greatest grade 6 %; six switchbacks in 5.6 km; tunnel 6.7 m wide, 4.9 m high, rising 3.3 % | SUMMARY (search result, a 1995 newspaper piece) |
| Columbia River Highway (not asked, but a clean early rule) | 61 m (200 ft) least radius and 5 % grade; where the radius was cut to 30 m, the grade was eased by 1 % for every 15 m of radius given up | SUMMARY (search result, state archive page) |

That last rule, easing the grade as the curve tightens, agrees with yesterday's hairpin figures.

## What this means for a 12 km desert world (OWN)

**Three classes, each with one design speed held along its length.** No ice, so 8 % banking is the general limit.

| | A. Valley highway | B. Scenic road | C. Canyon and mesa climb |
|---|---|---|---|
| where | flat and rolling floor, lake shore, to the showroom, the solar farm | foothills, rim, dam approach, along the river | the wall climbs and switchbacks |
| design speed | 100 km/h (60 mph) | 65 km/h (40 mph) | 40 km/h (25 mph), hairpins apart |
| least radius at 8 % | 370 m | 140 m | 41 m (hairpins 14 to 15 m, yesterday's file) |
| radius to aim for | 500 to 750 m for bends; or straight | 180 to 300 m | 50 to 90 m |
| banking | up to 8 %; 2 % crown over 3,500 m radius | up to 8 %; crown over 1,700 m | 6 to 8 %; 10 % in hairpins |
| banking run-in | 66 m, two thirds on the straight or along the spiral | 50 m | 41 m |
| spiral | 60 to 90 m | 50 to 60 m | 30 to 40 m |
| least straight in an S | 130 m, or one continuous roll | 100 m | 80 m |
| greatest grade | 4 %, 6 % in hills | 7 to 8 % | 8 to 10 %; ease in hairpins |
| crest K, m per % | 46 for stopping; 100 and more where the fast cars run | 13.4 | 3.7 |
| sag K | 42 | 20 | 8 |
| stopping sight distance | 175 m | 93 m | 47 m |
| inside-of-curve clear offset at least radius | 10.3 m | 7.8 m | 6.6 m |
| lanes | 3.6 m | 3.3 m | 3.0 m, widened in curves |
| shoulders | 1.8 to 2.4 m paved | 0.9 to 1.2 m, paved or gravel | 0.6 m, gravel; wall or rail on the drop side |
| passing | 0.8 to 1.6 km passing lanes or true straights; a third of the length | turnouts 60 to 150 m long every 1 to 2 km | turnouts 30 to 60 m at the turns' outsides |
| ordinary driver, at the least radius | 128 km/h | 78 | 43 |
| keen driver in a road car, dry limit | about 215 km/h | about 130 | about 72 |
| the same in the wet | about 145 | about 95 | about 56 |

**What I would do with it.**
1. Build to these figures and the roads will look and sit like real ones. Then make them fun by choosing where to use the least radius, not by breaking the rules. A class B road that strings 140 to 250 m curves with 100 m straights, each curve seen before it starts, is a good driver's road at 80 to 120 km/h and a calm one at 65.
2. Use the British rule for the feel of class A: true straights for passing, then committed bends near V^2/R = 14 (about 700 m at 100 km/h). Avoid 1,500 to 3,000 m sweepers on two-lane road; they read as neither.
3. Step down. From a long class A straight, the first curve should be big (600 m and more), the next smaller. Never the 140 m curve first.
4. Crest inside the bend, curve starting before the crest, no dip on a straight. On a generated profile, test for it: any sag between two crests on a straight where the sag bottom is hidden from 1.07 m eye height at the stopping distance is a hidden dip.
5. One or two places may break the book on purpose, as old roads do: a K 2 to 3 crest on a straight with clear desert beyond it, a tightening compound curve on the mesa. Sign them, keep them off the fast cars' route, and say in the road notes that they are deliberate.
6. The fast fictional cars need their own check. Curves do not limit them; crests and sight do. On any road they share, crest K under about 50 leaves them under half weight at 300 km/h.
7. In the mesh: spirals on every curve; segment joints under 1 degree; banking rolled about the centre line (about the inside edge on the open desert); the road's two edges plotted in profile to find humps where banking meets grade.
8. Lay cuts back on the inside of bends by the offset row above. It also looks right: real road cuts open like a fan on the inside of a curve.
9. One arrester bed at the foot of the long wall descent, before the first tight curve: 12 m wide, 240 m long, uphill, in pea gravel. It is cheap and reads as a real mountain road at once.
10. The "keen driver" row is the speed to tune AI lines and corner signs against; the design speed is what the sign would say. It assumes road tyres holding 0.85 g. Check that against the tyre data of the cars really used in the game; I did not.

## Not found
- The national policy book itself (it is sold, not free). All its figures here come through state manuals that quote it.
- Its critical-length-of-grade chart as numbers: every free copy is a picture. One worked example only.
- Its spiral table (the largest radius that still wants a spiral, the wanted length by speed). I have the formula from a search result only.
- A primary source for tyre grip on dry road. The research report on friction supply on sharp curves was behind a wall that refused the fetch. The dry figures are from search results of magazine tests.
- The Australian guide (part 3): it is sold; the state table that quotes its friction values returned "not found". A search result says the state tables use its "desirable maximum" column, and an older state manual gives lorry values of 0.21 to 0.25 at 50 km/h. Nothing read.
- The federal pages on design speed and horizontal alignment (server errors), the federal speed guide (refused) and the federal advisory-speed handbook (refused).
- Design figures for the Blue Ridge Parkway (least radius, greatest grade, spiral lengths, pavement width) and the Natchez Trace (design speed, radii, grades). The historic engineering record's data pages are the likely place; not reached.
- Zion-Mt Carmel road width and switchback radius. Going-to-the-Sun road width and least radius.
- Lengths and tapers for scenic pull-outs and overlooks in any standard.
- The British design-speed chart as numbers, and its cross-section standard (lane and verge widths in full).
- The Texas, Montana, Colorado, Arizona and Nevada manuals in full. Texas was read in part through a summariser; the Colorado chapter refused the download.
- Lane widening figures for cars alone; all tables found are for lorries.

## Sources by letter
[A] Washington State design manual M 22-01.24, chapters 1103, 1210, 1220, 1231, 1239, 1240, 1250, 1260, 1270: https://wsdot.wa.gov/publications/manuals/fulltext/M22-01/1250.pdf (the other chapters at the same address with their own number)
[B] California Highway Design Manual, chapter 200 (July 2020 text): https://dot.ca.gov/-/media/dot-media/programs/design/documents/chp0200-a11y.pdf
[E] UK Design Manual for Roads and Bridges, CD 109 revision 1, Highway link design (a council's copy): https://www.milton-keynes.gov.uk/sites/default/files/2022-04/CD13j%20Highway%20link%20design.PDF
[F] US National Park Service, Park Road Standards, 1984 (scanned; its tables are compiled from the 1984 national policy book): https://www.npshistory.com/publications/transportation/park-road-standards-1984.pdf
[G] Glacier National Park sheet on the Going-to-the-Sun Road: https://www.nps.gov/glac/learn/news/upload/Going-to-the-Sun-Road-An-Engineering-Feat.pdf
[H] Texas research report 0-5439-1, guidelines for curve advisory speeds, 2007: https://library.ctr.utexas.edu/hostedPDFs/tti/0-5439-1.pdf
[I] Iowa design manual, superelevation (through a summariser): https://iowadot.gov/design-manual/chapter-2-alignments/2b-superelevation
[J] Texas Roadway Design Manual (through a summariser): horizontal alignment https://www.txdot.gov/manuals/des/rdw/chapter-4--basic-design-criteria/4-7-horizontal-alignment.html · grades https://www.txdot.gov/manuals/des/rdw/chapter-4--basic-design-criteria/4-8-vertical-alignment/4-8-1-grades.html · junction sight https://www.txdot.gov/manuals/des/rdw/chapter-13--intersections/13-5-intersection-sight-distance/13-5-2-case-b-intersections-with-stop-control-on-t.html
Park service pages read through a summariser: https://www.nps.gov/zion/learn/historyculture/zmchighway.htm · https://www.nps.gov/natr/learn/natr-design-guidelines.htm · https://www.nps.gov/blri/learn/historyculture/designing-the-blue-ridge-parkway.htm
Seen only as search results: https://www.nps.gov/blri/learn/management/compendium-cfr-4-21.htm · https://www.deseret.com/1995/7/16/19182757/rock-on-through-zion-tunnel-is-an-engineering-marvel-an-environmental-model-and-an-aesthetic-delight/ · https://sos.oregon.gov/archives/exhibits/columbia-river-highway/Pages/design-grading-alignment.aspx · https://highways.dot.gov/federal-lands/pddm/dpg/about-controlling-criteria
(There is no [C] or [D]: those letters are yesterday's file's.)
