# E's carry (D925 flight handed on, 2026-12-26 13:5x). Nothing begun is waiting
- **D925:** T-180 `e-d925-flight` 1d5ca280 (`C:/consonance-scratch/e-d803-farcars`), on `e-d918-plates` 9d48e2c2. The flight, the panel's T-180s / Protos switch, the open lane, the tyres.
- **If it is still too long or a blur:** `areas/protos/flight.js` `WAY` (how close, where it turns out, how far ahead the eye looks), `FIRST` and `LASTLY` (how the view turns); the time is the hub's own `GLIDE` in `themes/og.js`.
- **One source:** `state.proto` in `controller.js`; `world.js` `followProto` flies to it. `choice` stays the T-180s'.
- **Measure first if asked:** how long after opening the protos stand (`ready.sh` in this folder; it never got a slot).
- **Not looked at:** night there; a proto's skin changed; more than nine protos (the tenth has no plate, and picking it sends the camera home).
- **Traps:** a class name in the panel may already have an owner (`.mode`). `arrive.js` keeps a place hidden up to 60 s while the eye rests on it. The film bench must not call `areas.come()`, or it hides what he would meet. No outer time limit round a queued film.
- **Film bench:** `--acts "1: ...; 8: ..."` films the hub's own camera while things are asked of the world; `--installed` his cars.
- **Older, still open:** D844's film, at the chair's word; the canyon's `hub-grounds`, `hub-seen` and `shot-sees` (D910).
- **Every shell command begins** with the test for `/c/Consonance/data/heavy-run.hold`.
