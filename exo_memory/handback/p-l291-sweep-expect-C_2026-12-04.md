# L291 the stabilizer sweep at #1 (−1, 0, +1): my sim's expectations, committed before it runs (pane C, machine L, 2026-12-04)

The order: the chair's message of 09:10:06Z, "Ruled 03:1x", in `exo_memory/loop/packet_t180_ai_driver_n23_on_L_2026-12-04.md`, read with
"Collated 03:1x" and A's `p-l291-run3-score-A`.
- TIER: prove it. BASE: room main 3ab02b9f9.
- Offline only; every run gated on no `acs`. Labels only.
- **No track geometry here.** The face's position and height are in scratch only (`C:\consonance-scratch\c-l291\sweep\face3.out`). This
  file gives only the car's margins over that edge, which the order asks for ("by how much").

## 0. The answer

1. **By my sim, none of −1, 0 and +1 clears #1's far face.** +1 comes closest and is still short. Central case:

   | N | margin over the face's top, run 3's six lips | clear |
   |---|---|---|
   | −1 | −1.2 to −2.1 m | 0 of 6 |
   | 0 | −0.7 to −1.6 m | 0 of 6 |
   | +1 | −0.3 to −1.2 m | 0 of 6 |
   | +2 | −0.7 to +0.2 m | 2 of 6 |
   | +3 | −0.2 to +0.7 m | 5 of 6 |
   | +4 | +0.4 to +1.3 m | 6 of 6 |

   - The sensitivities move this by about one step at most (§2).
   - If run 2's wing sat at −6/−7 (J1b's reading on run 3), clearing needs more steps, not fewer (§2.3).
2. **The value that clears #1 but breaks the band is +3, or +4 for all six passes. Both lie beyond the sweep.** Share in his band to
   0.4 s before contact, all three jumps:

   | N | in band | note |
   |---|---|---|
   | −2 | 97.6% | |
   | −1 | 97.8% | |
   | 0 | 94.7% | |
   | +1 | 90.1% | |
   | +2 | 82.8% | #5 and #6 already under 80% |
   | +3 | 73.1% | |
   | +4 | 62.5% | |

   - H1's bar is four passes in five, 80%.
   - Every loss is under the band's floor: the nose rides over the path, and the AI has no nose-up lever.
   - **At +3 the band breaks at #1 itself:** the sim's floor there is −1.3 to −1.9°.
3. **A correction to the collation's premise, which this sweep rests on.**
   - "Collated 03:1x", from A §1, reads *"the face's top 0.3 m under the car's centre"* and *"somewhat under a metre more"*. Neither holds.
   - That 0.3 m is the nearest point of a face tilted 6.3° off vertical, 2.5-3.5 m ahead of the centre. It is not the top.
     - checked, in A's read-only track copy (with A's kn5 reader): the face's top along the car's line (±1 m) is **1.3 to 2.2 m above
       run 3's noses** when they reached it (`face3.out`, `face4.out`).
     - A tilt of 6.3° over 2.5-3.5 m is 0.27-0.38 m: A's own range.
   - inferred: the sweep's "1-3 steps up" was sized on the misread edge. By the sim, clearing needs 5-6 steps above −2 (+3 for five
     passes of six, +4 for all).
   - **The ruling is the chair's.** I name it now so the three launches are not read as a surprise.

## 1. Method (scratch, `C:\consonance-scratch\c-l291\sweep\`)

**The face** (`face3.js` 612a03553f2f4a69, `face3.out`; scratch only, holds geometry):
- Taken from A's track copy (`a-n23\copy`, read only), through A's `kn5.cjs`, required unchanged.
- The physics surface is profiled along run 3 pass 1's lip heading, keeping the highest point per 0.25 m within ±1 m across it.
- The far side is a near-vertical ROAD face with a deck behind it, falling gently.
- Run 3's cars were 0.08-0.52 m off that line at the hits, with roll under 3° (`lat.out`).

