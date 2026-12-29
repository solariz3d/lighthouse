# Paint: stickers that lie on the car, and a Paint anybody understands (librarian, L, 2026-12-29 04:1x)
**HIS GO: 04:02** "bruh, fuck i dont know, just do what you see is right, and make it so it is easy to understand. Most people will be coming from UV unwrapping or whatever the fuck they did before"
**What he will see:** he takes a graphic, it lies on the body under his mouse, bent as vinyl, looking as it will; he sets it exactly, presses, and it is laid on; the same on every car, in the hub and in the game. Nobody has to know what a layout is.

## READ FIRST
1. His words, all of them verbatim: `loop/list_paint_next_round_2026-12-29.md` (02:50, 02:55, 03:20 to 03:24, 03:57, 04:00). It is also the research: what was measured, seen in the game and tried tonight.
2. `research/stickers_2026-12-29/wrap.js` (lays a flat shape on a body) and `make_skin.js` (writes it as a skin the game wears); `research/sticker_feel_2026-12-29/index.html` (the moves and the sounds, tried by him).
3. `research/livery_editors_ux_2026-12-09.md` · `loop/map_paint_car_parts_2026-12-29.md` (how a finish gets into the game) · `handback/p-l413-landing-R_2026-12-29.md`
4. T-180, origin/main 43e82647: `app/home/paint/mode.js`, `job.js`, `designs.js`; `app/home/world/painting.js`, `skinpieces.js`, `skinfinish.js`; `src/layers/doc.js`:60-86; `src/paint/skin/index.js`, `sections.js`; `src-tauri/src/skin.rs`, `world.rs`; `app/core/handles.js`:289 (`scrubGain`) and :485-499.

