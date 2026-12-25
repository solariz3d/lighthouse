# The speed night on L: what he felt on D, with the record of it (librarian, D, 2026-12-24 23:1x)

**First call on L tonight, before anything else that is built.**

## READ FIRST
1. **HIS, 23:08:** "also, when not even moving, the car spinnining was lagging right in the beginning as shit loaded. It needs even more speed passes on the laptop during work tonight. like a shit ton"
2. **HIS, 23:09:** "but once it loads, the camera angles in the hub are slightly smooth, but there is like a hitch, like it almost goes back and forth pulsing SLOWLY, like most people wouldnt even notice, but i have hppd and cranked senses'"
3. `research/his_opening_frames_2026-12-24.jsonl`: the app's own record of that session, on D, the installed 29eb311e, his real cars, 2560x1440, a 360 Hz screen.
4. `research/webgpu_loading_without_stops_2026-12-23.md`, sections 5 and 6 whole; `research/hub_like_butter_2026-12-24.md`; `handback/p-d765-step-O_2026-12-23.md` whole, with its patch; `research/scratch_pads_compiled_2026-12-24/keep/timing/hitches_draft_for_O.md`.

**What he will see when it is done:** he opens the hub and the car on its table turns evenly from the first second; later the camera glides with no slow pulse in it.

## Checked, from the record
| | 8 to 38 s, the hub's own view | 38 to 98 s, the idle shots |
|---|---|---|
| median frame | 7.4 ms | 5.9 ms |
| longest | 112.9 ms | 46.2 ms |
| frames that took 1, 2, 3, 4, 5, more steps of 2.77 ms | 66, 1461, 1828, 382, 110, 62 | 1107, 4974, 1818, 706, 252, 144 |
| the 30 longest | 17 "not the page", 12 render, 1 between frames | 11 "not the page", 11 between frames, 7 render, 1 tick and render |

- Places were still coming in through both. There was no record yet of the hub fully loaded: the pulse is his word only.
- The window did not have the focus in either.
- **The worst stops are not the page's:** 112.9, 103 and 89.8 ms with the page's own work at 0.1 and 4.6 to 6.3. By `walk/record.js`, that is the browser, the card or another program. Nothing says which.
- **The hub on his PC is far from the bench's 4.0 ms** while it loads: the bench has grey boxes, 1600x900.

## A record of ours that is wrong
`research/hub_like_butter_2026-12-24.md:17` says the loop holds an even step since e32ab8b6. **It does not:** that commit kept the one clock, and the even step was DROPPED (`p-d765-step-O`, 2). `app/home/world/loop.js` on main draws at every callback. It was dropped by a bench with grey boxes, where 70 to 88 % of frames made one step. With his real cars 12 % did at best. Its reason does not hold for what he has.

## Where to look
**A. The stops while loading.** The research's own first move was never done by its word: **one trace of the first minute, page and drawing process side by side** (section 6, "Before all of them"). It says what the 113 ms are, before any mend. Then the table there, in its order. The car's turn on its table must not wait on any of it.
**B. The slow pulse.** Frames that take 2 steps and then 3 by turns, the share of each wandering: a slow beat. Inferred, not measured. Two ways: hold a steady step (O's patch, with a must that fits real cars), or make every frame fit in two. Other causes to rule out: the sun's step each 10 s, the land's shadow over ten frames after it, the idle shot's own path. **To tell them apart:** the time between pulses. Ask him that one thing, or read it from the record.
**C. The general cost** with real cars, not boxes.

## How to work it on L
- L has a 240 Hz screen: 4.17 ms a step, so the numbers differ and the fault should show the same. Power mode written down first. His real cars, read only.
- Same picture before and after. Each mend on its own, so that a bad one can be taken out.
- The last figures are D's: this record again, on his own screen, after the install.
- `C:` on D is at 60 GB; L keeps no old scratch.
