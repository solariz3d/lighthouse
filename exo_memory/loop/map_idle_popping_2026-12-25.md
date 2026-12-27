# Shadows and canyon walls that pop in the idle shots (librarian, D, 2026-12-25 13:1x)

**HIS, 13:09:** "ALSO going through the idle shots, there is a lot of random pop in with shadows and the canyon walls, do the shadows update every like 15 seconds?"

**What he will see when it is right:** in an idle shot nothing jumps. Shadows creep, and a wall keeps its shape from the shot's first frame to its last.

## READ FIRST
- T-180 `app/home/world/hub/sun.js` `keep`; `outside/landdraw.js` `makeShade`, `NEAR_K`, `choose`; `kit/index.js` `stale`; `areas/index.js` (near, far, swap).
- `loop/change_d830_the_reactor_shot_2026-12-25.md` (his 10:31: "the reactors behind the hub, shadows and the long haul plus the reactors in the back glitch and pop around").

## Read in the code (not filmed)
1. **Shadows: every 10 s, not 15.** `sun.js` `keep` moves the light each 10,000 ms. The canyon's shadow is then worked out again and sent to the card some rows a frame, so it changes in a sweep across the land; its grid is 10 m.
2. **The places' own shadows jump apart from it:** each is drawn again only when the sun has moved past its own limit (`REDRAW` in `kit/index.js` and `sun.js`).
3. **Canyon walls change shape by distance alone, and the lens is not asked.** `NEAR_K`: every point to 1,500 m, every second to 3,600 m, every fourth beyond (for 5 m tiles; others by their step). A long lens brings a coarse wall close, and a camera that moves past one of those limits in a shot swaps it in view.
4. **Not known:** which of these he saw in which shot; places that come in while a shot runs are a fourth.

## The way (mine; the builder may better it)
- For the length of an idle shot: the detail of each wall chosen once at the cut, by distance AND lens, and held. Same for the places' near and far.
- Shadows: the sun's step taken at a cut and not inside a shot; where a shot is held long, blended from the old picture to the new over a second or two.
- First a film of three of his shots in the viewer with a line for each swap and each shadow step, so the cause of each pop is named and not guessed. "the cliff homes over the hub" is one.
- Cost: long lenses with finer walls draw more; time it on the same shots.

TIER: check it — seen at once: yes; cheap to undo: yes
**Wrong if** the film shows pops that none of the four explains, or he still sees one in the build after it.
