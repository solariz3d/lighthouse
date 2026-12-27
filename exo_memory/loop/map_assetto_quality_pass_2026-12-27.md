# INQUIRY 2: THE ASSETTO QUALITY PASS, 300 frames everywhere (librarian, D, 2026-12-27 05:5x)
**HIS, 05:45, after his first drive of the new world (987ba41d):** "the canyons flickering is like 99% fixed. noticed the hotel sign flickering when I drove past it, around the hub it runs 140ish frames which isnt bad, but it needs to be 300+ all over and look good, some parts of the map already get close to 300. We also need to continue the whole quality pass. I want the real car models in the showrooms and the cars in the monument, but make thhem simple props maybe even slightler downscaled to save resources right? Water in the river looks bad in assetto, also i mean all of this is in assetto. Also, I love the average width of the roads in the network, but i know people will say its too thin, i think we should make them somehow like, 2-3 feet wider, possible you think?"

READ FIRST: his words above; `loop/rule_one_inquiry_at_a_time_2026-12-27.md`; `C:/consonance-scratch/a-d805-join-rec/exo_memory/handback/p-d976-world-A_2026-12-27.md`; `loop/map_assetto_looks_night_cars_2026-12-26.md` (cars on the tables, :17-20); `C:/consonance-scratch/o-d807-stand-rec/exo_memory/handback/p-d979-walls-light-O_2026-12-27.md`.

**What he will see:** the same world at 300 and more round the hub, with nothing gone from it; his cars on the tables and at the monument; a river that reads as water; a sign that stands still; roads some 2.5 feet wider.

## Parts, one world at the end
1. **Frames.** Checked in the files of the world he drives, standing at the hub, all round, by each piece's own distances (no view cut, no shadows, no mirrors): **3,745 pieces to draw, 19.5 M triangles.** `roads.kn5` alone is **901 pieces for 1.0 M triangles**; next bursage 233, hub 204, power lines 136, joshua 127, farms 124. inferred: the game is held up by the number of pieces, not by the card; so roads joined into far fewer pieces first, then plants, lines and land. Measure first in the game, at the hub, at the fast part he means and at one between: his processor's time against the card's. What casts shadows and is mirrored counts again: small and far things need neither. Never cut what he sees.
   **CORRECTED 05:55, by MAIN's reading beside his drive** (`C:/consonance-scratch/main-d980/drive.csv`): the graphics card stands at 96 to 99 % near the hub and out to 1.5 km. So the CARD is the limit, and my "held up by the number of pieces" was wrong. First: shadows, reflections, see-through leaves, lamps, what is drawn over and over; joining the roads second. The 3,745 stay a true count, no longer the cause.
2. **His cars.** On the hub's tables and at the monument, his own installed cars loaded by the track's script from his game; nothing of them written into a file (that rule stands). As props: the cars' own light version where there is one, no inside, one shadow, one shape shared by copies. No light version: say which, and what it costs. A slightly smaller size is his to choose from a picture; it saves nothing by itself, the lighter shape does.
3. **The river.** Beside a photograph of a desert river and the hub's own, from the bank and the bridge.
4. **The hotel's sign** flickers as one drives past. No flicker is written on purpose that I found: look for two faces in one place, or near and far copy both standing. Then every sign once.
5. **Wider roads.** 106 roads, 209.8 km, 8.5 m on the mean by length; 114 km are 8.6 m (28 feet). By 2.5 feet (0.76 m): 8.6 becomes 9.4. The widths stand in `outside/network.js`; the land is shaped to them, and rails, posts, lamps, bridges, the way through rock and the town's kerbs are set by them. So one change of width in the network, everything set anew from it, hub and Assetto alike. **Not widened:** town streets with houses at their edge, dirt ways, the roads at 11 m and over. First: which bridges, tunnels and ledges do not have 0.4 m on each side.
6. **The quality pass goes on:** dark cups for bushes, two black lines by the airfield, gravel climbing the rock and slivers of rock through the wall at the dam, the marks on the ground, the drive-in's film, lit windows of far houses.
7. **Headlights by night. HIS, 05:48, after the drive:** "the headlights from cars in assetto is still too bright, plus wide almost idk like hard to explain". So the ground's new figure (D979) was not enough.
   Checked in the car he drove, its own light script: each lamp is two beams, one of 40 degrees and a second of **160 degrees at a fifth of the strength**, both 200 m far, colour 27, 25, 22. 20 of the 21 cars I listed have the same base lines (second beam 120). inferred: the second one is his "wide": it lights sand and rock beside the car as well as ahead. A racing car by another maker has 90 and 123.6 degrees, colour 1.3 times 8.
   Two halves: what our ground and rock give back, so that it is right for every car and every player; and the car's own beam, which is another maker's file: read only, no change to it without his yes. First look whether our world's own script or settings may calm a car's lamps on our track alone. Judge at full dark beside another good track with the same car. The night's own look stays: he likes it.
