# D998 read back: the hump without the brake; four drives, the first one running (librarian, D, 2026-12-30 17:5x)

INQUIRY: our driver drives the real Mach 6 as an AI car on any track, then quicker than he does. The same inquiry.
**GREEN, read back.** Origin: driver `d992-ai-car` 79d8782, its main 2a1e4bb; lighthouse 4b325a56f, this checkout level. The air script of all four laid cars is origin's; Echo's `car.sh` builds each with `--stab -3`, and her trial of car 1 prints it. Hands and feet: Harmonia's word, not compared by me. Drive 1's `work` folder had its queue log at 17:48; no result is in this page.

## The drives: GO for all four, in Echo's order
- `p-d998-whole-E`, first table. **If 1 falls, not 2.** 3 and 4 are other tracks and go whatever 1 does. Not SAME, or the game does not open: stop all. Half a minute between two.
- Read first: 1 and 2, rows 2227 to 2320, then the roof at 4440 · 3, whether the touches and the 5.9 m at row 13583 are gone; its time is 12 s slower on purpose · 4, the jump at row 17967 and row 7282, 1.4 m from an edge in the trial.

## My questions from the last page, answered
- **How he crosses the hump:** nine laps of nine at 293 to 304 km/h, foot flat, no brake. He goes light once, 0.11 s; ours hopped for 0.71 s, 0.44 of it on the brake (Charlie). My "row 2276" was no hump of its own: it is a later hop from the one at 2227.
- **My "wrong if" came half true:** he does go light at such places too. He is not thrown by it, bar two spins (1707, 1826).
- **Rows 3546 to 3710 over 0.8: the trial's fall, not the car's.** 0.85 goes round there now. At 0.9 the car leaves on three roads of three (Bravo).

## Where the rest lies
`node C:/consonance-scratch/lib-s125/lost_runs.cjs <the car's t180_speeds csv> Z:/consonance/e-d996/th8.beside.csv`, run on cars 1 and 2
- Their tables at full share still stand 10.4 and 9.6 s behind his lap. Alpha's 104.9 s, 3.7 behind, is a table made FOR share 1; the laid ones are made for 0.8 and 0.82. Both figures are right; do not set one against the other.
- The worst 250 rows are the way out of this same hump, 0.7 s.

## For the next lap: it opens on the drives, and this is only its first question
- **The share is a bad dial at a hump.** It scales the speed there with all the rest: rows 2189 to 2276 ask 206 km/h at full share, so 165 at 0.8 and 169 at 0.82. Charlie: 166 hops 0.63 s, 210 hops 0.29. Alpha: at 210 the bend takes 0.74 of the tyres, which is still under 0.8.
- **Inferred, not tried:** let such a place keep its full-share speed at every share. If drives 1 and 2 still hop at 2227, that is the first thing to try, alone.
- **Against it:** Echo's trial goes a metre over the edge at row 2317 at 0.85, after the same hump. The trial is weakest there (Bravo: its damper is 20, the car's about 5), so the drives decide.
- On the list, not a piece: the blows at Centrifuge 1467 and 13502, no cause found; the stick held through a hump as he does it; the air's load in `speeds.js` (0.14 v against 0.17 v + 0.0009 v2).
**Wrong if** drive 1 crosses 2227 without hopping at 165: then the brake was the whole cause, and the share can simply rise.

OUTPUT → NEXT: changed — the bend that held the share down is cleared; the hump at row 2227 is what holds it now.
SOURCES: exo_memory/handback/p-d998-landing-R_2026-12-30.md · exo_memory/handback/p-d998-whole-E_2026-12-30.md · exo_memory/handback/p-d998-raw-A_2026-12-30.md · exo_memory/handback/p-d998-trial-B_2026-12-30.md · exo_memory/handback/p-d998-hump-C_2026-12-30.md · exo_memory/handback/p-d997-drives-E_2026-12-30.md
NEXT: chair bash Z:/consonance/e-d998/whole/drives/2-thunderhead-082/go.sh when drive 1 has come round SAME and no game, Content Manager or other run is open
