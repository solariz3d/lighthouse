# L291: run 2's pitch plant, fitted to tell which stabilizer the wing flew at (pane C, machine L, 2026-12-04)

The order: the chair's message of 08:25:21Z ("fit run 2's pitch plant to tell which stabilizer the wing actually flew at").
TIER: check it. Offline reading only: every run was gated on no `acs` in the same command, and AC was not started.
- Record: `C:\consonance-scratch\e-n23\runs\n23-run2\rec\`, read only. The run is E's `p-l291-run2-E_2026-12-04.md`.
- Scripts and outputs: `C:\consonance-scratch\c-l291\run2\stab\`; copies of the outputs are beside this file.

## 0. The answer

**The wing did not fly at −2. It flew at about −5 or lower: the logged −5 fits, and so do −6 and −7. The fit cannot tell −5 from −6 or
−7.**

1. **checked: the trim moved 9.0 to 10.4° between run 1 and run 2 at the same jump** (row 3646, the only one run 2 flew cleanly).
   - Run 1: four flights, per-flight trim −7.22 to −7.35°.
   - Run 2: six flights, per-flight trim **+2.20 to +2.42°** (`fit2.out` (c)).
   - §1.3's step puts the trim at **−1.09° for −2** and **+1.19° for −5**.
2. **checked: −2 is excluded on every variant I ran** (§2). Every row-3646 per-flight trim, and every bootstrap 2.5% bound (lowest
   +1.32), sits above −2's −1.09 by more than 2°.
   - The two short flights at row 4035 give −6.88 and 16.56, on 64 and 40 frames, with rms 101 and 67.
   - They are noise, and are kept in (b)'s pooled fit and its bootstrap.
3. **checked: the sim, flown from run 2's own recorded lips with the hold, matches the record best at −6 and −7** (`simcheck.out`). Mean
   alpha rms against the record:

   | N | 6 | −2 | −5 | −6 | −7 |
   |---|---|---|---|---|---|
   | rms | 7.22° | **2.36°** | 0.89° | 0.36° | 0.31° |

4. **How sure:**
   - **Not −2: sure.** Two methods agree, on six flights each, by a margin of 3° in trim and 2.7-7.6× in rms.
   - **−5 against −6 or −7: cannot tell.** Depending on the method and on the aero tables' step (0.72-0.81° per step), N comes out
     between **−5.2 and −8.5**. The logged −5 sits at the upper edge of that range.
   - Read the other way: if the wing flew the logged −5, the step is **0.82-0.95° per step**, against the tables' 0.757. inferred: that
     reading is the most economical, because −5 is the value the car itself logged.
   - **The absolute N rests on run 1 having flown 6** (aero.ini's value then). That is inferred, not logged.
     - Run 1's script had no stabilizer line; its two log hits for "WING" are "towing" lines.
     - The support: the tables put run 1's trim at −6.11 for 6, within 1.1° of the measured −7.17.
     - What is measured without that assumption: the two runs flew different angles, about 11-14 steps apart. So whatever set the wing
       changed between them. Where −5 comes from is B's item.
5. **Score against §4 for that value: nothing to score.** Car 1 never reached #3 (furthest row after the start 4299, against #3's lip
   at 12860), so run 2 has **no flight at #3, #5 or #6** (`score2_run2.out`, score2.js b534bb32e39fc376 unchanged, at N −5 and at −2).
   - **L0 FAILS** as registered: the log reports −5, and aero.ini says −2. So H1-H3 are **VOID** for the trim.
   - **H1, H2, H3: no valid pass. H1s: 0 of 0.**
   - **My degenerating item 4 fires as worded:** *"run 2 has no valid pass at all"*. H1s has no pass either, so the band is not judged
     on the registered jumps at all.
6. **Reported, not registered: at row 3646 the car went over the top of the band on all six flights**, as §4 says −5 would.
   - checked: the record's alpha is 6.1-8.0° at 0.2-0.3 s, over +5.6, with the jet at 0 (c8 0.00).
   - That is §2's diagnostic *"Out over +5.6 with the command at 0: the lip swing is larger than the sim's spread, or the trim sits
     higher than §1.3 puts it"*, and §4's *"If his answer is −4 or below, H1 is expected to fail over the top."*
   - The sim at −5 has 5.7-7.2° at the same times, and at −2 3.8-6.2° (`simcheck.out`).
   - inferred: this is in line with the trim being higher than §1.3 puts −5, by about 1°.

## 1. What spoiled the registered fit, and the cut

checked: `fitjs_literal.out`. hold/fit.js 5ce4454b7ef905fe, unchanged, on run 2 gives:
- m1 31.74, trim −0.67°;
- **R² 0.085, rms 1,213°/s²** (run 1: R² 0.949, rms 39.7).

**The cause: car-1 collision events in the air.**
- checked: `list_run2.out` and the record's `E` lines. Every run-2 flight at row 3646 has a collision 0.77-0.81 s after the lip, before
  the landing row. Its pitch acceleration then reaches 1,000-8,500°/s².
- E counts 315 car-1 collisions in all.
- Run 1's four flights at the same jump have none in the air (`fit2.out`, cut "-").
- inferred, not checked: the collision follows the nose-down attitude (body pitch about −13° at 0.75 s on the flight I printed). What
  the car touches is A's or B's to find.

**The change, made after the run and named as such:** `fit2.js` (7b36e5a761c9cd46) is fit.js with each flight cut 0.1 s before its
first car-1 collision. Nothing else changed.

## 2. The variants (all checked)

| variant | run 1 trim | run 2 trim (bootstrap over flights, 2.5-97.5%) | run 2 m1 / R² | N at step 0.72 / 0.757 / 0.81 |
|---|---|---|---|---|
| fit.js as registered, no cut | −7.17 | −0.67 | 31.74 / 0.085 | spoiled (§1) |
| (a) collision cut, all terms free | −7.18 | 3.12 | 37.93 / 0.831 | — |
| (b) collision cut, m0 alone, run 1's other terms | −7.18 (−7.48..−6.88) | **2.12 (1.32..2.43)** | held 31.53 | −6.9 / −6.3 / −5.5 |
| row 3646 only, both runs cut at 0.68 s, free | −7.27 | 1.77 | 24.44 / 0.945 | −6.6 / −5.9 / −5.2 |
| the same, m0 alone, held at run 1's window fit | −7.27 (−7.35..−7.20) | 3.13 (3.04..3.22) | held 34.80 | −8.5 / −7.7 / −6.8 |

- Sources: `fit2.out`, and `fit2w_068.out`. `fit2w.js` is `fit2.js` with a sed that keeps row-3646 flights and t ≤ 0.68 s.
- The share of bootstrap draws nearer −5 than −2 is 0.995 to 1.000 in every variant.
- The window check matters, because run 2's flights are cut at about 0.7 s and run 1's run to about 1.8 s. Run 1's trim from its first
  0.68 s alone (−7.27) agrees with its whole flights (−7.18), so the shortening does not move run 1.
- The spread between the variants (run 2 trim 1.77 to 3.13) is larger than any one bootstrap. That spread, not the bootstrap, is the
  honest uncertainty.

**S1 as registered.** For N −5 the bound is trim +1.19 ± 1.5 and m1 22.1-41.0. It is not VOID: 551 frames have c8 < 0.05, against
the 300 required.
- The literal fit.js trim, −0.67, **fails** by 0.36. That fit explains 8.5% of the variance.
- The collision-cut free fit, 3.12, **fails** high by 0.43.
- (b) and the window free fit hold.
- **I do not claim S1 holds.** It is not cleanly scoreable on this record.

## 3. Not done, and corrections

- No edit to anyone's files; nothing under d693-transfer\; AC not started. A's scoring and B's −5 source are theirs.
- No track geometry here. The road line of `simcheck.out` (the slope) was left out of the evidence copy.
- **Correction, before any claim rested on it:** my first reading of fit.js on run 2 (trim −0.67) would have put run 2 nearer −2 than −5.
  It sat on the collision frames (R² 0.085), and is §1's spoiled fit.

NEXT: librarian collate with A's score and B's source of −5 when both are in; the chair rules which stabilizer run 3 sets, and where
