# More hub worlds after the desert (his idea; held, not planned)

**HIS, 2026-12-23 06:54, L, whole:** "before i decide if we do. I had this idea i should tell you now. I had this idea, for once we complete the desert hub, there are different hubs, there will be the desert hub, then another hub somewhere in a japanese prefecture with japanese themes and aesthetic, set pieces etc, the third one could be something along the lines, of a section of a metropolis where royalton has his main factory and hub, where the environment is the city it is placed in, the royalton building will be a massive sky scraper in the middle, this is where the showroom could be, and i imagine the pit, track etc, connects to the side of the royalton skyscraper so you can drive out of the hub if you spawn there, and get right onto the track as it would be connected to the drivable areas in the royalton hub. there will be a designed ground that works, but it wont be like the desert or japan hub, it will be solely kept in the mega structure of royalton tower or whatever, interior areas to drive around, machines, robots, sitting idle in the production machine, making half made t-180s, etc, we dont need to think more of it yet, but it could be goodd to look into the aesthetic of the speed racer world, and the royalton conglomerate or whatever, it wont be a real tie in, it will mimic royalton in spirit to avoid potential copyright. Do you like this idea of multilple hub worlds where you make the environment for it, then i make the track like planned, but the deeper idea is, we take everything we learn about the desert world, and apply it to the next ones to make the process go by super fast. you got any questions?"

(His first line answers the ultra review, which he has not decided.)

## Before this (checked)
- **12-14 06:3x, his:** the factory hub, from someone in the community Discord: `briefs/t180_home_launcher.md:727`. "This one will be harder to do but will pay off." Marked no build. The rule written there: mood only, no names, logos or likenesses.
- **12-21 01:36, his:** he makes the track round the hub's world, and in the game you drive out of the pit and the showroom on to it: `librarian/2026-12-21.laptop.md:33`. The Royalton hub is the same plan with the tower as the pit.

## What the film's designer says (Owen Paterson, Gizmodo, 2008-04-03, read by a helper: https://gizmodo.com/375420/speed-racer-designer-explains-future-citys-carchitecture)
- The city is "completely fanciful", built on advertising and commerce, its buildings drawn from the whole world's.
- **The Grand Prix track sits inside the city, and parts of buildings are the grandstands looking down into it.** That is his idea's own shape.
- Car parts are hidden in the buildings, "very subtly done": a grille stretched until there is only "a hint of it".
- Colour: "every color in the palette", purples, reds, pinks, greens, oranges. "photographically real, but that was two dimensional". Not a dark city.
- **Not covered there:** the Royalton tower, its factory floor, the robots. The production notes (scifijapan.com) refused the read.

