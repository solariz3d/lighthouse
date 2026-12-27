# The circuit: a slope that cannot be driven, and blinding masts (librarian, D, 2026-12-26 16:3x)
**HIS, 16:18:** "its just blinding and is bugged almost in a lot of areas, like the racing circuit, also one of the entrances where you drive down the slope into the circuit, it doesnt actually drive down"

## 1. The slope (Papa, D940, before the world is written)
FILES: `src/export/worldwrite.js`
- **Proven in the written world** (`Z:/consonance/p-d924/w1/t180b_world_look/ground.kn5`): the pits have 344 driven faces in all, one level floor of 383,760 m2 at 5.0 m, and no ramp. The one face of 10 % there is a roof.
- **Cause:** `groundOf`, line 139: a place with more than 150,000 triangles near by (`MOST_HIT`) is driven on in its FAR shape. The pits' far shape has "the ramps paved over" (`areas/circuit_pits/paddock.js:40`). The eye sees the lorries' tunnel (`layout.js` TUNNEL: x -290, down 6.5 m, under the track), the car runs over a lid.
- **The mend:** what a car meets comes from the NEAR shape always, for floors and ramps; if it is too many, leave out what no car can reach (seats, roofs, rails, props), never the ground. Walls may stay coarse.
- **Every place that takes the far shape today has the same fault waiting.** List them by name; for each, compare the far floor with the near one, point by point along every road, ramp, tunnel and bridge a car can enter, and name where they part by more than 5 cm. The land under a ramp must be open too: nothing driven may stand in the tunnel.
- Then drive the tunnel's middle line in numbers: in, under the track, up to the paddock, no step, headroom 5 m.
TIER: prove it. **Wrong if** he drives at the slope and stays on top, there or anywhere.

## 2. The masts (Oscar, D939)
- In `world_fx.ini` the circuit's pits have three lamps of strength **240, 184.6 and 138.5**, range 130 to 170 m; a street lamp has 12. All go into one flat place of pale tar. They were carried over from the hub's twelve; the game's scale is another. The street lamps' new figures do not mend these: the 119 places' lamps need the same look, the strongest first.
- **Done by me on his installed world, a stopgap, 16:2x:** every lamp's strength times 0.35 (street 12 to 4.2, the pits' 240 to 84), in the two settings files; the originals are in `C:/consonance-scratch/lib-from-L-1225/drive2/lamps_before/`, `node calm.cjs --back` puts them back. Not seen in the game. What glows by itself is as it was. Do not measure "before" on that world without putting them back.
- He says "in a lot of areas": the places' lamps first, then what glows, then the ground.

## 3. Added 16:21, his; it changes point 2: bright from afar, calm when there
**HIS, 16:20:** "it looks beautiful from a distance, the luminosity of how it looks from a far, but then it stays the same when u get there, needs to be different as u get closer"
- So **the far look stands as he saw it, and must not be lost** by turning lamps down. What he saw is the lamps at their old strength (street 12, masts 240). Take that far view first as the picture to keep, beside the hub's from the same place.
- Near, the light must settle: he sees the tar, its lines, the kerbs; the lamp's head is bright, the ground is lit and not white. As an eye gets used to light when one drives into it, over some seconds and with no step he could name.
- Two things are to be parted: **the glow one sees from afar** (heads, haze, the bright pool) and **the light that falls on the ground near by.** Ways to weigh, none tried: a far glow drawn as a thing of its own, which goes as he comes near; the lamps' strength led by the distance of the eye from a track script, if the patch lets one; meshes that change by distance (`lodIn`, `lodOut`), blended. Read the patch's light and script pages first.
- From afar the patch lets street lamps go at 700 m over 150 m (`FADE_AT`, `FADE_SMOOTH`): what glows past that is the pictures' own glow, not lamps. Say which of the two he loves.
- My stopgap (0.35 on all lamps) dims the far view too. It is only so that he can drive.
**Wrong if** the circuit is dull from the canyon's rim; or white when he stands on the grid; or he sees it change as he drives in.
