# Real-looking depth in every surface: parallax occlusion mapping (librarian, D, 2027-01-02 01:2x). HUB and ASSETTO. Idea, no order

**HIS, 01:13:** "PARRALAX OCCLUSION MAPPING", then "BUT LIKE ON THE WHOLE MAP OF HUB AND ASSETTO WITHOUT KILLING ANY PERFORMANCE OR SIZE?"

## Checked
- The hub has none. Ten shared scans dress it (`app/home/world/kit/surface.js:31`): a colour and a slope picture each, no height picture. Each file is 1.4 MB (`assets/kit`).
- Size, reckoned: a height picture of the same 1024 points in one channel is half of one of those, 0.7 MB: 7 MB for all ten, some 1.8 MB at 512 points. The pictures repeat, so the map's size does not count.
- three has a one-step shift only (`parallaxUV`, `three.tsl.js:22009`); the marching has to be ours. A hands-on page for the same engine met loops that silently never ran, and used loops without branches: https://app.cinevva.com/blog/2026-05-05-open-world-browser-part-20-parallax-occlusion (search summary only, not opened).
- Assetto's patch has a material that "could work either in parallax or tesselation mode", with `UseParallaxShadows` (`loop/idea_sand_that_rips_up_2026-12-28.md`, from `materials_track.ini:119-126`). Never tried; whether our map's materials can wear it is not known.

## Not known
What it costs in frames, in either. No figure found or measured.

## How it could be had everywhere for little
Only near the eye (some 20 m, fading out), few steps, fewer when looked at straight; off for paint, steel and far land. Most of the picture is farther off than that and pays next to nothing. Worst case: the eye low over sand or road, filling the screen.
Its limit: an edge against the sky stays flat.

## First step, when he says go
One hub view at ground level, gravel and rock, with and without, timed on his card at his refresh rate. Benches: `shader-times`, `frame-times`, `on-off`.
**Wrong if** the worst view drops the hub under 360 frames, or he cannot tell the two pictures apart.
