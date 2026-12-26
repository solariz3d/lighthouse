# Map: the freeze right before the hub comes in, and still too long

HIS, 05:59, on the build a2ce8f1f: "freezes right before loading in, and still takes too long, but i will let u know the rest". His mark (25 Dec 08:37): "under like 5-10 seconds".
**What he will see:** the intro never stops moving, and he is in the hub within 10 s.

## READ FIRST
His words above; `loop/map_hub_opens_fast_2026-12-25-D.md`; `handback/p-d850-opens-E_2026-12-25.md`; `research/webgpu_loading_without_stops_2026-12-23.md`.

## Checked, his own opening
- Program started 05:59:23.1; the page's process 05:59:24.5; `shader-store.json` written 05:59:40. The app's record (`input-late.log`, its second last line but one) has the hub's first counted frame at about 05:59:40: **about 17 s from his click.** It was the first opening of this build, and builders' runs were on the card.
- D850 measured, alone on the machine: 13.0 s a first opening, 9.4 a second, from the blank page.
- The record begins once the hub is drawn, so **the freeze itself is in no log.** Its worst frames after that: 115 ms, 65 and 63.
- Known heaviest steps at the end of the load (D850, "What costs most now"): one compile of 82 shaders, 2.9 s; the room's reflection, about 1.9 s.

## Not known
Which step stops the picture. A guess: one of those two holds the thread the intro is drawn on.

## Run first
One opening with a trace, a first and a second one, looking only at the last 6 s before the hub: the longest stop of the intro's own frames, and what ran in it.
## Then
1. The intro kept moving whatever the page does (drawn off the page's own thread, or as a film).
2. That step cut in pieces, or made fewer.
3. The record begun at the page's first moment, so the next freeze of his is in the log.
4. A first opening after an install works the desert out anew. Each install costs him that: could Harmonia's install do it for him before he opens?
**Wrong if** he sees it stop once more, or 10 s have gone by on a second opening.

# The second half: it stutters while the world fills in

HIS, 06:00: "and as the world slowly loads in around it, thjats when the frame drops and the spinning becomes stuttering."
**What he will see:** the car on its table turns evenly from the first moment, whatever still comes in behind it.
- **Checked:** the intro is a 2D canvas drawn on the page's own thread (`app/home/intro/intro.js:87`, `:125`), so any long step of the page stops it. That is how it can freeze; which step is still open.
- **Checked, his record:** the hub's first 20 s had single stops of 115, 63 and 38 ms, the next 3 s one of 65; most of the longest are named "the page, between frames", with the places "loading". At his 2.76 ms a frame, 65 ms is over 20 frames missed at once.
- D874 gives building 2 ms and shader writing 1.5 ms of each frame (`handback/p-d874-busy-C_2026-12-26.md`, 4). So steps exist that do not keep to their share. D850 left this open too ("Not mended: the hub at half speed while the places come in").
- **Do:** name every step over 8 ms in the first 90 s, cut each or move it to a worker. And the table's turn goes by the clock, not by the frame, if it does not already (not looked at).
- **The trade, to be told him and not chosen for him:** smoother may mean the far places come in later. He looks at the car first; my lean is smooth first.
**Wrong if** the longest stop after the hub shows is over 16 ms on a second opening.