8. **The dam's lights by night. HIS, 05:50:** "wtf the lights at night on the dam kick in when you get closer and you cant see it at all in the dark until it pops in".
   Checked in `extension/fx.lua` and `world_fx.ini` of the world he drives: from afar the script lights the dam with four lamps of 3.5 (969 before D979), whole past 901 m, gone at 251 m; near by the settings' own lamps take over, and those are gone past 250, 480 or 900 m, by kind.
   inferred: 3.5 gives next to nothing from the script. D979 left open whether a script's lamp obeys the patch's power of 2.2; what he saw says it does NOT. Then the figure that matches is 3.5 to the power 2.2, some 16. And 969 blinded him. **This also settles the other places' lamps from afar, the circuit's 286 among them:** work all of them out by the same rule.
   **HIS, a moment later:** "same for other lights outside that same range". So it is every lamp, not the dam. Counted in `world_fx.ini`: 47 rows of lamps end at 250 m (over 50 m more), 15 at 480, 13 at 900: two kinds of cause, lamps too dim from afar, and lamps that simply stop at 250 m with nothing in their place. Far off no lamp is needed: the lit thing itself can glow (its own far copy with the light painted in, and the bulb's point), at the cost of no lamp; the real lamp fades in over it unseen.
   What must come out: the lit dam seen from the canyon's rim and from the far road by night, one and the same light all the way in, no step anywhere. Then the same way in to each lit place: town, plant, circuit, farms, street lamps.

**Order:** 5 changes the land and 1 changes how roads are cut: they are planned together, before the land is painted, and the land is painted ONCE. 2, 3, 4 and 6 run beside them.
**One landing, tests once. One world.** Harmonia's landing of a-d976-world is the base.
**The hub build waits behind this.** What it holds stays on the list.
TIER: prove it for 1 and 5; check it for the rest — seen at once: partly; cheap to undo: yes
**Wrong if** anywhere he drives runs under 300 on his PC, or he misses a thing that was there; or a wheel meets a step where a road was widened.
Whether 300 at the hub can be reached is not known before the first measure: say so to me as soon as it is.

## 9. A lot closer to the hub, and smoother. THE BAR FOR THE WHOLE PASS (added 06:1x)
**HIS, 06:05:** "not just in the hub in our engine, but in assetto too, it needs to look better, closer, a lot closer to the hub in our engine, and also run smoother". He asked the same on 12-26, 15:08 (`map_assetto_looks_night_cars_2026-12-26.md`:3). So it is asked twice and not there yet.
**What he will see:** he stops in Assetto where he stood in the hub, and it is the same place in the same light.

**inferred, why it is not there:** each piece was matched by a sum or in our own drawing of the file, and that drawing has no shadows, no haze and not the game's light. The hand-backs I opened (D976, D979) say so themselves. The game's own picture beside the hub's is what was missing.
**Seen by me** in `C:/consonance-scratch/a-d976-out/fin/sheet/noon.jpg` (our drawing left, hub right), five spots:
- **The road close up:** a soft smear with blurred lines; the hub has grain, small stones, cracks, sharp edges.
- **The far rock:** hard, dark and orange; in the hub it goes pale in the haze. This gives the hub its size.
- **The ground close up:** smooth; the hub has pebbles, stains, tyre marks, plants.
- **The lake:** cracks wide and dark; in the hub thin and few.
- **Marker posts and bushes** by the road: in the hub's picture, not in ours. Our drawing may only have left them out: look in the file.
- Shadows and the sky's light cannot be judged there. Bounced light is still off in the world he drives (`extension/ext_config.ini`:6).

**The work**
1. **First the pairs.** Alpha's visit keeps a picture at each stop. The hub at the same spots, same view and sun, laid beside them: the first true pairs. Bench `lookmatch` or `map-stills` for the hub's side. The hub's side is a hidden page: after the visit, never during it.
2. **From the pairs a list, largest difference first,** and worked down in that order. By what I saw I expect: road and ground close up, haze, light and shadow, then small things. The pairs decide, not my guess.
3. **What belongs to the track and what to the player's weather:** haze and sky come partly from his weather style. What the track may set itself goes into the track, so every player has it. His own settings are not changed without his yes.
4. **Smoother is its own figure:** not only frames a second but the worst ones (99th of a hundred, longest) and the car's trembling. The visit's sheet has them; the new world is held against them.
5. **Looks and frames are paid from one purse:** close detail in a texture and a shader costs little beside shadows, reflections and leaves laid over each other. What a look costs is said with it.
**The world's sheet** (Alpha's last piece, point 6) becomes three: hub, the world he drives, the new one; the last in the game itself if he gives the screen again.
TIER: check it — seen at once: yes; cheap to undo: yes
**Wrong if** he puts the two side by side and names a difference that is not on our list.

