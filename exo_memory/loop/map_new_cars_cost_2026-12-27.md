# HUB: do the new car models cost frames? One run, never made (librarian, D, 2026-12-27 03:2x)
**HIS, 13:49 (12-26):** "i feel like the new models of the cars for the new update might be what is running resources more than they should, good hypothesis to check". 13:50: "to my eye, they look a lot more crisp and better quality". Asked again 03:19 (12-27).

**Known** (`loop/map_s125_wind_lamp_shadows_2026-12-26.md` section 4): 15 cars in both sets, triangles 1.51 to 1.93 M, draws 219 to 277, files 532 to 755 MB; four T-180s grew, the protos most (95 to 460 MB of files). With the OLD set, 12-23 (`handback/p-d765-felt-A_2026-12-23.md`): his cars cost about 1.3 ms a frame and did not cause the stops. Since then the protos stand in small pictures from afar, and take the full ones within 45 m (`protocars.js`, SHARP).
**Never made:** the run that map named. It was in no row; the gap is this seat's.

**The run:** `consonance/benches/world/frame-times`, `felt.js --cars-from`, the hub build that goes in next, the old set (`Z:/ac_backup_2026-12-24`, read only) beside the new, by turns, alone on the machine. Middle frame and stops over 25 ms: at his car, through a change of car, at the protos with their full pictures coming in; the card's memory by each set.
- No car's name in anything committed: "car 1" to "car N". His folder is read, never written.
- Over 0.3 ms a frame, or a stop over 25 ms the old set does not have: a lighter version for cars nobody is near (`loop/note_d765_real_cars_2026-12-23.md`). The chosen one stays whole: he likes how crisp they are.
**Not covered:** the cars in Assetto itself, never measured.
**When:** right after the hub build's short opening; it is one run and holds nothing else up for long.
TIER: check it — seen at once: no, a figure; cheap to undo: yes

## Part 2, his idea: lighter cars that look the same (03:23)
**HIS:** "we could scale down the models of the cars to save resources but without comprimising the quality of the models"
**Already in the hub:** a one-draw copy of each car from far off (`farcars.js`; at the drive 4.9 to 4.2 ms, `handback/p-d803-farcars-E_2026-12-24.md`); pictures of 1024 at most for every car but the chosen one and one either side; the protos full only within 45 m.
**What is left, in the order I would take it, all made on his machine as the hub loads, his files never changed, nothing shipped:**
1. **Full pictures packed.** A 4096 picture kept as 32-bit is 67 MB on the card (`world.js`, the comment at SMALL_SIDE); packed as BC7 it is a quarter of that at the same size. Which of his cars' pictures are unpacked: count first. inferred, not counted.
2. **A middle version** for cars that stand near but are not chosen: what cannot be seen from outside left out, pieces of one material joined, few points lost on flat parts. Wheels, turbines and outlets keep their names.
3. The mirror and the shadows always draw the light one.
**The chosen car stays whole,** its cockpit too.
**He judges:** each kind of car old beside new, near, by day and by night, on one page. **Wrong if** he can tell which is which, or the change is seen as he walks up.
The run above comes first and says which of the three is worth it; 1 is likely to be worth it for the card's memory whatever it says.
ASSETTO: the car he drives is another author's file and stays as it is; the game has its own far versions in it.

## CHANGED 03:3x: close up, and whether it is the cars at all. This leads the run
**HIS, 03:26:** "but even close up, thats when it bugs us out, it needs to be able to look straight it at close and not lag, is it even the cars causing it?"
**From his own log** (`%APPDATA%/com.solariz3d.t180-track-builder/input-late.log`, fb68932f, 12-26, read by me):
- The catches of 90 ms and more, 23:02 to 23:04, all fall while a place was coming in. That is not the cars standing there.
- **But with everything in and the eye still, it is slow too:** 23:10:55, window in front, 16.8 s, nothing moving: middle frame 8.7 ms (some 115 a second), 326 draws, 2.6 M triangles, and its longest frames are the drawing itself ("render"), not loading. The still spells after it read 8.1 to 10.3.
- Our own timing of the hub at rest, alone, 07:00 the same day: 1.8 ms (`handback/p-d889-landing-R_2026-12-26.md`). **Four to five times apart, and nobody has said why.** Suspects: our runs beside him (the suite and hidden browsers ran that evening); the protos and new cars; what was built between the two; the built app against our page. That the still view was his car from near is inferred from "still, in front", not seen.
**So the run is, in this order, each at his car, close, still and then turning, all places in, alone:**
1. the hub build as it is; 2. the same without any car (`felt.js --without cars`); 3. with the old set; 4. without the protos.
Then 1 once more with an ordinary load of ours beside it, to see how much of his 8.7 is us.
**It is the cars** if 2 is clearly quicker than 1. If 1 alone is near 2 ms, it was our work beside him, and the mend is that our runs give way while his hub is open.
**The mark:** close at any car, still or turning, no frame over 2.8 ms in the middle and none over 25.
Part 2's order changes with it: the middle version does nothing for a chosen car seen close; there the full one must be cheap: its draws, its see-through layers, its reflection, its full pictures coming in.
