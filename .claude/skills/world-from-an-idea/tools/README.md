# The map tools

Rough tools the librarian wrote on 2026-12-24 while laying out a 12 km desert world with the keeper. They answer questions about a world's land and lines from the builder's own files. They read only: nothing in the builder is changed. Each writes only the file you name on its command line.

They were made for one world. The paths and pictures now come in as arguments, but several still hold that world's numbers (see "Still hard-wired"). Read that list before you trust one on another world.

## What they all need

- **Node** (checked on v24). No npm package, except `look.mjs`.
- **A builder tree**, given as `T180_BUILDER=<builder>` (the folder that holds `app/home/world/`). `map_l405_flood.mjs` takes it as its first argument instead. From it they import:
  - `outside/land.js` and read `outside/land.bin` (the heights): every tool but `fit`, `trace2`, `trace4`, `look`, `png`.
  - `outside/network.js` (`ROADS`, `RIVER`, `curve`, `even`, `runs`): `over`, `loop2`, `room`, `draft3`, `full`.
  - `areas/plan.js` (`AREAS`): `over`, `loop2`, `room`, `full`.
  - `outside/roadline.js` (`layRoad`): `board`, `fit`.
- Not every tree has all four files. On 2026-12-24 `roadline.js` was only in the valley worktree; the builder's `main` (271ebac) had `network.js` but no `roadline.js`. Look before you run.
- Node prints a "module type" warning on stderr for the builder's files. It is harmless.
- Map axes: x grows to the west, z to the north, the hub is at 0,0. Pictures are drawn north up, west left.

## The tools

### trace3.mjs: his drawing to metres (the one to use)
- **Asks:** he drew lines on a picture of the map; where are those lines in metres, and how high is the ground under them?
- **Takes:** `<drawn.png>` his picture with the strokes on it · `<base.png>` a clean top-down picture of the land that you made (square, the hub in its middle) · `<sheet.json>` what is known about the two pictures · `<points.json>` points you read off his strokes by eye, in pixels of his picture: `{"name": ["red" | "orange", [[x,y], ...]], ...}`.
- **Gives:** prints the fit, then for each line its length and `x,z:height` for each point. Writes `<out.json>`: `{"name": [[x,z], ...]}` in whole metres.
- **Needs:** `land.js`, `land.bin`, `png.mjs` beside it.
- `T180_BUILDER=<builder> node trace3.mjs <drawn.png> <base.png> <sheet.json> <points.json> <out.json>`

`sheet.json`: `{"half": 7000, "span_px": 207, "span_m": 1590, "hub_x": [775, 830], "hub_y": [505, 575]}`
- `half`: the base picture covers from -half to +half metres each way, so one base pixel is `2 * half / width` metres.
- `span_px`, `span_m`: two things you can see in his picture and know on the map, their distance in his pixels and in metres. This is the first guess at his picture's scale. (That night: the hub and the south of the ring, 207 px and 1590 m apart.)
- `hub_x`, `hub_y`: the window of pixels in his picture where the hub must be.

**How a drawn line is found.** It is not found by itself. You read points along each stroke by eye and list them. Each point is then pulled to the middle of the stroke: of the pixels within 9 px of it, those of the stroke's colour are averaged, and the point moves to that average. Red is r > 215, g < 55, b < 55. Orange is r > 235, 140 < g < 190, b < 60. If 15 or fewer pixels match, it prints `no stroke at x y` and leaves the point where you put it.

**How pixels become metres.** His picture is a screenshot at an unknown zoom and shift, so it is first laid over the base picture. 5000 fixed sample points are taken in the base (clear of its edges). For a trial scale `s` and shift `bx, by`, the brightness (r + g + b) of the base at `x, y` is compared with his picture at `s*x + bx, s*y + by`; each difference counts at most 150, and at least 2200 samples must land inside his picture. The search tries scales from 0.88 to 1.12 of the first guess in steps of half a percent, and the hub at every third pixel of its window, then refines three times with smaller steps. It prints the error, `s`, `bx`, `by` and the metres a pixel. Then, with `M` the metres a base pixel:
`x = half - ((px - bx) / s + 0.5) * M` and `z = half - ((py - by) / s + 0.5) * M`, rounded to a metre.
So it needs to know: the base picture's extent in metres, that both pictures are north up with west on the left, a rough scale, and roughly where the hub is. His strokes are part of what is compared; they cost a little error and did not spoil the fit (8.300 m a pixel that night).