**The margin** (`face4.js` b404010f57249dd4, `face4.out`):
- The nose point is the centre plus d·(cos, sin) of the body's pitch, d = 3 m, less b = 0.3 m for the nose's underside.
- Margin = that height less the face's top, at the moment the nose reaches the face.
- The sim (score3's pinned copy, the hold as built) is flown from each run-3 lip, from every start frame in 0.02-0.04 s, averaged.
- Its own miss at −2 on each pass (+0.27 to +0.41 m) is taken off pass by pass, so at −2 the margins are the record's.
  - checked: run 3's record margins are −1.6 to −2.5 m.
  - All six hit.

**The band** (`band3.js` a040ede257bb52fd, `band3.out`):
- hold/nsweep.js's grid and lips (run 1's own #3/#5/#6 lips and his three), broken out by jump. 162 cases per lip.

**#1's swing** (`j1band.js` e3131420d623e851, `j1band.out`):
- The sim from run 3's lips, peak and floor over 0.02-0.6 s.
- Run 3's J1b offsets (+0.17 to +0.40) are carried as the record's excess over the sim.

## 2. The expectations, and what would make each fail

### 2.1 X1: #1's face, in the sweep (scored by A's height.js and clearance)

*"At −1, 0 and +1, car 1 does not clear #1's far face. The margin runs about −1.6, −1.15 and −0.7 m (the means over run 3's lips), with
+1 the nearest."*
- **What fails it:**
  - any clear at −1 or 0;
  - two or more clears at +1.
  - One clear at +1 is inside the sensitivity, as nose point b = 0 gives +0.02 m on the best lip.
- **Sensitivities** (`face4.out`): the best +1 margin moves between −0.58 and +0.02 m.
  - the nose's underside b 0 / 0.3 / 0.6 m: best +1 margin +0.02 / −0.28 / −0.58;
  - the nose distance d 2.5 / 3.0 / 3.5 m: −0.26 / −0.28 / −0.26;
  - the lip pitch rate eased 1.8°/s per step above −2 (toward run 1's gentler lips): −0.03.

  Under every one, −1 and 0 stay short by 0.4 m or more.
- **The unwelcome outcome, in the words that would make it true:** *"car 1 clears #1's far face at −1 or 0."* Then my face height or
  the sim's height gain is wrong, and the collation's "under a metre" stood.

### 2.2 X2: the rise per step (the sweep can read it)

*"The car's centre at row 3,770 rises from run 3's by about 0.45 m per step (0.35-0.6)."*
- checked: the sim's centre at row 3,770 rises 0.43, 0.45 and 0.48 m per step from −2 to +1, the mean over run 3's lips
  (`face_d0.out`, scratch). Row 3,770 sits 122.5-123.4 m out on run 3, where the sim is read. Its nose point at the face rises
  0.43-0.48 m per step (`face4.out`).
- **What fails it:** a rise under 0.35 or over 0.6 m per step, by A's height.js, averaged over each value's passes.
- **What it also says:** run 2's wing (§2.3). About 0.45 sides with the logged −5. About 0.25-0.3 sides with −6/−7 (J1b's reading).

### 2.3 Run 2's wing and the gain per step

At a fixed point near the face, the sim misses run 3 (−2) by −0.77 m. It misses run 2 by:

| run 2 flown at | sim's miss |
|---|---|
| −5 (logged) | −0.9 m: consistent with run 3's |
| −6 | −1.45 m |
| −7 | −2.0 m |

checked: `face_d3.out`, scratch.
- inferred: if run 2 flew −6/−7, the real rise per step is about 0.5-0.65 of the sim's. Then clearing #1 needs about +5 to +7, where the
  band share is under 60%.
- The two readings disagree:
  - run 3's J1b swing says run 2 flew −6/−7;
  - this height says −5.
- The sweep's rise per step (X2) decides it.

### 2.4 X3: #1's swing in the sweep (scored by score3.js e785328b1a5ea1bb unchanged, with N = the value flown)

*"At each of −1, 0 and +1, J1b reads 'the sim's own swing (0)'. The peak runs about 0.2-0.4° over the sim's: about 4.4-5.8° at −1,
4.1-5.5° at 0, and 3.9-5.3° at +1, from run-3-like lips. Alpha's floor at #1 stays above −1.6 through +2."*
- The sim's peaks over run 3's lips: −1 4.21-5.39, 0 3.93-5.10, +1 3.70-4.85.
- The sim's floors: −1 1.10-1.45, 0 0.62-1.07, +1 −0.18 to +0.35, +2 −1.02 to −0.46, +3 −1.94 to −1.34.
- **What fails it:** J1b reading "+1 HOLDS" or "neither" at any value, or a floor under −1.6 at #1 at −1, 0 or +1.

### 2.5 X4: the band at #3, #5 and #6 (not reached by the capped sweep; for a full run at the value chosen)

checked: `band3.out`. In band from the lip to 0.4 s before contact (H1's window) / the whole flight (H2's), and the nominal air time
at his lips (H3; his 1.64 / 0.65 / 1.57 s):

| N | trim | #3 | #5 | #6 | all, H1 window | all, whole | air #3 / #5 / #6 |
|---|---|---|---|---|---|---|---|
| −2 | −1.09 | 98.8% | 93.5% | 100.0% | 97.6% | 92.1% | 1.81 / 0.79 / 1.71 |
| **−1** | −1.85 | 99.4% | 95.1% | 98.1% | **97.8%** | 88.2% | 1.86 / 0.80 / 1.73 |
| **0** | −2.61 | 98.1% | 91.0% | 93.2% | **94.7%** | 82.5% | 1.90 / 0.82 / 1.76 |
| **+1** | −3.37 | 95.5% | 85.5% | 86.7% | **90.1%** | 75.6% | 1.97 / 0.85 / 1.78 |
| +2 | −4.13 | 89.9% | 78.1% | 76.9% | 82.8% | 66.8% | 2.17 / 0.89 / 1.84 |
| +3 | −4.89 | 85.2% | 66.7% | 61.4% | 73.1% | 59.7% | 2.42 / 0.95 / 1.92 |
| +4 | −5.65 | 75.9% | 57.1% | 47.8% | 62.5% | 50.6% | 2.72 / 1.02 / 2.02 |

- Every miss from +1 up is under the floor. Out under the floor / over the top: +1 112 / 0; +3 305 / 0.
- **H3 at +1 fails on #3** (1.97, +0.33 over his). From +2 it fails on #3 and #6.
- **What fails X4:**
  - H1, as registered, failing at a value where this table gives 90% or more;
  - or holding at a value where it gives under 75%.
  - The second says the jet holds the nose down better than the plant fit (kT −450).
- **inferred, and the shares' standing:** these are the sim's, on the plant fitted to run 1, perturbed. They are not out-of-sample.

### 2.6 Degenerating, named for this step

7. A value is chosen for #1 and the band is then rescued by a change named after the run: an aim, a gain, or a per-jump constant.
8. X1 fails, at −1 or 0, and the face height is re-read to fit.

## 3. My bias

- I built the hold. This sim says the swept values do not clear, and that the value that does clear costs the band my hold was built
  for. I would rather it were otherwise in both directions.
- The face height is my reading of A's copy with A's reader. A, or B, re-reading it is cleaner than my word.
- If I am wrong about the top, the sweep shows it at once (X1).

## 4. Corrections and checks made while writing

- **`face.js` first took the touch level as the mean height of run 3's six hits** at a fixed distance. Its "record margins" came out
  +0.46 to −0.47 for six passes that all hit, which is impossible.
  - The hits are at different heights on a near-vertical face.
  - Replaced by the face's top from the track copy (`face3.js`) and the nose's crossing (`face4.js`).
- **`face.js` first flew run 1 with the hold.** Run 1's car had none. Fixed: no hold for run 1. Its sim then sits 0.2-0.5 m over run 1's
  record, as before.
- **The collation's "0.3 m under the centre is the top"** is A's reading carried into "Collated 03:1x". §0.3 is my correction. Neither
  A's hand-back nor the packet is edited.

## 5. Files

- **Committed beside this file:** `band3.js`, `band3.out`, `j1band.js`, `j1band.out`, `face4.out` (margins only), `lat.out`.
- **Scratch only, because they hold track geometry:** `face.js` f17eb2cb54c19ab2, `face2.js` 65fc3c7d346fb564, `face3.js`
  612a03553f2f4a69, `face4.js` b404010f57249dd4, and their `.out` files except `face4.out`.

NEXT: E runs the sweep when B's three pinned copies and this file are both in; A scores it with height.js and score3.js e785328b1a5ea1bb
at each N, then C reads X1-X4 against it
