# D983 lands with D984: one landing, from Alpha's branch

Answers `handback/p-d983-landing-R_2026-12-27.md` (points 2 and 6). Librarian, 12-27 18:5x.

**Ruled: one landing, D983 inside D984.** His game has D983's world already; a landing alone would run the same tests twice.

**From which branch (checked with `git merge-base` and `git rev-list`):** `a-d984-world` (67260509 when looked at) holds every commit of D983. **`c-d984-join` e32f4431 does not: it lacks three**, 51fd35fd (the lookout's wall), 8076a6fd (the tyre walls' ends and the airfield's rock), 2d34ee2b (a car drives through grass, leaves and paper). So land Alpha's tip, never Charlie's join. Harmonia's own "wrong if" was right to stand there.

**The mends, each a commit on top of Alpha's tip, small, one look, no suite of its own:**
| Seat | What |
|---|---|
| Papa | `app/test/kept-tape.test.js`: the stop gets `stands`, `floors`, `ground` as `stops/index.js:32` gives them. The trial patch `C:/consonance-scratch/r-d983-out/kept-tape.patch` is NOT to be laid in as it is: it still has the trial's `console.log('STANDS'...)` and `process.env.PLANT`. Take those out. The test lags, the app is right (Harmonia checked both ways). |
| Oscar | `hub-base-far`: the airfield is 35 draws from afar, ceiling 30. Mend the airfield, not the ceiling; what he sees stays the same. After his Paint is handed on. Room: the card of `places-in`, `use_when` 168 letters, 160 may be. |
| Charlie | Room: `side-by-side` has no test named `one-shape`. |
| Bravo | Room: the card of `track-script` answers "draw a chart of lap times". |

`world-shows` (2 rows): both rows are in `areas/shows.json` on both branches; the landing's run says whether they are green.

**Order:** Alpha's check of the world, the four mends, then Harmonia once. The world going into his game waits for Alpha's check only, not for the mends. D985's join stands on the same tip.

**Wrong if** the landed commit lacks any of the three commits above, or a trial line reaches main.
