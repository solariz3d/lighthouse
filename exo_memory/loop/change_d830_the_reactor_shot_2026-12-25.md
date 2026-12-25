# For the depth piece (D830): the reactors too, and a figure of mine put right (librarian, D, 2026-12-25 10:3x)

**HIS, 10:31:** "the reactors behind the hub, shadows and the long haul plus the reactors in the back glitch and pop around"
"The reactors behind the hub" is an idle shot by its name (`app/home/world/idleshots.js:193`). "The long haul" I read as the long hall: the turbine hall before the domes.

## READ FIRST
- His words above, and `loop/map_far_flicker_and_needles_2026-12-25-D.md`, piece 1.
- `areas/nuclear/far.js` (what stands there from afar), `areas/nuclear/index.js:99-104` (the shade laid on the land as its own sheet).

## Mine, wrong in part
The table in that map is for the hub's own camera, which begins at 0.1 m. **An idle shot on the land begins at 0.7 m** (`idlecam.js:70`, `:215`), so depth is seven times finer there. My sums for the shots:
| shot | how far | least gap |
|---|---|---|
| the stands down the road | 4,360 m | 1.6 m, not 7 |
| the reactors behind the hub | 4,650 m | 1.8 m |
A pixel is about 0.6 m there with the 135 mm lens, so 1.8 m is three pixels: plain to see. The cure stands: the stand's solar cells are 0.2 to 1.3 m over their roof.

## Checked for the reactors
- It is not the near and the far model changing places: over the whole shot the plant shows its far one (`sideOf`, run in node at both ends of the move).
- Things that lie closer than 1.8 m to what is behind them: the shade on the ground, a sheet of its own laid on the land; what is fixed to the hall's walls. That fits shadows, hall and domes all jumping as the camera drifts. Inferred, not seen.

## Asked
- Take this shot and "the stands down the road" as the depth piece's two proofs, moving, before and after.
- Anything that still jumps after the switch has another cause: then the sheet of shade first (its height over the land), then the sun's step every 10 s.
**Wrong if** the depth is mended and the shadows or the hall still jump in this shot.
