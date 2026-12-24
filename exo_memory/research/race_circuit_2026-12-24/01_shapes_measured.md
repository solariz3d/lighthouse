# Circuit shapes, measured: targets for the canyon lap (2026-12-24)

Brief: "Willow Springs on crack mixed with Nürburgring philosophy, not strict structure". Site: floor 3.2 x 1.24 km, plus a shelf 45-75 m up, 350-450 m deep, 3.3 km long, on the south side.

Marks: **[M]** measured here from open data. **[W]** read on the web, URL in section 8. **[C]** calculated. **[I]** my inference or design choice.

## 1. Targets first

| what | target | why |
|---|---|---|
| Lap length | **8.5-9 km** (worked lap: 8.73 km) [I] | Fits the site with 200 m between any two unconnected parts. Longer than Spa (7.0), under half a Nordschleife. The FIA advises new circuits not to exceed 7 km [W1]. That is advice, and this lap breaks it on purpose. |
| If a normal length is wanted | 5.5-6.5 km, floor plus half the shelf [I] | Median real circuit is 5.0 km, middle half 4.3-5.5 [M]. |
| Corners | **22-26**, uneven: about 2 per km on the floor, 3-4 per km on the shelf [I] | Willow 2.0 per km, Nordschleife 4.0, Bathurst 3.6, Spa 2.7, Mosport and Phillip Island 2.5 [M]. |
| Corner mix (tightest radius) | no hairpin under 25 m, 2-4 slow at 45-60, 8-10 medium at 60-130, 9-11 fast at 130-400 [I] | Willow has no corner under 40 m. The Nordschleife has 1 under 25 m in 84. Median modern circuit has 3 under 25 m, and that is the feel to avoid [M]. |
| Share of lap in corners | about 45-50 %, mostly R 60-400 [I] | Willow is 55 % corner: 4 % under R60, 24 % at 60-150, 27 % at 150-400. The median circuit is 39 % corner [M]. |
| Flat-out share | 50-55 % road car, near 70 % race GT [C] | Same model: Willow 38/59, Nordschleife 47/68, Bathurst 52/67, Spa 51/67, Monza 59/77 [C]. |
| Longest straight | 1.7-1.8 km into a 112°, R 60 corner [I] | Real laps: median 0.9 km, top tenth 1.2 km. Döttinger Höhe 2.1 km [M]. FIA maximum 2 km [W1]. |
| Second passing place | 1.2 km nearly flat along the shelf into a banked R 50 bowl [I] | A long run into a slow corner is the usual passing shape. Banking gives it two lines [W2]. |
| Height | 72 m range, about 110-130 m total climb [I] | Median range 31 m. Willow 48, Mosport 45, Laguna 57, Brno 72, Spa 104, Bathurst 176, Nordschleife 289 [M]. |
| Climb to shelf | 7-9 % over 700-800 m [I] | Bathurst climbs at 13 % and Spa at 11 % over 200 m [M]. |
| Dive off shelf | 12-15 % over 350-450 m [I] | Bathurst -12 %, Laguna -12 %, Spa -13 %, Nordschleife about -17 % over 200 m [M]. |
| Width | 12 m base, 15 m on start straight through T1, 14 m at the bowl, 10-11 m in the shelf twists [I] | Real median 11.4 m on straights and in corners, middle 80 % 9-14 m [M]. FIA: 12 m new, 15 m grid through T1, change no faster than 1 m in 20 m [W1]. |
| Extra for T-180s | widen fast parts to 14-16 m [I] | No measured source for T-180 needs. |
| Banking | 3-5° in normal corners, 7-10° in the big sweeper, 15-18° in the bowl [I] | FIA corner limit 10 % (5.7°), exceptions allowed [W1]. Zandvoort 18-19° [W3]. |
| Adverse camber | at most two, slow or warned, -1 to -2° [I] | FIA: only where entry is under 125 km/h [W1]. Bathurst's Forrest's Elbow is adverse [W4]. |

**What Willow and the Nordschleife share.** Few hairpins, long arcs, corners that arrive before the last is finished, and height changes inside the corner. They differ in spacing. Half of Willow's gaps are over 90 m, then five corners come almost touching (T3-T7). The Nordschleife's median gap is also 90 m, a quarter are under 30 m, and one is 2.1 km. **Copy that unevenness.** Equal gaps are what make a lap feel designed.

## 2. The rhythm lap (worked example, checked for closure)

Not the final layout. It proves the numbers fit: it closes to 0.2 m, turns a net 360° clockwise, and stays on the floor and shelf (x 203-3070, y -326 to 1120, y = 0 being the shelf edge). x runs east and y north from the floor's south-west corner. Real canyon edges are not applied yet.

Modelled lap: road car 196 s, mean 160 km/h, top 290. Race GT 153 s, mean 205, top 304 [C]. The model follows the centreline with simple tyres. It gives real corner speeds only roughly: Willow comes out at 75 s for the GT, against a real best of 66 s in an IndyCar and 75.9 s race record [W5].

