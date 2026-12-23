# Above 360 frames: the field's standards, held against what we measured, and what goes past them (librarian, L, 2026-12-23)

**HIS, 05:09:** "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
**HIS, 05:18:** "but see, we need to also research not just or code, but once the swarm is done we have to connect our findings to the industry standards and beyond for optimization"

Joined from eight readers and two critics, all in `loop/framerate_swarm_2026-12-23/` (files 0 to 10; links and machines are there). I read all of them and opened the code lines marked *seen*. Milliseconds marked *sum* are worked out, not measured. All on the laptop, 1600x900, 14 grey boxes for cars.

## The answer
- 360 frames is 2.8 ms. Script, the browser's own process and the card seem to work side by side, so **each of the three has to be under 2.8** (read from two runs, not proven).
- **Known fixes that do not touch the look take the hub's script from 9.2 to about 3 to 4 ms, and the map's from 19.1 to about 4.5 to 7** (*sum*). Not there yet.
- **The last step has to come from past the standard:** the still world recorded once and replayed (script), and fewer pixels worked out each frame (card). At his window size the card is the harder half.
- In the game, 360 looks reachable alone on the track. Nobody has shown it with a full grid.
- **Two bars** (HIS, 05:25: "keep in mind, this is for ultra PCs like ours. Most users will be in the range of 144-240hz monitors. but it doesnt mean we cant push beyond that and make it for ourselves first."): above 360 on D for ourselves first; a steady 144 to 240 for most people, with L standing in for them.

## 1. Our findings, each beside the standard that answers it
| what we found | the standard, and who does it | what it gives us |
|---|---|---|
| 9,046 things have their place worked out twice a frame; nearly none move | A separate system for still things. Horizon Zero Dawn built one because its general one could not cope with "a vast number of tiny objects" | script 46, 40, 23 % less at the three places (trial) |
| The mirror under the cars walks the whole world to draw 6 things | A second view gets its own short list. Unreal has one for mirrors; GTA V's reflections take about 30 draws a side | in the row above, count once |
| The nuclear plant is 514 draws from the air, the farms 275 | Far places joined into a few pieces, one a material. Forza Horizon 5, Unreal, Spider-Man 2 past 145 m | map: script 5 to 6.5 ms less, browser about 2.5 (*sum*). Little at the hub |
| Every object costs three about 8 microseconds, though the draw itself is nearly free | Many things handed over as one. Rainbow Six Siege: 10,537 draws to 412. On our class of card in Chrome: 1,000 things 2.65 to 0.19 ms (unlit, one shape) | near places, after the far ones |
| 1,071 KB go to the card each frame; about 720 KB of it has not changed | Send only what changed. Ordinary practice | 0.3 to 0.5 ms of script (*sum*) |
| The land is drawn first, then covered by the building | Near things first, so hidden ground is not worked out | card 0.5 to 0.9 ms with a simpler far ground (*sum*) |
| The sunbeams take 40 steps a pixel even outside the room | Stop where there is nothing to find | card up to 0.4 ms |
| Loading still gives frames of 83 to 96 ms | No piece of loading longer than the room left in a frame | the hitches, not the average |
| Our frames wander between screen steps | Hold one steady step. Android's pacing library, Unity, Unreal | smoothness, no ms |

## 2. The whole list of standards, and where we stand
**Have:** copies by instancing; skipping what is off screen; near and far versions of single pieces; shaders built off the frame; shadows kept until the sun moves; pictures in the card's own format; half-size mirror; reflections only where they show; car files read on another thread; one scene pass with four outputs.
**Lack, and want:** a still world's own system; joined far places; one lot per material; lists of what a known camera sees (Gran Turismo 7 ships them, from 100,000 points along the road); versions chosen by size on screen, not metres; a picture rebuilt over time from fewer pixels (nearly every big engine); a check for garbage stops; frame pacing; a budget that a test holds.
**Lack, and leave:** Nanite-style clusters and depth-pyramid hiding (they save triangles; ours are cheap: 605 M drew at 20 fps on our class of card, unlit); a depth pass first (draws everything twice); shading at a lower rate (not on the web); many draws in one command (still behind an unsafe flag in Chrome); drawing from a worker (moves the script, does not shorten it); splats (cost more than our whole card time, and freeze the hour).

