# E's carry (D1005, floor handed on, 2026-12-31 22:1x)
- THE BLOW AT CENTRIFUGE 1,500 IS THE CAR'S OWN FOLDED JUMP JACKS, not the floor (my D1004 page was wrong). script_jumpjack.lua: mount 0.8 aside, 0.77 fore/aft, 0.22 m under the car's middle; 0 to 1 cm over the road = touch; push 4,000 N per m/s the car falls, straight up in the world. Only while the car hangs (roof under level) and goes down. One jack, one 3 ms step: 1.24 % x sin2(dive) of the speed.
- The same script file is in every network car. Nobody presses the jacks there.
- Without the mesh: height = body.high - 0.22, shake 0.027 m, switch full from roof -0.22, none over -0.07, scale 0.55. Right at the knock (L_free drives 582 > 578 km/h); charges some 50 km/h a lap too much elsewhere on Centrifuge and Sakura.
- A true floor hit exists: Thunderhead 2,187, 4,170, 5,385, up to 9 km/h once; its surfaces.ini has FRICTION 0.82, the other three tracks 0.05.
- x, y, z in the raw record (runs/*/rec) are the picture's origin, 0.40 m under the middle; the drive's own h is over the line, not over the mesh. Raw record = every frame; drop frames that repeat a speed and each step is 3 ms.
- Tools, Z:/consonance/e-d1005: mesh.cjs (a track's touchable faces), hang.cjs (the rule on a drive), box.cjs (the floor on the mesh), steps.cjs (losses a step), moments.tsv (14 starts). Older tools: D1004's carry, e-d1003 and e-d1004 folders.
- Network's times stand as in D1004: Thunderhead 123.900, Eagleton 106.130, Centrifuge 298.014 (2 of 3), Sakura all but 47 m.
- Before naming a cause: look what Alpha and Bravo wrote of the place, and measure one frame at a time. Never name the graph's file in a shell command.
