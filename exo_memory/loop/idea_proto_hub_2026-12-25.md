# A small second hub for the protos (for D; nothing begun)

**HIS, 07:16, whole:** "yes classic modern active, but for every car that has it, we also still havent thought of how the protos will fit into the hub, as they should have their own space, maybe they can be like, somewhere around the hub, the camera switches locations for like a "secondary hub" which is like a branch self similar setup of itself around the real hub, which has the protos all around a smaller circle, like a monument to the before age of proto t-180s. You get what I mean though? It will be able to be driven up to, perhaps on the other side of the hub opposite to the entrance, a smalller circle, different hub design is made next to it, so it would be like two smaller circular structues connected, then this is where the protos will sit, and when you click protos, the camera flies over to that area then moves around the selected cars just like the main hub"

This closes "a new area for the protos" (01:48, `loop/note_car_list_and_protos_2026-12-25.md`).

**HIS, 07:20, drawn on the plan:** the road round the outside crossed out in red; the camera's flight outside the hub crossed out in red; in white, the camera's way INSIDE, past the cars, out through the back and over the bridge into the small ring, with a green tick. And in the picture's name: "also arent there more protos than 3 ohyeah even added one more this update".

**HIS, 07:23:** "dont follow my line exactly for the camera it was wonky but somewhere there, and it should fly past which ever cars it crosses with a cool movement"

So the line is a direction, not a path to trace. My reading of the movement, his to judge by eye:
- It starts at whichever car is chosen, so the way is worked out each time: the shorter side round the ring, inside it, then out through the gap at the back.
- Low, at about the height of a car's shoulder, and close by each car it crosses: the view leans into the curve and turns a little to hold each car as it goes by, then lets it go.
- One breath: slow off the first car, quickest over the bridge, slow again into the turn round the proto. No stop, no cut, no corner. The same way back, for a T-180 picked from there.
- It never goes through a car, a column or a blade (`hub/sizes.js` has where each stands), for any number of cars. A second click on the way turns it, it does not queue. Under reduced motion it cuts.
- He sees it as a film, two or three versions of the movement, before it is settled.

**What he will see:** he clicks Protos; the camera glides inside the hub past the cars, out through the back, over the bridge and into a smaller round building, and goes round the chosen proto there as it does round a T-180. He drives there the same way. No road outside.

## His, and settled
- Classic, Modern, Active under **every car that has them**, not two of the list.
- The place: across the hub from the entrance, joined to it. Smaller. A design of its own, like the hub in kind. A monument to the time before the T-180s.

## It fits (sums run on c-l406-east, off f295b6dd)
- The gate stands at 105 degrees (`app/home/world/hub/sizes.js:40`), so the back is 285. Out there no road within 520 m, the river 471 m off.
- The hub reaches 56 m from its middle for up to ten cars (`hubSizes`), 68 m at eighteen. The pool round its foot is 61.5 to 66.5 m out and open only at the gate (`roadside/ring/pools.js`): the join is a bridge over that water.
- The hub's own ground is flat to 130 m (`sizes.js`, `flatR`). A round building 25 m in radius with its middle at 98 m ends at 123 m. **Not seen:** whether the baked land is level there too; if it is, no new land is needed.
- `hubSizes(N)` is made for a ring no smaller than 30 m (`RR_MIN`): three cars want about 12 m. So its plan is its own, not that function with a small number.

- The hub's own way in lies between the two bays across from the gate, the widest gap in the ring (`sizes.js`, THE DRIVE): the camera can go through there. It turns with the number of cars (273 to 285 degrees and more, by `hubSizes`), the bridge does not. The back wall of the lower ring needs an opening as the gate has one.

## My lean, not his word
Open to the sky, older and rougher stone than the hub, the same circle and the same bays; no spiral, no roof parking. Drawn on his private page The Proto Hub.

## Mind
- The camera: a car change goes through `world.js` `go()` and `orbit.js`; the ring is one circle round 0,0. A second centre touches the glide, the idle shots (`idlecam.js`), walking (`walk/feet.js`) and the sun's maps of the building.
- The hub does not find the protos or the Sports-125 yet: `src-tauri/src/home.rs:140`. That comes first.
- The protos on L, by folder: three of the release, Mach 4, Uniron Proto and Type R Proto (the last is new; the cars backed up before the update have two), and his own two `_d1` cars, made from the first two. Five bays on the drawing; that his two stand there is my guess. The ring grows with the number. None installed: the place still stands, empty bays, no error.
- Their cars load when he goes there or drives near, not at the start; it may not cost the main ring a frame.
- The Sports-125: a car of its own or a line under each, still not said by him.

## First step
Its look: two or three drawings of the small hub beside the big one, shown to him, before anything is built.

**Wrong if** he clicks Protos and the camera jumps instead of flying; or the small one reads as a shed behind the hub and not its kin; or the main ring is slower for it.
