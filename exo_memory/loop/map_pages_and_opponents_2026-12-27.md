# Map: inquiry 5, the hub's pages and the opponents (librarian, D, 2026-12-27 14:4x)
**His order:** `loop/order_do_up_to_5_2026-12-27.md`, part 5. Telemetry on a second monitor is left out at his word. Opens when D984 has only its join and landing left.
**His words on Paint, 09:16:** "need to research how the uvs are mapped onto the cars, and then make it so when you look at the car and put something it goes right where you see it should go simple". On Textures: "Track texture maker needs a complete overhaul too."

**What he will see:** he opens Paint, his car stands in the same world as before, he picks a design, points at the car and clicks, and it is there, as he saw it. He saves it and it is one more skin in the car's list. Textures works the way Photoshop does. Content lists his cars and tracks. The hub opens on a car going sideways. A race can be set up against the car maker's own opponents.

READ FIRST: his words: `briefs/t180_home_launcher.md`:45, 81, 107, 223, 358; `research/car_paint_layout_v013_2026-12-27.md` (**new, today**); `research/livery_editors_ux_2026-12-09.md`; `research/livery_pipeline_2026-12-09.md`; `loop/plan_t180_launcher_2026-12-05.md` 3.3, 3.5; `research/cm_structure_map_2026-12-09.md` section 3; `research/t180_v013_against_the_builder_2026-12-25/04_opponent_upstream.md`; `handback/p-l330-intro-P_2026-12-12.md`:96; `DESIGN.md` of the builder.

## Checked today
- **The layout question is answered:** 14 of his 18 bodies can take a design (11 now, 3 once given a larger picture), 4 take colour and finish only. Table, names and slots in the new research file.
- Paint and Content are "next" cards (`app/home/index.html`:56-66). Nothing of a painter exists. The car, its layout and its pictures are already read in the page (`app/home/world/kn5car.js`), three.js is in: the 12-05 plan's "own renderer, own car reader" is overtaken.
- Textures is a form: a list of layers with number boxes and a 256-point swatch (`app/texmaker/index.js`, 64 lines) over a sound maker (`src/texmaker/`, 8 kinds of layer, 3 blend modes). It keeps ONE texture, as text, in the page's storage (`app/home/textures/mode.js`, key `t180.hub.textures.text`); tracks keep the same text in their slots (`src/texture/set.js`).
- Our DDS writer writes unpacked pictures only (`src/texture/dds.js`:7): 67 MB for a 4096 skin with one level, about 89 MB with all of them.
- A race has one `ai_car` for all opponents (`src-tauri/src/launch.rs`:364). He asked for each its own (brief:119-130, 12-09 03:06).
- The Sideways drawings of 12-12 are not on D; the hand-back describes them.

## The pieces
**Paint first and whole; the rest beside it only with free hands.**

1. **One engine for layers, used by Paint AND Textures.** Stack, order, groups, opacity, masks, blend modes, brush, picture, text, shapes, selection, undo and redo, a saved file that opens again. Pure, tried without a page. Two makers of this would drift apart. Blend modes by the W3C's written formulas (https://www.w3.org/TR/compositing-1/; not opened by me). PROVE IT.
2. **Where you see it.** From the pointer and the view to the car's own picture.
   - What shows before the click IS the result, through the same path that is saved; no second drawing that only looks alike.
   - Placed from the view, then it stays on the car when the view turns. It never goes through to the far side: a depth and an angle limit. (The most reported fault of the editor he likes best is exactly that.) The two researches disagree, view or panel; I take the view, for his sentence, with "lay flat on the panel" as a switch.
   - Moved, turned, sized and deleted by its own handles on the car. Mirror to the other side by one switch, text the right way round there.
   - Over the edge of a panel or from one picture to the next it goes on without a gap; paint spreads a little past each island, never into a neighbour.
   - Where the maker mirrored the layout (a third of one car) the other side shows it as you place, and one line says why. The two cars with paint in the detail slot are painted there.
   - PROVE IT: a design put at a known spot on each of the 14 is read back from the picture at that spot, and nowhere else. First make the bench (**car-paint-layout**, from `C:/consonance-scratch/lib-caruv/`).
