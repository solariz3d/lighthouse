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