## What carries over, and what does not (inferred from the files; nothing tried)
- Carries: the loader that brings places in near and far, the kit (surfaces, shadows, lamps, plants that thin), roads, idle cameras, the plan-as-one-list, and the tests that catch a floating or sunken thing.
- Does not: the land and its rock, the plants, the nine places.
- **The desert is written into the shared part in a few spots:** `kit/light.js:2` (the desert's own sky numbers), `kit/surface.js:18` (its sand and rust), `kit/surface.js:108` (its drifting colour). A world should bring these itself. Cheap while the desert is being finished, dear after.
- Japan is an open land with roads and plants, so it reuses the most. The tower is indoors and a city, so it reuses least of the land and most of the pack (few masters, many copies).

## Open, his
1. The tower: is the city only seen through glass and from the track, or is some of it driven?
2. Japan: which side of it: mountain pass, coast, or a town at night? What season?
3. Does he pick the hub in Settings, or does each track bring its own?

## The showrooms
**HIS, 06:58:** "each hub show room, the architecture should have a different style, so not the copy pasted hub showroom from desert, we would make a totally unique space for each one"

So the round concrete ring belongs to the desert only. What every showroom shares is a list of needs, not a shape: any number of cars, each on its own turning place with room to walk the camera round it; the chosen car in view; room for the idle cameras; the sun or lamps by the clock. The shape, the materials and how the cars stand are each world's own.

## Where a player starts
**HIS, 07:01:** "'let you drivbe out to the pit', no, players wont spawn on the turn thingy in the showroom, those cars will remain their inanimate props, there will be different spawn locations to choose from in the hub we will wire, once the track is done for the corresponding world, there will be the regular race spawn in the grid, pitlane spawn, which will be in the designated areas, hotlap spawn, back before the lap starts somewhere i place, then there will be a seperate place you can spawn somewhere in the parking lot of the hub, each hub will have its own spawn location, so in the desert, on the roof of the hub, then u can drive down through it, out of it, to either explore the world itself, or hop on the made track which will be accessible from somewhere leaving the hub in the world, you get it?"
**HIS, 07:02:** "the base spawns are drawn by track builder already, we would need to add our own plumbing for separate spawn locations for each hub"

- **Mine, wrong:** I had written that a car drives off its turntable. He had said on 12-21 that nobody spawns there and the cars are props (`librarian/2026-12-21.laptop.md:33`). Taken out above.
- **So: four starts.** Grid, pit lane and hotlap: the builder has them (`src/export/markers.js:113-116`, drawn by `app/core/spawnslayer.js`). The fourth, the **hub start**, is each world's own: in the desert, the roof.
- **Two ways to carry the fourth, neither tried:**
  1. **A second layout** of the same track whose pit boxes stand on the hub's roof. The exporter already writes layouts (`src/export/layouts.js`). Picked before loading, needs no add-on.
  2. **A small track script** that offers the places in the session. CSP's own track script file on L has `physics.setCarPosition(car, pos, dir)` and `physics.teleportCarTo` for the game's own four sets (`extension/internal/lua-sdk/ac_track_script/lib.lua:495, 13531, 13537`). Needs CSP. Not known: what the track must switch on for it, and whether it works online.
- CSP's ready-made teleport list (`[TELEPORT_DESTINATIONS]`) is described for servers only (its wiki, Server extra options, read by a helper), so not the way for one player.
- **First test, when the hub is exported:** the script way, one player, roof and back. If it will not, the layout way.
- In the builder: the hub start is one more mark beside the three, put down by the world and movable by him.

### The hub start is a car park, not a point
**HIS, 07:03:** "and there isnt just one spawn point, there should be a dozen or more parking spaces with enough room for people to spawn next to each other if it happens and they dont clip with decent room in between, and also, never spawn ontop of each other, always chooses a new location if it is taken up space instantly"

- **Must do, as tests:** at least 12 hub starts in every world. No two closer than a car's width and 1.5 m of air (my figure, his to change). A start with any part of a car in it is never given; the next free one is, in the same moment. Two players who load in together never get the same one.
- **The desert roof, corrected 07:0x:** it had 104 bays with 14 cars, 5.6 m long and 3.2 to 3.6 m wide. **Mine, wrong:** I told him 2.6 m wide and that two cars would touch; 2.6 was only the least a bay may be. What was short is the length.
- **HIS, 07:07:** "repaint big time, then we do it right for next maps and all parking spaces,". Done on T-180 branch `lib-roof-bays`, on top of `lib-sheets-lie`: bays 6.9 m long, 4.2 m wide or more, 33 + 29 = 62 with 14 cars, the lane 7.1 m; with ten cars or fewer one row of 31. The test takes the size from the measured car. **Mine, wrong:** I said no other place in the desert has a car park. He caught it, 07:10: "but remember, there are multiple parking lots on desert too". My search knew only the word parking. Built: the nuclear plant's staff car park (two car roofs, 16 bays of 3 by 4.9 m). Asked for and not built: the motel, two or three stations, the drive-in, the car park at the head of the canyon road (T10 in `loop/map_ring_drive_and_dam_2026-12-23-L.md`). **The rule for every world: a bay is 4.2 by 6.9 m or more.**
- **Settled, his 07:04:** "each t-180 should be around the same width and length". They are, where it counts: all 25 installed cars (14 models) share **one collision box, 2.67 m wide and 5.95 m long** (`src/markers/layout.js:42-46`, measured 2026-10-09). Only the bodies differ, 5.29 to 6.67 m long and 2.20 to 2.65 wide. So the showroom's 5.29 to 5.68 and the builder's 6.67 are both right: some models, and the longest. I had called it a disagreement. **One bay size for every car and every hub:** the box plus the gap, 4.2 m a car at 1.5 m of air, and 6.9 m long so the longest body is inside it.
- **How it chooses, script way:** a track script can read where every car is, whether it is connected, and each player's own number on the server (`lib.lua:3891, 3952, 4043`). The number is the first bay tried, so two who load together begin at different ones; a taken bay sends it on to the next free. Not tried. Open: two players sent on to the same next bay in one moment; a claim sent between them (`ac.OnlineEvent`, `:6276`) or a second order by number settles it.
- **Layout way:** the game gives each player a pit box of their own, but does not look whether someone has parked there. So it does not meet his last rule by itself. Another reason for the script. (From what I know of the game, not looked up.)
