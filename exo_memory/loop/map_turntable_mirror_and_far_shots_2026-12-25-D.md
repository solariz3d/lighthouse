# The turntables' reflection, and what glitches in the far idle shots (librarian, D, 2026-12-25 08:5x)

Two pieces from his flight. T-180 f295b6dd, `app/home/world/`. By reading; nothing run while he flies.

## 1. The turntables
**HIS, 08:46:** "the reflectons on the turn tables are not good enough, i wonder if we could do a trick to make it look better"

**Checked, as it is:**
- A true mirror is there: the cars drawn a second time from under the deck (`themes/og.js:88-` `makeMirror`), at HALF the frame's size (`MIRROR.SCALE` 0.5).
- The deck blurs it by the same amount everywhere: `hub/bays.js` `DECK_MIRROR` BLUR 1.5 mip levels, on top of the half size.
- It shows only by the steel's own strength (albedo about 0.42 at 0.8 metal, more at a low angle), and the outer 0.5 m of the deck is matte: no reflection there, on purpose (the blades made two dark blocks).
- **The mirror holds the cars alone.** The light bars, blades and ceiling over the car are not in it.

**The trick, my lean:** make it a polished deck and let the mirror behave like one.
1. Full size, less blur.
2. Sharp where the tyre meets the steel, softer with height over the deck. That is what the eye reads as a real floor.
3. The light bars in the mirror too: long bright lines sliding over the steel as the car turns. The most to gain, inferred.
4. The steel a little darker and glossier, so the car's colour carries. The matte rim narrower, if the blades' dark blocks stay out.
**First:** photographs of real polished turntables in car showrooms beside ours (`BUILDING.md` item 13). Then three versions of one view, day and night, as pictures for him: 1 alone; 1 and 2; all four. He picks; then the frame time on D and on L, for the cars are drawn twice.
For Charlie, after the saloon's first picture. TIER: check it.
**Wrong if** the car's reflection breaks when it faces him or looks away (his old bug of 12-14), or dark blocks stand beside the car again.

## 2. The far idle shots
**HIS, 08:46:** "also some of the shots, i tried to screen shot it but moving my mouse disengaged the idle screen, but in the long far shots, there are glitching objects and weird pop in"

**Checked:**
- His own session's record: idle shots ran from some point after 47 s to 168 s; three stops of 97 to 123 ms at 134.8, 137.8 and 138.4 s, all "not the page". The record does not name the shot.
- Any pointer move, wheel, press or KEY ends a run (`world.js:470`), so a screenshot key ends it as well.
- A place shows its plain far version by METRES alone (`areas/index.js` `pickSide`, swap with the eye's distance). **It does not ask what lens is on.** Seven of the listed shots use a 135 mm lens (gate from far down the road, spire, dam behind the hub, cliff homes, stands, tower over the hub, reactors).

**Leads, not causes:** (a) through 135 mm a place 3 km off fills the picture in its far version: coarse, and its swap is in plain sight. (b) Two surfaces close together far off flicker, and the long lens makes it large. (c) A shot's list of places made ready names only its own (`needs`), not all it sees; the 135 mm ones above mostly name none. (d) the roads' and plants' own steps by distance, the same fault as (a).

**First:** film every shot of families `world` and `hub`, day and night, with the bench `world/film` after he is done; look at each frame by frame, and name what flickers or comes in. We look, not he. Then mend: the swap asks how large the place stands in the picture (distance and lens); a shot makes ready all it sees; a shot that cannot be clean is taken out.
Small, with it: Print Screen, and the Windows key with it, do not end an idle run.
For Echo beside the opening work, or Alpha (cameras are its craft). TIER: check it.
**Wrong if** he sees one thing appear or shimmer in ten minutes of idle shots.

## 3. The chosen car stands still in its own shots
**HIS, 08:49:** "also wtf in one of the idle shots, the mach 6 was equipped, but it wasnt spinning when it came to the car, like it was treating the mach 6 as a random car shot, when it was the one still selected, bc the shot was made for the static car not selected, creating a noticble inconsistency if you are cracked like me"

**Checked, he is right in full.** `world.js:446`: in a shot of family `car` the car turns only by the shot's own `spin`, else not at all, and the chosen one is held like any other. `idleshots.js` says so on purpose: "Not given, the car stands still: a close camera would lose a car that turns". Only the two shots named for turning have a spin; in every other kind of shot the chosen car goes on turning. So it stops and starts from cut to cut.

**The rule:** the chosen car turns, always, at its own pace and the same way; the others stand. Then the state of a car says which one it is.
**How, my lean:** the camera of a car shot rides round with the car, by its nose as it is NOW and not as it was at the cut. The picture stays framed, and light, floor and room slide past behind it. Mind: 8 s of turning carry the camera round into a pillar, a leaf or the next car, so the clearances in `world-idle*.test.js` are read over the whole way; where one does not hold, that shot follows part of the way, or is given to the other cars only. The two shots with a spin of their own keep the chosen car's own pace and way when it is the chosen one. Reduced motion: still, as today.
One test, for it is a bug he found: the chosen car's angle runs on evenly through a cut into, through and out of a car shot.
With piece 2, one seat. **Wrong if** the chosen car is ever seen standing, or jumps at a cut.
**Put right, 08:5x, mine:** the car turns 0.36 rad a second (`turn.js:22`), so 165 degrees in a shot of 8 s. A camera that rides all the way round goes half round the car: too much for a calm shot, and into the pillars. So by kind, for the 19 car shots with no spin: **wide and middle ones** keep the camera as it is and let the car turn under it, framed for its whole length; **close ones** (wheel, lamp, glass, tail) either let the car's side sweep through the picture, or ride along for part of the way over 3 to 4 s. What suits neither is for the other cars only. Look at each on film.

**HIS, 08:50:** "need to rework the static shots". Read as the 19 car shots in which the car stands still. So not a patch on each: **two sets.**
- **The chosen car's own set, made for a car that turns.** The turning is the move: the camera is nearly still and well placed, and the car brings its nose, flank, wheel and tail through the light by itself. About eight, each with one idea (the light bars running down the flank; the front wheel coming round into a close frame; the tail lamps swinging past; low at the deck, with the new reflection; from above, the whole car in its circle). Timed so that the best angle falls in the middle of the shot: the car's angle at the cut is known (`cars.at(slot, ahead)`).
- **The other cars keep the still ones,** those that hold up on film.
First: car commercials and motor show turntable films looked at for how they frame a turning car (`BUILDING.md` item 13). Then a film of the new set, day and night, to him before the build. This is the Artist's piece with the Mechanic's look at the movement.