## 10. The grandstand burns white by night (added 08:3x, put right 08:4x)
**HIS, 08:24, a picture with a ring drawn round it:** "GRAND STANDS LIGHT BUGGED TOO BRIGHT AT NIGHT" (the file's name, in `C:/Users/nname/Pictures/Screenshots/`). The roof, the upper rows and both end walls are one white band with an orange glow far round it; the desert beside it is black.
**CORRECTED:** the first writing of this part (2fb5db088) named lamps round x -1910, z -5957. Those are the race circuit's pits (`areas/circuit_pits/index.js`:19). WRONG PLACE, mine.
Checked in the world he drives; the stand is `areas/grandstand/`, its lamps `layout.js` NIGHT, round x -932, z 3477, and the three lit arches in his picture are its three promenade lamps:
- **Six tubes under the roof,** power 27, reach 74 in the hub. Near by, in `world_fx.ini`: five of 12.4, one of 8.4. From afar, past 298 to 948 m, `fx.lua`: six of 124.6.
- **They fall off too slowly.** By the sums of `src/export/look/rules.js` (hubFall, gameFall) one tube against the hub's own: at 8 m half, at 15 m 1.5 times, at 25 m 4 times, at 44 m 20 times; the script's from afar 2 and 10 times at 25 and 44 m. Six of them overlap over the seats.
- **The new lamps give the same near by** (`C:/consonance-scratch/o-d980-out/fx2/world_fx.ini`: 20.2 with LIT_MULT 0.34 is 253, today 254). The script's go. **So near by the burning is likely to be in the next world too,** and the lit sheet seen from afar is drawn from the same lamps.
inferred: the strength is made equal to the hub's at one distance only, how high the lamp hangs over the land; here that land is the butte some 12 m under it, while seats, roof and walls lie 10 to 70 m off. Not known: whether his picture shows the far or the near lamps. Not reckoned: cast shadows (these lamps have none, so they light through the roof), his filter's glare.
`lamps_sheet.jpg` has dam, town and headlights; the stand is not on it.
**What must come out:** the stand by night from afar, half way and near by, beside the hub's: planks and rock to be seen as such, no white band. Then every lamp that hangs among walls, seats or under a roof goes through the same rule: a shorter reach or a strength that fits over the whole of what it lights, not at one distance. The race circuit's masts and pits, the cliffs and the drift hall first.
**Before the one world is written:** it touches the lamps and the lit sheets, not the land's paint.
TIER: check it — seen at once: yes; cheap to undo: yes
**Wrong if** he drives up to the stand by night and any part of it is plain white.
