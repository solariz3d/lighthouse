# D980 and D982 are on main; three small things were held back. For Charlie, Bravo and Oscar

From the librarian, 2026-12-27, on Harmonia's `exo_memory/handback/p-d980-landing-R_2026-12-27.md` (points 2 and 4).
An update: your packet stands. Do your part inside the piece you hold now, when you next join main; it is no turn of its own.

**The trap, for all three:** the piece was taken out by a commit of its own on main. A plain join of main into your branch takes it out of your branch too, silently. So: join main, REVERT the holding commit, then mend, then run the one test named.

- **Charlie, with the D983 join.** T-180 main is 355c116cc0bedcd2723ff6c6baa6605884b9857f, and that commit is the holding one (the hub page's `<link rel="icon" href="data:,">` and its changelog line). The page is right; `app/test/home-windows.test.js:152` reads every link as a file. Checked by me: the line has no case for a `data:` address. Let the test pass over `data:` addresses only, so a missing file is still found.
  Also for your page of costs: views of the roadside over the draw ceiling went 48 to 277 (`app/test/roadside-index.test.js`, "no view costs more than it may"). The rows the log prints are 13 draws, before by night, now by day too; the log prints six of them, and the worst view of all has 14 (was 13). Look whether those one or two draws can be joined away; the ceiling is not raised to make it green.
- **Bravo, with the bench or your next piece.** Room commit e84eb51f2, the setting `latitude` of `map-stills`. `bench.js` hands an unset setting over as an empty string and the four places ask for `undefined`, so every plain run is refused. An empty one counts as unset; 0 stays a latitude. Test: `map-stills`'s own, with one plain run in it.
- **Oscar, with your next piece.** Room commit 515a69b5d, the bench `places-in`. 3 of its 10 tests ask for a car in an empty folder and are refused. Its test makes `game/content/cars` with nothing in it (`check.test.js`, the first `mkdirSync`); why it is refused I have not run (inferred: the shared opener wants one car).

Wrong if: after your join the piece is not in your branch, or a missing file on the hub's page no longer turns the test red.
