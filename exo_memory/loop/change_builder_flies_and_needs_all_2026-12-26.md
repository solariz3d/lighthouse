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