**How the line is fitted to the ground.** It is not. The tool only prints the ground's height under each point (`land.at(x, z)`), so you can see where a line climbs rock. Smoothing comes later (`NET.curve` in `over` and `full`), and laying a road on the ground is `board`'s job.

### trace2.mjs: the earlier trace, which finds patches by itself
- **Asks:** where are the yellow and red marks on his picture, and what ground does his red ring enclose?
- **Takes:** `<drawn.png>`, `<base.png>`, `<sheet.json>` as above plus `"ring_centre": [x, y]`, a pixel inside his red ring.
- **Gives:** the same fit; then every patch of touching pixels (4 neighbours, more than 60 pixels) of yellow (r > 235, g > 210, b < 60) or red (r > 225, g < 45, b < 45): its size, its box on screen, and its left and right ends in metres. The largest red patch is walked from the centre every 10 degrees, taking the middle of the stroke, and written to `<out ring.json>` as a closed line, with its area in km2.
- **Needs:** `png.mjs` only. No builder.
- `node trace2.mjs <drawn.png> <base.png> <sheet.json> <out ring.json>`
- Use it for blobs and one closed ring. It cannot follow an open, winding line: it gives two ends, nothing between.

### trace4.mjs: the later trace, for a dense drawing
- **Asks:** the same as trace3, when the strokes are too close for a 9 px pull.
- **Takes:** as trace3, but `<points.json>` is `{"name": [[x,y], ...]}`; the line named `wall` is checked as orange, all others as red. That night the points were read off crops enlarged four times; turn such points back first: `x = crop's left edge in his picture + (x in the crop - the crop's offset) / 4`.
- **Gives:** the fit; `off the stroke name x y` for each point not on its colour; each line's point count and length; `<out.json>`. No point is moved. No heights.
- **Needs:** `png.mjs` only.
- `node trace4.mjs <drawn.png> <base.png> <sheet.json> <points.json> <out.json>`

