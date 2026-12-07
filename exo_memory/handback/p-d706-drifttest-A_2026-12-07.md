# D706 drift test (pane A): C's turn-rate law scored blind on N2-3 and L-S4 (2026-12-07, D)

Answers the chair's 14:39:45Z order: score C's registered drift law (`handback/p-d706-drift-C_2026-12-07.md` §4, 6eb8ef7ac) blind on
N2-3's 21 Aug lap and his L-S4 laps. It uses C's section and turn-rate definitions exactly, with no tuning. TIER: check it. No AC. Labels
only. Written 14:4xZ.

stopped at: nothing in flight. The exam rows (`p-d706-exam-A`, 383890952) stay as registered.

## 0. The answer

**The law survives on both tracks. Its falsifier (more than 1/4 of rule-A sections outside ±10°) does not fire on either.**

| track | laps | rule-A sections (20+ ground frames) | outside ±10° | falsifier | within 6.3° | median \|miss\| | signed median miss | ρ (ω, his) |
|---|---|---|---|---|---|---|---|---|
| N2-3 | 1 (21 Aug, 266.502 s) | 85 | **4 (5%)** | does not fire | 72 | 2.6° | −0.5° | 0.93 |
| L-S4 | 2 (18 Mar 112.359 s, 20 Jun 115.803 s) | 20 | **3 (15%)** | does not fire | 8 | 7.0° | −6.5° | 0.64 |
| TH (C's, the fitting track; my reproduction) | 4 | 22 | 4 (18%) | — | 18 | 2.1° | −0.5° | 0.88 |

checked:
- `node drifttest.js … th 9629` → `th_repro.out`;
- `… profile=<N2-3 profile>` → `n23.out`;
- `… sha:480905fbac85ac8c profile=<L-S4 profile>` → `ls4.out`;
- the signed median and the sign counts by a node summary of the same three files (§3).

**Sections like the Bus Stop, one per track.** Each is the slowest section of its lap, and each is held at about 18-19° over the law:
- **N2-3 A82R:** his 56.0° against the law's 36.7°, **+19.3°**, at 160 km/h.
- **L-S4 A9R:** his 42.7° against 24.2°, **+18.5°**, at 172 km/h.
- TH's Bus Stop was +28.9° by C's geometry (§4 of C's file), at 287 km/h.
- inferred: the deep exception may be "the slowest tight corner" rather than one TH corner. On TH, though, the Bus Stop was not the slowest
  section: the Chicane, at 257 km/h, sat on C's fitted line (+2.6°, C's §3, by his replay's a/v). So the pattern is two of three, not a rule.

**The other misses:**
- N2-3:
  - A1L, +13.8°: he runs deeper than the law;
  - A19R, −12.4° and A80R, −12.0°: he runs under it.
- L-S4:
  - A1R, −12.9° and A7R, −15.0°: under;
  - A9R, +18.5°: over.

**L-S4 is the weak one, and the margin is thin.**
- 17 of its 20 misses are negative: he runs about 6.5° less angle there than the law asks.
- Six more sections sit 8-10° off (|miss| 8.1-9.8). Two of them crossing 10° would make 5 of 20, which is still not more than 1/4; a
  third would make 6 of 20 and fire the falsifier.
- The laps are older: March and June, 30 ms frames, against N2-3's August lap at 15 ms.
- inferred: either his L-S4 driving then was lighter on angle, or the 0.64 s constant is TH's and August's. One L-S4 lap of his from
  now would separate the two. Not shown here.

**N2-3 is the strong one, but it has 20 straights.**
- 20 of its 85 sections are straights, where the law asks under 3° and he runs under 3°. They pass trivially.
- On the 65 turning sections alone it is still 4 outside (6%).
- On TH, C's own rule A gave 4 of 17 turning sections outside. So N2-3 is not easier only because of its straights.

## 1. How it was applied (the definitions are C's; what I had to choose, chosen before any angle was read)

- **The code is C's.** `drifttest.js` copies `read_up.js` (7107542eca57f9e8) and `geomrate.js` (68d41ffdd07eab58) where they define the
  law:
  - the stand-in path (position smoothed ±5 frames, resampled by 3D arc length);
  - the frame-to-row mapping (5 m gate, windowed search);
  - his drift, atan(v_lat/|v_long|) in the wheel quad's plane;
  - the road normal, the mean wheel-quad normal of his ground frames per row, ±15 rows;
  - T, k, kg and L_y;
  - **ω = |v·kg + 9.81·L_y/v|** (`geomrate.js` "ws", §4 row 2);
  - rule A (L/R/S at 1/1500 m⁻¹, merge under 100 m, 20 ground frames);
  - his p50 |drift| per section, and the law 0.64 s × ω p50.
- **Three things are parameters,** because `read_up.js` hard-wires TH:
  - the laps (TH's four ids);
  - the row count (9,629);
  - the air source (TH's ballistic rule, kept only on TH's jump rows 5250-5560).
- **The reproduction gate, run first:**
  - With TH's four laps, the 27 Aug stand-in, 9,629 rows and C's air rule, `drifttest.js` gives **rule A: 22 sections, 4 outside (18%),
    18 within 6.3°, ρ 0.88**.
  - That is C's §4 table row "ω from geometry, rule A, 22: 18 within, 4 (18%), ρ 0.88".
  - So the generalised code applies the definitions as C's did.
  - One divergence was found and removed before the gate: I first summed the road normal after TH's air filter; `read_up.js`:156-157 sums
    it before. Corrected to C's order.
- **The choices, made before any angle on N2-3 or L-S4 was read:**
  - **Rows:** round(path length) + 1, which is "about 1 m apart" (§4 row 1). N2-3: 32,314 rows at 1.0000 m. L-S4: 10,561 at 1.0000 m.
  - **The stand-in lap:** N2-3's only lap (d40586c753857b01). For L-S4, the faster of its two (480905fbac85ac8c, 112.359 s). Both
    L-S4 laps' frames are scored, as all four of TH's were.
  - **The air source:**
    - §4 row 1 says "rows where the path is in the air (no road under it)".
    - C's TH rule (−15 m/s² held ≥ 1.0 s) would miss N2-3's flights of 0.65-0.73 s (#2, #5, #8, `p-d706-exam-A` §1). It also needed a
      hand filter on TH.
    - So a frame is in the air when the nearest row (within 15 m) of the track's profile carries `air` 1. That is P's mesh rule (wheels
      clear of the road, or no road within 6 m).
      - N2-3: profile 5848418e241aab4f, 1,472 air rows.
      - L-S4: profile bbe7c148252b4aff, 512 air rows.
    - Each run of air frames cuts its row span out as a jump gap. `geomrate.js` takes one span because TH has one jump; with one jump
      the two are the same.
    - Gaps cut: N2-3 1,463 rows, L-S4 506.
- **Not read:** his 22 Aug and 01 Oct N2-3 passes have one line crossing each, so no timed lap, and are not scored. One N2-3 and one
  L-S4 replay are online autosaves the parser cannot read.
- **Blind:**
  - I had not read his drift angle on N2-3 or L-S4 before these runs. No constant was changed after a run.
  - The one code change after the gate was mechanical: taking the reference lap by sha256, because a file-name pattern failed to match.
    It was made before the L-S4 output existed.

## 2. Per section (rows and lengths are geometry, kept in scratch)

Bold rows are outside ±10°. The section names are rule A's own (A<index><L|R|S>, in lap order from the lap line). They are not P's
names, which exist only on TH.

### N2-3 (85 sections)

| section | ground frames | v p50 km/h | ω p50 °/s | his p50 abs drift ° | law 0.64 s × ω ° | miss ° | |
|---|---|---|---|---|---|---|---|
| A0S | 129 | 591 | 0.8 | 0.4 | 0.5 | -0.1 |  |
| **A1L** | 161 | 449 | 22.2 | 28.0 | 14.2 | **+13.8** | **outside** |
| A2R | 143 | 464 | 36.3 | 27.8 | 23.2 | +4.6 |  |
| A3L | 146 | 405 | 55.5 | 27.5 | 35.6 | -8.0 |  |
| A4R | 235 | 380 | 19.4 | 10.4 | 12.4 | -2.0 |  |
| A5S | 169 | 518 | 1.5 | 1.4 | 0.9 | +0.5 |  |
| A6R | 176 | 374 | 33.2 | 27.2 | 21.2 | +6.0 |  |
| A7L | 176 | 414 | 18.1 | 8.2 | 11.6 | -3.4 |  |
| A8S | 76 | 526 | 2.2 | 1.0 | 1.4 | -0.5 |  |
| A9L | 166 | 332 | 51.7 | 32.0 | 33.1 | -1.0 |  |
| A10R | 153 | 247 | 44.0 | 26.6 | 28.2 | -1.6 |  |
| A11L | 188 | 412 | 37.7 | 15.7 | 24.2 | -8.5 |  |
| A12S | 113 | 548 | 0.8 | 0.4 | 0.5 | -0.2 |  |
| A13S | 93 | 598 | 0.9 | 0.5 | 0.6 | -0.1 |  |
| A14S | 44 | 625 | 4.5 | 2.3 | 2.9 | -0.5 |  |
| A15R | 173 | 564 | 35.5 | 27.6 | 22.7 | +4.8 |  |
| A16L | 285 | 431 | 40.6 | 26.7 | 26.0 | +0.8 |  |
| A17R | 169 | 356 | 56.0 | 28.7 | 35.8 | -7.1 |  |
| A18L | 174 | 432 | 24.8 | 15.6 | 15.8 | -0.3 |  |
| **A19R** | 157 | 426 | 58.0 | 24.7 | 37.1 | **-12.4** | **outside** |
| A20L | 124 | 511 | 19.9 | 11.3 | 12.7 | -1.4 |  |
| A21R | 672 | 394 | 60.2 | 29.0 | 38.5 | -9.5 |  |
| A22L | 82 | 419 | 32.3 | 25.0 | 20.7 | +4.3 |  |
| A23R | 143 | 440 | 39.3 | 25.1 | 25.2 | -0.1 |  |
| A24L | 252 | 469 | 22.0 | 9.4 | 14.1 | -4.7 |  |
| A25S | 78 | 599 | 2.5 | 1.4 | 1.6 | -0.2 |  |
| A26R | 145 | 520 | 36.6 | 23.6 | 23.5 | +0.1 |  |
| A27L | 354 | 545 | 35.8 | 21.3 | 22.9 | -1.6 |  |
| A28R | 199 | 464 | 23.4 | 11.8 | 15.0 | -3.2 |  |
| A29L | 198 | 328 | 31.3 | 13.5 | 20.0 | -6.6 |  |
| A30S | 167 | 475 | 2.6 | 1.1 | 1.7 | -0.6 |  |
| A31R | 182 | 566 | 37.1 | 18.7 | 23.8 | -5.1 |  |
| A32L | 150 | 364 | 18.8 | 12.9 | 12.1 | +0.8 |  |
| A33R | 642 | 469 | 19.9 | 9.7 | 12.7 | -3.0 |  |
| A34S | 66 | 536 | 2.1 | 1.3 | 1.4 | -0.1 |  |
| A35S | 95 | 590 | 2.8 | 1.4 | 1.8 | -0.4 |  |
| A36L | 240 | 565 | 28.9 | 17.7 | 18.5 | -0.8 |  |
| A37R | 182 | 308 | 43.3 | 20.1 | 27.7 | -7.6 |  |
| A38L | 111 | 413 | 22.8 | 8.9 | 14.6 | -5.7 |  |
| A39R | 367 | 532 | 14.5 | 7.0 | 9.3 | -2.3 |  |
| A40L | 115 | 417 | 25.3 | 18.8 | 16.2 | +2.6 |  |
| A41R | 133 | 455 | 17.5 | 13.4 | 11.2 | +2.2 |  |
| A42L | 102 | 545 | 15.3 | 9.0 | 9.8 | -0.8 |  |
| A43S | 58 | 603 | 3.1 | 1.5 | 2.0 | -0.5 |  |
| A44L | 322 | 587 | 26.2 | 19.4 | 16.8 | +2.6 |  |
| A45R | 187 | 432 | 31.7 | 11.6 | 20.3 | -8.6 |  |
| A46L | 224 | 501 | 27.4 | 12.8 | 17.6 | -4.8 |  |
| A47S | 103 | 458 | 3.0 | 1.5 | 1.9 | -0.4 |  |
| A48R | 134 | 326 | 43.8 | 27.7 | 28.0 | -0.3 |  |
| A49L | 569 | 415 | 23.9 | 10.7 | 15.3 | -4.6 |  |
| A50R | 177 | 436 | 28.8 | 13.6 | 18.4 | -4.8 |  |
| A51S | 134 | 587 | 0.8 | 0.4 | 0.5 | -0.1 |  |
| A52L | 265 | 588 | 28.6 | 14.9 | 18.3 | -3.3 |  |
| A53S | 102 | 607 | 4.0 | 2.0 | 2.5 | -0.5 |  |
| A54R | 229 | 391 | 46.4 | 23.4 | 29.7 | -6.3 |  |
| A55L | 135 | 455 | 20.9 | 19.2 | 13.4 | +5.8 |  |
| A56R | 498 | 323 | 32.9 | 25.8 | 21.1 | +4.7 |  |
| A57S | 109 | 453 | 3.0 | 1.5 | 1.9 | -0.4 |  |
| A58R | 127 | 376 | 42.0 | 30.2 | 26.9 | +3.3 |  |
| A59S | 154 | 470 | 1.8 | 0.6 | 1.1 | -0.5 |  |
| A60R | 145 | 352 | 34.5 | 27.5 | 22.1 | +5.4 |  |
| A61S | 163 | 474 | 1.3 | 0.5 | 0.8 | -0.3 |  |
| A62S | 53 | 459 | 1.1 | 1.8 | 0.7 | +1.1 |  |
| A63L | 418 | 502 | 19.8 | 9.0 | 12.7 | -3.7 |  |
| A64R | 269 | 354 | 26.5 | 10.1 | 16.9 | -6.8 |  |
| A65L | 177 | 323 | 40.2 | 18.9 | 25.7 | -6.8 |  |
| A66R | 312 | 468 | 19.7 | 8.7 | 12.6 | -3.8 |  |
| A67L | 447 | 417 | 18.1 | 6.7 | 11.6 | -4.9 |  |
| A68R | 165 | 468 | 9.3 | 4.1 | 6.0 | -1.8 |  |
| A69S | 164 | 604 | 1.0 | 0.6 | 0.7 | -0.1 |  |
| A70L | 89 | 484 | 9.5 | 5.3 | 6.1 | -0.8 |  |
| A71R | 245 | 373 | 12.7 | 5.4 | 8.1 | -2.7 |  |
| A72L | 161 | 375 | 37.4 | 23.5 | 23.9 | -0.4 |  |
| A73R | 61 | 439 | 12.5 | 5.0 | 8.0 | -3.0 |  |
| A74L | 539 | 408 | 25.0 | 12.5 | 16.0 | -3.5 |  |
| A75R | 264 | 322 | 28.9 | 12.4 | 18.5 | -6.1 |  |
| A76R | 93 | 280 | 41.7 | 28.2 | 26.7 | +1.5 |  |
| A77L | 125 | 247 | 39.7 | 26.2 | 25.4 | +0.8 |  |
| A78R | 456 | 278 | 37.4 | 25.1 | 23.9 | +1.2 |  |
| A79L | 543 | 245 | 50.3 | 27.7 | 32.2 | -4.5 |  |
| **A80R** | 157 | 253 | 43.4 | 15.8 | 27.8 | **-12.0** | **outside** |
| A81L | 140 | 210 | 49.3 | 37.5 | 31.6 | +6.0 |  |
| **A82R** | 155 | 160 | 57.3 | 56.0 | 36.7 | **+19.3** | **outside** |
| A83L | 205 | 314 | 29.7 | 15.4 | 19.0 | -3.6 |  |
| A84S | 151 | 483 | 0.6 | 0.3 | 0.4 | -0.1 |  |

### L-S4 (20 sections, two laps pooled)

| section | ground frames | v p50 km/h | ω p50 °/s | his p50 abs drift ° | law 0.64 s × ω ° | miss ° | |
|---|---|---|---|---|---|---|---|
| A0L | 155 | 309 | 36.9 | 14.8 | 23.6 | -8.8 |  |
| **A1R** | 292 | 417 | 41.1 | 13.4 | 26.3 | **-12.9** | **outside** |
| A2R | 280 | 344 | 29.6 | 12.5 | 18.9 | -6.4 |  |
| A3L | 394 | 328 | 16.9 | 3.4 | 10.8 | -7.4 |  |
| A4S | 62 | 439 | 6.3 | 1.9 | 4.1 | -2.2 |  |
| A5L | 167 | 397 | 17.5 | 6.7 | 11.2 | -4.5 |  |
| A6R | 236 | 210 | 27.3 | 9.3 | 17.5 | -8.1 |  |
| **A7R** | 227 | 320 | 40.4 | 10.8 | 25.8 | **-15.0** | **outside** |
| A8L | 256 | 344 | 39.7 | 17.2 | 25.4 | -8.3 |  |
| **A9R** | 161 | 172 | 37.8 | 42.7 | 24.2 | **+18.5** | **outside** |
| A10L | 1218 | 413 | 44.4 | 21.8 | 28.4 | -6.6 |  |
| A11R | 89 | 314 | 25.4 | 18.3 | 16.2 | +2.1 |  |
| A12L | 329 | 368 | 39.9 | 15.7 | 25.5 | -9.8 |  |
| A13R | 685 | 275 | 45.4 | 19.9 | 29.0 | -9.1 |  |
| A14R | 193 | 216 | 34.4 | 19.5 | 22.0 | -2.5 |  |
| A15L | 453 | 309 | 30.4 | 11.1 | 19.5 | -8.3 |  |
| A16R | 160 | 218 | 40.2 | 23.8 | 25.7 | -1.9 |  |
| A17L | 1491 | 370 | 28.9 | 14.8 | 18.5 | -3.7 |  |
| A18L | 135 | 245 | 29.7 | 21.3 | 19.0 | +2.3 |  |
| A19R | 103 | 368 | 4.0 | 1.2 | 2.6 | -1.4 |  |

## 3. Falsifier, unwelcome outcome, bias, corrections

- **This test is the falsifier C registered,** and it did not fire.
- **My own, registered now for the next test:** the law is wrong as a car0e target if one current lap of his on L-S4 puts 6 or more of
  L-S4's 20 rule-A sections outside ±10°. That count fires C's 1/4 there, and L-S4 is the track it is closest on.
- **The unwelcome outcome, named:** "the law passes on N2-3 because N2-3's corners are TH-like, and on L-S4 it sits 6.5° high, one more
  section from firing; as a drift target it would hold car0e at more angle than he runs on a technical track." §0's L-S4 row is that
  outcome in part. It did not fire, but it is not clean.
- **Bias:**
  - I wrote N2-3's exam an hour ago, and I would like N2-3 to be a good test track.
  - I have no stake in C's law either way.
  - The air-source choice was mine, and it is the one place this test departs from C's TH code. It was made before any angle was read,
    and §1 gives why.
- **Corrections, mine, this order:**
  - the road-normal sum order (§1), fixed before the TH gate;
  - a summary script's field split was wrong on its first run (it printed medians of 300-400°); redone in node;
  - the ref-by-name pattern failed to match; the ref is now taken by sha256.

## 4. Files (scratch `C:\consonance-scratch\a-d706\drift\`, local; sha256, first 16)

| file | sha256 |
|---|---|
| drifttest.js | 67efdb42f16e3aa2 |
| laps.js (lap crossings per replay, no angles) | 4c312889dbd4b642 |
| th_repro.out / n23.out / ls4.out | fdf988694b06d61a / 32f6abe3bbca231b / 8fc1a69ef1432067 |

The `.out` files carry section rows (geometry). They stay in scratch. The tables above are those files without the rows and metres.

SOURCES: handback/p-d706-drift-C_2026-12-07.md §4 (6eb8ef7ac); C's read_up.js and geomrate.js (c-d706/drift); handback/p-d706-exam-A_2026-12-07.md §1;
the N2-3 and L-S4 profiles on D; his replays on D (read in place)