## The rule over all of it: easy
Whoever comes here has painted a flat template in another program: saved a file, looked at the car, seen it sit wrong, gone back. A forum's own answer for lining up over panels is "familiarity with the template mixed with trial and error" (overtake.gg, by search). So:
- The first thing seen is the car with the graphic on it. No template, no layout, no export setting, and none of those words on the screen.
- What a hand knows already works: Ctrl+click chooses more layers and Shift+click a run of them, as in Photoshop (Adobe's help); Ctrl+Z; right click for what can be done here; Delete; Ctrl+C, V, D.
- Each key is also a button or a line in a menu, and the line at the foot says what the hand can do NOW, in few words.
- Nothing chosen: few things on the screen. More shows as it is needed.

## What it does
1. **On the body.** A held graphic lies on the car from the first moment, laid as vinyl. It bends round edges; a held key stops it at the panel's edge. The straight-on way stays, as a button.
2. **Exact.** Move, turn, size, stretch by the track builder's own exact drag; the numbers stand beside it and can be dragged or typed. The arrow keys nudge.
3. **Close.** The camera comes to a hand's breadth (today 3.2 m, `painting.js` EYE.near) and the brush down to about 1 mm (today 1 cm, `mode.js` N.brush.min).
4. **Made by hand.** The brush; a stencil: any shape or picture laid on as a mask and painted through; his own picture from a file, the clipboard or a drag (file and drop are there).
5. **A finish for each graphic,** drawn ones too, changed at any time: the five that parts have.
6. **Several layers.** Ctrl+click, right click: Merge, Take apart, Flatten, Save as design. **Merge is a group that shows as one row,** so each layer in it keeps its finish and Take apart gives them back; Flatten makes one picture of it and says it cannot be taken apart later. The group and ungroup are in the engine (`doc.js`:61, :66).
7. **The library.** Only what he saves. It keeps the flat design with its layers, colours and finishes, never its bend. A merged layer spread over the car cannot be saved there; the menu says why.
8. **The feel.** Pressed: the held one is gone, the real one is brought in and laid from the top; removed: ripped off from the top. The light casts its shadow. Work goes on at once; many at once are short; still where the player asked for less motion. **The rip: he has not picked. Crisp, and one line to change it.**
9. **In the game as in the hub,** and on the hub's parked cars.

## Checked, and it will bite
- **The save refuses a model today:** `skin.rs` KINDS is dds, png, jpg, json, ini. Stickers in the game are a small `.kn5` in the skin's folder. The reading side takes a skin's pictures and its ini only (`world.rs`:30, :74), so the hub's parked cars could not wear them either.
- **Where it is hung:** `INSERT_AFTER = WHEEL_LF`, never the body: 14 of 14 cars looked at have one, nothing above it turned or scaled.
- Shapes, letters and numbers: cut out as triangles, no picture. Photographs and brush work: a picture of their own (1,024 dots on 44 cm is 1.4 MB). Edges kept as distances fail in the game: do not try them again.
- The lift goes along the mean normal of all copies of a corner, or hairline gaps show between panels.
- A chrome needs a white `txMaps` in the game (L413).
- Kept jobs are of version 2 and their designs are laid into the body's picture. **They open and look as they did.**
- `wrap.js` was measured on three cars, 11 places, one size of 44 cm; at one place it lies double by a little. A graphic over a whole side, or a brush stroke, has not been tried.
- Paint's page says of four cars that no design can lie on them. That goes.

## Not known
- **A chrome sticker in the game.** Mine, first, ready before the save is written: its answer comes under this map.
- The mirror, another player's screen, a car's far versions.
- What many stickers cost: each is a draw. By finish they can be one mesh. His frame rates (`loop/goal_frame_rates.md`) stand.

## Done when
- He takes his number, lays it over an edge of the demo car, gives it chrome, merges it with a stripe, saves it as a design, puts it on another car, saves both skins, and both look so in the game.
- A skin he saved before opens as it was.
- **Looked at by a seat as one who never saw it:** each step found without being told.
**Wrong if** he has to ask what a button does, a graphic jumps or lags under the mouse on the laptop, or the game shows it otherwise than the hub.

## Bounds
His cars are read only; his saved skins are never written to in a try. Car names stay out of committed files. T-180 is public: no lap ids, room paths or his words in it. Install only with his hub closed. `push-check.cjs` before a push.
TIER: prove it for what is stored (the kept job, the skin's files, `skin.rs` and `world.rs`, the library); check it for the rest.
**Not in it:** opening a finished flat template as a base coat (worth a talk: it is what such people already own); sharing designs with others; the Gigerbon's domes, unless whoever has the hub's materials open sees it at once; the map's memory, next after this by his word.

---
# A FINISH ON A STICKER, SEEN IN THE GAME (librarian, L, 04:05 to 04:11)
Two openings, two cars, everything put back (1,408 files). Pictures `C:/consonance-scratch/lib-chrome/out/` and `out2/sheet.jpg`; the skins `lib_finish_a`, `_b`, `_c` beside them. **The game is free again.**
- **YES, a sticker takes a finish of its own,** by the names of its pieces, with the sections L413 writes: `[Material_CarPaint_<kind>]`, empty `CarPaintMaterial =`, `MESHES = <sticker>`, the colour, a white `txMaps`. So the writer that is there (`src/paint/skin/sections.js`) can serve.
- **Whether the model or the finishes come first in the file made no difference** (both ways tried on the flat car).
- **Chrome mirrors:** on the curved car sky above and ground below, beside a plain white one that stays even. On a flat panel it takes one tone of the sky and looks white: so it is with a mirror, and Paint has to show it so too. Metallic in blue: clearly metallic.
- **Colour in numbers was used** (`RESOURCE_COLOR_0`), full and middling ones; whether a middling one is the picture's own tone is still not known (as in L413).
- **A FAULT, OURS: a black Matte is not matte.** With the white `txMaps` it shines white to grey in the sun, on both cars. With `RESOURCE_COLOR_1 = 0.1, 0.1, 0.1` it stayed dark, but that one stood in the shade: so the cure is inferred. Paint writes Matte on a car's parts the same way since L413 (`parts_look` skins, `RESOURCE_COLOR_1 = 1, 1, 1`), so parts have it too. To do: Matte's own `txMaps`, tried at two or three values on the sunny side, dark and light colours, in the next opening.
- Not seen: Pearl (its place was out of the picture), Gloss, a picture sticker with a finish.
- On the front of the curved car the ring on the nose lies broken where two surfaces meet: one place more where the wrap has to be looked at.
