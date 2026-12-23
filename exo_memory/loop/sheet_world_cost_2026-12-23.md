# What the hub's world costs, by frame and by opening: the first sheet (E, with P's opening half; L, 2026-12-23)
**The sheet's error, to be read beside every figure:** in pairs, 4 ms planted in script came out as 4.00 and switching off nothing as 0.30 ms; 4.00 ms planted on the card came out as 2.95 by the card's own clock (74 %), so the card column is a floor. The first run's rows are loose by up to 2.2 ms in script and 1.3 on the card. The opening's three planted delays came out within 4 %.
**Frames:** over the map a frame is 31.0 ms: 19.1 in script, 4.2 on the card. Script follows the draws (342 draws 9.2 ms, 647 draws 11.6, 1,565 draws 19.1); the card is 4 to 5 ms from every place.
**Opening:** whole after 15.7 s the first time and 10.6 the second; shaders hold 11.5 and 6.7 s of that. The nine areas take 43 s more, with a shader in flight for 35 to 40 of them.
**The plan's question,** "The sheet says the time is in light and reflections and not in the pieces": **no.** The rows are under "The plan's question" below.

T-180 at d34b89c, 14 grey boxes for cars, noon, 1600x900, the machine held alone, L's card (RTX 5070 Ti Laptop). No figure here is D's.
Runs: **F1** the first frame run, three places, 30 frames a row, each row set against rows taken seconds apart (09:47Z; `handback/p-l403-frames-E_2026-12-23_evidence/first_table_three_places.txt`). **F2** frames in pairs at the hub's own camera, 60 pairs a row (10:12Z; `paired_hub.txt` beside it). **P** the opening, three rounds (`handback/p-l403-opening-P_2026-12-23.md` and its `_evidence/sheet.txt`).

## The parts of a frame, dearest first (ms saved by switching the thing off: script / card / whole frame)
**The hub's own camera** (F2; error 0.30 / 0.05 / 0.45). Nothing off: 8.9 / 4.5 / 16.4, 342 draws, 3.04 M triangles.
| | script | card | whole | draws | triangles |
|---|---|---|---|---|---|
| the land | 0.75 | 1.22 | 2.00 | 44 | 0.54 M |
| the desert's plants | 0.75 | 0.46 | 1.60 | 72 | 1.02 M |
| the mirror under the cars | 1.65 | 0.00 | 1.55 | 6 | 72 |
| the hub's own garden | 0.95 | 0.26 | 1.45 | 38 | 0.38 M |
| area: farms | 0.35 | 0.03 | 1.25 | 0 | 0 |
| area: nuclear | 0.65 | 0.00 | 0.65 | 35 | 0.04 M |
| area: dam | 0.00 | -0.05 | 0.50 | 0 | 0 |
| inside the error: the screen reflections (card 0.37), the edge smoothing (card 0.66), the reading of the shadows (card 0.45), the dark sheets under things, the other six areas, the mirror field, the solar farm's rows | | | under 0.45 | | |
| the hub's building, the cars, the sky, the finish | never switched off: no row | | about 6 of the 16.4 is left to them | | |

**Outside, looking at the hub** (F1; error 1.1 / 1.3 / 1.6). Nothing off: 11.6 / 3.7 / 20.0, 647 draws, 3.25 M triangles.
| | script | card | whole | draws |
|---|---|---|---|---|
| the edge smoothing (a second opening: between two the whole frame moves by 1.0, the card by 0.03) | 0.83 | 0.92 | 2.37 | 0 |
| the desert's plants | 0.82 | 0.73 | 1.83 | 75 |
| every other row | inside the error | | | |
| the same in pairs | never measured | | | |

**Over the map** (F1; error 1.4 / 0.3 / 1.6). Nothing off: 19.1 / 4.2 / 31.0, 1,565 draws, 4.70 M triangles.
| | script | card | whole | draws | triangles |
|---|---|---|---|---|---|
| area: nuclear | 5.42 | 0.04 | 6.73 | 514 | 0.25 M |
| area: farms | 2.05 | 0.20 | 3.05 | 275 | 0.64 M |
| the edge smoothing (a second opening: between two the whole frame moves by 1.9, the card by 0.06) | 0.80 | 1.30 | 2.85 | 0 | 0 |
| the land | -0.55 | 1.89 | 2.02 | 85 | 0.64 M |
| the desert's plants | 0.90 | 0.77 | 1.82 | 89 | 1.07 M |
| area: dam | -2.85 | 0.10 | -3.30 | 133 | 0.18 M |
| every other row | inside the error | | | | |
| the same in pairs | never measured | | | | |

