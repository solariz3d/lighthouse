# The picture check on my places (A, L, 2026-12-23)

P's `map-stills --same`, run from P's worktree by path, one browser at a time, noon:

`node C:/consonance-scratch/p-l404-rec/consonance/benches/bench.js use map-stills --checkout C:/consonance-scratch/a-l404-order --same C:/consonance-scratch/p-l404-base --places cliffs-close,cliffs-ground,out,sand,in --out <folder> --seat A`

## First run, 06:27:47 to 06:30:09: the land drawn after the solid things, nothing more (tree of 69abe24 + 29bd0e2)
```
  DIFFERENT  noon_out: 1495 px differ (0.10 %), worst 47 of 255 at 1313,346; 1327 by more than 2, 180 that no edge explains; most round 940,300 (7 px)
  DIFFERENT  noon_in: 77 px differ (0.0053 %), worst 35 of 255 at 990,458; 68 by more than 2, 6 that no edge explains; most round 260,420 (1 px)
  DIFFERENT  noon_sand: 247 px differ (0.0172 %), worst 86 of 255 at 1341,355; 219 by more than 2, 34 that no edge explains; most round 1460,340 (4 px)
  edge noise noon_cliffs-ground: 22 px differ (0.0015 %), worst 56 of 255 at 744,193; 9 by more than 2, 0 that no edge explains; most round 300,540 (4 px)
  DIFFERENT  noon_cliffs-close: 122 px differ (0.0085 %), worst 13 of 255 at 522,644; 18 by more than 2, 1 that no edge explains; most round 740,620 (1 px)
DIFFERENT: 5 views, 0 to the last pixel, 1 with edge noise, 4 different. 117 s.
```
Seen in `noon_out_where.png`: short lines at the feet of rocks and bushes on the slopes, a dotted ring at the base of the hub's outer wall, and lines on the buttes: where a solid thing meets the land.

## Second run, 06:32:22 to 06:34:01: with the land asking to be strictly nearer (the tree that became 004817a + 4026868)
```
  DIFFERENT  noon_out: 1354 px differ (0.0940 %), worst 27 of 255 at 1396,34; 519 by more than 2, 142 that no edge explains; most round 1460,140 (8 px)
  DIFFERENT  noon_in: 102 px differ (0.0071 %), worst 14 of 255 at 1055,464; 23 by more than 2, 1 that no edge explains; most round 1460,460 (1 px)
  DIFFERENT  noon_sand: 183 px differ (0.0127 %), worst 34 of 255 at 1598,284; 60 by more than 2, 9 that no edge explains; most round 860,340 (3 px)
  DIFFERENT  noon_cliffs-ground: 71 px differ (0.0049 %), worst 41 of 255 at 404,491; 51 by more than 2, 7 that no edge explains; most round 620,420 (2 px)
  edge noise noon_cliffs-close: 8 px differ (0.0006 %), worst 1 of 255 at 1570,657; 0 by more than 2, 0 that no edge explains; most round 1580,660 (4 px)
DIFFERENT: 5 views, 0 to the last pixel, 1 with edge noise, 4 different. 62 s.
```
Looked at, old beside new, enlarged four times without smoothing: `noon_out` at 1300 to 1600 by 0 to 180 (the far butte, the worst place) and `noon_cliffs-ground` at 300 to 540 by 400 to 560 (the worst place). In both I cannot tell the old from the new. The marked pixels are thin curved lines and single points on far faces of rock.

inferred, not shown: what is left is where two things are equally far in the depth picture and the order between them is no longer what it was (two pieces of the land itself; the far plain, `outside/desert.js:119`, against the land). The first run's lines at feet and bases are what the mend took away: off by more than 2 fell from 1,327 to 519 from outside, 219 to 60 at `sand`, 68 to 23 inside.

Not done: night, the flight, any view with the camera moving. The base against itself, on these five views, I did not run; P's own first run of three fixed cameras was the same to the last pixel (P, on the board).

The pictures are in scratch, `C:/consonance-scratch/a-l404-out/same/` (`noon_<view>_was.png`, `_now.png`, `_where.png`, and `crop_*.png`); the two logs are `same_first.log` and `same_second.log` beside it.
