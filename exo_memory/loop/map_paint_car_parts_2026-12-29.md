# Paint: a car's parts that make sense (librarian, L, 2026-12-29 02:1x)
**HIS, 02:05:** "THE steering wheel, and the wheels are the same part on the demo chasis, whyyyy, the paint is so close to being amazing, but we need to do a pass on the cars and all of their parts to make sure they make sense, it is so close to being perfect"
**What he will see:** he points at the steering wheel and only the steering wheel lights up, is named so, and takes a colour; the same on every car. No order before his GO.

## Checked
- **Why:** Paint makes a part of a PICTURE and everything that wears it (T-180 `app/home/paint/job.js`, `partsOf`). The demo chassis' maker put one dark grey on the steering wheel's grip and the tyres, and one other grey on the steering wheel, the wheels, the struts, the turbine and the windshield's pillars.
- **Not that car alone:** bench `world/car-parts` over his 19 cars and protos: every one has parts that hold several things, 117 in all. On 17 the steering wheel shares a part, on 14 with the road wheels. The kinds "steering wheel", "wheels" and "suspension" come from the car's own tree; the others go by the maker's names, so 117 is a rough count.
- **Names:** the first word that fits the material wins (`app/home/paint/mode.js`:26), so a car has up to five parts called "Metal", red seats are "Lamps", and what fits nothing shows its maker's word ("Gris", "Boton", "Placeholder BodyPaint3").
- **The game can tell some apart:** the patch's own car settings choose by `insideWheel`, `insideSteeringWheel`, `insideInterior` (`extension/config/cars/generic/generic.ini`:11, :64). Its makers' page gives a flat colour or a file for the chosen pieces (`RESOURCE_COLOR_`, `RESOURCE_FILE_`: wiki "General - Shader replacements", read by a helper).

## Not known
- Whether a skin's own `ext_config.ini` may do this to single pieces: the makers' pages do not say. One car, one skin, one look in the game settles it, and comes FIRST: without it a split shows in the hub and not in the game.
- Two pieces of one name in different places (a "Cilindro" in the steering wheel and one in the body): by name alone both would change.
- No painted skin of ours has been looked at in the game yet (`handback/p-d985-paint-O_2026-12-27.md`, point 5).

## Mine, for him to judge
Parts by what they are, in one order on every car: Body (and its second colour) · Wheels · Tyres · Brakes · Suspension · Steering wheel · Seat and cockpit · Glass · Lamps · Engine · Trim. A part with several looks opens into them. Skins he has saved keep opening as they are.
**Wrong if** on any of his cars a click on one thing colours another, or the game shows it otherwise than the hub.

---
# HIS GO, 02:22
**HIS:** "LETS attack this and fix this right"
Said to him before it, and not changed by him: the eleven parts below, a part with several looks opens into them, saved skins open as they are, one look in the game first.

## READ FIRST
His words above · this file · `handback/p-d985-paint-O_2026-12-27.md` · `handback/p-d985-skin-B_2026-12-27.md` · `research/car_paint_layout_v013_2026-12-27.md` · `loop/bug_chrome_lost_after_paint_2026-12-28.md` · in T-180 (main d1de2dff): `app/home/paint/job.js`, `app/home/paint/mode.js`, `app/home/world/painting.js`, `app/home/world/kn5car.js`:98-200, `app/home/world/skinfinish.js`, `src/paint/skin/finish.js`, `src/paint/skin/index.js`

## Found since, checked
- **Every piece of every one of the 19 cars has a name of its own** (1,371 shown pieces, no name twice in a car). So a piece can be named exactly in a skin's file. None of the names on the one car I looked through needs special care; a rule for one that does (a comma, a quote) is still wanted, as `finish.js` has it for materials.
- The hub colours by material and picture: `painting.js` makes one dress a material (`dressesOf`), and finds it by its picture's name (`of`). `mergeByMaterial` draws one group a material. So a piece cannot be coloured by itself today, nor glow by itself.
- The finish goes by material in all three places: `finish.js` writes it, `skinfinish.js` reads it, the patch's template takes `MATERIALS` (`extension/config/cars/common/materials_carpaint.ini`:146-150).
- A kept paint job names its parts by picture (`doc.data.parts`, kind `t180-paint`, v 1; `job.js`:83 refuses another v).
- He is painting tonight: his cars hold saved skins of his own. They must open again as they were.

## The way, mine; a better one is welcome, with its reason
1. **One list of parts, in one place** (new file under `src/paint/`): from the car's own tree first (wheel, corner, steering wheel), then the maker's names of piece and material, then where it lies on the car, for the pieces named only "Cilindro" or "Cubo". Out: for each part its word, its looks (one a picture and material), and the names of its pieces. A second body colour is the body's second look. What nothing tells is "Trim", never a maker's word.
2. **The hub draws and colours by it:** a group a material AND part, so a click, a glow, a colour and a finish take that and nothing else. Outside Paint a car is split no further than its skin asks for: draws cost frames.
3. **The skin's file:** where a picture is worn by one part alone, all stays as it is now. Where several share it, the coloured part gets a section naming its pieces, with its colour. The part's own light and dark, where its picture has some, goes as a small picture of our own beside the file.
4. **Read back:** the hub shows these sections of ours on the hub's cars as in Paint, or the car changes when Paint is left, as the chrome did.
5. **Old skins:** v 1 opens, its colour on a picture goes to every part that wears it, and looks as it did.

