# The stutter while places come in, on his own screen, build fb68932f (librarian, D, 2026-12-26 23:06)

**HIS, 23:04:** "but yes it is still stuttering bad while loading in more things, but runs good framerate besides the bad stutters"
Earlier, 17:00: "or very slowly, very slowly so that the visual doesnt stutter and the car spinning looks bad".

## His app's own record (`%APPDATA%/com.solariz3d.t180-track-builder/input-late.log`, 05:02 to 05:03 UTC, 2560x1440)
Seconds after the opening began, the stop, its cause as the app names it, the place then coming in:
| at | stop | cause | place |
|---|---|---|---|
| 30.4 | 130 ms | not the page | lines |
| 37.2 to 37.5 | 42, 32, 38, **93** | the page, between frames (held 33 to 92) | lines |
| 42.0 to 42.2 | **150**, 31, 51, 40 | the page, between frames (held 137, one shader) | lines |
| 46.3 | 30 | the page, between frames | grandstand |
| 51.2, 57.7 | 27, 26 | the page, between frames | town_streets |
| 59.9, 65.4 | 30, 38 | the page, between frames; tick and render | solarfarm |
| 65.8 to 76.9 | twelve and more of 23 to 27 | render | cliffs |
- Middle picture 8.9 ms in the first 40 s, 10.6 in the next 36. A clock on his screen asks a picture each 2.8 ms.
- **The worst, 93 to 150, fall while the power lines come in.** The first place to look. What the page did for 137 ms is not in the record; the opening's own list names only `loop.js step` 17 ms and three's `done` 12.
- Other work of ours ran beside him (23:05: two Blenders, hidden browsers, the card at 61 %), so some of it may be ours. The flight to the protos may fall at 42 s too: `loop/bug_protos_flight_stops_2026-12-26.md`.

## What it means for the piece that loads only what is seen
Fewer places come in, but each must still come in without a stop. **Wrong if** his next record has a stop over 25 ms while a place comes in. Name the 137 ms first: a trace over the lines' coming in, on the built app at 2560x1440, no cap.
