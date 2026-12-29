# T-180. D989 landing (R): joined, installed, the map laid in; one red found, and the push waits for its mend
VERDICT: HOLD
BRIEF: held
1. **The red: from the second opening on, the hub loses the dam, for good.** Alpha's line, `app/home/world/areas/dam/index.js`:62 (f6b529ba, branch `a-d989-hub`), empties the dam's picture (`marks.data = null`) once the card has it. The tape (`kept/tape.js`, `writer`, `value` and `end`) still holds that same object and writes it to the disk only at the end. So the first opening writes a picture with nothing in it, and each later one reads it: `the area "dam" is left out: TypeError: Cannot read properties of null (reading 'length')`.
2. **It is in his installed hub** (f2b3dc59, installed 17:51). He has not opened it since (no file of its data changed after 17:50), so nothing of his is spoiled. His first opening shows the dam; the next ones do not.
3. **The mend, Alpha's to make:** the line must not empty what the tape holds: leave `marks.data = null` out (24 MB stay until the tape is written), or empty it after `tape.end` has written. A tape is made anew when the dam's own source changes, so the mend also heals a folder that is already spoiled. It wants one test: a value emptied before the end is not what goes to the disk.
4. **After it:** I join it, build, install over this one (his app shut), open the same folder twice, then push. About 15 minutes of machine for build, install and the two openings. **What would he rather have until then:** I would leave the new hub in, for the old one opened without its world 4 times of 13. The way back is beside it: `t180-track-builder.exe.before-d989-f2b3dc59`.
5. **Not pushed:** T-180. Main is still fb1b9457. The join is 54585f56, `C:/consonance-scratch/r-d989-land`.
6. **The map is in his game** since 17:57, laid from one package by the hub's own code: 123 files, every sum equal to Bravo's list before and after. The old one stands whole beside it, `content/t180b_world_look.before-d989` (121 files, 7,191,881,886 bytes, the same count and names before and after the move). **Nobody has seen the new map in the game, and no frame rate is known.** The two profiles are not timed either. Echo's visit is still owed, and he is told before it opens.
7. **The dozen openings, on the built hub, hidden: 12 of 12 reached the world.** In 4 of them the browser had lost the card, and the program began itself again before a window showed. With no card at all: the message comes at 6.5 s, the intro is off it, and the button pressed once begins the program again.
8. **The opening, one pair, the machine to itself** (the page, 2560x1440, 14 cars). The second opening lacks the dam, so its memory reads a little low:

   | the same folder opened again, 330 s | round one, fc24e6a4 | now, f2b3dc59 |
   |---|---|---|
   | machine, private, at its most | 9.76 GB | 8.27 GB |
   | machine, in use, at that moment | 6.04 GB | 4.91 GB |
   | graphics card, ours, at its most | 4.22 GB | 3.97 GB |
   | first 60 s: frames that kept 2.77 ms | 65 of 100 | 81 of 100 |
   | the middle frame, and the 95th of 100 | 2.5 and 4.8 ms | 2.2 and 4.6 ms |
   | frames over 16, 25, 50 ms | 28, 6, 1 | 33, 4, 0 |
   | the longest | 66, 45, 38, 38 ms | 42, 31, 29, 28 ms |

   **THE BAR OF 4 GB IS NOT MET** by the machine; the card is just under it. Frame shares of one pair are not told as won: openings of the same code differ by 15 in 100.
9. **Tests on 54585f56:** native 300 passed, 0 failed, 9 ignored. The suite, 28 parts: 6,882 tests, 6,836 pass, 22 fail, 21 skipped, 3 todo. 17 of the 22 stand, with the same figures as at D988. D988's own findings are all green now. The other five: `core-readout-display` 714 is new and true, but harmless (`graphics_profiles.json` says "water" in a note; Echo, one word). `markwindow-page`, `geom_mesh_handlekey` and `core-extra-bank-drag-cost` pass when run alone; `drag-frame` passed 8 of 9 alone before my time limit ended it, and the ninth was green in the suite.
10. **Room:** Rust 453 passed, 0 failed. 90 test files: 89 green (`frame-times` in a run of its own, 29 of 29), `benches/bench.test.js` red: `film` and `frame-times` stand; new is `in-assetto`, whose card names 'a-graphics-profile' and no test does (Echo).
11. **Not done:** the flight along a road. The bench fell: `frame-times/flight.js` calls `W.idle.input()`, which the real hub does not have, only the stand-in (`benches/lib/standinhub.js`, my mend at D988 hid it). Echo's or mine, one line.
12. **For him to remove, or to say yes to:** `G:/t180-laying-d989`, two empty folders of mine. The safety check on deletes stopped me, rightly, and I did not go round it.

## Checked
- checked: `node exo_memory/handback/p-d989-landing-R_2026-12-28_evidence/tapeproof.mjs <T-180 tree>` → left alone: 16 bytes go to the disk; emptied before the end: NULL goes to the disk.
- checked: `p-d989-landing-R_2026-12-28_evidence/holds.txt`: no fault in the empty folder, the dam left out in the same folder opened again.
- checked: the round place and the prototypes, changed in the same commit, use no tape.
- inferred: that it is every later opening and not only the second. From the code: a kept tape is read as it is until its sources change. I saw one.

## My corrections
- My script's log printed the exit code after a `$(date)`, so it said 0 for whatever had happened; twice, the second time in a script written before I saw the first. The results above are read from each test's own output.

WEAKEST: one pair of openings, and in the browser, not the built program.
Wrong if: the dam stands in an opening of a folder where f2b3dc59 has been opened before and had time to finish its places.
