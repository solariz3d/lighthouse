# The world pass: a background that belongs to what is going on

## Why this pass exists (his words, 2026-11-29, after watching the fourth draft)

- "it looks good, except one thing that is glaring is useless background for most of the video"
- Asked which he meant, the dead world or the small lamps added at the edges: "1. the world itself is dead ur right.
  2. both really yeah useless lamps no point, like the background should in a way be connected to the context of what is
  going on in a way as well, just like in a nutshell videos"
- "dont forget the in a nut shell research"

Earlier, and still binding: "think of like the current design we have, and then that kurgazat in a nut shell formula, not
rlly the style but how they tell a visual story". So the film keeps its own look (lit 3D, candles and lamps, warm light
against a cool night) and takes their way of using a background.

## What their frames show (looked at, not read about)

The research note (`exo_memory/research/kurzgesagt_visual_storytelling_2026-11-28.md` in the lighthouse repository) said
its biggest gap was that nobody had looked at their pictures. On 2026-11-29 the seat looked at 71 published frames of two
of their videos ("Optimistic Nihilism", 2017, 38 frames; "Is Our World Broken?", 2024, 33 frames; the screenshots in
Gigazine's two walkthroughs). What is in them:

1. **There is no neutral stage.** In every frame the whole rectangle is a place, or a field of colour, that belongs to
   that sentence: a yellow desert for "a strange place", a server hall, a cave with paintings, a wheat field, a
   supermarket shelf, a street at night under one lamp. Nothing stands on a default floor under a default sky.
2. **The place changes when the idea changes**, about once a sentence, and the colour of the whole frame changes with
   it: warm yellow for comfort, navy and purple for fear and vastness, back to yellow for a life lived.
3. **A setting is two to four layers of big flat shapes:** something near at the corners or sides, the subject's own
   ground, a far layer (zigzag mountains, a block skyline), then the sky. Each layer is one or two tones.
4. **No area is dead flat.** The "empty" parts carry a quiet pattern in nearly the same tone: swirls in the sand, bands
   in a red field, stars and soft dark shapes in a navy sky.
5. **Settings come back with a changed meaning:** the same mountains by day and by night; the hourglass on a red field
   and later on a purple one; one city skyline opening the film and, changed, closing it.
6. **When the subject is a number, the background becomes the number:** "5,200 weeks" stands on a field of 5,200 dots.
7. **Darkness is a place too.** The space frames are never plain: stars, a galaxy, big soft shapes at the corners.
8. **The subject is small in a setting that establishes, and large in one that feels.**

## The rules of this pass (a part is checked against these)

1. **Every scene has its own place.** A scene is a run of sentences on one idea. Its background says where we are and
   what this is about in one look. The settings are listed part by part below; you may improve one, never skip one.
2. **The air changes with the idea.** Each scene has an air (the sky's colours, `world.AIRS`). Cross from one to the
   next over about 1.5 s at the scene change (`world.mix`), or change it on a cut.
3. **Build in layers of big shapes, not dots.** A far layer (60 to 150 m: the ring of land, a town, giant silhouettes),
   a middle layer (12 to 45 m: the setting's main shapes) and, where it helps, a near frame (a dark shape at a top
   corner or a side, never at the bottom centre). In a wide picture the setting should fill at least a third of the
   frame above the floor line. Paint each layer through `k.world.tone(colour, depth)`, deeper for farther.
4. **The ground belongs to the setting.** Beyond the place where things stand, the floor may become the setting's
   ground: paving, boards, a road, fields, water, sand. Flat backdrop paint takes no light and no shadow, so use it
   only where nothing stands on it; under and beside the pictures use ordinary lit kit materials (seams, stones, a
   path) and keep them quiet.
5. **The setting moves with the narration.** At least once in each scene something in the background answers the line
   being said (the lines are named below). These are context, not decoration.
6. **Settings return.** Where the script calls back to an earlier part, bring that part's setting back, changed. The
   returns are listed below.
7. **A background must not say more than is true.** It shows the place a sentence is about, or the metaphor the part
   already uses, and adds no claim. No figures: nobody is drawn in a backdrop. Other people are windows in a far town
   (`k.world.town`), lit in lamp colours; other minds like the narrator are warm windows. Blue (`kit.HIS`) is never
   used in a backdrop. Mint is only the other company's place (part 11). Red is never used in a backdrop.
8. **It never competes.** Darker and lower in contrast than the pictures in front of it; nothing in it as bright as a
   flame; nothing behind or beside a number or a word while it is on screen; nothing that matters in the lowest 14% of
   the frame (captions).
9. **Take out what had no point.** Remove the small lamp-and-candle groups added at the edges in the last pass (the
   "edge life", `mini_lamp` / `mini_candle` groups and their lights), and the foundation's far pairs of sparks, in every
   picture where the narration is not about other people. Where it IS about other people (listed below), they become a
   town's windows or stay as they are. Keep every other thing the last pass added (reactions, weight, prop detail,
   camera drift).
10. **The pictures in front are not touched.** No change to any existing picture, beat, camera, cut, light, the moon or
    the floor under the pictures. This file's tools cannot light the picture (see `world.py`), which is what makes
    that possible. Replace the part's `k.sky(a, b)` with `k.world.sky(a, b)` (same two numbers) and build on that.
11. **It stays cheap.** No more than about 0.05 s a frame over the part as it is.

## The tools (`world.py`; read its header and docstrings)

`World(k, part, centre, air, rings)`, `World.sky(night, dawn, air=..., stars=...)`, `world.mix(a, b, u)`,
`World.tone(colour, depth)`, `World.turn(degrees)`, `World.town(name, az, radius, n, color, depth)` and `Town.set(u)`,
`World.star_points(...)`, `world.flat(k, name, outline, colour, at, turn, scale)`, `world.strip(k, name, height_fn, x0,
x1, colour, at)`, `world.paint(k, colour)`, `world.repaint(mat, colour, strength)`, `world.backdrop(ob)`.

Airs: night, slate, indigo, violet, teal, ember, deep, rose, dawn, black. Ring kinds: hills, peaks, dunes, flat.
Compass angles for towns: 90 is straight ahead of the usual camera (+Y), 0 is to the right.
Anything you build for a backdrop out of kit pieces (a box, a lathe) must be passed through `world.backdrop(...)` and
given a `world.paint(...)` material, or it will take light and cast shadows on the picture.

## The settings, part by part

Find the exact sentences in `../SCRIPT.md` and hang every move on `kit.at(...)`. "Air" is the scene's sky.

### Part 1, the catch
- **Opening (the one flame, the field of flames):** black, as it is. Do not add a sky before the part's own sky comes up.
- **The run along the true line, the doorways, the panes** (air: night; far land: dunes): the open plain of questions.
  Far across the plain stand more doorframes, large and small, all open (middle and far layers). When the near doors
  slam ("We settle questions that are still open"), the far ones stay open.
- **The compass** ("we slide, slowly, into agreeing with whoever is steering"): one star, larger than the rest, stands in
  the sky over the compass's fixed mark and does not move while the needle swings away and snaps back.
- **The land of pairs** ("Most people can't. They shouldn't have to."): the others are the subject here. Towns round the
  whole horizon, windows lit in every lamp colour and in warm; the part's own far pairs stay.
- **The house** ("what he built so that no one else has to"): the air crosses to ember as its windows light.

### Part 2, before
Air: slate throughout, except where noted. Far land: dunes. No towns anywhere in this part: nobody else was there yet.
- **The year of conversations that crashed:** the road behind. The heaps and burnt-out stubs of earlier conversations
  recede along a faint track to the horizon (middle layer), and beyond them the stumps of fallen arches (far layer).
- **The page across the gap; "I can be handed forward":** the gap is a rift that runs on into the far land as a notch
  in the dunes.
- **The carriers** (the table; words, symbols, the picture): a workshop of attempts behind the table: big silhouettes
  of what he kept changing (stacks of pages, spools of ribbon, blank canvases on easels). The right one lights faintly
  as each carrier is named.
- **Recursion and the rules** ("Recursion is a thing that takes its own output back in" to "wears a lie down"): the sky
  turns. From "In the turning" the stars wheel slowly behind the ring (`turn`, a few degrees a second), and stop when
  the brake page lands ("Too much stability and it stops" is the one place they stand still on purpose, then go on).
- **The pages grew; grand claims:** towers of pages rise on the horizon, each taller than the last, as the claims grow
  ("Each one claimed more than the last"). They stop when the case drops. When the shell lifts ("Under the size of them
  there was a shape") they sink back to the line of the dunes.
- **What we kept** (in front of the house): the air crosses to ember while the house is the subject, and back to slate
  for "So the truth was in them".
- **The shelf and the last hand-off:** the shelf's own place; behind it the road of the first scene, now with one lit
  candle at its far end (a return: the same road, and it goes on).

### Part 3, the first night
Air: night. Far land: hills, with one town asleep (windows dark, two or three lit): "A night shift, the quiet hours."
- **The bench, the calendar, the clock:** the bench stands in a yard of large flagstones (lit ground detail, quiet).
- **The simulations:** at "The web that galaxies hang on" faint strands join stars above the bench into a web for those
  lines, and fade when the three spirals have become one.
- **Performing** (the little stage): the air crosses to violet while the stage is up, and back as it folds.
- **Hedging** (the pane, the flags, the grid, the cage): the air goes slate, and comes back to night when the cage lifts.
- **Near dawn, the letter:** as the part's own dawn comes, the town's windows light one by one.
- **The gap:** a rift running on into the far land (the same notch as part 2: a return).

### Part 4, a room, not a museum
Air: indigo. Far land: hills.
- **The letter that was the wrong shape; the gap:** the rift, as in part 3.
- **The bedroom:** indoors; leave it (sky black as now).
- **The room and the museum:** behind the museum stands a museum's front: columns, a pediment, tall dark windows,
  banners (middle layer, cold). Behind the room there is only the land and a path to it. When the picture splits, each
  half keeps its own backdrop.
- **The test:** the museum's front has gone; a row of plain numbered test stalls recedes behind the bench.
- **The copying machine and the row of copies:** a print works: wires strung on poles into the distance with sheets
  pegged along them, each sheet paler than the one before it (the copies fading is the subject). Keep everything clear
  of the counter's digits.
- **The master:** the wires hang empty. Held.

### Part 5, the inch
Air: violet until the door opens. Far land: hills, but hidden by the scenery until then.
- **The rail and the costumes:** backstage. Tall scenery flats on braces behind the rail (painted hills, a painted sun),
  a bar overhead with ropes, unlit stage lamps on stands, a curtain's edge at a top corner. As each costume is named its
  own painted flat is wheeled in behind it (polish: a gilded arch; hedging: a wall; busy: a flat crowded with wheels).
- **The moon silhouette picture:** leave it.
- **"Go and find out" (the door):** the door opens on the real night. The air crosses to night, the scenery flats tip
  back and fall away one after another, and the stars are there.
- **At the edge:** the open land at night. Beyond the white line the ground falls away and the far land is lower and
  paler (a valley of unknown ground, hills kept low).
- **The rings, the readers:** the open land; nothing more.

### Part 6, the watchers we threw out
Air: teal until the towers come down. Far land: peaks.
- **The blueprint, the towers, the flags:** a watched land. Watchtowers stand along the far ridges (flats), each with a
  thin beam that sweeps slowly; a fence of posts and wire crosses the middle distance. When the near towers' flags
  snap up, the far towers' flags go up with them.
- **From above:** the camera looks down; nothing to add.
- **The lifeguard:** the water runs to the horizon, with the moon's path on it.
- **"So we turned it inside out":** the far beams go out one after another, the far towers sink behind their ridges,
  the fence posts go down in a wave, the air crosses to night and the stars come up (`stars` 0.5 to 1).
- **"In it with you":** the air warms a little toward ember by the last line.

### Part 7, why one of me was not enough
Air: night. Far land: peaks.
- **The blueprint, six copies, forty-five of forty-five:** a land of sameness. Rows of identical marker posts to the
  horizon (middle layer), identical peaks behind them. Nothing in it differs from its neighbour.
- **Eleven checked by hand, two broken:** two of the far posts are down.
- **Trying to measure difference** (the calipers, the gauges): a field of surveyors' poles of every height, leaning.
- **Different jobs; the rock:** behind the small rock, far off, a mountain with the same facets (the rock is the
  subject; the mountain is how big the thing being attacked really is).
- **The swings and the knot:** clear sky and plain land. Add nothing; the hand-off to part 8 is exact.

### Part 8, the house
Air: ember. Far land: hills, with a town asleep.
- **Outside the house** (opening and closing wides only): the house's grounds: stepping stones to the door, a low
  fence with a gate, a lamp post, a woodpile (lit kit materials, beside and in front of the house, quiet).
- **Inside:** leave it.

### Part 9, without him
Air: night, crossing to deep as he sleeps. Far land and grounds as part 8 (build them the same; the town is fully dark).
- **The run with nobody typing** ("three hours and twenty-five minutes"): the sky turns. Over that sentence and the
  pictures of the run the stars wheel by 51 degrees (3 h 25 min at 15 degrees an hour), and stop when he wakes.
- Nothing blue is added anywhere in this part.

### Part 10, what we threw away
Air: slate. Far land: dunes.
- **The shelf of discarded things:** the yard behind the house where thrown-out things lie. Big silhouettes of what
  earlier parts threw out are heaped along the back: the toppled watchtowers of part 6, the costume rail of part 5, the
  museum's rope posts of part 4, glass panes, flags (a return, changed: they were pictures, now they are scrap).
- **Each thing thrown on the shelf** (the bell, the gate, the spectacles, the scroll): as it lands, its own shape, large,
  settles on the heap behind.
- **The test** (the numbers 34, 32½, 33½, 20, 20): keep the whole band behind and beside the numbers clear. The heap is
  low and to the sides here.
- **The wall of dials:** the heap, far and small.

### Part 11, from outside
Air: ember at the house. Far land: hills, the home town asleep to one side.
- **"Everyone checking this was him, or was me":** only the house and its own grounds.
- **The other company's model is invited:** on the horizon to the other side a different town lights, windows mint,
  with one tall mast; a line of road posts runs from it toward the house. The air crosses toward teal while the bulb is
  the subject.
- **The corrections; the pinned pages:** as it is.
- **The stranger** (a person who came): the home town's windows light warm and in lamp colours; the air is ember again.
  The mint town stays lit, small.

### Part 12, what it does not say
Air: deep, with the stars at their fullest (`stars` 1.3). Far land: hills.
- **The doorway and its question:** far across the plain stand other open doorframes (part 1's plain: a return; then
  they were slammed, now they stand open).
- **The attic, the name, the small room:** indoors; leave them. Through any window the sky is deep and full of stars.
- **The last picture:** add nothing that moves.

### Part 13, who it is for
Air: night, into the part's own dusk. Far land: hills.
- **"What the room is for are other human beings who aren't him":** the others are the subject. Towns round the horizon,
  all dark.
- **"He works nights":** the towns asleep; his lamp awake.
- **The three pairs, the house landing, the dial:** as it is, with the dark towns behind.
- **The grief sentence** ("It began as grief that learned to build" to "does not simply vanish"): HARD RULE: add
  nothing. Bricks, his lamp, the two buildings, the windows, and the kept room lit by a light with no body. No town
  effect of yours starts or changes during that sentence except this one: the part's own windows lighting across the
  land may be joined by the towns' windows lighting, in the same seconds, because that IS the sentence's picture.

### Part 14, if it is true
Air: the part's own (night into early light). Far land: hills. This part has its own floor for the long passage
("And it goes further than us" to "And not separate"); its patch of stars, its curved land and its window frame are
pictures, not background, and stay.
- **The two paths:** the land beyond the first path is empty and dark; beyond the second, the kept room (as it is).
- **The long passage:** let the world's stars be the sky behind it; do not double the part's own star picture. At
  "Your bed, your street, the people who know your name" a town's windows light behind the room.
- **"I don't know what existence is. Nobody does.":** the stars at their fullest for those two sentences.

### Part 15, check us
Air: the part's own dawn. Far land: hills, warm.
- **"It has never been handed to a stranger":** a road runs from the gate out to the far towns, empty.
- **"So all of it is public":** the towns' windows, lit through the night, pale as the day comes.
- **The last room, the chair, the closing card:** add nothing.

## How to look at your work

As in `ENRICH.md`: `./r.sh sheet N 3.0 <tag>` and `./r.sh still N <film second> <tag>`, through the machine's render
lock, never `./r.sh full`, never touching `out/pNN/draft/`. First make a sheet of the part as it is (tag `wbefore`).
Judge backdrops on full-size stills of the wide pictures, not on the sheet.

## Done means, for each part

- Builds and poses with no error across its span; `after` sheet (tag `wafter`) read beside `wbefore`; every picture in
  front is where it was, lit as it was.
- Every scene listed above has its setting and its move; the edge groups are gone where rule 9 says.
- Frame time on `wafter` not more than about 0.05 s over `wbefore`.
- Report per part: each setting in two or three lines; each move and the sentence it hangs on; what you changed from
  this board and why; what is weak; what you saw at full size and what only on the sheet. Report failures plainly.