| corner | gap before m | way, angle | radius m | grade at middle | road / GT km/h |
|---|---|---|---|---|---|
| T1 heavy-brake right | 1758 | R 112° | 60 | 0.4% | 89 / 114 |
| T2 left | 292 | L 85° | 90 | -0.5% | 109 / 145 |
| T3 left | 304 | L 65° | 130 | 0.3% | 132 / 184 |
| T4a sweeper in | 211 | R 50° | 140 | 0.3% | 137 / 193 |
| T4b sweeper out | 78 | R 91° | 140 | 5.3% | 136 / 193 |
| T5 climb kink | 153 | L 27° | 260 | 7.5% | 184 / 233 |
| T6 climb kink | 240 | R 15° | 220 | 7.5% | 176 / 260 |
| T7 shelf turn-in | 104 | R 110° | 75 | -1.3% | 100 / 130 |
| T8 left | 107 | L 52° | 150 | 4.3% | 141 / 202 |
| T9 right | 107 | R 65° | 105 | -1.7% | 118 / 160 |
| T10 left | 96 | L 57° | 120 | 3.0% | 126 / 174 |
| T11 right | 101 | R 65° | 100 | -3.1% | 116 / 155 |
| T12 left | 112 | L 63° | 85 | 0.4% | 106 / 140 |
| T13 right | 141 | R 63° | 70 | -2.9% | 97 / 126 |
| T14 slow left | 55 | L 90° | 50 | 0.9% | 82 / 103 |
| T15 right on to the run | 176 | R 44° | 140 | 1.6% | 136 / 193 |
| T16 flat right kink, crest | 319 | R 21° | 400 | -3.2% | 221 / 258 |
| T17 flat left kink | 248 | L 34° | 350 | -0.8% | 215 / 290 |
| T18 banked bowl | 261 | R 100° | 50 | -0.1% | 82 / 103 |
| T19 lip right | 167 | R 36° | 110 | -8.0% | 122 / 167 |
| T20 compression left | 334 | L 49° | 170 | 1.0% | 150 / 223 |
| T21 fast right | 355 | R 34° | 220 | -2.0% | 171 / 272 |
| T22 tightening right | 189 | R 76° | 95 | -2.0% | 113 / 150 |

**How it reads**
1. *Floor, wide and fast (T1-T4).* One big stop, then each corner faster than the last, into a 140° sweeper that starts climbing while you are still turning (Willow T2 into T3).
2. *Climb (T5-T6).* Two near-flat kinks, 7.5 %, with the crest at the shelf edge just after the second. You arrive light, then must turn in.
3. *Shelf twists (T7-T14).* Eight linked corners with gaps of 55-140 m, each on its own rise or hollow. This is Hatzenbach, Wippermann and the top of Bathurst. They tighten towards T14, the slowest.
4. *Shelf run (T15-T17).* Opens up. Blind crest inside a flat kink (Flugplatz, Willow T6), then a faster kink in a hollow.
5. *Bowl (T18).* Banked, slow, second passing place.
6. *Dive (T19-T20).* Turn over the lip, 13.7 % down, big compression with a fast left in it (Fuchsröhre).
7. *Floor return (T21-T22).* Fast right, then a tightening right onto the straight (Willow T8-T9).

### Heights along the lap
"Load" is the weight the car feels: 1.00 is normal, 0 is airborne. Speeds are the modelled ones.

| where | height | grade in -> out | vertical radius, length | load felt road / GT |
|---|---|---|---|---|
| start line area (s=258) | 2 | 0.0% -> 0.0% | dip R3000, 0 | 1.00 g / 1.00 g |
| T1 heavy-brake right (s=1508) | 2 | 0.0% -> 1.9% | dip R2500, 48 | 1.26 g / 1.29 g |
| T1 heavy-brake right (s=1818) | 8 | 1.9% -> -1.5% | crest R1200, 41 | 0.95 g / 0.91 g |
| T2 left (s=2226) | 2 | -1.5% -> -0.5% | dip R1000, 10 | 1.09 g / 1.17 g |
| T3 left (s=2643) | 0 | -0.5% -> 0.3% | dip R1500, 12 | 1.09 g / 1.18 g |
| T4b sweeper out (s=3262) | 2 | 0.3% -> 7.5% | dip R900, 64 | 1.16 g / 1.33 g |
| T6 climb kink (s=3960) | 54 | 7.5% -> 3.7% | crest R700, 26 | 0.64 g / 0.23 g |
| T7 shelf turn-in (s=4121) | 60 | 3.7% -> -3.0% | crest R900, 61 | 0.91 g / 0.85 g |
| T8 left (s=4352) | 53 | -3.0% -> 4.3% | dip R600, 44 | 1.26 g / 1.53 g |
| T9 right (s=4605) | 64 | 4.3% -> -3.3% | crest R450, 34 | 0.76 g / 0.55 g |
| T10 left (s=4820) | 57 | -3.3% -> 5.3% | dip R500, 43 | 1.25 g / 1.48 g |
| T11 right (s=5029) | 68 | 5.3% -> -3.6% | crest R400, 35 | 0.74 g / 0.53 g |
| T12 left (s=5254) | 60 | -3.6% -> 1.8% | dip R500, 27 | 1.18 g / 1.31 g |
| T13 right (s=5478) | 64 | 1.8% -> -4.5% | crest R500, 32 | 0.85 g / 0.75 g |
| T14 slow left (s=5610) | 58 | -4.5% -> 1.4% | dip R400, 24 | 1.13 g / 1.21 g |
| T15 right on to the run (s=5895) | 62 | 1.4% -> 3.1% | dip R800, 14 | 1.18 g / 1.37 g |
| T16 flat right kink, crest (s=6282) | 74 | 3.1% -> -3.2% | crest R700, 44 | 0.48 g / 0.29 g |
| T17 flat left kink (s=6659) | 62 | -3.2% -> -0.8% | dip R900, 22 | 1.44 g / 1.71 g |
| T18 banked bowl (s=7167) | 58 | -0.8% -> 0.0% | dip R900, 7 | 1.06 g / 1.09 g |
| T19 lip right (s=7411) | 58 | 0.0% -> -13.7% | crest R350, 48 | 0.66 g / 0.37 g |
| T20 compression left (s=7804) | 4 | -13.7% -> 1.2% | dip R700, 105 | 1.26 g / 1.58 g |
| T21 fast right (s=8305) | 10 | 1.2% -> -2.0% | crest R900, 29 | 0.74 g / 0.37 g |
| T22 tightening right (s=8704) | 2 | -2.0% -> 0.0% | dip R1500, 30 | 1.07 g / 1.12 g |

