# L286 "Ruled 06:1x", pane A: why the ladder jump's window starts at 786.9 km/h, and why run 8 landed under it — 2026-12-03

Packet: `exo_memory/loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md`, "Collated 06:1x: run 8" and "Ruled 06:1x" (librarian 49d7230).
Seat: pane A, machine L. Tier: check it (a read). Builder `d691-speed-profile-a` 5d10860, a detached worktree for the read, removed after.
No change was built.

## The answer

**This is a builder finding, for him: the take-off window's bottom is set too high for this car.** Two parts of `src/validate/jumps.js`
make it so, and the same rule judges jumps in the builder's own checks, not only in the profile:
1. **The heaviest fall ever measured sets the bottom.** `checkJump` takes the larger of the two falls' minimum speeds (`:60`, "the harder
   landing binds"), with the falls 3.2 g and 6.3 g (`limits.js:35-37`, `MACH6.jumpG`, from FINDINGS §7d's "measured range"). In run 8 the
   car fell at 3.9–4.1 g, not 6.3.
2. **The car is a point.** A flight "clears" only if the point is at or above the landing lip at the gap's far side (`:44`, from `:9` and
   `:24-30`). At run 8's own falls, that point is 0.17–0.37 m below the lip, and the real car landed four times out of four.

**And a correction of mine:** the ladder's track 5 is **not a 30 m gap**. In `p-l286-ladder-A_2026-12-03.md` I gave it the open jump
fixture's old-format flight, `{ gap: 30, drop: 2, land: 0 }`. The builder opens an old flight as a free flight that lands **at the end of
the landing ramp the old format generated** (`src/core/document.js:607`, `:619-641`: "lands where the road after it already was: at the
END of that ramp"). checked: `D.parse` of my document gives `forward 55.6117, up −2, pitch 0` (and F7's own: forward 70.6132, up −4.0324,
pitch −0.05). **So the built jump is a 55.6 m gap, 2 m down, from a level lip.** The ladder table's "30 m" and my "ballistic 169 km/h for
30 m" comparison there are wrong; its window (786.9–970) was right for the 55.6 m jump.

## 1. Which rule gives 786.9 km/h

checked: `jumpread.js` (scratch): the path and segments caught from `fromwords.js` `buildFromSegments` on the shell's own `exportArgs`,
then the profile's own reading of the lip.
- `speedprofile.js` `jumpWindows`: the lip is the sample at the gap segment's start (s 1,800; pitch **0.000°**, the road before it level
  too). The landing is the first road sample past the gap: along the lip's heading **D = 55.61 m**, **dh = −2.000 m**.
- `jumps.js:24-30` `minSpeed`: **v_min = √( g·G·D² / (2·cos²θ·(D·tanθ − dh)) )**, a point thrown from the lip falling at g. Here the
  reach D·tanθ − dh is 2.000 m.
- At 3.2 g: **560.9 km/h**; at 6.3 g: **786.9 km/h**. `checkJump:60` takes the larger, **786.9**, as the window's bottom. The top, 970, is
  the car's cap: every speed up to it lands within 150 m of landing road.

## 2. What the model says a car at 590 km/h falling at 4 g does on that jump

- **It does not clear.** checked: `flightY` at x = D: the point is **0.221–0.314 m below the landing lip** at 583–595 km/h and 4.0 g (0.26
  m at 590). `clear` is false, so there is no touchdown. The model would say it falls into the gap's far face.
- At run 8's falls the model's own minimum is **619.2 km/h at 3.9 g, 627.1 at 4.0 g and 634.8 at 4.1 g**, 4–7% over what the car took
  off at. The point is 0.166–0.371 m short across 583–595 km/h and 3.9–4.1 g.
- At 590 km/h the 3.2 g fall would clear by 0.193 m, and the 6.3 g fall would be 1.558 m short.

## 3. Why four crossings landed

inferred, not measured. Neither the car's size at the lip nor its attitude in the air is in the record I read:
- **The car is not a point.** The model's shortfall at the lip is 0.17–0.37 m, under one tyre's radius (0.395 m, the figure the brake
  read in B's car note uses). A wheel meeting the landing lip that far below its axle rolls up onto it.
- **The car is 6.67 m long** (`layout.js:46` T180). Its front wheels reach the far side before its middle does, at a point where its
  fall has been shorter (about 2.5 m earlier along a 55.6 m flight is about 9% less fall, so about 0.2 m higher).
- **Either alone covers the gap between the model and run 8.** Together they say the point model's "clear at x = D" is strict by about a
  wheel and a half-car.
- And run 8 fell at 3.9–4.1 g, so even the point needs only 619–635 km/h, not 786.9.

## What would change it (for him; not built)

- The binding fall could be the one this car is measured at. Run 8: 3.9–4.1 g on a flat 55.6 m jump. His two recorded flights in the study
  fell at 3.17 and 3.51 g. The 6.3 g end of the range is the outlier this rule makes binding.
- "Clear" could be judged at the front wheels, or with a tyre radius of grace, rather than at a point.
- Either change also moves the builder's other users of `jumps.js`: `landingRamp` (`:77-89`, which sized the old ramps, including the
  25.6 m that made this jump 55.6 m) and the jump check on placed jumps.
- On L-S1 the same rule found no window (6.3 g needs 670 km/h, and 3.2 g overshoots the landing road from about 650), and his 555 km/h
  take-off lies inside the window at one fall of 3.2–3.5 g. That is the same finding from his own track.

BASE: C:\Users\zackn\Downloads\t180-track-builder 5d10860 (read only; a detached worktree for the read, removed)
