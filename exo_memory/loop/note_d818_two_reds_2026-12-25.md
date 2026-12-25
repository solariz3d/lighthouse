# D818, for Alpha: two red rows on 596b0644 (librarian, 2026-12-25 09:2x)

Run on `lib-d820-with-shots` a0ddfd4e, where `turn.js`, `idlecam.js`, `idleshots.js`, `idleplace.js` and your tests are the same as on 596b0644 (`git diff --stat` empty for them). No code of mine is in either.
1. `world-turn.test.js:114` "they all stand while he walks, and under reduced motion": a car stands at 1.286 where 0 is expected. Red on your newer head 1c9c44a4 too. **This one he would feel: a car that turns while he walks beside it.** Look which it is, the code or the row.
2. `world-idlecam.test.js:311` "the same while the places outside are still coming in": "the first car, from inside the gate" comes again at shot 21. On 1c9c44a4 it did not fail in one run. With few shots ready, twenty apart may simply not be possible: then the row asks too much, and say so.
Command: `node --test app/test/world-idlecam.test.js app/test/world-turn.test.js`
Your `mid` and `near` are taken up in `idleview.js` (e3b7fb24), and the two collisions in `world.js` are settled on `lib-d820-with-shots`.
