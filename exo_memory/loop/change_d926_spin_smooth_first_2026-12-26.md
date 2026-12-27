# Change for D926 (Bravo): the car's spin stays smooth while the world loads, and that comes first (librarian, D, 2026-12-26 13:3x)

HIS, 13:27: "and also, the last time i tried it, the car spinning isnt completely smooth the loading in of things still causes frame hitching that even makes the slow spin noticbly lag"
**What he will see:** the car on its table turns evenly from the first moment, whatever comes in behind it. Later far places are a fair price (my lean; he looks at the car first).

REPLACES: "What must come out" 1 to 4: the same four, in this order: 3 first and wider (below), then 1, 2, 4.
FILES: app/home/world/**/*.js · app/test/*.js · CHANGELOG.md · MAP.md

## Point 3, wider: every stop while places come in, not three
Done when: in one first and one second opening, from the hub's first picture to the last place, no frame over 16 ms, and the car's angle grows evenly. Name what is left if that is not reached.
Hand on this gain by itself as soon as it stands; the seconds from the click come after it.

## Checked
- **He tried the build before D900.** His record (`input-late.log`) ends 11:31; 75922085 with D900 went in at 12:29. So some of what he saw may be mended already: look first at what is LEFT in the joined tree.
- His opening of about 11:12, on 8f09d6d3, 2560x1440, a step of 2.77 ms, seconds on the record's clock:
  - to 45 s: 93 frames a second, the middle frame 9.7 ms; stops 100.8 (16.1 s, "tick"), 55.4 (2.1 s, "render"), 38.7, 32.5.
  - 49 to 97 s: 98 a second, the middle 9.1; stops 88.7 (62.3 s, "not the page"), 64.7, 61.9, 49.2, 46.6 (all "the page, between frames").
  - 97 to 127 s: 160 to 172 ms four times, but his window was not in front.
  - after that, in front: 135 a second, longest 21 ms.
- So it is two things: the stops, AND a loading that takes most of every frame (9 to 10 ms in the middle, beside 7 after). Mending the stops alone may still leave it uneven.
- D900's own bench, alone: longest 56 ms in a first opening, 31 in a second. Over the 16 of this change in both.
- The table turns by the clock, by the whole gap (`world.js`, `tables.step(gap, …)`; `loop.js`, "WHAT TURNS BY THE CLOCK"). So a stop of 65 ms is a jump of 1.3 degrees at once. That choice is right; the stops are the fault.

## Not known
- How much of the 135 a second, and of the loading's 9 ms, was our own runs beside him. The bench alone has the hub at rest at 1.8 ms.
- Which work the "tick" of 100.8 ms was.

## Read
`exo_memory/research/webgpu_loading_without_stops_2026-12-23.md`, its parts 4 and 5 (a slice of each frame, small jobs only; even steps); `exo_memory/loop/map_freeze_before_the_hub_2026-12-26.md`, second half.
SOURCES: exo_memory/loop/packet_d926_click_2026-12-26.md, C:/consonance-scratch/b-d799-hall-rec/exo_memory/handback/p-d921-sooner-B_2026-12-26.md
