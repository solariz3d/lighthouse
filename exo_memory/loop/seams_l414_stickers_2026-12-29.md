# L414: what passes between Alpha, Bravo and Charlie (chair, L, 2026-12-29)
So that all start at once. HUB, and the skin's files for ASSETTO. The shapes below are fixed; how each is made is its owner's. Whoever finds one wrong says so on the board, "SEAM L414:", and in the hand-back; the owner of the seam decides, and tells the pane that uses it by raise_pull.
Echo's half, the map's memory, touches none of this.

Everything on the car is in the car's own metres, y up, as `app/home/world/kn5car.js` `readCar` gives it.

## 1. A design: flat, and without a car
```
{ kind: 'shape' | 'text' | 'number' | 'picture' | 'brush' | 'group', name,
  design, text, colour, src,             as today (app/home/paint/designs.js); src: a picture as a data: address, a brushed one too
  w, h,                                  metres, as it is flat
  finish,                                null (as the body is) or one of the five
  layers: [{ x, y, turn, sx, sy, mirror, design }] }     of a group only: what lies in it, in the group's own flat metres, the lowest first
```
It never says where it was on a car nor how it bent there. **This, and only this, goes into the library.**

## 2. Its lie: where it is on this car
```
{ at: [x, y, z], n: [x, y, z], up: [x, y, z],       the point pressed, the body's direction there, and which way is up on the graphic
  turn, sx, sy, mirror,                             radians; stretch, 1 as made
  edge: 'over' | 'stop',                            bends on round an edge, or ends at the panel's
  way: 'laid' | 'straight', eye }                   'straight' is the old way from straight before it, with the eye it was seen from
```

## 3. Laid: Charlie's, `src/paint/sticker.js` (pure: no page, no card, no file)
`layOn(S, design, lie)`, with `S = surface(car)` of `wrap.js`, moved to `src/paint/wrap.js`:
```
{ parts: [{ finish, colour, picture: null | <key>, positions, normals, uvs, indices }],     typed arrays, the lowest first
  pictures: { <key>: { width, height, rgba } },                                              only for photographs and brush work
  off, worst, twice }                                                                        how far it is pulled: mean, worst; how much of it lies double
```
Shapes, letters and numbers are cut out as triangles and have no picture. Their outlines stand once, as data, in Charlie's `src/paint/shapes.js`; Alpha's `designs.js` draws its small pictures from them. For letters there is `src/layers/letters.js`.

## 4. What Paint keeps: Bravo's, `app/home/paint/job.js`, through `worker.js`
- `put({ design, lie, laid, id, key })` · `change(ids, values)` (finish, colour, name, shown, text …; with `laid` when the shape changes) · `merge(ids, name)` · `apart(id)` · `flatten(id, { design, laid })` · `order(id, above)` · `copy(ids)` · `remove(ids)` · `undo()` · `redo()`. `base`, `part`, `hit` stay as they are.
- Every edit answers as today, and beside it `stickers: [{ id, order, parts, pictures } | { id, gone: true }]`: only those that changed, ready for the painted car.
- `state.layers`: `[{ id, kind: 'sticker' | 'group' | 'old', name, design, lie, finish, shown, layers, keep: { ok, why } }]`. `old` is a design that an earlier skin has laid into the body's picture: it stays there and looks as it did. `keep` says whether it can go into the library, and why not, in words that can stand on the screen.
- What was laid is kept as it was laid, not laid anew on opening: a later change to the laying must not move a graphic on a skin that is saved.
- The library, `app/home/paint/library.js`: `createLibrary({ invoke })` -> `list()` `[{ id, name, thumb }]` · `read(id)` the design · `save({ design, name, thumb })` · `rename(id, name)` · `remove(id)`. It is one for all cars.

## 5. The painted car: Charlie's, `app/home/world/painting.js`
- `P.point(x, y)` -> `{ at, n }` or null: the body under a point of the window, quick enough for every frame.
- `P.held(design, lie)`: the graphic in the hand, lying on the body as it will look, finish and all; `null` lets go.
- `P.stickers(list, feel)`: the answer of seam 4 as it comes; `feel` 'lay', 'rip' or none. Until the feel is built both are at once.
- `P.pickAt(x, y)` -> the sticker's id or null. `P.frameOf(id)` -> its four corners in the window, for the handles.
- `P.sheet(lie, w, h)` -> a clear patch laid on the body for the brush, with `P.onSheet(x, y)` -> where on it the pointer is, 0 to 1, and `P.touch` as today to send what was painted.
- `P.nearer`, `P.drag` as today, but down to a hand's breadth, and `P.perPixel(at)` -> metres a pixel there.
What is there today stays until the panel no longer calls it.

## 6. The skin's files: Bravo writes, Charlie reads
`t180_stickers.kn5` in the skin's folder, in the car's own metres, one mesh for all that shares a finish and a picture. Its materials are named `T180_STICKER_<finish or plain>_<number>`: the hub knows the finish by that name. Hung in the game by a section of ours in the skin's `ext_config.ini`, `INSERT_AFTER = WHEEL_LF`. `world_car` lists the file with the skin's others, and `world_read` hands it over.

## Whose files
| | |
|---|---|
| Bravo | `app/home/paint/job.js`, `worker.js`, `library.js`; `src/layers/**`; `src/paint/skin/**`; `src-tauri/src/skin.rs`, `world.rs` and the lines where commands are named; their tests |
| Charlie | `src/paint/wrap.js`, `sticker.js`, `shapes.js`, `lay.js`, `place.js`, `layout.js` and the lines in `src/paint/index.js`; `app/home/world/painting.js`, `skinpieces.js`, `skinfinish.js`, `carcut.js`, `kn5car.js`, the lines on Paint and on skins in `world.js`; new files for stickers and their feel beside them; their tests |
| Alpha | `app/home/paint/mode.js`, `designs.js`, `paint.css`, new files of the panel beside them; the line on Paint in `app/home/page.js`; their tests |
A line needed in another's file is asked for by raise_pull or written into the hand-back for the landing, never put in. `app/core/handles.js` belongs to the builder: `scrubGain` is used from there, not changed. `MAP.md` and `CHANGELOG.md`: your own lines in the hand-back.

## Where to find each other's work
One repository: `a-l414-paint`, `b-l414-paint`, `c-l414-paint` can be read at once. Merge a seam's commit into your branch when it stands; until then a small stand-in of your own that does not stay. **First commits, before anything else:** Charlie `layOn` (the research's `wrap.js`, moved) and the calls of seam 5 in their plainest form; Bravo seam 4's answers with stickers in them, kept in memory only.