## The look in the game: mine, ready, waits for his hub to be closed
`C:/consonance-scratch/lib-l413/list.json` by the bench `in-assetto`: the demo chassis with five ways of writing a section, and a second car with every kind of piece in its own colour. It answers: may a skin name pieces; a flat colour; a picture beside the file; a finish on one piece, by the patch's template or by one of ours. **3's exact wording waits for it; 1, 2 and 5 do not.** If a skin may not do it, 3 has no way and he is told before anything is installed.

## Done when
- **One sheet of all 19 cars, each part in its own colour with its word,** looked at by a seat car by car, and then by him. The bench `world/car-parts` lists the parts; a picture from it is wanted (the drawing is in `pictures/kn5-view`).
- He points at the demo's steering wheel: it alone lights up, is called so, takes a colour, and the wheels keep theirs. The same in the game.
- A skin he saved before opens unchanged.
**Wrong if** on any of his cars a click on one thing colours another, or the game shows it otherwise than the hub.

## Bounds
His cars are only read; his saved skins are never written to in a try. Names of cars stay out of committed files, in T-180 above all: rules go by words, not by a list of his cars. T-180 is public: no lap ids, room paths or his words in it. Install only with his hub closed. Before any push: `push-check.cjs`.
Tier: prove it for 3 and 5 (a file he keeps, seen late), check it for the rest.
Not in it: the map's memory (`loop/map_game_memory_2026-12-29.md`), next after this.

---
# THE LOOK IN THE GAME, first (librarian, L, 02:39)
Two cars, two test skins, eight pictures: `C:/consonance-scratch/lib-l413/out1/demo/pictures/` and `augury/pictures/`; the skins' files: `C:/consonance-scratch/lib-l413/demo/lib_parts_test/ext_config.ini` and `augury/`. Everything put back, 1,408 files as they were.
- **YES, a skin's own `ext_config.ini` may colour single pieces by name,** and nothing beside them changes: the steering wheel alone; one front tyre alone, though all four wear one material; on the second car every kind of piece in its own colour.
- **These forms took, all seen:**
  1. `[SHADER_REPLACEMENT_...]` + `MESHES = <names, by comma>` + `RESOURCE_0 = txDiffuse` + `RESOURCE_COLOR_0 = 0, 1, 0`. The section may come many times under this same name.
  2. the same with `RESOURCE_FILE_0 = <file>.png`, the file lying beside it in the skin's folder.
  3. `[Material_CarPaint_Chrome]` with `MESHES =` and the two RESOURCE lines, no `CarPaintMaterial`; also with an empty `CarPaintMaterial =` (Matte); also through a template of our own that `EXTENDS` it.
- Colours go from 0 to 1. **Not known:** whether 0.5 there is the picture's 0.5 (only full colours were tried); compare one middle colour with a picture of the same colour, or write a small picture always, which form 2 allows.
- **NOT RIGHT YET: the finish.** In 3 the colour came, but pieces told Chrome do not mirror anything: they look as flat as plain colour. The game's paint asks for `txMaps` (its log, "Mapping resources for smCarPaint"), and this car's materials have none. Inferred: that is why. If so, skins already saved have the same fault in the game, by material too. A second look tries it; its answer comes under this.

---
# THE LOOK IN THE GAME, second: the chrome (librarian, L, 02:41)
`C:/consonance-scratch/lib-l413/out2/chrome.jpg`: above the tries, below a copy of a skin he saved. The tries' file: `C:/consonance-scratch/lib-l413/demo2/lib_finish_test/ext_config.ini`.
- **The cause: these cars' materials have no `txMaps`, and without one the patch's paint mirrors nothing.** Chrome with `RESOURCE_1 = txMaps` and `RESOURCE_COLOR_1 = 1, 1, 1` in the same section mirrors sky and ground (turbine, wheel guards). Chrome without it stays flat (struts). A white `txDetail` beside it was tried on the turbine only: no difference seen that I would build on.
- **Chrome by material, as Paint writes it today, is flat too:** the body top in the try, and both of the skins he saved. So it is an old fault of ours, not one of the split.
- **So point 3 also says:** every finish we write, by piece or by material, gives a white `txMaps` where the material has none of its own. Where the maker gave one, it stays. Seen with Chrome only; Metallic, Pearl, Gloss and Matte are to be seen in the look after the join.
- Skins he has saved get it when they are saved again; nothing of his is written over by us.
- Not known still: a middle grey by `RESOURCE_COLOR` against the same grey as a picture. The two pieces I gave it to face different ways. A small picture is the sure way.

# HIS, 02:39, for the one list of parts
**HIS:** "I seen for the augury, the turbine and the piping is one piece when it could be seperate"
- Checked: the pipes are a piece of their own there, five tubes, in another material than the turbine. He saw my test, which gave the whole engine one colour.
- **So the part Engine has to open far enough:** the pipes by themselves, with a word of their own (Pipes), never "Engine 2". The same wherever a car's maker made a clear thing its own piece: he looks for things, not for materials.