The dam's row says a frame got longer with the dam gone. That cannot be so; it is the first run's error showing, and the reason its other rows are to be held loosely.
**The mirror field and the solar farm's rows,** each split into shapes and glass: inside the error from all three places (F2, hub: 0.00 / 0.05 and 0.30 / 0.02). All nine areas stood in their far versions at these places. From near: never measured.

## The seconds of the opening, dearest first (P, round 3; planted delays within 4 %)
| | first opening | second |
|---|---|---|
| until the hub is whole | 15.7 s (13.9 to 16.8) | 10.6 s (10.3 to 11.4) |
| of that, shaders | 11.5 s | 6.7 s |
| the step `compile`: it ends when its slowest shader does (`hub-roof`, 4.4 to 5.2 s) | 4.7 to 5.6 s | the same |
| the room's capture | 3.8 to 5.0 s | 5 ms |
| the hub's own script | 1.7 s | |
| sending to the card | 0.4 s | |
| files in flight | 0.26 s | |
| the bench's stand-in for the car scan (not the hub) | 0.9 s | 0.9 s |

**Then the nine areas, 43 s more** (42 to 48). By the seconds each holds in the first opening: nuclear 11 (180 of the 551 shaders), dam 7.6, farms 4.8, solartower 4.5, grandstand 3.5, cliffs 3.1; base about 4.4, solarfarm about 4 and the cave no whole second (these three by my count of the seconds in P's sheet). While they load the page draws: 25 s of the 58 are frames.
**The longest frame while they load:** 83 to 96 ms here, 6 to 9 frames over 50. It is script in an area's own building between two rests: `solartower/field.js`, `cliffs/index.js`, the solar farm's rows.

**The big files.** The program grew 50.46 MB; its new files, packed as it packs them, are 51.04 MB.
| | files | MB | packed | read |
|---|---|---|---|---|
| surface pictures | 26 | 36.4 | 30.5 | 12 reads before the hub is whole, 38 with the areas; ready 0.1 to 14 s after, when first worn |
| shapes | 29 | 45.3 | 13.8 | with their area; ready in 23 to 103 ms |
| the land | 1 | 10.0 | 6.0 | at 2.7 s |
| scripts and the rest | 170 | 2.3 | 0.8 | |

13 files are read more than once, 33.6 MB over: gravel 5 times; concrete, asphalt and sand 4.

## The area the pack should take first, and by which row
**Nuclear.** Over the map it is the dearest row of all: 6.7 ms of the 31.0, 5.4 of it script, 514 of the 1,565 draws (F1; the row is four times its error). In the opening it holds 11 of the areas' 43 s and 180 of their 551 shaders (P). Farms is second by both: 3.1 ms and 275 draws; 4.8 s.
What these rows cannot say: what nuclear costs in its close version, or from its own road.

## The plan's question
"The sheet says the time is in light and reflections and not in the pieces: then the pack helps the game and the loading but not the hub's frames, and piece 4 comes before piece 2." **No, by these rows:**
- Over the map (F1): the pieces nuclear and farms alone are 9.8 ms of the 31.0. The light and reflection rows together: the edge smoothing 2.9 (1.3 of it on the card; its whole is loose by 1.9), and the mirror, the screen reflections, the shadows' reading and the dark sheets all inside the error.
- At the hub (F2): the land, the plants and the areas 7.5 ms; the mirror 1.55; the screen reflections, the smoothing and both shadow rows inside 0.45 each.
- Script is 9 to 19 ms of every frame and rises with the draws; the card is 4 to 5 ms and does not.
What they cannot say: the card column reads low by about a quarter; the hub's own building, the cars and the finish have no row; nothing was taken at night, from near an area, at his window's size, or on D.

## Never measured: each needs the whole run
Pairs outside and over the map. Any area's close version. The hub's building, the cars (real ones too), the sky, the finish. The mirror field and the solar farm from near. Night. The taking of the sun's pictures (about every 24 s). The card between passes. Pictures held in memory. Why the second opening compiles 91 shaders of `compile` again. All of it on D.

## The one command that makes the same sheet on D
`node consonance/benches/bench.js use frame-times --checkouts <a T-180 checkout> --sheet yes --plant 4 --frames 60 --opening yes --times 3 --opening-plant outside/land.bin:900`
His game and hub closed; it holds the machine alone, about 10 minutes for the frames and 3 for each round of the opening. `node consonance/benches/bench.js show frame-times` lists every setting.