3. **The Paint mode.** Same world, the car where it stands; the hub's menus rise away, a sparse set of tools comes in, the car stays free to see. ‹ HUB goes back with the same save question. Base colour, design, text, numbers, brush, own picture (PNG, JPG), a few plain shapes of ours. Colour and finish per part (gloss, matte, metal, pearl, chrome) by the patch's own kinds. A car that takes no design says so and offers colour and finish. A moving mock first, beside a real editor's picture.
4. **Saving a skin.** A NEW folder in that car's `skins`, never over one that is there, only at his press of Save; written beside and moved in whole, so a stop half way leaves nothing. Pictures by the model's names, `ui_skin.json`, `preview.jpg`, `livery.png`, `ext_config.ini` for finish. The layers are kept by us, not in the game's folder, so it opens again. It stands in the car's list at once. Packed pictures (BC3, all levels) if it can be had without a new dependency; else unpacked, and say the size. PROVE IT, against a stand-in folder: **no test writes into his game.**
   - Licence: the maker's picture is read on his machine and never enters our app, repository or a shared file. Sharing skins waits for him.
5. **Textures, overhauled** on the engine of 1. Photoshop's way of working: tools left, layers right, history, masks, blend modes, adjustments (levels, hue, blur), zoom and pan, the shortcuts people know; none of its code, icons or names.
   - What a road needs and Photoshop does not give: the picture repeats, so you paint across the edge and see it tiled. Known fault elsewhere: blur layers break at that edge (https://bugs.kde.org/show_bug.cgi?id=434938); ours must wrap.
   - The eight made layers stay, as one kind of layer. Seen live on a piece of road at speed, not only flat. Many textures in a list, each a file. "Use on this track" goes to the slot.
   - **The kept text and every track that holds one must open and give the same bytes as today.** PROVE IT for that; the rest check it.
6. **Content page**, after Content Manager's: list, divider, the item's own page. Cars (skins as small swatches, numbers, Drive, Paint) and tracks (layouts, preview, Drive, Open in Track Builder for ours), screenshots as tiles. T-180s first, "Show all" for the rest. **It reads only:** delete and disable are left out and listed for him. CHECK IT.
7. **The Sideways intro.** A hairpin; the body swings off its path, nose to the inside, the jet's trail grows with the angle; it straightens into the name. He said "that can even better": push it past the 12-12 drawing. Real photographs of drifting first. Keep what the intro already does right: its own thread, the whole load under it, still for reduced motion. Two or three moving versions, the best one in. CHECK IT.
8. **Opponents.** Each its own car and skin in the grid, and strength; the hub says plainly they are the car maker's, and experimental. What they cannot do is known from reading: they do not see other cars, plan no jumps, and sit still for ever without an AI line. So a track is looked at before Go (is there a line, are its side distances sane, does it go vertical), and a reason is given. In our own world no AI line was seen written (`src/export/worldwrite.js`): ~~offer races on circuits only where one exists; whether our race circuit gets a line is the split's first question here.~~ **STRUCK 17:16, his word: opponents are for purpose-made T-180 tracks, never our world:** `loop/change_d985_opponents_purpose_tracks_2026-12-27.md`. Nothing is started. PROVE IT for the written race file.

**Seams:** 1 before 2, 3 and 5. 2 and 4 meet in the picture's name and slot: one table a car. 6, 7 and 8 hang on nothing. 3 and 6 both open a car's skins: one list.

## Bounds
- Nothing opens on his screen; no game, no AI car driving. It ends with ONE visit ready for his go: does a painted skin look in the game as in the hub, and does a flat-coloured car take a larger picture?
- His skins, cars and settings are read, never written, by us or by a test. No maker's or car's name in code, commits or changelog.
- The hub opens no slower, and no frame is lost outside Paint and Textures. In them: the design follows the pointer at the screen's rate.
- **Wrong if** a design lands anywhere but where he saw it, or on the far side; or a skin of his is overwritten; or a kept texture opens changed; or he finds five half things, and Paint not whole.
**For him, one at a time, when he is up:** the Paint mock; the Sideways version; whether to ask the car makers about sharing skins; remove and disable in Content.
