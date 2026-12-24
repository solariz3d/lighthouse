# The small hitches: what in the code could make them, ranked (P with three helpers, L, 2026-12-24)

By reading, on T-180 main 70e0964. **None is proven.** One thing was timed, in node: number 6. Paths are under `app/home/world/`.
His words: "small hitches" on foot (12-23 22:40, D), and "when i tab out and its on my monitor it like stutters while moving" (22:46).

**What it has to explain** (`handback/p-d792-smooth-E_2026-12-23.md`, 14 cars, a bench on D): five waits of 19 to 31 ms, all on the first lap. Some were in `render`, four of those in a row at 23 s. Some fell between two frames, with the page busy at something unnamed.

**One step of the screen:** 2.78 ms on D's main screen (360 Hz), 16.7 on its second (60 Hz), 4.17 on this laptop (240 Hz, read from Windows now).

## How to read his walk against this
`input-late.log`, lines with `"what":"frames"` and `foot: true`. None there yet at 01:16. In each line: `steps` (how many frames took 1, 2, 3 steps), `step`, and `long` (the longest, each with `at`, `why`, `did`, `places`).

## The list
| | what | line | the figure that proves it | it is not this if |
|---|---|---|---|---|
| **1** | **A frame costs about a step or more, so frames take 1, 2 and 3 steps by turns.** Uneven with no long frame in it. A step out is 0.8 cm at a walk, 1.9 at a jog (3 and 7 m/s). It cost 4.3 to 4.7 ms on D with the camera still: over one step at 360 Hz | `loop.js:35` moves the world by the last gap; `walk/clock.js:19-23` | `steps` spread over the first two or three | nearly all frames are in one, and `step` is the screen's own. (If `step` says 5.6 on the 360 Hz screen, the hub never made one step there, and the counts mislead: `walk/record.js:24`) |
| **2** | **The nine places still coming in while he walks.** Built, sent and their shaders made one after another; one big piece goes whole. Best fit for "first lap only" | `areas/index.js:104`, `outside/desert.js:264` | the long ones say `places: loading` | they do not, or it stutters as much after the last place is in |
| **3** | **The sun's step, every 10 s.** One frame aims every mirror again and tells every place and the kit. 10 to 23 ms was measured on D once, the 23 not repeated. Fits a hitch that comes back, on foot or not | `hub/sun.js:158`, `outside/desert.js:242` | long ones with `sun` in `did`, 10 s apart | no long one names `sun` |
| **4** | **Memory cleaned up.** (a) once, after the opening's leavings: fits "first lap" and "between frames"; (b) after a near car's full pictures are dropped: 67 MB for each 4096 picture, about 270 MB a lap | (a) `world.js:712-747`; (b) `world.js:376`, `:396` | the browser's own trace shows a full clean-up inside a long wait. Cheaper: wait 60 s and force one before lap 1; the unnamed waits are gone | they stay after that |
| **5** | **A near car's file handed to the page:** up to 67 MB in one go. Marked in the log, never timed, so `why` cannot name it | `world.js:246`; `src-tauri/src/world.rs:178` | `why: the page, between frames` with `file .. MB` in `did` | long ones have no `file`; or lap 2 has as many `file` and none is long |
| **6** | **The land's shadow after each sun step: ten frames in a row, 1.7 ms more in each** (longest 3.4). Enough to miss a step, never a long frame alone | `outside/landdraw.js:28-29` | `steps` worse in the ten frames after each `sun` | timed: see below |
| **7** | **The plants near him gathered again each 12 m,** and all their lists sent whole, some 1 to 3 MB (not counted). In `render` | `hub/garden_wild.js:114-126` | long ones, `why: render`, at every 12 m walked | he stands still when they come |
| **8** | **A near car in its new pictures for the first time:** the next frame makes the card's records for all its parts | `world.js:389-392`, `:639` | `render` high with `put on` in `did` | no `put on` in the long ones |

**Two that make any hitch look worse:**
- After a late frame the picture moves one step, then all the rest at once. For a 20 ms wait at a jog: a stop, 2 cm, then 12 (inferred). `loop.js:35`. The log's `jumps` cannot show it: it measures by the same clock.
- The mouse: every move goes in raw (`walk/walk.js:65`). A mouse that reports 125 times a second turns the view in some frames and not in others. Only while turning; the log keeps nothing of it.

## Timed, and it is not the 20 ms
Number 6 looked like the answer: the shadow is written in exactly four slices, and E saw four long frames in a row. So I ran the shipped code: 1.7 ms a slice (`node shade_time.mjs`, ten steps of the sun, a browser running beside it). **What E's four were is still open.**

## In the background
The code does nothing else there: it draws at full rate (`world.js:702`). But the walk's keys are let go when the window loses the focus (`world.js:642`), so he cannot have been walking. **To ask him:** what was moving then, an idle shot or the car on its table?

## Looked at, and not it
The walk's fixed steps (`walk/clock.js:20-23` blends them). Places' near versions: all farther off than that from the hub (`areas/index.js:110`). A near car's pictures: in pieces under 1.4 ms now. Draw lists in three.js: used again, not made new. The recorder: writes after the frame. Garbage of the walk itself: a few KB a frame.

## What I would do first
1. Nothing before his log is there; it tells 1, 2, 3 and 5 apart in one reading.
2. **Cheap whatever it says:** the shadow's slices cut to a third (6), and the mirrors aimed over several frames (3).
3. If it is 1, no hitch is to be found. The frame has to get shorter, or be held to a steady two steps.
