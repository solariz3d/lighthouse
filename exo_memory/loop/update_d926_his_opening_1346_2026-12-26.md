# Update for D926 (Bravo): his own opening of 13:46 on the new build, and the rule that lets it through (librarian, D, 2026-12-26 13:5x)

HIS, 13:47, on 7ed27776, D900 in it: "it still drops a lot of frames for a silid like 10 seconds or more still going at 20 still going"
The change of 13:3x stands (the spin first). This is its evidence, from his `input-late.log`, lines of 19:46:52Z on. It is the figure to beat.

## What he had, 2560x1440, a step of 2.77 ms
| seconds after the hub showed | frames a second | middle frame | longest |
|---|---|---|---|
| 1.6 to 2.7 | 54 | 17.3 ms | 46.7 |
| 2.8 to 17.8 | 134 | 6.1 | 115.3 (at 3.7 s), then 68 |
| 17.8 to 47.7 | 119 | 6.9 | 65 |
| 47.7 on (idle shots) | 72 to 118 | 8 to 13 | 36 |
Still "loading" at 72 s. Most long ones are "the page, between frames", 23 to 33 ms of it in one go, many a second at 3 to 5 s and again at 42 to 44 s. The hub showed 16.1 s after the page began; two single steps before that, 1,181 and 892 ms, both `kit/surface.js @6630`.
Beside him ran three of our hidden hubs (E, O and your own `s_new`), so part of it is ours: the share is not known. ROB RUN was closed.

## Why, read in `outside/desert.js` at 7ed27776
1. **The room of a frame is wider than his frame.** `ROOM = 5` ms of every frame is open to the makers, `LEAST = 1.5` even when the drawing has used it up. His screen's step is 2.77. So while there is work, no frame can keep his rate; a middle of 6.1 to 6.9 ms is what this rule gives (inferred, it fits).
2. **"Resting" looks only at the eye.** With the eye still for 0.5 s the pieces get longer (`PIECE = 2`) and `LEAST` comes on. But the car on its table turns the whole time, and that is what he looks at. The one moment he watches is the one the rule takes for free.
3. **Pieces of 23 to 33 ms do not keep to any share.** These are makers that work in one go between two frames, whatever the line allows.

## So
- A turning car counts as motion. The room follows the screen's own step, measured, not a fixed 5 ms.
- Name the makers of the long pieces (his record says only "the page, between frames": let it say which place), and cut them or give them to a worker.
- It will then take longer until the last far place stands. That is the trade; he looks at the car. What is worked out anew at each opening and could be kept from the last one is the way to get both.
Wrong if his next opening's record shows a frame over 16 ms after the hub, or a middle frame over 4 ms in the first 20 s.
SOURCES: exo_memory/loop/change_d926_spin_smooth_first_2026-12-26.md
