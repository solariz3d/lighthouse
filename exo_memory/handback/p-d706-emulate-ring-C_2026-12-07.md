# Ring pointer, C, D706 emulate §3, the wing row (untracked; the hand-back is on origin/main)

The hand-back: `exo_memory/handback/p-d706-emulate-C_2026-12-07.md` §3, at 31d3a9e4084134f4d53081ef516686df9ac834a9 on origin/main.
Read it with `git show 31d3a9e40:exo_memory/handback/p-d706-emulate-C_2026-12-07.md`. Read only, no AC, TIER check it.

1. **The copy's pinned WING_1 ("Stabilizer Angle") click is the click of his two newest TH setups for G#200.** s06 was made 2026-06-30;
   s08 was made 2026-08-22, 1 h 39 min before his first TH lap. His older TH setups sit +5 and +7 clicks above the pin, car11's pin +9,
   and aero.ini's default +11.
2. **Which setup he drove the 4 TH laps on is not recorded.** The replays' embedded `[CAR_0] SETUP=` is empty, but Content Manager never
   writes it here. He loads setups in the pit screen, and nothing on disk keeps that. "Same click" is the likely reading, from the dates
   alone.
3. **If it differs:** +7 clicks is +4.6% of weight in downforce at 300 km/h and +10.4% at 450, which is 7.0% of the copy's total vertical
   aero. The default (+11) is +7.3% and +16.4%. The force sits at the tail, so it acts mostly on pitch.
4. **Open, needs AC:** whether the AI car holds the pin at all, since it loads no setup, or runs at aero.ini's default (+11).

NEXT: librarian reads handback/p-d706-emulate-C_2026-12-07.md §3 when C rings; B builds car21 with the copy's pinned WING_1 click (the click of his two newest TH setups) unless the chair rules the default or +7, when the librarian has read it
