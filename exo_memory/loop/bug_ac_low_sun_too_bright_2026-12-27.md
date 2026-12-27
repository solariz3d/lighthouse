# ASSETTO: at a low sun the dam and the cliffs burn out white (librarian, D, 2026-12-27 03:4x)
**HIS, 03:40, with a picture:** "the dam during sunrise or set is too bright, but see in that pic, thats what i meant by being too bright and luminous". Before it, 12-26 23:18: "at pitch black there was this area so bright".
Picture: `C:/consonance-scratch/lib-from-L-1225/dambright/so bright.png`. World 5d33a0ad, weather "3_clear", sun angle 80 (by the usual count 18:00). The dam is one white sheet that lights the air and the road; the cliff at the left is yellow-white.

**Checked, in the files he drives:**
- `look_concrete` in `place_dam.kn5`: ksDiffuse 0.7 over a scan stored at 0.5, so 0.35 of its colour. No glow in it (ksEmissive 0).
- By `rules.js` `litBy`, 0.35 lights 2.64 times what the colour itself would: concrete of 0.285 throws back 0.75 of the sun, its lighter spots all of it. Real concrete of that colour throws back 0.285.
- The rock: 0.525 with GAIN 1.5 laid in; D939 already read it 1.6 times the hub's at noon and said so ("ROCK IS NOT RIGHT").
**inferred, why at low sun:** the figures were set at noon, on flat ground. At noon a wall takes the sun aslant; at sunset it takes it square, while the road takes next to nothing and the game's eye opens for the dark road. So walls burn and the ground does not. Whether the night's bright place is the same thing or the circuit's masts is not known.

**For the world being written (it goes in):**
1. Concrete, rock and every other thing that stands upright: the sun's factor so that a wall square to a low sun keeps its colour, the sky's factor up if noon goes dark by it. Ground and wall of one stone stay alike where they meet; the near and the far copy change together, or a cliff jumps.
2. Look at three hours, not one: noon, sun angle 80, night. In his "3_clear" and in our own air. The dam from this same spot beside his picture.
3. The game's glare round bright things (his filter) is his setting: not touched.
**Wrong if** at sun angle 80 any wall of ours is white, or noon is dull beside the hub.
**A stopgap by this seat,** in the world he has, by its settings file alone: concrete's ksDiffuse 0.7 to 0.487, a little under half the sun. Goes in when he closes the game; the file as it was is kept beside the picture (`ext_config.before.ini`). His eye on it is the first figure for point 1. The rock is not in it: its far copy also holds the far sand.
TIER: check it — seen at once: yes; cheap to undo: yes

## Added 03:5x: the night's bright place is likely the dam as well
Alpha's record of the layers (`C:/consonance-scratch/a-d805-join-rec/exo_memory/handback/p-d970-layers-A_2026-12-26.md`): the dam's four floods, near x 1359, z 2354, are written at 969 in `fx.lua`, where the next strongest group has 286. NOT changed in Alpha's branch, so nobody holds it. With his picture of the dam and his "thats what i meant", take it as the place, not proven.
**4. The dam's floods** come down to what the hub's light gives on that wall, in the same piece as the concrete: with the concrete calmed alone, the night stays too bright. Looked at from the road by night, from far and from near.