Notes: keep the braking zones for T1 and T18 free of sharp crests (FIA advises against gradient change while braking [W1]). The start straight must stay within 2 % [W1]. T19 is the riskiest: a turn, a crest and the steepest drop together. Give it wide run-off or straighten it.

## 3. Crest and compression radii

Formula [C]: load = 1 - v²/(gR) on a crest, 1 + v²/(gR) in a dip.

| speed km/h | airborne: crest R at or below | half weight | gentle (70 % weight) | dip, mild 1.3 g | dip, strong but good 1.5 g | dip, limit 2 g |
|---|---|---|---|---|---|---|
| 160 | **201 m** | 403 | 671 | 671 | 403 | 201 |
| 200 | **315 m** | 629 | 1049 | 1049 | 629 | 315 |
| 260 | **532 m** | 1063 | 1772 | 1772 | 1063 | 532 |
| 300 | 708 m | 1416 | 2360 | 2360 | 1416 | 708 |
| 400 | 1258 m | 2517 | 4195 | 4195 | 2517 | 1258 |

- Aim for the "half weight" column where a corner follows, and 1.3-1.5 g in dips [I]. "Feels good" is a judgement, not a sourced figure. Aero downforce and suspension are left out.
- Speed at which each crest throws the car [C]: R350 211 km/h, R450 239, R700 298, R900 338, R1200 391.
- **T-180s at 400 km/h fly off every crest in section 2.** Either accept it as the show with a straight landing, or use crest R 2500 m on the shelf run.
- Distance flown over a sharp lip where grade drops by 5 % [C]: 31 m at 200 km/h, 53 m at 260, 126 m at 400.
- Sharpest crests seen in real data [M]: Nordschleife R 245, Laguna R 296, Willow R 429 (top of the Omega) and R 812 (T6), Road America R 536, Spa R 657. Real ones are probably sharper, since the height data smooths them.

## 4. Willow Springs, corner by corner [M]

3.94 km measured (official 4.02), 48 m range, steepest +10.2 / -9.9 % over 200 m. "Mean radius" is the whole arc, "tightest" the sharpest point.

| corner | gap before | way, angle | tightest / mean R | arc length | grade | what it does |
|---|---|---|---|---|---|---|
| T1 Castrol | 760 | L 86° | 76 / 114 | 170 | +2 % | quick entry corner after the straight |
| T2 Rabbit's Ear | 205 | R 207° | 100 / **141** | **510** | -1 % | one endless arc. Published radius 450 ft (137 m) [W6] agrees |
| T3 | 225 | L 112° | 51 / 72 | 140 | +10 % | braking uphill |
| T4 Omega | 25 | R 215° | 41 / 97 | 365 | crest, R 429 | over the top while turning |
| T5 | 10 | L 100° | 42 / 89 | 155 | -7 % | downhill, sets up everything after |
| T6 Monroe Ridge | 35 | R 47° | 95 / 146 | 120 | crest, R 812 | light, on power |
| T8 Sweeper | 450 | R 79° | 183 / **276** | 380 | -1 % | near flat; the approach is the fastest part [W5] |
| T9 | 90 | R 119° | 68 / 166 | 345 | 0 | tightens; dip before the apex [W5] |

T7 is too slight to count here. The lesson is T8 into T9: the fastest corner feeds, 90 m later, one that keeps tightening.

## 5. Nordschleife [M]

20.7 km, 84 corners by this rule (Wikipedia counts 154, Porsche 73 [W7]). Median angle only **39°**, median tightest radius 77 m, 289 m range, 553 m total climb. A third of corners turn the same way as the last, so you cannot trust left-right-left. Section names against distance are my matching [I].

