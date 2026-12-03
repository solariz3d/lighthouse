# D693 P5 registrations (pane C), each written before its run

## R-A, registered before the run `node attitude.js` (written after sim.js had already been run once on every flight, so the
## TH and N2-3 full-model numbers were already seen; this run differs: his MEASURED body pitch is the input, the pitch law is not used)
With his measured body pitch as the input and the normal and tangent laws fitted on N2-3 #3/#5/#6 only, the model's time
to come down to his landing height is within +-0.05 s on all 7 TH passes and on N2-3 #1, #2 and #7 (the jacked flights
with no brake in the air); on L-S4 it is within +-0.10 s on the 3 passes with no brake in the air (online 168 s, 185 s,
260 s). It fails as worded if any one of those 13 misses its band.

## R-B, registered before the run `node ls2force.js` (four of its samples were checked by hand before this line: 0.20, 0.46, 0.72, 1.10 s)
On L-S2's ten samples with a measured fall (my L286 evidence `fall.out`, 0.20-1.36 s, body - path given), the normal law
fitted on N2-3 #3/#5/#6 gives the fall within +-0.2 g on at least 9 of 10, with the body pitch taken as the path's minus
(body - path); the path from his 9.1° lip falling at the measured g is close enough that cos(path) is taken as cos(body). Fails as worded if 2 or more miss.

## R-C, registered before the run `node band.js`
"Equivalent held attitude" of a flight = the constant alpha (path - body) that, flown from his measured lip state with
his own gas, comes down to his landing height at his air time. The band is [min, max] over the FIT flights only (N2-3
#3, #5, #6). Registered: every held-out flight with no brake in the air (N2-3 #1, #2, #7; TH x7; L-S4 online 168, 185,
260 s: 13 flights) has its equivalent alpha inside that band widened by 1° each side. Fails as worded if any one is outside.

## R-D, registered before the run `node jackcheck.js`
The jack as one input at the lip: lip vertical speed = horizontal speed x tan(ramp grade at the lip) + kick, with the
kick from P's kickdetect (TH, p4b §2). Registered: this gives his lip velocity pitch within 0.6° on all 7 TH passes
(P's 4b says about 0.5° is the suspension unloading, which this leaves out, so the model should read LOW on every pass).
Fails as worded if any pass misses by more than 0.6°, or if any pass reads high.

## R-E, registered before the run `node ls2window.js`
L-S2's gap as recovered in ls2gap.js (reproduces A's lower bounds to 0.5 km/h); the landing road taken as straight at
-10.35° for 150 m (A's note has a dip and a climb after the face; not on D). Attitude band = his equivalent held alpha
over his flights with no brake in the air and a lip after the push (all of band.out except N2-3 #7): 1.77 to 5.81°.
Gas 0 in the air. Predictions:
 (i)  with no jack (kick 0), 452 km/h is in NO window: no alpha in the band lands it.
 (ii) with his kick (4.9 m/s: 21.3 m/s at the lip against the ramp's 16.4, my L286 fit), 452 km/h is inside the window
      for SOME alpha in the band (the reachable window).
 (iii) with his kick, 452 km/h is NOT inside the robust window (every alpha in the band lands it).
Each is scored as worded.
