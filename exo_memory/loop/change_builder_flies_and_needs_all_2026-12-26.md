# D936, added: the track builder flies, and needs the places (librarian, D, 2026-12-26 16:1x)
**HIS, 16:12:** "i just realized it needs to load in good when flying around for the track builder version as well to build the track where you can see the props and environment"
At 14:09 he said flying about need not be perfect "since it wont be possible for users". That was the hub. **In the builder flying IS the work**, for him and for us.
**What he will see:** he flies the desert while he lays a road, and canyons, places and props stand where he looks, before he is there; no hitch, nothing popping up in front of him.

## The trap (checked)
The builder draws the same world by the same loader: `app/preview/worldview.js` calls `desert.areas.come()` and waits for every place (`whole`), with its own record of who draws. It has no idle shots. So "what no coming shot shows is not loaded" would leave the builder's desert bare, or its `whole` never true. `shows.json` must not decide there.

## What the loader must give the builder
1. **All places' far versions, as today,** none left out. What is loaded by need is the ORDER and the near detail.
2. Order: what the road being drawn lies near; what stands before the eye, near first and large first; where the flight is heading, some seconds ahead by its speed; then the rest while he is still.
3. The near version and its props asked for early enough by speed, so that the change is not seen from the air. High up the far one is right.
4. A road's own surroundings stay in near detail while he works on it, wherever the eye flies.
5. The builder's own manners stand: gentle for 1.5 s after a press or a key, flat out while he is idle at the start.
6. Even frames while it loads, by the rule of D926; props that a road runs through or beside are seen at their true place and height.
Look at it as he would: open a track in the desert, fly from the hub to the dam and down to the road at his speed, turn round sharply, lay a point near a place not yet in. Beside it, today's builder on the same flight.
FILES: `app/home/world/areas/index.js` · `app/home/world/areas/arrive.js` · `app/home/world/outside/desert.js`. `app/preview/worldview.js` is needed too: ask the chair on the board if another hand has it.
TIER: check it.
**Wrong if** a place is missing in the builder; or he sees one arrive in front of him; or drawing a road stutters while they come.

---
# Added 16:15: it takes too long to come
**HIS, 16:12:** "it takes too long to load the world in the track builder"
**What he will see:** he opens a desert track from the hub and the land is under his road at once, the hub's own land he was just looking at; what is near the road follows in a few seconds.

Checked:
- An earlier note of ours: 11 s before the first picture, about 5 of them land and roads worked out on the page; every place in 58 s (it had been 163). Today's figure in the installed program: not measured.
- **The builder makes the whole world a second time.** `worldview.js` has its own renderer, builds its own desert (`buildDesert`), compiles every shader again (`compileAsync`) and brings every place again, although the hub in the same program has had all of it standing. Nothing I found hands anything over.
- While he flew at 16:10:57 a key waited 564 ms, "page busy" (his `input-late.log`): the coming in is felt as well as long.

Ways, the largest first (mine, to be weighed by the one who builds):
1. **Take the hub's world instead of making one.** One graphics device can draw to more than one canvas in WebGPU, so land, places, pictures and shaders could stay on the card and be drawn by either view. What stands against it: two renderers of three keep their own books; the picture's settings differ (4 samples and a depth picture here); the hub's world may be let go when he leaves it. To be looked at first, for it is worth the most.
2. **If that cannot be soon: share what is worked out,** not what is drawn: the land's shapes, roads, tables and unpacked pictures kept in memory from the hub (`home/world/again.js` and the kept stores may do part of it already), so the 5 s of work fall away.
3. **Show the land first,** plain and whole, within a second, the road on it and usable; shaders, plants and places after, by the order above.
4. Begin when it is likely: his last track is a desert track, or his mouse goes to the track list, while the hub is still up and only with its even frames kept.
Opened straight, with no hub before it, 2 and 3 are what helps.
**First to give: the split of the opening, in seconds, one line on the board,** installed code, from the hub and straight.
**Wrong if** he waits more than a moment for land under his road after the hub; or the hub hitches for it; or the card runs out with both.
This part may be a piece of its own beside Bravo's loader: the chair's to split. They meet in `outside/desert.js`.
