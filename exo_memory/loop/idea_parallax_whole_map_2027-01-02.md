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

## 01:2x, the surfaces weighed
**HIS, 01:14:** "How about we do a test to see which textures would most benefit from it"
Bench `world/surface-depth` (new); all pictures and figures `Z:/consonance/lib-depth`. The height is worked back out of the slope pictures we ship, so no file need be fetched.

| surface | deep, mm | picture changed, close, % |
|---|---|---|
| clay | 34 | 20 |
| sandstone | 313 | 18 (16 at 0.4 of its depth, which looks better: whole depth smears its walls) |
| gravel | 17 | 13 |
| timber, asphalt, sand | 12, 10, 12 | 7 to 8 |
| concrete, adobe, paint, steel | 10, 8, 1.4, 1.6 | 3 to 4.5: not worth it |

- Cost on his card, 2560 x 1440 with the whole screen one such surface, Assetto closed: 0.27 to 0.73 ms more at 16 steps (four surfaces), 0.33 to 1.1 at 32. His frame at 360 Hz is 2.78 ms. So NOT free in the worst view; less as less of the screen is near ground.
- Not covered: the bare desert has a shader of its own (`outside/desert.js`), which these ten do not dress; the kit's second layer of a scan, which costs again where two mix; a wall; an edge against the sky.
- Mine, to put right: I told him concrete, "the stone floor in the new proto hall", would be among the best. It is among the least.
- Next, at his word: clay, rock and gravel in the hub itself at 16 steps, `frame-times` with and without.

## 01:2x, frames first; the canyon rock
**HIS, 01:20:** "well damn i want to optimize for frames just as much as i want it to look as good as possible, and last time i tried the world in assetto, mind you i havent even tried the most recent, it went to over 300 frames easily outside the hub in random areas, but dropped below 200 in some dense areas which is not bad, but it needs to run 300+ everywhere". Then: "maybe add it to the canyon rock?"
- **Mine, to put right:** the "canyon rock" on my page is the kit's sandstone. The canyon walls wear another scan, `cliff` (`app/home/world/outside/landskin.js`, `assets/ground`), read at three sizes.
- That scan weighed (bench, `--folder ground --surfaces cliff`; `Z:/consonance/lib-depth/cliff.jpg`): 100 mm deep; 15 % of the picture changed close, 14 at 0.4 of the depth. 0.7 to 1.3 ms more for a whole screen of it at 16 steps, ONE size of the three; the card was not quiet (the flat times jump), so this is rough.
- Order: the frames of the Assetto map first (`result_faster_map_full_2027-01-01.md`: the faster map must stream with Full on; then the hall by day with each effect off). Depth on the cliff after it, close to the eye only, in the hub first, and only if the worst view keeps its rate.
