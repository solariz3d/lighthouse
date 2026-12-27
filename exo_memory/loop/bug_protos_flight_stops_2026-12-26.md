# Bug: the way to the protos goes somewhere else first, lags, then goes on (librarian, D, 2026-12-26 23:06)

**HIS, 23:03, his own screen, build fb68932f, a minute after opening:** "protos are broken takes me to the lightning, then lags then takes me to the protos, the camera move i mean"
**HIS, 23:04:** "wait something is broken with that, i swapped to mach 6 and it went to the lightning first then to the mach 6"
"The lightning" is a car: the one he had chosen in the ring before (`ohyeah2389_t180_gladiator`, by its own name).

## THE CAUSE, read in the code at fb68932f, not yet run
The camera goes by way of the ring's chosen car every time it leaves the beginners' plate.
1. **Beginners' car to another T-180 (his 23:04).** `world.js` followProto runs first and calls `fromProtos`, so `go(chosen)`: home to the OLD car. Then the subscriber calls `go(i)` for the new one, but `flight.js` home() changes its way only past `R.gate`, and `inTo` gives `gate: Infinity`: it never does. So it lands at the old car, and `landing` glides on to the new one. **Mend:** the new car is known in the same state, so go home to it at once, one way.
2. **Beginners' car to a proto (his 23:03, by the same reading), and back.** `toProto`: `startTo = k; trip.home(chosen)`: to the old car, a halt, then out. **Mend:** a way of its own from plate to plate, round outside the noses and over the bridge, as `overOf` is one between two protos.
3. From a proto to another T-180 the way does change (`gate` is behind it). Try it all the same, and early and late on each way.

## What his app wrote (`%APPDATA%/com.solariz3d.t180-track-builder/input-late.log`, 05:02 to 05:03 UTC)
- checked: stops at 37.2 to 38.1 s after the opening (93 ms the longest) and 41.8 to 42.8 s (150 ms, its cause "the page, between frames", held 137, one shader made in it; then 51, 40, 31). The world was still loading ("lines"). It does not write clicks, so that one of these is the flight is inferred.
- checked: his middle picture took 8.9 ms, then 10.6, against the 3.8 to 4.3 measured by us. Other work of ours ran on the machine beside him at 23:05 (two Blenders, hidden browsers, the card at 61 %); how much is ours and how much the loading is not known.

## The lag beside it, not proven
1. The halt between the two journeys above is part of it.
2. **The place is shown and drawn for the first time as the flight begins.** `:582` calls `theme.bring('protos')` in the frame it sets off, so its shaders, its pictures and its cars' may fall into the flight, with the loading of other places beside it.

## What must come out
- One unbroken movement from wherever the camera is, the beginners' car, a car of the ring, or half-way, to the proto picked, and back.
- No stop of more than 25 ms during it, with the world still loading. What it needs is made ready before it sets off; other places' loading waits while it flies.
- Click to the camera's first movement: say how long at 30 s after opening. If it has to wait, the panel says so, and it does not half start.
**Reproduce first,** as he did: a fresh opening, Novice, then Protos, at 30 to 45 s; and straight from a T-180. Film each before and after, frame times beside it (`world/there-and-back`, `world/film`). A test for the one unbroken way, red before.
TIER: check it — seen at once: yes; cheap to undo: yes
**Wrong if** he presses Protos and the camera halts or passes anywhere on its way that is not on the way.
