# L292: the NEXT line, his lift-only corners, the geodesic share by row, and the AI on the banks (pane P, machine L, 2026-12-04)

Packet: `exo_memory/loop/packet_t180_ai_driver_ls2_on_L_2026-12-04.md`. This answers the chair's four-item message of 04:25 (10:25:57Z),
which replaces the queued 04:24. Tier: check it.
- Offline reading only; no AC. Labels only. Nothing written under d693-transfer.
- **The run-6 record** was read only: `C:\consonance-scratch\e-ls2\runs\ls2-run6\rec\`.
- **His 27 Aug replay** was read from its sha-equal copy, `p-l292\rep\his_270826-042552.acreplay` (282fab7a…).
- **The profile** is my capped ten-column file, `ls2_landing1_capped_his_bank_L.csv` (1fa2b267…).
- Scripts live in `C:\consonance-scratch\p-l292\` (`geo\`, `run6\`, `l2\`).

## 1. The NEXT line

**Amended** in `handback/p-l292-shifts-P_2026-12-04.md`.
- It now reads that the gear is chosen by the apex floor, and that the landing under the limiter is a **guard on each downshift, never its
  trigger** (his 04:19 catch).
- **Where "rpm-gated" stood:** checked in all three commits of that file (ab1d4e65a, 2349939a7, bed95e9de), it was never in the hand-back's
  NEXT line. It is in the **subject of commit 2349939a7**: *"…the landing rpm of each downshift, by gear, for B's rpm gate"*.
  - That commit is not pushed, but I have not rewritten it.
  - This line stands as the correction: the rpm gate in that subject is withdrawn, as the hand-back's "Withdrawn" section says.

## 2. His lift-only corners: speed dips with no brake and no shift

**27 Aug: six.** These come from the shift hand-back's "corners with no downshift", using its rule:
- a dip of at least 15 km/h within 3 s;
- the brake never over 0.1;
- one gear held, no shift;
- the gas going to 0.

The brake-only corner (rows 6552→6670) is left out here.

| rows, top → least | gear held | km/h, before → at the least | least: share of the gear's shift point | rpm at the least |
|---|---|---|---|---|
| 370 → 397 | 3 | 379 → 357 | 0.87 | ≈ 7,600 (inferred) |
| 3580 → 3621 | 2 | 288 → 254 | 0.77 | ≈ 6,750 (inferred) |
| 6832 → 6949 | 4 | 413 → 383 | 0.82 | ≈ 7,200 (inferred) |
| 7634 → 7706 | 2 | 286 → 263 | 0.80 | ≈ 7,000 (inferred) |
| 8785 → 8852 | 4 | 403 → 362 | 0.77 | ≈ 6,750 (inferred) |
| 8943 → 9004 | 4 | 417 → 396 | 0.84 | ≈ 7,350 (inferred) |

**The 27 Aug rpm is not recorded.**
- The column is the share × his run-6 shift rpm (median about 8,750).
- His gearing differs between the days, so his run-6 rpm per km/h cannot be carried over:
  - in run 6, gear 3 turns 25.3 rpm per km/h;
  - at that ratio, 357 km/h would be about 9,000 rpm, past where he shifts. On 27 Aug he holds gear 3 to 402-412 km/h.

**Run 6 (car 0, his S lines at about 10 Hz), measured.** The same rule, `l2\lift6.js`:

| rows, top → least | t (s) | gear held | km/h, before → at the least | rpm, before → at the least |
|---|---|---|---|---|
| 457 → 500 | 113.3 | 3 | 312 → 288 | 7,757 → **7,443** |
| 3506 → 3539 | 154.4 | 2 | 230 → 210 | 7,502 → **6,480** |
| 2168 → (off the line) | 136.6 | 1 | 218 → 191 | 8,871 → 7,855 |
| 3628 → (off the line) | 156.5 | 2 | 212 → 187 | 6,289 → 5,647 (brake 0.03) |

- The first two sit just after the 27 Aug corners at 370 and 3580 and match them in kind: the same gear, a lift of 20-25 km/h.
- In the last two, his least point is more than 5 m from the profile's line. Only 637 of his 1,912 run-6 lines are within 5 m of it; he
  was driving alongside the AI, not a hot lap.
- Fifteen other dips in run 6 fail the rule: each has a brake over 0.1, a shift, or both.

## 3. The geodesic share per row, on L-S2

**The file is `C:\consonance-scratch\p-l292\geo\ls2_geodesic_by_row_L.csv`.**
- **sha256 5a88112b7e82c34c154e6e2ba6c7d793c2784db2c61577ec2fd6b9724d0f9568**
- It has 9,629 rows, one per profile row (row = the profile's row index, as p205 reads it), and 14 columns.

**Columns:**
- `row`, `s_m`, `air`;
- `n_frames` (his replay frames that fell on the row; 0 marks a row filled by interpolation);
- `speed_kmh`;
- `kappa_per_m`, `kappa_n_per_m`, `kappa_g_per_m` and `kappa_g_signed_per_m` (+ toward N × T);
- `geodesic_share` (κ_g / |κ|, empty where |κ| < 1/3000 m⁻¹, the tool's own floor; a straight has none);
- `kappa_g_v2_g` and `kappa_n_v2_g` (in g);
- `load_g`;
- **`tyre_across_g_signed`**.

**κ_g is not quite "the part the tyres must make."** Per research §6, κ_g·v² is what the tyres **and** gravity supply together.
- So I added `tyre_across_g_signed`: v²·κ_g (signed) minus gravity's in-surface part across the path, in g. That is the tyres' part alone.
- On the heavy banks it runs 0.7-0.9 g under |κ_g·v²|. That is gravity's pull down the bank, toward the centre.

**How it is made:**
- The maths is `geodesic.cjs` `frames()`, line for line, with the frame kept.
- **Checked:** on every frame the tool keeps (6,576), mine gives the tool's own [load, share, |κ|, speed] exactly: 0 values differ. The
  script stops if they ever do.
- The road normal N is the plane of his four wheel contacts.
- His lap's 5,950 frames go to the nearest row: 0 frames are over 5 m from one. The frame index in `extractCar` is the lap file's + 2;
  checked, positions and normals agree.
- **Rows:**
  - 5,852 rows are measured; he covers about 2 m per frame at speed;
  - 3,596 are interpolated within a ground stretch;
  - 181 are empty: air rows, and rows next to air;
  - 8,800 rows carry a share.

**The tool's version:** the packet names `geodesic.cjs` sha256 5d70f98c… "at that run". That copy was never committed.
- The t180 repo's only committed copy is at `77cdb5e`. It hashes **7be4f89027e5c269**, and I used it, copied to `geo\geodesic.cjs`.
- I could not compare it with the 5d70f98c copy. The difference may be the speed (M2b) section that the committed file carries.

**On the heavy banks** (medians over measured rows; `geo\geosum.js`):

| rows | his km/h | geodesic share | κ_g·v² (g) | tyres' part (g) | κ_n·v² (g) | load (g) |
|---|---|---|---|---|---|---|
| 405-1561 | 501 | 0.57 | 11.08 | 10.23 | 15.64 | 16.16 |
| 1789-1970 | 418 | 0.71 | 7.29 | 6.43 | 9.15 | 9.68 |
| 2269-2323 | 290 | 0.89 | 8.80 | 8.02 | 4.26 | 4.92 |
| 2859-3041 | 347 | 0.73 | 11.47 | 10.67 | 10.80 | 11.34 |
| 3471-3535 | 242 | 0.86 | 7.18 | 6.36 | 4.61 | 5.17 |
| 3762-3876 | 327 | 0.75 | 10.63 | 9.84 | 9.95 | 10.59 |
| 4537-4682 | 446 | 0.68 | 12.02 | 11.29 | 13.24 | 13.94 |
| 4973-5089 | 254 | 0.85 | 7.45 | 6.65 | 3.91 | 4.42 |
| whole lap | 385 | 0.75 | 6.01 | – | 4.79 | 5.58 |

- **Inferred:** the faster the bank is taken, the more of the turn the bank carries. The share falls to 0.57 at 501 km/h and stands at
  0.85-0.89 at 250-290.
- This is a reading of eight corners, not M2's scored test.

## 4. The AI on the heavy banks, run 6

**THE ANSWER: it cuts inside.**
- On 7 of the 8 heavy banks, car 1 rides **0.14-0.63 m inside his line** (per-corner medians). On the eighth (2269-2323) it is on the
  line, at 0.09 m outside.
- It steers toward the turn on all eight. The **line pull is the suspect, and B's item 5 covers it.**
- **It is a steady bias, not a cut to a flat-track apex.**
  - Across each corner's thirds the offset does not peak in the middle. For example, 405-1561 reads 0.30 / 0.28 / 0.26 m.
  - On flat rows (|bank| < 5°) the same car's bias is 0.01 m.
  - So the inside offset is a property of the banked corners.

**Which corners:** heavy means |bank_deg| at least 45 and under 120 (not inverted), for at least 50 rows, within rows 51-5322. Car 1 drove
rows 51-5322 cleanly; after the landing both passes were reset.

| rows | bank | AI frames | **AI inside his line, m: median [p10, p90]** | by thirds | AI steer toward the turn (−1..1) | AI km/h | him (car 0) inside his 27 Aug line, m |
|---|---|---|---|---|---|---|---|
| 405-1561 | 45-62° | 6,955 | **0.28** [0.18, 0.38] | 0.30 / 0.28 / 0.26 | 0.04 [0.02, 0.07] | 258 | 1.30 (152 lines) |
| 1789-1970 | 45-60° | 1,083 | **0.14** [−0.03, 0.48] | 0.11 / 0.02 / 0.41 | 0.06 [0.02, 0.09] | 263 | 3.60 (22) |
| 2269-2323 | 45-54° | 452 | **−0.09** [−0.35, 0.11] | 0.06 / −0.24 / −0.08 | 0.13 [0.04, 0.25] | 177 | 2.31 (8) |
| 2859-3041 | 45-56° | 1,140 | **0.63** [0.34, 0.81] | 0.60 / 0.77 / 0.51 | 0.09 [0.06, 0.11] | 211 | 0.83 (24) |
| 3471-3535 | 45-56° | 454 | **0.20** [0.08, 0.33] | 0.12 / 0.22 / 0.27 | 0.15 [0.11, 0.20] | 206 | 1.06 (10) |
| 3762-3876 | 45-62° | 825 | **0.39** [0.20, 0.74] | 0.70 / 0.31 / 0.28 | 0.09 [0.07, 0.12] | 205 | 0.81 (19) |
| 4537-4682 | 45-50° | 766 | **0.40** [0.21, 0.58] | 0.31 / 0.43 / 0.39 | 0.06 [0.04, 0.08] | 268 | 2.84 (20) |
| 4973-5089 | 45-62° | 817 | **0.23** [−0.02, 0.52] | 0.07 / 0.42 / 0.20 | 0.12 [0.05, 0.17] | 204 | 0.57 (19) |

**The table's terms:**
- **Inside** is measured across the road surface, toward the turn's centre.
- **Steer** is the record's input. The command (p203) equals it within 0.03.
- **His own steer channel** reads in different units (medians of 6-78), so I do not set it beside the AI's.

**He sits inside his own 27 Aug line in run 6 too,** by more (0.57-3.60 m).
- He was driving alongside the AI, at 204-288 km/h against his 27 Aug 242-501, and leaving the line often (§2).
- So his run-6 line is not a control for the AI's. I give it only so nobody reads the AI's cut as unusual for a slower lap.

**What it is not:**
- **Not gravity sliding a slow car down the bank.** Each corner's neutral speed, √(g R tan bank), is 97-147 km/h. The AI runs 177-268,
  1.6-2.5 times that, so its tyres are still pulling it inward.
- **Only partly the aim geometry (inferred).**
  - The driver aims at the mean of two points on his line, 30 and 45 rows ahead × clamp(km/h ÷ 400, 0.5, 1.5)
    (`script_opponent.lua` `:377`, `profileSteer`).
  - Pure pursuit settles on the circle its aim point traces, and the mean of two points on an arc lies inside it by R(1 − cos(Δθ/2)).
    That is **0.09-0.15 m** on these corners (`run6\chord.js`).
  - The rest, up to about 0.5 m, is not explained by the geometry alone. The PID and the line term (`lineTerm`, `kP` = clamp(|displacement|
    / 2, 1, 4)) are where B would look; I did not model them.

**How it was read, and two wrong readings caught before this was written:**
- **The bank's lean and the turn's direction are from his replay** (`run6\bankdir.js`):
  - on 1,188 of 1,189 banked frames his path curvature points the way my turn sign says;
  - his road normal (the plane of his four wheels) leans toward the centre, tilted 45.9-57.7°, which matches the profile's |bank|.
  - So these are properly banked corners, low on the inside.
- **The offset is in the road's own frame at the nearest row** (`run6\banked3.js`). Across is d · (lh cos b + up sin b); normal is along
  T × side.
- **Its check against the driver's own channel:** 206 (the driver's `(car.position − linePoint) · cross(car.up, trackLook)`) against
  my "across" on the 12,492 banked frames: slope −0.895, corr −0.991. On flat rows: slope −1.005, corr −0.998, the same sign.
- **First wrong reading:** `banked.js` measured the offset in plan, horizontally, and said the AI was 0.25-0.54 m **outside**.
- **Second wrong reading:** `banked2.js` chose the bank's sign as the one that left the smaller offset along the road normal, and said
  0.52-1.11 m **outside**.
- **Both were wrong for one reason:** on the banks both cars sit 0.4-1.0 m off his row points along the road normal (the AI 0.58-0.98, him
  0.44-0.93); on the flat both are about 0 (the AI −0.13, him 0.00).
  - A horizontal reading, or a frame fitted to remove that offset, turns it into a sideways one.
  - The replay's own normal fixed the frame, and the driver's 206 agrees with the result.
  - **Why both cars sit low on the banks I do not know.** It is the same for both, so it is not the line.

## 5. Checked, and inferred

- **Checked** (each by a command in §6):
  - the NEXT-line search in the three commits;
  - the 27 Aug lift-only rows, speeds, gears and shares (`band.js`, as committed in bed95e9de);
  - run 6's lift-only corners and their rpm;
  - the geodesic file against the tool, frame for frame, and its sha256;
  - the medians on the banks;
  - the bank's lean and the turn's sign from his replay;
  - the AI's offset, steer and the 206 agreement;
  - the neutral speeds;
  - the aim distances in the script.
- **Inferred:**
  - the 27 Aug rpm at each lift's least point (share × 8,750);
  - that the faster bank carries more of the turn (eight corners);
  - the 0.09-0.15 m pursuit chord;
  - that the rest of the AI's cut lies in the PID and the line term;
  - that the tool copy's difference from 5d70f98c is the M2b section.

## 6. Commands

- `cd C:\consonance-scratch\p-l292\geo && node georow.js ../rep/his_270826-042552.acreplay ../lap_270826-042552.json ../cap/ls2_landing1_capped_his_bank_L.csv ls2_geodesic_by_row_L.csv`
  (prints the tool check), then `node geosum.js ls2_geodesic_by_row_L.csv`.
- `cd ..\run6`, then:
  - `node bankdir.js ../rep/his_270826-042552.acreplay ../lap_270826-042552.json ../cap/ls2_landing1_capped_his_bank_L.csv`;
  - `node banked3.js C:/consonance-scratch/e-ls2/runs/ls2-run6/rec ../cap/ls2_landing1_capped_his_bank_L.csv`;
  - `node chord.js`.
- `cd ..\l2 && node lift6.js C:/consonance-scratch/e-ls2/runs/ls2-run6/rec ../cap/ls2_landing1_capped_his_bank_L.csv`.

Scripts (sha256, first 16):
- `geo\`: `geodesic.cjs` 7be4f89027e5c269 (= t180 `77cdb5e:tools/geodesic.cjs`), `georow.js` 1716984210374600, `geosum.js` fda4ccf18163b312.
- `run6\`: `bankdir.js` fe48a603e7b76eae, `banked3.js` d62565717b78000f, `chord.js` a937dffdd0eae6d4.
- `l2\`: `lift6.js` e1892fb2a128fc84.
- Kept as the wrong readings' trace (`run6\`): `banked.js` 2a761049db907881, `banked2.js` 20234656009e3d95, `sign206.js` 90fd9c29ca8fbcbb.

NEXT: librarian reads this when the ring lands; the chair hands B §4 (the AI cuts inside on the banks, the line pull suspect for item 5) and §3's file
