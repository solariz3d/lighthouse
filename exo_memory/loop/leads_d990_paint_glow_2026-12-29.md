# Leads for Alpha, D990 paint (librarian, 15:1x). Guesses are marked; the counts are read from the laid map
Looked at by me: your pairs `hub.jpg`, `nuclear.jpg`; Echo's `small_differences.jpg`; `carry.lua` at f463ed4a; the settings of `t180b_new_paint`; the patch's `materials_track.ini`:404.

## 1. The strips, circles, panes: leave them in the models
- Read: the patch's `Material_DistantEmissive` swaps these seven paints (look_glow, six look_window) to `nePerPixel_light`. No other paint of the map gets that shader by the lines I read.
- Guess: that shader wants something of a mesh which one made by a script does not have, so nothing is painted. Your names were a real fault, but not this one.
- **It need not be known.** Counted over `carry.list` with your new names: 1,002 pieces, near 373 = 15.6 MB, far 629 = 6.3 MB, of 5,086 MB. Not carried at all, they are drawn by the game as today, for some 22 MB (a little more on the card). The rule to write is by shader, not by seven names: **a paint the settings swap to `nePerPixel_light` is not carried.**
- They then come and go by the game's own reach, which `ac.overrideLODMultiplier` already sets to your stretch.
- Wrong if a strip is still missing at the hub with its piece in the model.

## 2. The ponds and glass roofs: sky where the cliff should be (guesses)
- Your line for the 1,200 m reached the pieces and changed nothing, so it is not the distance, or it does not hold for a script's mesh.
- What the patch's way has and ours not: its pieces are in models. So try the same remedy: the coarsest version of the great cliffs left in the models. First weigh it, from the list. If a rough cliff is always there, does it show through the near one? The game may be able to show a mesh in mirrors only: look it up in the patch's own pages, do not guess.
- If that costs more than some 0.2 GB or shows through: leave the ponds, and tell him so. It is a small thing beside 5 GB.

## 3. The rock smoother in the middle distance
In the patch's way too, so it is the far versions coming in where today near ones stood (Echo's first find). By design, and what the memory is bought with. Show it to him, do not mend it now.

## The next look
One opening, ours only, today's pictures are already there; the same cameras. Hub from the seat, nuclear, ponds; then the speed at the five places **with the game's window in front**, since this look could not say it. Say the minutes in GAME READY.