| section | shape |
|---|---|
| Hatzenbach (1.0-1.7 km) | 8 corners in 700 m, gaps 10-110 m, tightest R 41-65 |
| Flugplatz (2.35-2.5) | two rights, 34° and 27°, R 85-95, 60 m apart, over a crest of about R 485 |
| Schwedenkreuz to Aremberg (3.6-4.0) | after 1025 m: L 38° R 200-295, then 125 m later R 131° R 56 |
| Fuchsröhre (4.2-5.0) | nearly straight, down 60 m, then uphill left R 78 |
| Wehrseifen / Breidscheid (6.8-7.9) | about 100 m of drop in 1.1 km, ending L 129° at R 24 |
| Kesselchen (8.9-11.3) | 165 m of climb in 2.4 km, kinks of 19-50° at R 87-250, gaps 230-555 m |
| Karussell (12.0) | L 220°, R 33-40, banked concrete |
| Wippermann to Pflanzgarten (13.4-15.5) | corner every 130 m, direction and grade changing each time |
| Döttinger Höhe | 2130 m |

## 6. The rest of the family [M]

| circuit | corners per km | gaps 25/50/75 % m | median angle | tightest R 25/50/75 % | range m | up / down % over 200 m | lesson |
|---|---|---|---|---|---|---|---|
| Willow Springs | 2.0 | 25/90/225 | 100° | 42/68/95 | 48 | 10 / -10 | long arcs |
| Nordschleife | 4.0 | 30/90/185 | 39° | 51/77/120 | 289 | 13 / -17 | many small bends |
| Bathurst | 3.6 | 25/60/225 | 49° | 32/68/89 | 176 | 13 / -12 | fast floor, wild top, dive: the same plan as ours |
| Spa | 2.7 | 40/165/425 | 73° | 45/61/97 | 104 | 11 / -13 | dip to crest at speed |
| Mosport | 2.5 | 35/85/240 | 86° | 61/75/101 | 45 | 7 / -9 | fast, one tight corner complex |
| Phillip Island | 2.5 | 70/125/230 | 118° | 47/84/118 | 25 | 4 / -4 | flow without height |
| Road America | 2.0 | 110/185/355 | 89° | 32/51/70 | 55 | 9 / -5 | straights joined by stops |
| Portimão | 3.0 | 105/120/150 | 72° | 27/39/57 | 30 | 6 / -7 | blind crests |
| Mugello | 2.9 | 40/95/260 | 69° | 48/55/59 | 43 | 10 / -9 | pairs of esses |
| Brno | 2.6 | 55/80/440 | 102° | 47/53/55 | 72 | 8 / -6 | one radius repeated |
| Charade (1989) | 5.6 | 10/55/95 | 75° | 28/38/65 | 52 | 11 / -10 | nothing straight |
| Kyalami (present) | 3.3 | 40/150/200 | 83° | 31/56/72 | 45 | 9 / -9 | |
| Laguna Seca | 4.2 | 15/155/190 | 78° | 32/48/118 | 57 | 12 / -12 | Corkscrew |
| Road Atlanta | 3.9 | 10/15/70 | 61° | 23/47/75 | 37 | 9 / -11 | esses downhill |
| Suzuka | 3.3 | 30/105/145 | 76° | 30/59/83 | 42 | 6 / -7 | linked esses |

Not measured: Rouen, Solitude, the old Kyalami and the old 8 km Charade. No open centreline found quickly. Read only: Rouen climbed 56 to 149 m at over 9 % [W8]; old Charade had 48 turns in 8.055 km and "almost no discernible straights" [W9]; old Kyalami was 4.1 km with 9 corners [W10]; Solitude 11.4 km [W11].

## 7. Twelve corner shapes worth having

Radii of the named corners are [M] unless marked. Target numbers, camber and entry widths are [I].

