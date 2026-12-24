# Map: the flight bench's pacing (librarian, D, 2026-12-23 22:2x)
READ FIRST: his 12-23 13:16, smoother in the hub "but lags when i noclip around" (`loop/start_hub_pack_1_2026-12-23-D.md`, "Added 13:16"), which is what this bench is for; `handback/p-d788-frames-E_2026-12-23.md`, whole; `handback/p-d788-landing-R_2026-12-23.md`, "Needs an owner"; `research/webgpu_loading_without_stops_2026-12-23.md`.

## What D788 found
Uncapped, the page runs ahead of the card. About 310 ms of frames pile up while the camera rests and clear in 38 ms stalls when it sets off. The quicker the page, the worse it looks. The installed hub is not at fault. This corrects `loop/map_after_d784_2026-12-23.md`: "7 of 7 flights that carry the far version" was a true count and the wrong cause.

## One piece: the bench
**Must do**
1. A flight can be paced at 2.78 ms a frame (his 360 Hz), the rest before each pass too, and that is the flight's default. Turn and idle stay as they are.
2. Two paced flights of 1374700: no 38 ms burst at the start of the second pass in either.
3. It still finds what it should: the planted 400 ms stall is found in the second pass as now (`check.test.js:38-40`), and a page made slower on every frame, past 8 ms, reads slower.
4. The output says which rate it ran at, so a paced flight is never laid beside an uncapped one.
**Mind**
- A paced median cannot go under 2.78, so it says nothing about what a frame costs. That stays with uncapped runs and `cost.js`. Say so on the card.
- `rate` has a value `paced` already (`bench.json:10`): it means the browser's own cap, 7.2 ms here. A new thing needs another name.
- E's wait burns the page's own thread. `flight.js` has three waits that count: `start`'s 30 frames, its 1.5 s of rest (a bare timer, so nothing of the flight's paces the frames in it), and `pass`.
**Prior art:** E's `C:/consonance-scratch/e-d788-frames-out/probe3.cjs:18` (`__pace`, `__due`).
**Files:** `consonance/benches/world/frame-times/{flight.js,run.js,bench.json,check.test.js}`, in lighthouse.
**Who:** the split is yours. E wrote the working one.

## After it lands, one set of flights and not three
Two paced flights of the joined new land once D786 and D789 are on it, two of 1374700. That one table replaces the uncapped ones as the judge of frames over 8 ms. What is left at 45 to 50 s and 70 to 75 s in E's paced flight (180 and 132 frames) is looked at there, if it is still there. `c-d784-nuclear-out/fly-base1` had eight frames of 30 to 36 ms at 72.8 to 74 s by the solar tower, uncapped.

## D787: all clear as a branch
`p-d780-newland` 8d3dc03, 16 of 16 (Harmonia's run). Pictures 3 and 4 opened by me: **the far fruit trees stand darker and rounder than the near ones**, plain as rows of dark dots on the back terraces in low sun. Small piece for later: match their tone to the near trees at 700 m, same eye, noon and low sun (`farms/far.js`; B asks for A's eye). The missing glints and the shades' lost front edge I would leave.

Absent: no paced flight of any tree but 1374700, and that is one flight. I did not look up how others pace a WebGPU bench.

TIER: check it — seen at once: no; cheap to undo: yes
