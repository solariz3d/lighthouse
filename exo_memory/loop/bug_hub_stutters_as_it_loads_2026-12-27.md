# Bug: the hub stutters in its first minute and hitches at random (librarian, D, 2026-12-27 23:2x)
**HIS, 23:22,** in the new hub (d306fc84): "still lags within 30 seconds of opening it with things loading in notice stutter off it being perfect, still hitches, a little randomly wtf, like look at the frame ratew"

**What he will see when it is mended:** from the first picture on, no stutter while places and cars come in, whatever is still loading.

## Read from his own app's log (`input-late.log`, the opening of 05:20:26Z; screen step 2.77 ms, 360 a second)
| from the hub showing | median frame | longest | steps at the screen's own rate |
|---|---|---|---|
| 0 to 30 s | 7.2 ms (about 139 a second) | 133 ms | 233 of 3,528 |
| 30 to 46 s | 5.1 | 26 | 867 of 2,434 |
| 59 to 70 s | 6.7 | 136 | 121 of 1,417 |
| 70 to 99 s | 5.4 | 30 | 761 of 5,067 |

## Two things, apart
1. **The four longest stops, 119, 133, 80 and 136 ms: MINE, new tonight.** The log names `home/world/world.js @30066`, the answer of the car reader's worker. In no earlier opening of the last three does that line stand. CORRECTED 23:3x by reading further: the car's SHAPE is copied in the worker (`parse-worker.js`:31), so not that. On the page's thread runs `world.js`:339 and 340, `Light.pictureOf()` on each SKIN picture as the worker's answer comes in; one kept as 32-bit is halved in plain script from full size (`keep.js` `halved()`). Inferred, not proven: no profile was taken. **Once a car and skin** by design (`putSkin`): his next opening with the same skins should not have them; look in his log whether that is so.
   **Mend:** make the small skin picture in the parse worker too, where the picture is read, and hand it over whole. Then an opening with an empty store, timed.
2. **All the while: frames of 5 to 7 ms while places come in,** with many small ones of 15 to 30 ms, "the page, between frames" (the loader's pieces) and "render". It was there before tonight: openings of 12:55Z (median 6.6) and 23:50Z (6.3, 5.3; longest 120). This is the real one: the loader's pieces and the drawing do not fit 2.77 ms together.
3. **Is it the cars? Measured today, no** (`handback/p-d982-run-E_2026-12-27.md`, close at a car, 2560x1440, all in): the near car adds 1.4 ms still and 0.8 turning, by its paint over many points; the new set costs what the old did. The catches there are the SUN'S STEP, every 10 s about 0.3 s rough, cars or none. Papa mended that step in D982 (b1a69d1b, in his app); its burst on his 360 screen was not measured. **So of the lighter cars** (`map_new_cars_cost_2026-12-27.md` Part 2): the near car's paint, 0.5 ms off when turning, is what is left for frames; packed pictures help the card's memory and perhaps the loading, not timed.
**Not clean:** Harmonia's landing tests, browsers among them, ran on this machine through all of tonight's opening (`heavy-run.jsonl`: `page.p00` 23:14 to 23:20, `room.js` to 23:19, more after). How much is theirs is not known. Compare with an opening on a quiet machine first.
**The bench did not see it:** `frame-times` counts a stop over 50 ms and a p95 of 7.2; he sees 7 ms on a 360 screen. The bar for the first minute must be his: named in 2.77 steps, at 2560x1440 (the bench runs 1600x900).

GOES INTO THE HANDOFF for L, ahead of the flight: it is the same wish, `loop/bar_fly_the_world_in_the_builder_2026-12-27.md`.
TIER: check it — seen at once: yes; cheap to undo: yes
**Wrong if** the log of his next opening still names world.js @30066, or the first minute reads green and he still feels it.