| # | shape | entry width | radius in / apex / out | angle | camber | grade | from | why it works |
|---|---|---|---|---|---|---|---|---|
| 1 | Endless sweeper | 12 | 160/140/160 | 140-200° | 7-10° in | flat, then up | Willow T2 (207°, mean R 141), Road America Carousel (202°, mean R 135; published 525 ft [W12]) | long wait on the throttle, several lines |
| 2 | Tightening last corner | 12 | 200/70/110 | 80-120° | 3° | slight down, dip before apex | Willow T9 (68 / 166), Mugello Bucine (188°, R 57-98, -8 %) | fast entry lies to you; the exit decides the straight |
| 3 | Near-flat sweeper | 13 | 280/220/300 | 35-80° | 4° | 0 to -2 % | Willow T8 (183 / 276), Spa Blanchimont, Nordschleife Schwedenkreuz (200 / 295) | courage corner |
| 4 | Turning crest | 12 | 120/90/140 | 60-120° | 3°, flat at top | +8 to -5 %, crest R 400-450 | Willow Omega (crest R 429), Portimão T4 (blind crest [W13]) | grip fades as you need it |
| 5 | Light kink | 12 | 400 | 20-35° | 2° | crest R 600-700 | Willow T6, Flugplatz | flat out if you dare |
| 6 | Compression bend | 12 | 200/170/250 | 40-60° | 5° | -13 to +2 %, dip R 700 | Fuchsröhre, Eau Rouge/Raidillon (R 99-100, +12 %) | the ground gives you extra grip |
| 7 | Drop through a flick | 11 | 60/45/70 | 90° + 80° | 3° | -11 to -15 % | Laguna Corkscrew (R 19 then 27, 18 m drop [W14]), Bathurst Dipper | cannot see the second part |
| 8 | Linked esses | 11 | 90-140 each, gaps 50-140 | 50-65° | 2-3° | rise or hollow per corner | Hatzenbach, Suzuka S (R 50-75), VIR climbing esses, Bathurst top | one mistake lasts five corners |
| 9 | Banked bowl | 14 | 60/45/60 | 100-200° | 15-18° | hollow | Karussell (220°, R 33), Zandvoort T3 (182°, R 32; 18-19° [W3]) | two or three lines, so passing |
| 10 | Big stop | 15 | 90/55/90 | 90-120° | 3-4° | up 1-2 % | COTA T1 (138°, R 16, over 11 % climb [W15]), Mugello T1 (165°, R 43, 1190 m run) | passing under braking |
| 11 | Double apex | 13 | 80/55/90/60 | 150-190° | 3° | down, then up | Mosport Moss (split in two at Stirling Moss's suggestion [W16]), Spoon (200°, R 54) | patience beats speed |
| 12 | Drop-away turn-in | 13 | 110/80/140 | 100-120° | 3° | -6 to -8 % at entry | Brands Paddock (106°, mean R 140; 8 % [W17]), Mosport T2 Clayton (111°, R 99, -9 %) | the road leaves as you turn |

The worked lap uses 1-6, 8-10 and 12's idea at T19. Shapes 7 and 11 are spare.

## 8. Sources and limits

**Data.** TUMFTM racetrack-database, 25 circuits with widths, LGPL-3.0. bacinger/f1-circuits, 40 circuits, MIT. Both licence files opened. OpenStreetMap through Overpass for 15 more, ODbL (needs attribution, share-alike on the data). Heights from api.opentopodata.org: US 10 m (NED), Europe 25 m (EU-DEM), elsewhere 30 m (SRTM). Use all of it for measuring only; none of these shapes goes into our track.

**How corners were counted.** Resampled every 5 m and lightly smoothed. A corner is a bend under 400 m radius that turns 12° or more; same-way bends within 25 m are one. So counts differ from official numbering.

**Checks that could have failed.** Willow T2: 141 m against 137 m published. Road America, tightest-to-mean here against published: T3 51-77 / 72, T5 25-49 / 30, T6 37-55 / 34, T8 32-61 / 38, Carousel mean 135 / 160. **The true radius usually sits between "tightest" and "mean"; long arcs are good to about 20 %.** The Road America loop picked up the chicane that bypasses the Kink, so its corner list has two extra bends there. Lap lengths match official figures within about 1 %, except Estoril (-4 %), Barber (-3 %), Indianapolis (-3 %) and Willow (-2 %).

**Height limits.** Forest, bridges and cuttings fool the height data. Compare: Suzuka 42 m here, 40.4 F1 [W18]; Spa 104 / 102.2; Red Bull Ring 69 / 63.5; Interlagos 42 / 43; COTA 28 / 30.9 F1 / 41 Wikipedia; Bathurst 176 / 174 [W4]; Zandvoort 4 / 8.9 [W3]. Trust the range to about 10 %, grades to 2 points, and Nordschleife spot grades less.

**Widths** come from satellite images; the authors warn quality varies. **Direction** in the table is the way the data is drawn, not always the racing direction. Paul Ricard's was not checked.

**Read (all opened 2026-12-24 unless marked "search")**
- W1 FIA Appendix O, 2019 edition, art. 7.2-7.6: https://www.fia.com/file/76375/download. Newer editions gave 404, so check before quoting as current.
- W2 https://www.autosport.com/f1/news/the-other-factor-that-helped-to-make-an-exciting-tuscan-gp-5114342/5114342/ (camber and passing at Mugello)
- W3 https://en.wikipedia.org/wiki/Circuit_Zandvoort
- W4 https://en.wikipedia.org/wiki/Mount_Panorama_Circuit and https://www.bathurst.nsw.gov.au/Services/Facilities/Mount-Panorama/About-the-Mount/Track-Facts (174 m, steepest 1 in 6.13)
- W5 https://en.wikipedia.org/wiki/Willow_Springs_International_Motorsports_Park
- W6 search result only, quoting willowspringsraceway.com; the page itself gave 404
- W7 https://en.wikipedia.org/wiki/N%C3%BCrburgring ; section descriptions https://amenzwa.github.io/motorsport/GNF/Nordschleife ; Porsche's 73 is from a search result
- W8 https://en.wikipedia.org/wiki/Rouen-Les-Essarts
- W9 https://en.wikipedia.org/wiki/Charade_Circuit
- W10 https://en.wikipedia.org/wiki/Kyalami
- W11 https://en.wikipedia.org/wiki/Solitude_Racetrack
- W12 https://roadamerica.com/homepage-redirect-not-included-search/virtual-track-tour-guide (radii in feet)
- W13 https://driver61.com/circuit-guide/portimao/
- W14 https://en.wikipedia.org/wiki/Laguna_Seca (18 m Corkscrew drop, up to 16 %)
- W15 https://en.wikipedia.org/wiki/Circuit_of_the_Americas
- W16 https://en.wikipedia.org/wiki/Mosport
- W17 https://en.wikipedia.org/wiki/Brands_Hatch
- W18 https://www.formula1.com/en/latest/article/highs-and-lows-which-f1-track-has-the-most-elevation-changes-.7I9JEcBw3R2AqXbnJ6hyvc
- Also opened: Wikipedia on Spa (Raidillon over 18 %), Mugello, Istanbul Park (width 14-21.5 m), Suzuka (130R: 85 then 340 m), VIR (40 m), Road Atlanta. Not found: Karussell banking angle, any T-180 shape data.

Scripts and data: `C:/consonance-scratch/lib-l405-circuit/` (`measure.js`, `deep.js`, `design2.js`, `out/corners.json` with every corner of every circuit).

## 9. All 58 circuits [M]

Corner bands use the tightest radius. "Steepest" is over 200 m. "-" means no data for that circuit in that source.

| circuit | length m | corners (L+R) | <25 / 25-60 / 60-130 / 130-400 m | longest run | run into R<60 | % of lap R<60 / 60-150 / 150-400 | width straight / corner (range) | box m | way | height range | steepest up / down % | climb m |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| IMS | 4022 | 4 (4+0) | 0/0/0/4 | 1041 | - | 0/0/37 | 15.3 / 15.3 (15.3-15.3) | 1516 x 731 | anti | - | - | - |
| MoscowRaceway | 4064 | 17 (10+7) | 5/10/2/0 | 1000 | 1000 | 19/11/7 | 10.7 / 10.7 (9.7-19.5) | 1234 x 507 | anti | - | - | - |
| Norisring | 2296 | 6 (4+2) | 4/0/1/1 | 820 | 820 | 8/6/13 | 15.8 / 17.0 (10.3-21.0) | 1065 x 157 | anti | - | - | - |
| Oschersleben | 3693 | 14 (7+7) | 0/12/2/0 | 665 | 665 | 20/13/6 | 10.1 / 10.2 (8.4-16.3) | 1064 x 347 | clock | - | - | - |
| Yas Marina Circuit | 5293 | 15 (8+7) | 4/7/3/1 | 1070 | 1070 | 8/14/12 | 12.9 / 12.9 (10.0-15.5) | 1757 x 696 | anti | 7 | 2.0 / -2.6 | 35 |
| Autódromo Oscar y Juan Gálvez | 4303 | 17 (7+10) | 3/11/3/0 | 735 | 735 | 16/18/12 | - | 1053 x 535 | clock | 27 | 9.5 / -7.3 | 86 |
| Red Bull Ring | 4307 | 8 (2+6) | 2/2/4/0 | 870 | 870 | 4/13/13 | 10.8 / 10.6 (10.2-13.7) | 1154 x 795 | clock | 69 | 12.2 / -10.0 | 93 |
| Albert Park Circuit | 5272 | 18 (7+11) | 4/5/7/2 | 765 | 765 | 6/14/17 | 12.2 / 11.9 (8.0-15.6) | 1931 x 860 | clock | 9 | 2.5 / -2.5 | 47 |
| Baku City Circuit | 5994 | 19 (12+7) | 9/7/3/0 | 1535 | 1535 | 8/6/7 | - | 2341 x 642 | anti | 35 | 7.5 / -8.9 | 77 |
| Circuit de Spa-Francorchamps | 6976 | 19 (10+9) | 3/6/9/1 | 1065 | 1065 | 7/14/13 | 9.4 / 9.0 (7.9-16.4) | 1944 x 1241 | clock | 104 | 11.0 / -13.4 | 163 |
| Bahrain International Circuit | 5420 | 13 (5+8) | 4/6/3/0 | 1070 | 1070 | 8/14/10 | 12.9 / 14.4 (10.8-22.3) | 1187 x 780 | clock | 22 | 3.6 / -3.1 | 41 |
| Autódromo José Carlos Pace - Interlagos | 4297 | 14 (10+4) | 1/7/5/1 | 610 | 610 | 11/20/17 | 11.4 / 12.4 (9.0-17.9) | 1054 x 624 | anti | 42 | 8.1 / -7.5 | 79 |
| Autódromo Internacional Nelson Piquet | 4970 | 12 (8+4) | 0/10/2/0 | 925 | 570 | 9/23/9 | - | 1083 x 676 | anti | 7 | 2.8 / -1.8 | 22 |
| Circuit Gilles-Villeneuve | 4362 | 16 (7+9) | 4/7/2/3 | 1031 | 1031 | 10/8/12 | 9.0 / 9.2 (8.2-14.5) | 1951 x 493 | clock | 9 | 2.6 / -1.9 | 28 |
| Shanghai International Circuit | 5451 | 12 (6+6) | 3/6/3/0 | 1170 | 1170 | 10/21/9 | 13.3 / 12.6 (10.1-17.8) | 1328 x 858 | clock | 5 | 1.4 / -1.2 | 23 |
| Nürburgring | 5138 | 15 (6+9) | 3/9/3/0 | 805 | 805 | 14/13/9 | 11.0 / 10.7 (7.6-21.3) | 1859 x 574 | clock | 55 | 7.2 / -6.0 | 82 |
| Hockenheimring | 4556 | 13 (4+9) | 3/6/4/0 | 1045 | 1045 | 9/14/7 | 12.9 / 12.6 (7.4-18.4) | 1435 x 747 | clock | 17 | 3.0 / -3.3 | 29 |
| Circuit de Barcelona-Catalunya | 4664 | 13 (5+8) | 0/7/5/1 | 1030 | 1030 | 9/23/12 | 11.3 / 10.8 (8.6-17.7) | 1355 x 406 | clock | 31 | 7.1 / -6.1 | 63 |
| Circuito de Madring | 5440 | 27 (12+15) | 8/9/9/1 | 710 | 555 | 9/22/18 | - | 1928 x 841 | clock | 31 | 5.6 / -6.0 | 57 |
| Circuit de Nevers Magny-Cours | 4460 | 17 (8+9) | 4/4/5/4 | 705 | 705 | 8/17/19 | - | 913 x 631 | clock | 28 | 3.2 / -4.7 | 55 |
| Circuit Paul Ricard | 5821 | 17 (10+7) | 2/11/3/1 | 1005 | 1005 | 10/17/16 | - | 2365 x 420 | anti | 28 | 3.8 / -3.2 | 42 |
| Silverstone Circuit | 5879 | 17 (8+9) | 2/7/8/0 | 735 | 610 | 8/18/15 | 13.8 / 13.9 (11.3-17.8) | 1749 x 946 | clock | 12 | 2.1 / -2.0 | 23 |
| Hungaroring | 4376 | 15 (6+9) | 3/10/1/1 | 760 | 760 | 14/15/12 | 10.1 / 8.8 (7.7-16.1) | 970 x 882 | clock | 38 | 5.1 / -5.0 | 52 |
| Autodromo Internazionale del Mugello | 5241 | 15 (6+9) | 0/11/4/0 | 1190 | 1190 | 7/24/8 | - | 1452 x 530 | clock | 43 | 9.6 / -9.4 | 85 |
| Autodromo Nazionale Monza | 5782 | 12 (4+8) | 4/3/3/2 | 1226 | 1226 | 3/9/14 | 9.2 / 8.8 (7.5-12.4) | 2401 x 958 | clock | 17 | 3.2 / -3.4 | 37 |
| Autodromo Enzo e Dino Ferrari | 4903 | 17 (10+7) | 4/9/2/2 | 920 | 920 | 9/7/11 | - | 2009 x 761 | anti | 33 | 4.9 / -8.0 | 55 |
| Suzuka International Racing Course | 5815 | 19 (9+10) | 4/6/7/2 | 865 | 715 | 6/19/24 | 9.1 / 9.2 (7.8-15.3) | 2165 x 520 | clock | 42 | 5.8 / -7.1 | 70 |
| Circuit de Monaco | 3328 | 24 (10+14) | 10/7/3/4 | 305 | 250 | 18/16/24 | - | 1144 x 415 | clock | 52 | 7.2 / -10.5 | 71 |
| Autódromo Hermanos Rodríguez | 4305 | 17 (8+9) | 9/4/3/1 | 1250 | 1250 | 11/12/9 | 11.7 / 11.4 (9.7-18.0) | 1469 x 875 | clock | 17 | 5.7 / -5.7 | 62 |
| Sepang International Circuit | 5560 | 14 (5+9) | 3/7/4/0 | 900 | 900 | 10/18/11 | 14.5 / 14.6 (13.6-16.6) | 979 x 960 | clock | 27 | 5.3 / -4.4 | 58 |
| Circuit Zandvoort | 4261 | 15 (6+9) | 1/7/3/4 | 650 | 650 | 15/16/27 | 9.6 / 9.5 (8.0-16.0) | 830 x 824 | clock | 4 | 1.5 / -1.3 | 13 |
| Autódromo do Estoril | 4167 | 12 (4+8) | 1/7/4/0 | 976 | 976 | 12/19/8 | - | 1132 x 459 | clock | 23 | 6.4 / -6.2 | 49 |
| Autódromo Internacional do Algarve | 4652 | 14 (6+8) | 2/8/3/1 | 965 | 965 | 11/15/12 | - | 1196 x 499 | clock | 30 | 5.5 / -6.6 | 68 |
| Losail International Circuit | 5424 | 15 (5+10) | 0/12/2/1 | 1045 | 1045 | 8/19/14 | - | 1277 x 944 | clock | 8 | 3.3 / -2.2 | 30 |
| Sochi Autodrom | 5839 | 18 (7+11) | 6/6/2/4 | 790 | 600 | 8/7/22 | 12.0 / 12.2 (11.1-20.3) | 2047 x 695 | clock | 7 | 1.5 / -1.5 | 26 |
| Jeddah Corniche Circuit | 6194 | 22 (13+9) | 1/9/8/4 | 1000 | 1000 | 7/16/24 | - | 2773 x 351 | anti | 11 | 4.5 / -2.1 | 40 |
| Marina Bay Street Circuit | 4946 | 20 (8+12) | 7/10/2/1 | 490 | 490 | 12/12/10 | - | 1453 x 700 | clock | 32 | 11.3 / -7.9 | 122 |
| Intercity Istanbul Park | 5317 | 16 (10+6) | 4/9/3/0 | 650 | 650 | 10/13/13 | - | 1804 x 760 | anti | 40 | 7.5 / -7.6 | 92 |
| Indianapolis Motor Speedway | 4082 | 14 (4+10) | 1/9/2/2 | 965 | 965 | 10/18/19 | - | 1455 x 673 | clock | 3 | 0.5 / -0.4 | 4 |
| Circuit of the Americas | 5523 | 18 (11+7) | 6/9/3/0 | 1135 | 1135 | 11/15/11 | 13.2 / 12.0 (11.1-27.6) | 1881 x 727 | anti | 28 | 9.3 / -7.0 | 55 |
| Miami International Autodrome | 5428 | 16 (8+8) | 6/5/3/2 | 1250 | 1250 | 9/17/16 | - | 1491 x 576 | anti | 1 | 0.2 / -0.2 | 3 |
| Las Vegas Street Circuit | 6224 | 13 (8+5) | 4/5/4/0 | 1900 | 1900 | 6/11/9 | - | 1957 x 1162 | anti | 16 | 1.1 / -2.2 | 19 |
| Kyalami Grand Prix Circuit | 4526 | 15 (9+6) | 1/7/5/2 | 855 | 855 | 9/17/16 | - | 1491 x 604 | anti | 45 | 9.0 / -8.8 | 78 |
| Laguna Seca | 3598 | 15 (8+7) | 2/8/1/4 | 475 | 300 | 13/11/19 | - | 850 x 847 | anti | 57 | 11.8 / -12.1 | 82 |
| Bathurst | 6191 | 22 (9+13) | 0/9/11/2 | 1065 | 1040 | 6/15/10 | - | 2120 x 1106 | clock | 176 | 13.2 / -11.8 | 183 |
| Brands Hatch | 3895 | 12 (4+8) | 0/6/5/1 | 620 | 245 | 7/17/17 | 8.6 / 9.4 (7.5-12.1) | 966 x 625 | clock | 33 | 6.5 / -6.2 | 61 |
| Road Atlanta | 4088 | 16 (6+10) | 4/5/6/1 | 1299 | 1299 | 7/14/18 | - | 1599 x 733 | clock | 37 | 8.7 / -10.9 | 81 |
| Watkins Glen | 5448 | 12 (4+8) | 0/5/4/3 | 795 | 640 | 4/19/15 | - | 1752 x 695 | clock | 43 | 7.4 / -5.8 | 78 |
| VIR Full | 5263 | 22 (12+10) | 1/7/9/5 | 700 | 400 | 8/16/19 | - | 1879 x 913 | clock | 39 | 5.6 / -7.4 | 63 |
| Barber | 3719 | 14 (7+7) | 1/10/2/1 | 470 | 470 | 14/20/9 | - | 1022 x 393 | clock | 22 | 5.4 / -7.0 | 55 |
| Road America | 6488 | 13 (5+8) | 1/7/4/1 | 1225 | 1075 | 6/13/10 | - | 1511 x 1114 | clock | 55 | 9.1 / -4.9 | 77 |
| Sonoma | 4070 | 19 (9+10) | 4/5/10/0 | 420 | 420 | 10/27/14 | - | 1243 x 413 | clock | 49 | 13.1 / -9.1 | 78 |
| Phillip Island | 4450 | 11 (6+5) | 1/2/6/2 | 815 | 230 | 5/21/27 | - | 1485 x 649 | anti | 25 | 3.7 / -3.5 | 42 |
| Nordschleife | 20745 | 84 (40+44) | 1/30/38/15 | 2130 | 265 | 6/16/20 | - | 6104 x 4306 | clock | 289 | 12.8 / -16.6 | 553 |
| Willow Springs | 3944 | 8 (3+5) | 0/3/4/1 | 760 | 225 | 4/24/27 | - | 1372 x 640 | clock | 48 | 10.2 / -9.9 | 59 |
| Mosport | 3943 | 10 (5+5) | 0/2/8/0 | 984 | 85 | 3/22/19 | - | 1420 x 741 | clock | 45 | 7.1 / -8.6 | 62 |
| Brno | 5403 | 14 (6+8) | 0/12/1/1 | 645 | 510 | 10/22/7 | - | 1857 x 827 | clock | 72 | 7.7 / -5.5 | 82 |
| Charade 1989 | 3941 | 22 (10+12) | 3/11/8/0 | 370 | 370 | 18/22/12 | - | 1202 x 648 | clock | 52 | 10.7 / -9.5 | 86 |