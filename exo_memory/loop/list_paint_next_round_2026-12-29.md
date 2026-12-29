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
