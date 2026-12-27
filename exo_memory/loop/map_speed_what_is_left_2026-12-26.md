# Map: speed, what was tried and what is left; and the torn view mended (librarian, D, 2026-12-26 14:1x)

**HIS, 14:04:** "i found this really really weird bug, in f7 flight mode, slowly slowly look around, and the world around starts to fall apart or layers expose themselves overlapping hard to get a screen shot impossible"
**HIS, 14:06:** "still needs hella optimization, like have we tried everything?"
READ FIRST: his words; `loop/map_hub_moving_eye_2026-12-26.md`; `loop/framerate_swarm_2026-12-23/9_critic_our_code.md` (the merged ten); `handback/p-d897-views-E_2026-12-26.md`, `p-d911-card-C_2026-12-26.md`.

## 1. The torn view: mended by this seat, for the next build
Branch `lib-turn-held` 33fdff769b265acce56d9f86aed7b72f60297a9c, in `C:/consonance-scratch/lib-d816-panel-solid`, on the join 45f35a84. Not pushed.
- Cause: `held.js` asked whether the eye had moved by the camera's matrix, before three brings it up to date. The hub aims the camera at the car, F7 then lays its own over it, and `lookAt` refreshes the matrix before it turns: new place, old direction. A turn alone went unseen, and what is live was painted from the new angle over the old picture.
- Shown by a test red before and green after; the whole file green. Joins `c-d922-replay` clean. Not yet seen in the page.
- For him the same goes on foot (`walk`), which looks about the same way.
- **Wrong if** he can still pull the world apart by looking about, flying or on foot.

## 2. What his own hub says today (his record, 13:46 to 14:05, build 7ed27776)
- Middle frame, middle of the windows: idle shots 10.3 ms (62 windows, 3.3 to 16.3), eye at rest 9.6. This morning alone, build 018e6207: idle shots 1.6 to 4.1, at rest 1.8.
- **Two causes lie over one another and nobody has parted them:** two to three hidden hubs of ours beside his the whole time, and a build never timed alone. The timing waited for his builder to close and gave up at 14:05; he closed at 14:05:33.
- **So first: that timing, now, alone.** Its first figure is the plain one: this build at rest and in the idle shots against 018e6207.
- **From now on, while his hub is open: one hidden hub of ours at a time, not three.** He said nothing need stop, "only except when it would comprimise performance metrics" (11:31), and he is judging performance by it.

## 3. Tried and in (the big ones)
Standing world held at rest · still things' places not worked out each frame · a still draw recorded and replayed · far places joined · what rock and building hide left out · each idle shot's own list · shaders kept between openings · places made in pieces.
Fell: the browser's bundles as the main piece, batches with culling, half-rate frames, fewer triangles in the far land, one picture for the pass's four.

## 4. Not tried, by what it could give
| | what | what is known | the catch |
|---|---|---|---|
| a | **Fewer pixels, rebuilt over time** (three's TAAU, r188; the kind of thing DLSS does) | In 33 of the 73 idle views the card alone is over 2.77 ms, and no work on the script helps those. No outside figure for our kind of scene | the picture may soften on leaves, wires, mirrors; HIS eyes decide, old beside new |
| b | **The land's slow noise from a small picture** | Charlie: 0.43 ms at the dam, 0.42 over the map | small, sure, same look |
| c | **The card itself choosing what to draw, and shapes cut in clusters** (compute, meshlets) | outside: 3.2 to 1.0 ms on a scene without far versions; less where there are some, as ours | experimental in three; a trial on one place decides |
| d | **three's walk over the whole scene** each frame | Echo names it the next cost in the page | not measured alone |
| e | **The world baked once and read back,** not built at every opening | loading: at 13:46 single steps of 1,181 and 892 ms before the hub showed, still loading at 72 s | disk space; an old world under a new build |
| f | **The cars' pictures only as sharp as they are near** | protos: 95 to 460 MB of files since the 24th | his eye for the cars' crispness |
Order I would take: the timing; b (small, sure); e, for it is what he feels most; a as a trial for his eyes. c and d by what the timing says.

TIER: point 1 check it; the rest by piece.
**Wrong if** the timing, alone, shows this build as slow as his record: then our own runs were not the cause, and the newest build is.