**Which one.** `trace3`. It is the only one that corrects your hand (the pull to the stroke's middle) and tells you the ground under the line. `trace2` came first and only suits blobs and a ring. `trace4` came last and made the lines the night ended on (267 points, 1 off the stroke), because the drawing had grown too dense to pull points safely; it trusts your eye and only checks it.

### over.mjs: the land from above, with any lines on it
- **Asks:** what does this piece of land look like, with the roads, the river and my lines on it?
- **Takes:** the window in metres as `X0` (west) `X1` (east) `Z0` (north) `Z1` (south), `M` metres a pixel (5). Optional: `DRAFT=<draft.json>` with `ring`, `east`, `west` lines · `LINES=<lines.json>` as `[{"p": [[x,z],..], "w": px, "c": [r,g,b], "smooth": true}]` · `PTS='[[x,z],..]'` green dots · `CLEAN=1` a plainer look · a second argument `<plan.json>` with `field`, `river`, `loop`, `feet`.
- **Gives:** writes `<out.png>`; prints each area's place and its distance from the mirror field, and the river's points.
- **Needs:** `land.js`, `land.bin`, `network.js`, `areas/plan.js`.
- `X0=0 X1=-3500 Z0=-500 Z1=-6300 M=5 T180_BUILDER=<builder> DRAFT=<draft.json> node over.mjs <out.png> [plan.json]`

### board.mjs: lay a circuit and drive it
- **Asks:** does this list of corners lay as a road, how long and steep is it, how fast is each corner, where does a car go light, what is the lap time?
- **Takes:** `<plan.json>`: `corners` `[[x, z, radius], ...]`, `heights` (`[metres along, height]` or `[[x,z], height]`), optional `view` `[x0, x1, z0, z1]` and `extra` lines. A scale in metres a pixel (4). Optional `<area.json>`, a closed line drawn in red.
- **Gives:** prints length, low and high, climb, steepest grades; a lap for three simple cars (hatch, gt3, t180); each corner with radius, turn, grade and speeds; where a gt3 goes light (over 0.35 g); the nearest the line comes to itself. Writes `<out.png>` (the line coloured by gt3 speed) and, beside it, `<out>.json` with the laid line, heights, lean, bend and speeds.
- **Needs:** `roadline.js`, `land.js`, `land.bin`.
- `T180_BUILDER=<builder> node board.mjs <plan.json> <out.png> 4 [area.json]`
- `SKETCH=1` draws that night's planned south rock over the land instead of the land as it is. (The original did this unless `REPO` was set.)

### fit.mjs: make a corner list lay
- **Asks:** where two corners overlap, how far must their radii come down?
- **Takes:** `<plan.json>` as for board. **Gives:** prints `corner i old -> new`, writes `<out plan.json>`. Takes 4 % off the two radii each time `layRoad` refuses, up to 400 times.
- **Needs:** `roadline.js`.
- `T180_BUILDER=<builder> node fit.mjs <plan.json> <out plan.json>`

### grid.mjs: heights on a grid
- **Asks:** how high is the ground here? **Takes:** six numbers; x and z count down, so give the larger first. **Gives:** a table of heights in metres.
- **Needs:** `land.js`, `land.bin`.
- `T180_BUILDER=<builder> node grid.mjs 0 -3500 -500 -6300 500 500`

### prof.mjs: the ground under a laid line
- **Asks:** what is the land under the road and 60 m to each side? **Takes:** the `.json` that board writes, and metres between rows (60). **Gives:** rows of `metres along: road height | left, under, right`.
- **Needs:** `land.js`, `land.bin`.
- `T180_BUILDER=<builder> node prof.mjs <line.json from board> [60]`

### loop2.mjs: a line's length and the rock it meets
- **Asks:** how long is this line, where does it go through rock, how near does it pass the mirror field and the panel farm?
- **Takes:** `<points.json>` `[[x,z], ...]`. **Gives:** prints the length, metres through ground above 45 m with each cut's start and end, the ground every 250 m, and the two least distances. Writes `<out.json>` as `{"loop": points, "feet": []}`, which `over` takes as its plan.
- **Needs:** `land.js`, `land.bin`, `network.js`, `areas/plan.js`.
- `T180_BUILDER=<builder> node loop2.mjs <points.json> <out.json>`

### room.mjs: how much room a road has by the mirror field
- **Asks:** along the line, how far is the field's fence, the rock on the outer side, the river? **Takes:** a draft json with the line under `big`. **Gives:** a row every 250 m, the least distances, and where the rock begins at each bearing round the field.
- **Needs:** `land.js`, `land.bin`, `network.js`, `areas/plan.js`.
- `T180_BUILDER=<builder> node room.mjs <draft.json>`

### draft3.mjs: a first draft of the roads
- **Asks:** given the ring as hand-set corners, where would the ring, two back roads and the big loop run, by least cost over the ground on a 20 m grid?
- **Takes:** `<ring.json>` `[[bearing, metres out, bend radius], ...]`. **Gives:** prints each road's length, least radius, share of tight bends, highest and roughest ground; writes `<out.json>` with `ring`, `west`, `east`, `big`. A third argument prints each bend.
- **Needs:** `land.js`, `land.bin`, `network.js` with roads named `rim road`, `to the nuclear plant`, `to the solar farm`.
- `T180_BUILDER=<builder> node draft3.mjs <ring.json> <out.json>`

### full.mjs: the whole map with every line
- **Asks:** what does it all look like together? **Takes:** half-width in metres, pixels, and three files: his lines (`roads` with `k`, `p`, `c`), the draft from draft3, and the night's lines (`river`, `loop`, `wall`, `east`, `west`, `airfield`, `fork`, `spur`, `joins`, `small`, `circuit`). `LANDBIN=<land.bin>` to use heights other than the builder's own. **Gives:** `<out.png>`, and the new roads' lengths by kind.
- **Needs:** `land.js`, `network.js`, `areas/plan.js`, and a `land.bin` made for that `land.js` (another grid is refused).
- `T180_BUILDER=<builder> node full.mjs <out.png> 7000 1400 <his_lines.json> <draft.json> <full_lines.json> [cx cz]`

### map_l405_flood.mjs: can a car get out of the map?
- **Asks:** starting at the hub and crossing only ground no steeper than 45 degrees, how much of the map is reached, and where does it reach the edge?
- **Takes:** the builder, an output picture, and optionally more walls to try, in metres. **Gives:** prints the share reached, the ways out (count, x, z, height) and the shortest way out; writes a picture, reached ground in blue, walls in yellow.
- **Needs:** `land.js` (with `HALF`), `land.bin`.
- `node map_l405_flood.mjs <builder> <out.png> "[[[x,z],[x,z]]]"`
- It always adds two walls from that night (see below). On another world they are wrong.

### look.mjs: a page as a picture
- **Asks:** what does this page look like? **Takes:** an html file. **Gives:** a png of the whole page at 1500 wide.
- **Needs:** the npm package `puppeteer-core` installed somewhere (`PUPPETEER_FROM=<that folder>`) and a Chrome or Edge (`BROWSER=<the program>`). It drives a browser, so it is a heavy run.
- `PUPPETEER_FROM=<folder> BROWSER=<program> node look.mjs <page.html> <out.png>`

### png.mjs
Reads a png for the trace tools: 8 bits, RGB or RGBA, not interlaced. Not run by itself.

`w.sh` (wait until no hold file stands, then run) was left out: it is one machine's hold path and nothing else.

## Still hard-wired

What each original held. "Now" says where it went; the rest is still in the code.

| tool | was hard-wired | now |
|---|---|---|
| trace2 | a screenshots folder under a user's name and the start of a file name; `fit.png`; out `circuit_area.json`; half 7000; scale guess (657-448)/1590; hub window 770..825, 415..480; ring centre 1130,1150 | all arguments or `sheet.json` |
| trace3 | `his_0457.png`, `fit.png`; out `his_climbs.json`; a worktree path; half 7000; scale guess (747-540)/1590; hub window 775..830, 505..575; the 110 or so points of his five lines | arguments, `sheet.json`, `points.json` |
| trace4 | as trace3; out `his_climbs2.json`; six crop origins at 4x; 267 points | the same; the crop sums are yours to do |
| trace, all | **still:** the colour rules; the 9 px pull and its 15 pixels; the sample margins (180, 230, 420 px), which want a base picture well over 420 px; in trace4 the line name `wall` means orange | |
| over | a worktree path (or `LAND`); a draft file's path, always read | `T180_BUILDER`, `DRAFT` (left out, those three lines are not drawn) |
| over | **still:** the area `solartower` must exist, and a white circle of 1446 m is drawn round it; black dots every 500 m over x 0..-3500, z -500..-6300 unless `CLEAN`; the draft's keys `ring`, `east`, `west`; all colours | |
| board | two worktree paths; a circuit-area file under a user's name | `T180_BUILDER`; the area file is the fourth argument |
| board | **still:** the default view -500..-5000, -4700..-7150; `FOOT`, the outline of that night's planned south rock, and its heights (`SKETCH=1`); the three cars; corners count under 700 m radius; light means over 0.35 g | |
| fit | a worktree path | `T180_BUILDER` |
| grid, prof | a worktree path (prof: or `REPO`) | `T180_BUILDER` |
| loop2 | the 45 points of one loop; a worktree path; out `loop2.json` | arguments |
| loop2 | **still:** rock is ground above 45 m; areas `solartower` (fence 1446 m) and `solarfarm` (820 by 620 m half-sizes) must exist | |
| room | a worktree path; a draft file's path | `T180_BUILDER`, first argument |
| room | **still:** area `solartower`, fence 1446 m; the key `big`; rock is 9 m above the road | |
| draft3 | `ring.json` and `new.json` in the folder it ran from | arguments (the builder moved from first argument to `T180_BUILDER`) |
| draft3 | **still, and it is most of the script:** half 6000 on a 20 m grid; the mirror field as a no-go circle at -1315,-2696, 1500 m; the ring's inside 1560 m; the ends of every road; the three road names; the pins | |
| full | the builder as first argument; a land file's path; `his_lines.json`, `new.json`, `full_lines.json` in its folder | `T180_BUILDER`, `LANDBIN`, arguments |
| full | **still:** the fold at 7670 m beyond the land's edge; the keys of the three files; all colours and widths | |
| flood | nothing machine-bound | a usage line only |
| flood | **still:** two walls of that night's world (a short one near 3014,-4269 and the long south-west one); 45 degrees; 8 m cells; a way out is counted from 4200 m from the hub | |
| look | a folder under a user's name that held `puppeteer-core`; three browser program paths | `PUPPETEER_FROM`, `BROWSER` |

## Checked on 2026-12-24

Each original was run as it stood, from a scratch folder holding the originals and the files they read by bare name, and the clean copy was run with the same inputs. Only the librarian's journal of the night was searched for the commands, and it records none of them except `fit` (in a chain script: `fit.mjs plan6.json plan6f.json`); the others are the plainest run each script allows. Printed text (stdout) was compared byte for byte, files by size and SHA-256 (first 12 shown). stderr was left out: it holds only node's module warning, which carries a process number.

`<rim>` and `<valley>` are the two builder worktrees the originals pointed at (the rim land, and the valley with `roadline.js`). `<circuit>` is the librarian's folder of plans from that night.

| tool | command (clean copy) | result | what differed |
|---|---|---|---|
| trace3 | `T180_BUILDER=<rim> node trace3.mjs his_0457.png fit.png sheet.json points.json out.json` | same | nothing. Text 1947 bytes `96035e394731`. The json also equals the one written that night. |
| trace2 | `node trace2.mjs <his screenshot> fit.png sheet.json out.json` | same | nothing. Text `73c3e64df475`, json 505 bytes `b63ceb12a053`, equal to that night's. His screenshot was read where it lies. |
| trace4 | `node trace4.mjs his_0457.png fit.png sheet.json points.json out.json` | same | nothing. Text `229aaf1266e9`, json 3524 bytes `18bfe0298fe0`, equal to that night's. |
| grid | `T180_BUILDER=<rim> node grid.mjs 0 -3500 -500 -6300 500 500` | same | nothing. 728 bytes `258e41ef3284`. |
| fit | `T180_BUILDER=<valley> node fit.mjs <circuit>/plan6.json out.json` | same | nothing. Text `21597142115f`, json `a084418cf9af`. |
| board | `T180_BUILDER=<valley> SKETCH=1 node board.mjs <circuit>/plan6f.json out.png 4 circuit_area.json` against the original with no `REPO` and a fourth argument | same | nothing. Text `5ecab3054196`, png 460133 bytes `69ad3e11209c`, json `35f844f61447`. |
| board | `T180_BUILDER=<valley> node board.mjs <circuit>/plan6f.json out.png 4` against the original with `REPO=<valley>` | same | nothing. png 356293 bytes `e27eae603e4c`. |
| prof | `T180_BUILDER=<rim> node prof.mjs board.json` | same | nothing. 3820 bytes `84c8d0a3ba7d`. |
| over | `X0=0 X1=-3500 Z0=-500 Z1=-6300 M=5 T180_BUILDER=<valley> DRAFT=<draft> node over.mjs out.png <circuit>/south1.json` | same | nothing. Text `4f6c06b68b0f`, png 781097 bytes `aef7efb5aab5`. |
| loop2 | `T180_BUILDER=<rim> node loop2.mjs points.json out.json` | same | nothing. Text `60b8f617f7c7`, json `5fcfbe60ece5`. |
| room | `T180_BUILDER=<valley> node room.mjs <draft>` | same | nothing. 1933 bytes `c9a9b42c7483`. |
| draft3 | `T180_BUILDER=<valley> node draft3.mjs ring.json out.json` | same | nothing. Text `b347cad5c81f`, json 111875 bytes `e4eb672ff830`. But neither equals the draft file kept from that night (111793 bytes): it was made on other land or another tree, not found. |
| full | `T180_BUILDER=<rim> LANDBIN=<circuit>/rimland.bin node full.mjs out.png 7000 1400 his_lines.json draft.json full_lines.json` | same | nothing. png 2549565 bytes `892540a9f38e`. With `<valley>` both refuse alike: that land file is for another grid. |
| flood | `node map_l405_flood.mjs <valley> out.png` | same | nothing. Text `3bd0c7e56319`, png 2128433 bytes `c6cc7739e823`. |
| look | not run (it drives a browser) | not checked | only `node --check` and its usage line. |

`points.json` and `sheet.json` for the traces, and the points for `loop2`, were taken out of the originals by a script, not retyped. None of them, no picture and no json of his lines is in this folder.

Not checked: `over` with `CLEAN`, `PTS` or `LINES`; `over` with no `DRAFT` (the one path that differs from the original, which always read the draft); any tool on a world other than that night's.