## 3. Past the standard: what our odd world allows
One sun, almost nothing moving, a camera mostly at rest or on known paths. Not proven, none built.
1. **The still world as a recording** (mine, from three's code). WebGPU can record a group of draws once and replay it. three does this badly for us: it replays last, over glass and steam (*seen*, `three.webgpu.js:50095`), and still refreshes every thing in it (*seen*, `:24061`). Mended in our copy, with one recording for each sector so that what is off screen is skipped, a still place would cost script almost nothing however many pieces it has. **Smallest test:** the plant alone. **Dead if** under two thirds of its script goes, or one pixel differs.
2. **The far world as a picture while the camera rests.** Script and card both. Redrawn when it would be half a pixel off, or when the light has moved. Every published gain is from headsets, so it is an idea to test. **Dead if** the whole frame falls by less than 1.5 ms at rest, or the redraw makes a long frame.
3. **The next shot gets ready during this one.** The 63 idle shots are known, so what each can see, and its far picture, is made before the cut. **Dead if** under 20 % of the draws in ten shots are hidden.
4. **Error decides, not distance.** Each far thing is redrawn when its error on screen has grown enough, within a fixed 1 ms. In fast flight the far detail slips, never the frame.
5. **The road decides, in the game.** Gran Turismo does this from the road. Ours is drawn in the builder, so what can ever be seen from it is known before the export.

## 4. The game at 360
`loop/framerate_swarm_2026-12-23/10_the_game_at_360.md`. The same joined far places are what it needs. New to us: one piece can be drawn up to about six times a frame (shadows, reflection, mirror), and the patch has a line for each to leave far things out. Budget proposed: 900 pieces in view from any place, 1,500 draws in all passes, 60 materials, trees in the patch's own list. It rests on two tracks of ours, so it is a start.

## 5. The order this gives
0. **One measuring run first:** real cars, his window size, frames running and not one at a time, the three lanes read apart, and what moves while the camera flies and the clock runs. On L now, on D for the figures that count. Every table above has grey boxes; each 100 draws of real cars is about 0.8 ms more.
1. **Free speed, look untouched, small pieces side by side:** still things and the mirror; send only what changed; the land after the building; the beams' early stop; the three long loads sliced; the places' own clock, which skips every second frame above 250 a second (*seen*, `outside/desert.js:271`).
2. **The pack:** plant, farms, then dam and cliffs, joined by material in sectors. One set of files for the hub and the game. Then one drive on D: the track alone, then with the world.
3. **What run 0 and piece 2 leave over:** script, then 3.1; card, then the picture rebuilt over time, his eyes deciding.
4. River, roads, town and the rest are built in this form from the start, each inside a budget.

## 6. What fell, so nobody builds on it
- **My "4 of 9,046 moved"** was seen with the camera still. At least the solar farm's ground and one group follow the eye (*seen*, `areas/solarfarm/index.js:47`), and the cave's mirror and the light follow the sun. The gain stands; the list of movers must be made in flight. Freeze named groups, not the whole scene.
- **three's recordings as they are,** and **an open three change that skips unchanged materials:** both do little for groups of copies, which is most of our kit.
- **Joining far places does not help the hub's own camera:** it already sees only 35 of the plant's draws.
- **Upscaling "1.64 to 1.47 ms"** was a repair to the upscaler, not a gain from it.
- **Upgrading three** to r188 does not help the frame by itself.
- Two lines of `fast_worlds_hub_and_game_2026-12-23.md` are corrected there today.

**Least sure of:** the three lanes side by side; the browser's lane, 3 to 8 ms, which no source names or cures; the card at his window size (4.5 to 6.5 ms on D at 2560x1440, *sum*).

## 7. What carries over to the game, and what does not (added 05:2x)
**HIS, 05:26:** "how it will be drawn in assetto is another thing entirely, but the way i see it, the more efficient we make the world itself in the preview, the easier it should be to then optimize it even further within the assetto engine"
- **Carries over** (it is in the world itself): fewer pieces, fewer materials, far places joined, simple far versions, small packed pictures, the list of what can be seen from the road.
- **Stays in the hub** (it is in how three draws): still things left alone, the mirror's short list, sending only what changed, the recorded world, the far world as a picture.
- **Runs the other way: copies.** The hub draws many copies of one shape in one draw. In the patch pages we read, only its trees are drawn that way (report 10, section 2; not proven that nothing else is); anything else copied, by that reading, becomes a piece each, or has to be joined. So a place can be cheap in the hub and dear in the game. **Every place gets both counts from the pack: draws in the hub, pieces in the game.**

### Copies, one rule for both (added 05:3x)
**HIS, 05:27:** "like say all duplicates for solar panels, all the same duped peace, same for street lights, anything that would be the same object"
- **Yes, and the hub does it for the panels and the mirrors:** all 10,757 mirrors are 1 draw from far, the 4,840 solar tables 5 (counted from the layouts; draws from E's first sheet, L403).
- **But our kit cuts copies up again:** `kit/place.js:73` makes one draw for each surface of a thing in each 160 m tile. That is how the plant came to 514 draws from 25 kinds of surface, its fence alone 52 (report 3). So a repeated thing is **one model with one material**, and its tiles grow with distance.
- **In the game,** the patch's tree list may take things that are not trees. Its page (Tracks, Trees; wiki of 2026-12-20, read whole) asks for one mesh for each of up to three versions, and a list with a place, an angle, a size and a colour for each copy. A street light or a fence post fits that shape. **Not documented for it.** To find out: whether they sway, shade like leaves, or turn into flat pictures far off. They would not be solid, and a lamp's light is its own line in the config. **Smallest test:** ten street lights through the list on a bare test track. **Dead if** they move, or look like leaves.
- If that fails: copies joined into a few big pieces by place, under 65,535 points each.
- **HIS, 05:28:** "but couldnt that also help us in our own hub render?" **Yes, and it is the better shape for both.** Today every place makes its own copies, cut by tile and by surface. The patch's way is one list for the whole world for each thing: one model with one material, up to three versions, and every spot it stands. In the hub that is one draw, or a few, for each thing, wherever it stands; off-screen copies are then drawn too, which costs triangles, and those are cheap here. By report 3's count the plant's fence, palms, fan towers and pickups are 181 draws; as four lists of a few chunks each, about 20. At 8 microseconds a draw that is about 1.3 ms over the map (*sum*).
  - **So the pack holds two kinds of thing:** lists (anything that repeats) and joined pieces (anything that does not). The hub and the export read the same lists.
  - **First test:** the plant's palms alone as one list, over the map, picture compared. **Dead if** script does not fall by about 40 draws' worth, or the card rises by more than it saves.
