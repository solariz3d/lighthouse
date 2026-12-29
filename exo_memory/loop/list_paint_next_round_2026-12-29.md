# Paint, the next round: graphics that lie on the body, and precision (librarian, L, 02:5x)
**HIS, 02:50:** "also for putting graphic or images, i dont like the look straight on to be flat shit, it should go directly on the body flat first and then you move your mouse around, different keys to manipulate it from there, it makes it hard having to line up looking straight at the flat surface, also though, I want precise scrubbing, just like how we do in track builder, i want ultimate precision over the movement of graphics, and even brush and stenciling, can zoom in and be very precise to create graphics either by hand, or throwing them in on top of the car from other sources."

**Not part of L413.** Opens after its install, at his GO. The talk is open.

## Checked
- Today a graphic is held before the eye like a slide and thrown on from there; lying on the panel is a button, "Flat on the panel", off at the start (T-180 `app/home/paint/mode.js`:48, :123, :230). So his first wish is in the engine and is the wrong way round on the screen.
- "Flat" goes straight down onto one panel (`src/paint/place.js`:5-13); it does not bend round a curve as a sticker does.
- The track builder's exact drag: slow is 0.01 a pixel, a flick is quick, the rate eases between, no key; Shift is always 0.01, Ctrl snaps, the hidden cursor never runs out of screen (`app/core/handles.js`:141-160, :290; its reasons in CHANGELOG.md:1725). It is one function, `scrubGain`, and can serve here.
- Paint now: a wheel step is 9 % of size or 5 degrees; the arrow keys nudge; the camera comes no nearer than 3.2 m (`app/home/world/painting.js`, EYE.near); the brush goes from 1 cm to 50 cm (`mode.js`:14).
- No stencil anywhere in Paint.
- Others: Substance Painter holds S and drags to turn, size and move a stencil (Adobe's shortcuts page). Players of Gran Turismo 7 ask for numbers for place, size and turn, and complain that the move directions stay put as the camera turns (gtplanet threads, by search only). Our own older rules: `research/livery_editors_ux_2026-12-09.md`.

## Mine, to put to him
1. It lies on the body from the first moment and slides over it under the mouse, turned with the panel; the look-straight way stays as the button.
2. Mouse moves; one key held turns, one sizes, one stretches; each with the track builder's exact drag; numbers beside it that can be dragged or typed.
3. Come close: down to a hand's breadth, the brush down to a millimetre or so, as fine as the car's picture has dots.
4. A stencil: any shape or picture lies on the car as a mask, the brush paints through it.
5. A picture thrown in from a file, the clipboard or a drag.

## The limit under all of it: the dots (measured on his cars, middle value of the painted body)
- Today one dot of paint covers 1.0 to 4.1 mm of car; at 8,192 dots a side, the most our layers take (`src/layers/schema.js`:26), 0.5 to 1.7 mm. Three cars have only 2,048 a side today and gain four times.
- So a brush of a millimetre needs the larger picture, and that is four times the memory of the 4,096 one, on the card in the game too. His to judge by eye, with his 4 to 6 GB in mind.
- Four cars have no layout: no graphic can lie on them at all, the demo chassis among them. A layout of our own for them is another piece, and the game would have to take it: not known.

## His question, 02:52: "is there a way to opimize the textures to look good and not take up so much space?"
- Packed as Paint saves today (BC3, 8 bits a dot, smaller copies along): 4,096 a side is 21.3 MB, 8,192 is 85.3 MB. So one car in the finest paint is under 0.1 GB of his 4 to 6. I had said "four times the memory" without the figure, which made it sound worse than it is.
- Among the skins on his disk 29 pictures of 4,096 lie there at 60.7 MB each in the mean, by their size not packed. Ours at twice the fineness costs 1.4 times one of those.
- To try, by eye: BC7, the same size as BC3 and cleaner by Microsoft's page and a 2020 comparison (aras-p.info); it matters at the edges of letters. Large only for a car that has graphics, never for a plain colour.
- Where it would count: many different painted cars in one race. Then the far ones take the small copy.
- The cars use 20 to 65 % of their picture; the rest is the maker's empty space, and not ours to change.
- The map is another matter: its pictures are 1.16 of its 7.3 GB, the shapes are the rest (`loop/map_game_memory_2026-12-29.md`).

## HIS, 02:55: "there has to be a way to make the 8192 optimized black magic solution, to knock the ai haters away, we change the game of what is possible"
**The way, mine: a graphic is not baked into the car's one picture. It is a sticker of its own.**
1. **Shapes, letters and numbers keep the distance to their edge, not dots** (Valve, 2007, Chris Green: https://cdn.akamai.steamstatic.com/apps/valve/2007/SIGGRAPH2007_AlphaTestedMagnification.pdf). Run on a test drawing, the same 10 cm of a race number, at the Augury's density: today's dots 3.3 mm, 17.5 KB, 3.03 % of the view wrong; dots at 8,192 (1.7 mm), 65.5 KB, 1.27 %; distances at 3.3 mm, 8.8 KB, 0.12 %; distances at 6 mm, 2.7 KB, 0.15 % but its corners are cut by 1.65 mm. `C:/consonance-scratch/lib-sharp/sharp.js`, `sharp.png`. Calculated, not drawn by a card.
2. **A photograph or a brushed piece gets a small picture of its own**, as fine as is wanted, only as large as the graphic.
3. **The sticker is a thin skin of the car's own triangles under it**, so it bends as vinyl does, and it needs no layout from the maker: the four cars without one could wear graphics too.

**What the game offers (read, not seen):**
- `[MODEL_REPLACEMENT_...]` takes `INSERT=<model>.kn5` and a `SKINS =` line; the patch's own rims do it so (`extension/config/cars/common/custom_rims.ini`:20-30). None of the skins on his disk inserts a model. Whether a skin's own ini may is **not known**.
- The paint file has a stickers picture on a second set of coordinates (`materials_carpaint.ini`:183-186); it needs the model to have that second set.
- Valve's way needs only an ordinary cut-off by alpha, by its paper; whether one of the game's own shaders cuts it cleanly is **not known**.

**Wrong if** a skin cannot bring its own model into the game, or the edge crawls or flickers there. Then the hub has it and the game gets the 8,192 picture (85 MB).
**First:** one sticker on one car in the game, put into the same visit L413 needs anyway.

## SEEN IN THE GAME, 03:01 to 03:04 (his 02:58: "well lets try it, cant you do it yourself to not interrupt the workers")
The demo chassis, body coloured red by the skin, race numbers of 44 cm on its sides. Three openings, all put back (1,408 files). Makers: `C:/consonance-scratch/lib-sticker/make.js`, `make2.js`; pictures `out/`, `out2/`.
1. **A skin may bring its own model.** In its own `ext_config.ini`, the model beside it, both ways took:
   ```
   [MODEL_REPLACEMENT_...]
   FILE = <car>.kn5
   INSERT = t180_stickers.kn5
   INSERT_AFTER = Body        ; or INSERT_IN = Body and SKINS = <skin>; inside Body the model must undo Body's own turn
   ```
   So the cars without a layout can wear graphics.
2. **Distances to the edge do NOT come out in the game.** With its own cut-off shaders the edge falls in two steps: the shape with a pale outline round it, in all three tries (ksPerPixelAT with blend 0 and 2, ksPerPixel with the test on). Packed as BC3 the edges are also wavy; my calculation had taken unpacked distances. My 02:55 "beats 8192" holds for the drawing, not for the game.
3. **What won: the shape cut out as triangles**, each flat shape clipped against the car's own triangles, plain opaque ksPerPixel, no picture. 505 triangles for the 7 and its ring. Straight edges and true corners at 17 degrees from 35 cm; dots of 1.7 mm (as fine as 8,192) show steps there.
4. **A picture of its own on a sticker** (blend 1): clean; 1,024 dots on 44 cm is 0.43 mm a dot, 1.4 MB. For photographs and brush work.
5. **Seams between panels:** a lift along each face's own normal left hairline gaps; a lift along the mean normal of all copies of a corner closed them.

**Not seen:** a car in motion (flicker); nearer than about 10 cm across (my three nearest cameras looked at the sky); a car with a dense, curved body; a finish such as chrome on a sticker; a mirror, a replay, another player's screen; the far versions of a car. The number is thrown on from the side, so its ring goes out of round over the body's edge: laying it down as vinyl is laid is still to be made.

## The moving car: a speed trap
**HIS, 03:06:** "how will you test a moving car with a screen shot, haha maybe get an ai driver to drive in a straight line, set up like a speed trap type shit"
- His idea holds, and needs no driver: the patch lets a script give a car a speed (`physics.setCarVelocity`, `extension/internal/lua-sdk/ac_track_script/lib.lua`:14192), and the bench's app already puts the car in its place. The test ground has no AI line.
- To add to the bench `in-assetto`: **a drive-by**. One pass, two cameras: one parked at the roadside, taking a row of pictures as the car goes by; one going along beside the car, whose pictures one after another should show the same edge. What differs between those is the flicker.
- Not known: whether taking a picture holds the game up for a moment, which would space the row unevenly.
- In the same visit L413 needs after its join, not in one of its own. After it, his own drive with the skin on is the last word.

## Laid as vinyl, 03:2x (his 03:13: "while harmonia lands it, is there any small jobs you want to attack yourself?")
- **The wrap:** `exo_memory/research/stickers_2026-12-29/wrap.js`: the body's own triangles are unrolled from the point the sticker is put on, then evened out (as-rigid-as-possible, Liu and others 2008; from memory, the paper not opened). `make_skin.js` beside it writes a skin with it.
- **Measured on three cars, 11 places, a 44 cm square:** thrown from the side it is pulled or squeezed by 0.1 to 63 % in the mean; laid, by 0 to 4.2 %, at most 54 ms a place (joining a car's triangles once: 0.1 to 0.6 s). Worst single triangle 30 %. It covers 97 to 104 % of its size: at one place it still lies double by a little.
- Looked at on two cars in a grey render: the rings are round over the edges and curves. **Not yet seen in the game.**
- For Paint: fast enough to follow the mouse. It bends round every edge by itself; "stop at the edge" would be a key (he has not said).
- **The speed trap** is in the bench `in-assetto` as the act `pass`; played over a made-up game, not yet in the real one. The next visit lies ready: `C:/consonance-scratch/lib-sticker/list3.json`, two cars, 4 min planned; before it, his word that the controller is in.
- Met on the way, not mine: the bench's own check lacks a test for `many-ways-one-visit` and `a-graphics-profile`.

## The feel of a sticker
**HIS, 03:20:** "imagine if we even made a little animation, when you place an image, or draw a graphic, it like does a top down sticker placement animation with a subtle satisfying sound, and when you remove it, it gets pulled from the top down and ripped off"
**HIS, a minute later:** "but thats when you place it, the drawing is like a ghost, but then the real stick comes on with the animation"
**HIS, 03:21:** "but the ghost doesnt look like different, than how the player wants it, it should look like the sticker before, but right when you press place, it disapears, and then the real sticker shape gets brought onto scene and placed onto the car"
- So: under the mouse, or while drawing, the graphic lies on the body **looking exactly as it will**, not faint. On "place" it is gone at once, and the **real sticker** is brought in from off the screen and laid on from its top edge, with a soft sound; taken off, it is pulled from the top edge down and ripped off.
- A try-out to feel it, with speed and sound to set: `exo_memory/research/sticker_feel_2026-12-29/index.html` (one page; the sounds are made in it, no files). Its times: on 0.74 s (brought in, then laid), off about 0.56 s and the fall.
- How: the sheet is rolled round a line that runs from its top edge to its bottom edge. `wrap.js` gives what that needs: each corner's place on the flat sticker and on the body.
- For Paint: work goes on at once, never waits for the move; many at once (undo, clear) are short; no motion where the player asked for less.
- **HIS, 03:24, after trying it:** "that is good, better ripping sound, and then, the shadow behind the sticker when you place or remove is bugged"
- Shadow: the hand-made one (sank into the curve, doubled where the sheet folds) is gone; the light casts it now. In Paint use the scene's own light the same way.
- Rip: built from single snaps that stand apart while the peel is slow and run together as it speeds up (bursts, then continuous with pull speed: search summary of arXiv 0804.1283 and 0812.0202, papers not opened), then the last edge's snap and the flap of the sheet. Three to choose from, Crisp, Heavy, Zip: his ears pick. About 10 ms to make one; `hear.cjs` beside the page gives the figures.
- **HIS, 04:11, after hearing it:** "the first ripping part is good but remove the trailing sound, the placement noise is bad, i guess placing a sticker doesnt rlly make a noise" · then "maybe like something sticking to the surface, subtle sound" · then, of the rip with its tail cut off: "but now it just ends abrubtly like a cheap sound effect"
- So on the page now: the rip has no end snap and no flap; past the last edge the same snaps thin out and sink away, in a small room. Laying on: small soft touches that follow the sheet down, some 20 dB under the rip, no thump; Tacky, Press or Silent. **Open: his ears on both.** When he says yes, one change to pane C for `packet_l414_feel_2026-12-29.md` ("with its quiet sound", "He did not pick a rip").
- **HIS, 04:12:** "imagine if we throw the sounds into the sound scape to exist in the world once they r done"
- It is there to be used: `makeSoundscape` in T-180's `app/home/world/sound/sources.js` gives a sound a place, by distance, by ear, behind concrete, and into the hub's own echo; `hand.js`:44-45 makes it, with `echo.js`. So a sticker's sound is a source on the body where the sticker lies (`add({ at, forward, reach, fall })`, forward the panel's normal), removed when it has died away. The page's own small room (its convolver) stays out of the hub, or the sound has two rooms. Goes to pane C in the same one change, when his ears have said yes. Not opened: how the soundscape is reached while Paint is open, and whether it is awake then.
- **HIS, 04:20:** "the rip is still a little too corse, and the placement stick sounds too cheap vibe coded claude sounds haha"
- So no sound is made in code any more, and what stands above about snaps, slips, Crisp, Heavy, Zip, Tacky and Press is over. **Real recordings,** all Creative Commons Zero, cut to half a second: `research/sticker_feel_2026-12-29/sounds/`, whose they are in its `sources.txt`. Rip: Smooth (opens with it), Full, Quick. Laying on: Film (opens with it), Hand, Fingers, Silent. Measured, not heard by a seat: the rips' grain is 2 to 4 (Smooth, Full), the made ones' 3 to 35. **Open: his ears.**
- For the hub: take the files and sources.txt with them; each play a hair faster or slower and louder or softer; the soundscape's echo, not the page's room.
- **HIS, 04:28: "sound is good for the stickers". SETTLED.** He named none of the kinds, so it is what the page opens with: the rip `rip_smooth.wav`, laying on `stick_film.wav`; the other four stay in the folder and out of the hub. The two files and what `sources.txt` says of them go into T-180 with the feel (pane C, `packet_l414_feel_2026-12-29.md`, which sends its reader here).

## Driven, 03:33 to 03:41 (his 03:32: "why dont you just get an ai driver to drive and then save the replay", then "i gotta clean some floors so i will be afk for 20 mins do it up")
- **His way is the way:** the game's own driver takes the car, the replay is held still moment by moment and photographed: bench `in-assetto`, the act `ai` (variation `a-filmed-lap`). Up to 999 km/h, up a banked wall past the vertical. The speed trap (`pass`) works too, at 210 km/h; its wheels lock and smoke.
- **Seen:** the vinyl lies round over the edges on the demo and over the Augury's curves; it is there in the replay. **No flicker** in 240 ride-along pictures of the demo: the white counted picture by picture, the odd ones looked at (they were my camera a step out of place, mended in the bench). The Augury's film was looked at, not counted.
- **Where a sticker is hung:** `INSERT_AFTER = WHEEL_LF`, never the body: on the Augury `body` is both a piece and a node a hundredth in size, so the first try was in the game and not to be seen. 14 of 14 T-180 cars looked at have one `WHEEL_LF`, nothing above it turned or scaled (`research/stickers_2026-12-29/wheel_node_check.js`). The demo was still hung after `Body`.
- **Still not seen:** chrome on a sticker, the mirror, other players, far versions of a car, his own drive (skin `vinyl_test` lies with the demo).
- Unexplained: on the Augury the pictures from the roadside show the car several times in a row; not on the demo. Left out of its film.
- **Hub against game:** the Gigerbon's four domes (material 5, painted by nobody) are gold mirror in the hub and flat yellow in the game, in the maker's skin too. The hub is the one that is off. For the next round.

## The talk, opened 03:54 (his: "lets finish the plans for paint, then figure out the map vram usage"). NOT a go to build.
**What he will see:** a graphic lies on the body from the first moment, bent as vinyl, looking as it will; he slides, turns, sizes and stretches it with the track builder's exact drag, or types the number; he comes in to a hand's breadth; he paints by hand or through a stencil; he throws in a picture from a file, the clipboard or a drag; "place" lays the real sticker on from the top, removal rips it off. The same in the game.
**Taken by me unless he says otherwise:** it bends round every edge, a key makes it stop at the panel's (asked 03:53, not answered); a graphic drawn by hand becomes a sticker too (his 03:20: "when you place an image, or draw a graphic"); the straight-on way stays as a button.
**Asked, open:** is a graphic he makes kept to use on any car, or does it belong to the one skin? Mine: kept.
**Still to ask, one at a time:** which rip (Crisp, Heavy, Zip).
**Ours, not his:** how a sticker is stored (shapes as triangles, pictures and brush work with a picture of their own), what happens to skins saved before, the finish on a sticker (chrome not yet seen in the game), the Gigerbon's domes.
**HIS, 03:57:** "also you should be able to change the finish of the designs you create or draw"
- In the plan: each graphic, drawn ones too, has a finish of its own, changeable at any time after it is placed. A chrome sticker has to be seen in the game early: a sticker is a piece of its own there, so it can have its own material (inferred), but only plain ones have been seen.
**HIS, 04:00, the answer on keeping graphics:** "I mean, a graphic that works on one car, might go and bend with the curves or stucture of the car, so it cant always be transferred, rather say if you draw an intricate design or logo or shapes that are just the shape and dont depend on the car, you can control click the layers and merge them with right click menu, then once the layer is merged, you can choose to save the layer as a design that goes into a library you can then reference later"
- So: nothing is kept by itself. Ctrl+click several layers, right click, **Merge**; on the merged layer, right click, **Save as design**: it goes into a library and can be put on any car.
- Kept is the FLAT design, colours and finishes with it, never its bend; each car bends it anew.
- Mine: a merged layer keeps its pieces and can be taken apart again by the same menu; a design spread over the car (hood and door) merges, but cannot be saved to the library, and the menu says why; a single layer can be saved without a merge.
- What stands: the layer engine groups, ungroups and merges (`src/layers/doc.js`:61, :66, :78 of T-180); Paint's page has no choosing of several layers, no menu on the right button and no library.
- Settled so far: bend, finish, library. Open with him: the rip. Then the whole is shown, then his go.

## L414 looked at in the game, 06:09 to 06:13 (librarian; three cars, bench `in-assetto`, pictures `C:/consonance-scratch/lib-l414/`)
**Right:** all of it is there, in its place, on three cars: the chrome number with its stripe, the star by hand, the design on both sides of the curved car, the five finishes and the photograph on the car without a layout (so two sections of one name do both work). Chrome mirrors sky and ground and the 7 can be read. The game's files back as they were, by the bench. **So the build went into his hub at 06:14** (7fd5333e, way back `.before-stickers`).
**For the next round, with Harmonia's eight of `handback/p-l414-landing-R_2026-12-29.md`, section 1:**
- Curved car, its left side: a wedge is missing out of the plate of the 7, low down, and the stripe's front end is torn. The right side is whole. Charlie's mend was held to three cars by figures, this one place it missed. Hub pictures are too small to say if it shows there; the piece is the same file.
- Black Matte is a dark slate in the sun, lighter and bluer than the car's own black panels. No shine any more. In the hub it is grey too.
- Pearl goes white where the sun strikes flat. Real or too much: his eye.
