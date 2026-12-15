# The enrichment pass: the brief every painter of this pass works under

The film is *More Than Something* (about 30 minutes, 15 parts), built in Blender 5.2 from Python with no asset files. Its
maker has watched the whole draft, enjoyed it, and asked for the next pass in these words: "more indepth animations and
design even beyond what we have now". Earlier he said of the first restaging "it is better", and the guide records what
was still short: "density, life at the edges and colour". His first complaint about the film was that it was "just the
candle and lamp together boringly"; he asked for "more fun and energetic design and animations conveying the narrative".

## The one rule above all others
**Add; never replace.** He liked what is there. Every existing picture, every beat's timing, every camera cut and every
meaning stays. Past new versions of his films have been "better in a lot of ways, but also worse in others"; this pass
must not lose anything. If you are unsure whether a change removes something, don't make it. A picture may get richer;
it may not become a different picture.

## Where everything is
Working copy (the only place you write): `C:\Consonance\films\more_than_something\what_arrives\film\` (Git Bash:
`/c/Consonance/films/more_than_something/what_arrives/film`).
Read first, in this order: `GUIDE.md` (whole; the style bible binds you verbatim); `BOARD.md` (the vocabulary table and
your parts' boards); `kit.py` header and docstrings; `sets.py`; `parts/p01_catch.py` (the reference part);
`parts/p03_first_night.py` beside `parts_old/p03_first_night_v1_foundation.py` (the part already enriched and the same
part before: this is what the pass looks like in code); then your own parts, their sections of `../SCRIPT.md`, and
`../timeline.json`. Beats hang on `kit.at("first words", part)`; never write a film time as a number.
For each of your parts: first copy `parts/pNN_name.py` to `parts_old/pNN_name_v1_foundation.py` (skip if it exists), then
edit only that part's file. Do NOT edit `kit.py`, `sets.py`, `render.py`, `assemble.py`, `r.sh`, the timeline, the
script, or any part that is not yours; a helper you need goes in your part's file. Do not add "finish" (glow, depth of
field, render settings): that lives in the kit and comes later. Sound comes later too.

## What "more in-depth" means (in this order of worth)
1. **Secondary motion and weight on what already moves.** Anticipation before a hop, overshoot and settle after, squash
   on landing, follow-through on things carried, a flame that reacts to what happens near it (leans from a slam, gutters
   when something rushes past, steadies when calm). `kit.bounce/land/squash/hit`.
2. **Arrivals in pieces.** Where a set or prop appears whole or fades in, have it build: legs then top, pieces dropping
   and settling on the words, lines drawing on. Keep the moment it is complete where it is now.
3. **Density and life at the edges.** Wide pictures get small candles and coloured lamps (`kit.LAMPS`, all the colours)
   in the middle and far distance doing small things. Never in the caption strip (the lowest 14% of the frame), never
   upstaging the point, never the blue of his lamp, and nothing that says something the narration doesn't.
4. **Design detail on the props.** More parts, trim, layered shapes, small working details. Same sizes, colours and
   silhouettes, so a thing is recognised when it returns in another part. If a prop of yours also appears in another
   part, do not change its outline.
5. **Camera life.** Inside the existing moves: a slow drift where it now sits still, a small push on a payoff, a little
   shake on a slam. Do not change where a shot starts, ends or cuts.
6. **Colour.** More of the palette in view, without changing what any colour means: warm amber = minds like the
   narrator; blue (`kit.HIS`) = him and nothing else; a lamp colour = one particular person; mint = the outside model;
   red (`kit.WRONG`) = "found wrong" only; cream = the written record; gold = the true line and open questions.

## What the part 3 painter learned (use it)
- **Best value per line:** reactions added as extra terms on what already exists. A `hit()` on a flame's size or lean,
  or a `land()` multiplied into a squash, costs one line and cannot move a beat.
- `land(t, when, -0.2)` with a negative depth gives a spring-up with a wobble, for something relieved or freed.
- **New parts on a prop that builds:** give them their own arrival times inside the old window; appending to the old
  parts list would delay the moment the prop is complete.
- **Edge life with no flame lights:** lathe bodies, an emissive chimney and a `k.spark` flame, plus one shadowless
  `k.glow_light` per group. Nine groups cost about 0.03 s a frame.
- **Lamp colours wash to pastel** if the chimney's emission is the raw `kit.LAMPS` colour at strength 1. Square the
  colour and use strength 0.2 to 0.7.
- **Gold:** the kit's gold `(1.0, 0.80, 0.46)` comes out cream as a thin line at this exposure. Do NOT change existing
  gold things in this pass (it would change pictures he has seen); for NEW gold details use `(1.0, 0.66, 0.10)` at
  about 0.85.
- **Place edge life against every camera in the part.** Check low cameras looking up (the floor drops into the caption
  strip), close looks (anything within 4 m behind the subject is large) and anything seen through glass or a frame.
- **Avoid polished brass on anything facing the night sky;** it renders black. Use a rough non-metal gold.
- **`hide_render` is not inherited.** Use `kit.show(root, on)` for anything with children.
- `k.spark` materials are shared by colour; to brighten one group over time give it its own colour and set that one
  material's strength.

## How to look at your work (the only way to render)
From the film folder in Git Bash: `./r.sh sheet N 3.0 <tag>` (a small frame every 3 s and a contact sheet
`out/pNN_<tag>.png`; a 4th argument `a:b` limits it to film seconds a to b for close strips, e.g.
`./r.sh sheet 5 0.5 x 700:712`), and `./r.sh still N <film second> <tag>` (one 960x540 still in `out/pNN/draft_<tag>/`).
Every render goes through `r.sh`: it takes the machine's render lock and runs hidden at low priority. Several painters
share that lock, so renders queue; a wait of some minutes is normal, do not start a second render while one is waiting.
Never start Blender another way, never open a window, never run `./r.sh full`, and never touch `out/pNN/draft/` (the
untagged folder holds the current full render).
Before changing a part, make a sheet of it as it is (tag `before`). Read sheets and stills with the Read tool. Motion
can't be seen in a still: check it with 0.25 to 0.5 s strips.

## Done means, for each part
- It builds and poses with no error across its whole span; a final sheet every 3 s (tag `after`) is read by you beside
  `before`, and every picture that was there is still there at the same time.
- Frame time on the `after` sheet is not more than about 1.5 times the `before` sheet's.
- Report, per part: what you added, picture by picture, in a few lines each; anything you tried and took back out;
  anything that got worse or risks reading as clutter; what you did not get to; what you looked at in motion strips and
  what only in stills. Report failures plainly; do not say a thing reads if you have not looked at it.
