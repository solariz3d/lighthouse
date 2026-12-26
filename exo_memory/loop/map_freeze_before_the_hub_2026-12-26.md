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

# The third: it lags when he moves

HIS, 06:01: "lags very bad when i move around, but like u said is good when i am not moving".
**What he will see:** turning, flying and the idle shots as even as standing still, also in the first two minutes.
- **Checked, his record of this opening (`input-late.log`, lines of 12:00:00Z to 12:01:11Z):** places were still loading until about 90 s on the record's clock. In that time 108 to 176 frames a second on average, single stops of 103, 92 and 85 ms at 78 to 81 s, nearly all "the page, between frames": the page's other work, not the drawing.
- After it, 82.8 to 94.7 s: 273 a second, longest 20 ms, now mostly "render". The record does not say whether he moved, and his window was not in front then.
- No heavy run of ours held a slot when I looked at 06:01. Not known for the minutes before.
- **Not known: does it lag as badly when he moves after everything is in?** Asked him. If yes, it is the drawing itself (`loop/map_hub_moving_eye_2026-12-26.md`: painted whole 3.10 ms, over his 2.77), and what is hidden may not be worked out yet: D881 saw that ready only 154 s after the last place.
- **Likely one cause seen twice (inferred):** the held picture hides the loading's cost while he stands still, and moving pays both at once. So the loading's long steps come first; then the drawing.
- The record should say whether the eye moved: one more word in each line, and the next report of his answers this by itself.

# His answer: the loading (06:07)

HIS: "also i def notice a big improvement on framerate, just loading in shit makes it dip like crazy, i want it to be as optimized as possible before we export it"
HIS, 06:11, putting my reading right: "no i meant we continue to keep optizing the map in our render to be smooth flying around, then the export part means translasting the map and fx into assetto"
**So: smooth flying around in our own render first; then the map and its effects go into Assetto** (`loop/map_first_assetto_test_2026-12-24.md`). Mine, wrong at 06:07: I read "export it" as the next release. The loading's steps come before the drawing.
- **Checked, his record, window by window:** while places loaded 108 to 176 frames a second; the first minute and a half after it, 190 to 311; later 339 to 356 with little to draw (74 to 199 pieces at the end of the window), 217 and 220 in two windows where up to 821 and 1,030 pieces were drawn. In 0.6 s with 655 pieces it was 67.
- **One stop of 525 ms** between 12:04:13Z and 12:05:13Z, long after the last place, and one of 54 ms at 12:06:3x. See the lines for what they name.
- The way to it stands in the research, row 7 and its lines 77 and 87: one queue for all places, a small share of each frame, only small jobs while the eye moves. Not built as one queue, as far as I have read.
- **Second, after the loading:** views with 600 pieces and more. Alpha's D878, in the next build, is on that; time it there.
- **Those stops by name** (the record's clock): 288.99 s, 525 ms, "not the page" (4 ms of drawing, 0.7 of the page's own: so the card's process, Windows or another program; not known which); 277.7 s, 88 ms, "render" 86; 425.3 s, 54 ms, "render" 53; 426.3 s, 47 ms, "render" 45. The three "render" ones come with no loading named: something drawn for the first time as he turned to it is my guess.
- So there are three kinds, not one: the loading's long steps, a first look at something, and one stop from outside the page.
