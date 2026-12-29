# L413: what passes between the four (chair, L, 2026-12-29)
So that all four start at once. HUB, and the skin's file for ASSETTO. The shapes below are fixed; how each is made is its owner's. Whoever finds one wrong says so on the board, "SEAM L413:", and tells the pane that uses it with a line in this file's section in the hand-back; the owner of the seam decides.

## 1. The list of parts: Charlie's, `src/paint/parts.js`
`carParts(car)`, car as `kn5car.js` `readCar` gives it. No page, no card, no file, no car's name in it. It answers, in the one order:
```
[{ key: 'steering wheel', word: 'Steering wheel', body: false,
   looks: [{ key: 'steering wheel|<material>|<picture>', material, picture, pieces: ['<mesh name>', …], alone }] }]
```
- The eleven, in this order: Body · Wheels · Tyres · Brakes · Suspension · Steering wheel · Seat and cockpit · Glass · Lamps · Engine · Trim. A part the car has not got is not in the list.
- A look is one material with one picture inside one part. Names of material and picture are lowercase in the key and as the car has them beside it.
- `alone`: no other part wears this picture. `aloneMaterial` beside it: no other part wears this material.
- Every shown piece is in exactly one look. A piece without a colour picture has `picture: ''`: it is listed, and Paint says that it takes no colour.
- Which looks are the body's paint, and which is its second colour, is said by the order of the body's looks: the first is the paint.

## 2. What Paint's worker tells the page: Bravo's, `app/home/paint/job.js`
- `open` answers `parts` = the list above, each look with `full` (as today) and `takes` (a colour can be put on it).
- `hit` answers `part` (the part's key) and `look` (the look's key).
- `part(keys, { colour, finish })` takes looks' keys, one or many. `state.parts` is kept by look: `{ '<look key>': { colour, finish } }`. A part's colour is its looks' colour, all of them. The kept job is v 2; a v 1 opens as v 2.
- `base` stays the body's colour, as today.

## 3. The car cut by pieces: Alpha's, `app/home/world/carcut.js`
`cutBy(mesh, setOf)`: a merged mesh of the hub's car with its `userData.parts` (`[{ name, i0, ni }]`) and a function from a piece's name to a word -> one mesh a word, sharing the mesh's points, each with its own run of indices, `userData` carried along. No word: the piece stays in what is left. Alpha uses it for Paint, Echo for the hub's cars. It is Alpha's first commit.

## 4. The skin's own sections: Bravo's, `src/paint/skin/sections.js`
- `sectionsFor(looks)` writes them into the text of `ext_config.ini`; `readSections(text)` reads back only ours: `[{ pieces: [names], colour: '#rrggbb' or null, picture: '<file beside the ini>' or null, finish: '<kind>' or null }]`.
- Echo builds on what `readSections` answers, never on the text. The text's form waits for the librarian's look in the game; the answer above does not.

## Where to find each other's work
One repository, so each other's branches can be read at once: `c-l413-paint`, `b-l413-paint`, `a-l413-paint`, `e-l413-paint`. Take a seam's commit into your branch by a merge when it stands; until then work against the shape with a small stand-in of your own that does not stay. **First commits, before anything else:** Charlie `parts.js`, Alpha `carcut.js`, Bravo `readSections`.

---
# Added 02:5x: a thing has its own word, also inside a part (chair)
**HIS, 02:39:** "I seen for the augury, the turbine and the piping is one piece when it could be seperate"
**HIS, 02:44:** "but see there has to be other parts of cars that have that same problem, you need awareness of what people might want things to be different. like an example i seen from a few cars was the steering wheel and the base paint being the same."

As it stood, a look had no word: the panel shows swatches and numbers inside a part, so the pipes could be reached but were called nothing. Changed in seam 1, the rest stands:
- **A look carries `word`:** what the thing is, in a person's word, `'Pipes'`, `'Turbine'`, `'Exhausts'`; `''` only where nothing tells it. No word twice within one part, no number behind a word, never a maker's word for a material.
- **One look is one THING:** where pieces of the same material and picture are clearly two things a person would paint differently, they are two looks, told apart by their pieces. The key then ends in `|<word, lowercase>`, so that keys stay single. Where one thing is made of several materials, its looks may share a word only if the panel can take them together: then they carry the same `thing`, a short key, and the panel shows one entry for all of them. Without `thing` a look stands by itself.
- The eleven parts and their order stay as they are.
- **How far to open:** as far as somebody painting a car would point and say "that, in another colour". Not down to screws.

Charlie writes it (`parts.js`). Bravo hands `word` and `thing` through as they come, in `parts` and in `hit`'s look. Alpha shows and says the words.
