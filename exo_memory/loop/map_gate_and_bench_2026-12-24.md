# D799's gate, and the timing bench's two reds: a map for the chair (the librarian, 2026-12-24 ~18:00)

**What he will see:** the new map with the gate as quick as the speed work left it, 2.6 ms and not 3.25, and the same picture.

## READ FIRST
- His, 13:19, and the gate set from it, "no slower than after D798": `loop/map_the_world_between_2026-12-24.md`.
- `C:/consonance-scratch/e-d799-top-rec/exo_memory/handback/p-d799-top-E_2026-12-24.md`, "What costs it".
- `research/hub_like_butter_2026-12-24.md`.

## 1. D799: my view is mend first, then land. No road comes out
E names the whole rise: 73 road strips and 93 land tiles, about half each; hiding both gives 2.6 again. By E's eye none of it shows from the gate. All in `app/home/world/outside/landdraw.js`, P's file.

**Checked by reading, on a6500850. E's advice does not mention it:** three later steps write on the road strips, so a far copy made inside `drawRoads` would miss them, and the far road would lose its lamps' light or its edge.
- `outside/desert.js:151`: `markEnds`, then `rankRoads`, and then a new `renderOrder` for every strip.
- `roadside/ring/ranks.js:74`: reads `row`, `across` and `bed` of each strip; its header says it puts the lengths in the order they give way.
- `roadside/index.js:172`, `dressTar`: writes the lamps in later, row by row, and throws on a child without `aDress`.
So the far piece is made after all three, or shares the strips' own arrays. One piece also has one place in the order, where the strips have several: look at a far crossing.

**The tiles, same file, `drawTiles`:** the tiles under a walled road never go coarser than every second point (`WHOLE`), so a shelf in a cliff does not vanish. Joining them four to a piece must keep that.

inferred, not timed: the gains, 0.3 and 0.2 ms, are E's from the cost of a draw. If the first alone does not reach 2.6, the second is needed too.
**Then:** the branch takes in T-180's main (77935f37: the speed work, the far cars, the mirror's line), and one gate run by E on that. D805 stands on a6500850 and has to take the mend in before it lands.
**Wrong if** the gate still reads over 2.7, or a far road changes in the stills.

## 2. The bench's two reds, on `r-d804-land` 7d895b6c. Both read by me, not run
Neither touches the builder. Until they are mended E's new settings are not on main.
- `consonance/benches/world/frame-times/check.test.js:118`: the list of absent things lacks E's five new rows (cars, shell, roof, roads, roadside). The list is what is out of date: add the five, after checking that the stand-in page really has none of them.
- `memory-held` has its test in `memory.test.js:19`; `consonance/benches/bench.js:107` looks for it in `check.test.js`. Put the test there. Leave the rule as it is: `bench.js:334` runs only `check.test.js`, so a test elsewhere is one that `check` never runs.
Small, one seat, both.

## Absent
No one has opened the installed app. The full suite was not run again after the mirror's line, only the 39 files that reach it.
