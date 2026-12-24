# The steps

Each step says what to do, what he sees, which tool or file, and what the mistake already cost. Paths starting
`exo_memory/` are the room's. Paths starting `app/` or `tools/hub-` are in the T-180 Track Builder repo; its `MAP.md`
(lines 154 to 177) is the index. `DIG` = `exo_memory/research/world_from_an_idea_2026-12-24/`.

## 1. His sentence

- Write it down word for word, with the time. Where: the look note of the night (the pattern is
  `exo_memory/loop/note_l405_his_look_2026-12-24.md`: one row a subject, his words, "may land").
- Write one line for what the thing is FOR, from his words: what you do there, or what he wants to feel. Example, written
  too late: the south loop is "you drive it to see the mirrors". That line would have saved three rounds.
- Before any piece goes to a builder, hold it against a line of his. A piece with no line is yours, and he never asked.
- A question of his gets an answer. A loose word ("if you think so") is not an order. Do what he said, not more.
- A real thing he names ("like the hoover dam", "a japanese togue", "willow springs ... mixied with nurburgring") is the
  surest direction he gives. Look that thing up.
- **Already paid for:** a car driving inside the hub (never asked); a saucer built as a gas station (he wanted "normal
  building almost themed as it with a few set pieces"); a road moved behind rock and two canyons cut, to answer a
  question. `DIG/03_his_taste.md`, section 4, has the list of misreadings.

## 2. The real thing, looked up

- Send helpers at once, in parallel: one question each, one file each, ten to fifteen minutes. Every line marked as read
  on the page, seen in a search result only, or the helper's own. One helper measures what we have today, so the outside
  figures land on something real.
- Do not wait for them before step 3. The first picture and the research run together.
- The research goes to whoever builds: every packet names what to read first.
- **Open these, by what you are making. Copy nothing.**
  - Land shaped for a road, hairpins, cuts and fills, walls: `exo_memory/research/land_shaped_for_roads_2026-12-23.md`
  - Roads a car is glad to drive, the ground beside a road, a network, real desert roads:
    `exo_memory/research/roads_for_real_cars_2026-12-24.md` (start at "The answer in twelve lines")
  - A race circuit and the place round it: `exo_memory/research/race_circuit_2026-12-24/`
  - Sizes at speed: `exo_memory/research/world_scale_for_speed_2026-12-14.md`
  - The look and his eight principles: `exo_memory/research/t180_hub_design_philosophy_2026-12-21.md`,
    `exo_memory/research/hub_world_design_2026-12-22.md`, `exo_memory/research/world_areas_refs_2026-12-22.md`
  - The world inside Assetto Corsa: `exo_memory/research/world_into_assetto_2026-12-23.md`
- **Already paid for:** from 12-01 to 12-21, 19 of 118 packets named any research file. His word: "shouldnt the builders
  who actually do the design work see the research too?"

## 3. A picture before a build

- **Versions, on one page, in minutes.** Two to four clearly different ones, side by side, your pick said. He often asks
  for a mix and then picks one. Four fountains: picked in under 20 minutes. Two nights: picked in one.
- **How to make them cheaply:** a concept in Blender from a throwaway script; a view from above by a short script on the
  baked land (`tools/README.md`); a look mocked as a patch on a worktree that is thrown away. Nothing here is the build.
- **A model to ride:** the baked heights of the piece of land, the line laid on them, a few named views, a ride at a car's
  and a T-180's real speeds, and the old way one button from the new. No library and no server: one page. What makes it
  worth it: everything that stands is in it (roads, river, the mirrors), and the land round the line is shaped first.
- **His page:** one private page a subject, reused all night. New pictures go on the same page and he is told when.
- **Pairs:** today beside new, same camera. Choices as today beside A beside B. A built thing beside the picture he
  picked: that look costs a minute and comes before he sees it.
- **Everything that stands is on the picture,** not only what is new. He caught a map without the old roads, and a
  circuit without the road beside it, within 22 minutes of each other.
- **Draw it to scale.** A map with the hub six times too big cost a round of its own.
- **One question a page,** and the page goes up whole, not in parts.
- Tell him what is weakest and what is not measured before he says yes.
- **Already paid for:** the hub built for 3.5 hours before a still ("looks like a costco"); the built Ring shown without
  his concept beside it (about 90 minutes and four more showings); the map's size argued in kilometres for 8 days.

## 4. He draws on it

- **Give him something he can draw on:** the land from above, flat, square, north up, with a scale and everything that
  stands. Plain, so his pen colours stand out. Ask what the picture can answer: "are these the right roads".
- **Keep the clean picture you gave him,** with its half-width in metres and two things on it whose distance apart you
  know. The tracer lays his screenshot over it to find the scale, and cannot work without it.
- **He screenshots it and draws.** He also writes the instruction into the picture's file name. Read both.
- **Read his lines off as data** (`tools/README.md`, `trace3`). You pick points along each stroke by eye. The tracer
  pulls each to the middle of his colour, turns pixels into metres, and prints the ground's height under each point. It
  does not find a line by itself and it does not fit the line to the ground; smoothing and laying a road are later
  tools. It knows red and orange; for another pen colour, add its rule.
- Keep the lines in a file by name (the pattern: `exo_memory/loop/map_l405_his_lines.json`). Tonight's lines were good to
  15 to 40 m.
- **"not word for word how i drew it, but the idea behind it"**: fit the idea to the ground. But do not improve the
  line. Trace it with enough points (about 100 a line), or he will say "you sharpened the hairpins".
- **Show it back within ten minutes,** his line on the ground, old and new together.
- **What goes back to him is the ground's answer** (a rock stands on the line; a canyon was found under it), never the
  line itself. His eye reads the land better than a search of it does: his road lay along a canyon the search had missed.
- Each round is short. It is still a round: the rim roads took three in 18 minutes.
- **Already paid for:** his words alone about the road through the fountain were read the wrong way round; his drawing
  twelve minutes later settled it. The whole account, minute by minute: `DIG/02_two_nights_12-23_12-24.md`, sections 2 to 4.

## 5. The land first

- **The true order** (the code's, not the plan's first draft): where the places stand (`app/home/world/areas/plan.js`)
  and the lines of roads, river and ditches (`app/home/world/outside/network.js`) -> one bake (`node tools/hub-land.cjs`,
  then `node tools/hub-lake.cjs`) -> the land shown to him bare -> the places built on it -> the roads drawn and their
  roadside laid (`app/home/world/roadside/`) -> stops and small things -> the light tuned. The sky and the one sun open
  with the land; what comes late is tuning them.
- **Settle the sizes before a place stands:** the map's size, the walls' height, the biggest thing (a dam). The ruler is
  one car length, 5.60 m, in `app/home/world/outside/sizes.js`. Check a big thing against a small one.
- **Give a road its reason in the ground:** a road bends because of something. Shape the land for the road before the
  road is drawn. His word, 12-23: "before you lay the roads, you need to landscape into the world mesh".
- **A road climbs where the rock lets it.** Hairpins belong on a slope or a fall of loose rock; a cliff cannot be
  zigzagged. Three turns of unlike size on the rubble, one long climb along the wall, then round the end of the rock.
  Paid for on 12-24, 05:42: ten legs of one length, 32 to 40 m apart, on one wall, built and shown before anyone looked
  from the air. His words on it: "this one looks unnatural or even bad". Our own research of that night had said so.
- **Look at every road from the air before it is baked,** and lay a ruler along two legs: if it fits both, draw again.
- **Size every cut thing to the grid.** The tool works on 5 m; tiles go down to 1.25 m only where asked. A ditch 1.6 m
  wide cannot be cut. A line slantwise over cells is a saw.
- **Mind the file.** The push gate refuses a file over 10,000,000 bytes; the land is split in two for that reason.
- **A new world has no one description file yet.** The desert is hard-wired: the map's size is a constant in three places,
  and the tool holds this canyon's gaps and side canyons as lists. A second world means either a copy of `outside/`,
  `areas/plan.js` and the tool, or first pulling those numbers out into a description. That choice is the panes'. Say it
  to him before promising a second world in an evening. `DIG/04_costs_and_mechanics.md`, part B section 2.
- **Already paid for:** roads drawn first and the land bent to them, so the network is being made twice; a scale change
  after places stood, which took a whole lap and left a dam's ends 95 to 138 m inside rock.

## 6. Split by place, joined twice

- **One place, one folder, one seat:** `app/home/world/areas/<name>/index.js` with one `build(ctx, place, kit)`, its row
  in `areas/plan.js`. A place that fails is left out and the rest carry on.
- **What holds for every piece stands once,** in a common file the packets point at (the pattern:
  `exo_memory/loop/common_d767_2026-12-23.md`).
- **Two joins.** One seat joins the land and bakes it: it takes each branch as it is posted ready and changes only the
  lines where two meet. The first bake does not wait for late branches; they go into the next. Another seat lands it.
- **The join's two checks:** he must not see where one builder's ground ends and the next begins; and a car must not be
  able to leave the map (`tools/README.md`, the flood check: it must say `edge cells 0`).
- Where every branch meets, so plan for it: the land tool, `outside/network.js`, `outside/desert.js`,
  `outside/landdraw.js`, `roadside/index.js`.

## 7. One look a piece, and one test run in the night

- Each piece gets one look by its maker, then goes on his page in pairs. His words go into the look note with the time.
  No line there means no yes.
- "Liked" is not "land it". A yes from pictures is a yes to go on: "hard to tell for sure i need to see it in game".
- **No test rounds between his word and the next look.** One run in the whole night, on the merged tree, by the seat that
  lands. The rule and its gate: `consonance/src-tauri/brief/COMMITTEE.md`, "One run". He named this three times in 24
  hours before it held.
- **No estimates read off an old clock.** Say when the next picture comes, and make it minutes.
- **Pictures and the machine:** a headless browser is a heavy run; while a timing hold stands, run nothing at all; begin
  a look with both slots free; for any timing of the hub, hold the camera, or the idle shots are in the figure. The
  `heavy-run-lock` skill points at the rules.
- Pictures of his, and other makers' models, stay out of the public repo.

## 8. Into his hands early

- **A try build:** the real program on his machine from a scratch branch that is never pushed. He opens it as always,
  goes to Drive, presses F7 and flies out. Tonight: 25 minutes from his word to a build he could open.
- It answers what pictures cannot: how it drives, how big it feels at speed, how dark the dark is, how it runs. A look
  that only exists in motion needs this from the start: one theme took about 29 hours of notes on running builds.
- The program that was there is kept beside it as the way back. He is told first what is not measured.
- How it is made, what stays out: `exo_memory/loop/map_l405_try_build_2026-12-24.md`.
- **The track is his.** The room makes the world whole first. Then he sees it and builds the track into it. His words,
  12-24: "you make the world first, then once its complete, i see it, and build the track into the environment with my
  creativity." Keep no ground empty for it and build none of it for him.

## What this page cannot tell you

- Whether the drawing step is quick all the way to a built thing. By 05:40 on 12-24 nothing he drew that night was built
  with his yes. "Quick" in the record means quick to the next picture.
- How much of that night's speed was the drawing and how much was that the tests had been cut 45 minutes earlier, and
  that maps are quicker to redo than builds. The record cannot split them. `DIG/02_two_nights_12-23_12-24.md`, section 4.
- How a second world is described. Nobody has made one.
