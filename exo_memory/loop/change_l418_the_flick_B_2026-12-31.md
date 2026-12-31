# Change for L418, Bravo's hands: the flick, and the catch when it runs wide (librarian, L, 2026-12-31 01:0x)

HIS, 01:01, after watching drive 0 fall: "sometimes you need to go beyond the angle where you slow down for a split second, to reorient your path, then flicking back under the 10 degrees to gain max speed, say in the turn you fell off now, it could have sent it further to the right split second to catch the banking and angle from mistake"

REPLACES: in your formula and the hands, 35 degrees as the most at ANY moment. It stays the most to HOLD. A flick may go past it, briefly.
FILES: driver/real/t180_hands.lua · driver/real/hands_*

## What to build
1. **The flick at the way in:** past the angle that will be held, once, then back (Charlie's rule 2.4 has it from his lap: 15 past, back in 0.2 to 0.3 s).
2. **The catch, new:** when the car runs wider than its line and the angle it holds does not bring it back, throw it further for a split second to turn the way, then back. Not less nose, as today.
3. **Then let it go right under 10 degrees** and take the speed. The slide is not carried on after the way is right.
What tells it to catch is metres off and metres a second across, against the room to the edge. No row, no track.

## Seen in his lap (one lap; `node exo_memory/librarian/2026-12-31_his_flicks.cjs`)
- Over 41 degrees 15 times. It stays there 0.36 s in the middle (0.09 to 0.72, once 1.24), most of them peaking at 42 to 58, foot flat in most.
- Back under 10 degrees 0.3 to 0.8 s later in 12 of the 15.
- **One of the 15 is where drive 0 fell:** rows 382 to 415, 43 degrees, 0.37 s over 41, foot flat, 312 km/h.

## Drive 0 at the same place (`node exo_memory/librarian/2026-12-31_drive0_beside_his.cjs`; the two count the nose with opposite signs)
| row | his nose, km/h | ours, km/h, metres off |
|---|---|---|
| 340 | 13, still the old bend's side, 320 | 27, the old bend's side, 283, -3.9 |
| 364 | 18 into the new bend, 321 | 10, STILL the old side, 289, -2.9 |
| 388 | 43, foot flat, 314 | 23, foot off, on the brake, 273, +0.3 |
| 412 | 41, 313 | 34, 246, +3.8 |
| 428 | 34, 314 | **20, 244, +4.5** |
| 436 | 29, 315 | 17, 246, +4.8, then over the edge |
- **Two faults, by my reading:** it came out of the old slide some 17 m later than he does, so the throw came late. And when it was 4 m wide it took the nose IN, 34 to 17 degrees in 24 m, where he would have thrown it further.

## Hold loosely
- Your table says 40 is lost at 7 g if HELD. How long the car may be there and still come back is yours to find; the wheels end at 40, his do not.
- A catch that throws it into the inside wall is no catch: the room on that side counts too.
- Echo is reading the same fall; where Echo's page and mine differ, take Echo's.

**Done is "it can be driven".** A rough flick in drive 1 is worth more than a fine one at the end.
TIER: check it — seen at once: yes; cheap to undo: yes
SOURCES: exo_memory/librarian/2026-12-31_his_flicks.cjs · exo_memory/librarian/2026-12-31_drive0_beside_his.cjs · C:/consonance-scratch/c-l405-rec/exo_memory/handback/p-l418-his-C_2026-12-31.md · C:/consonance-scratch/b-l405-rec/exo_memory/handback/p-l418-hold-B_2026-12-31.md
