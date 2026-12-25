# Weathered, not abandoned (librarian, L, 2026-12-25 06:26)

**HIS, 06:20:** "but aalso has an ephipany, the roads further out shouldnt be as unmaintained, they should still be, say, make the worst roads half as bad as they are scaling as you leave the hub, the roads shouldnt look abandoned, just weathered further out"

**REPLACES** rank 3 of `map_roads_by_rank_2026-12-24.md` (his 12-24 02:39, "more dirt ... sorta like a real desert road", still gives the direction: the further out, the more; he now says how much).

## Where it is
`app/home/world/roadside/ring/ranks.js`, one line: `KEPT = [[0, 0], [1, 0.9], [2, 0.5], [3, 0.05]]`, `SAND = [[0, 0], [1, 0.14], [2, 0.44], [3, 0.95]]`. Kept 0.05 is a road nobody looks after.

## What it becomes
His half, taken on the wear (1 less kept) and on the sand, and even steps from the main roads out:

| rank | kept, now | kept, new | sand, now | sand, new |
|---|---|---|---|---|
| 1, main roads | 0.9 | 0.9 | 0.14 | 0.14 |
| 2, off them | 0.5 | **0.71** | 0.44 | **0.31** |
| 3, far out | 0.05 | **0.52** | 0.95 | **0.47** |

Only the sums are mine; the eye decides. The town's streets, the dam and most of the rims are rank 2 to 2.6, so nearly every road out there gets better, not only the worst.

## The real ones (`C:/consonance-scratch/lib-l406/wear/real/`, highway 98 in Arizona, `r98a.jpg`, `r98b.jpg`)
Far from anything and still looked after: **pale grey tar, long sealed cracks, a yellow line worn in flakes but there all the way, white edge lines, a whole edge, plants up to the tar.** No holes, no gravel through the tar, no sand across it. That is the far end of our scale. Dirt tracks stay dirt.

## Look for
- The lines must still be there at rank 3, faded; now they are gone.
- Broken edges and holes gone everywhere. A tongue of sand from the side may stay, short of the wheels.
- The step from the hub outward must not show anywhere.

**First for him:** the narrow way at its far end, before and now, with `r98a.jpg` beside it. **Wrong if** he still finds one road that looks left behind; or the far roads look as new as the ring.
