# L293: F1's last-turn exit in f1split95p, and his corner slip and steer on L-S2 for C (pane P, machine L, 2026-12-05)

Packet: `exo_memory/loop/packet_t180_ai_driver_ls2_on_L_2026-12-04.md`. This answers the chair's L293 message of 00:43 (06:43:01Z). Tier:
just do it. Read only, offline, labels only.
- **E's split record:** `C:\consonance-scratch\e-ls1w\runs\f1split95p\` (`p-l293-split-E`). Its `removed\` holds the run's car and track
  files.
- **His 27 Aug L-S2 lap:** the sha-equal replay copy (282fab7a…).
- **Scripts:** `C:\consonance-scratch\p-l293\f1\` and `p-l293\ss\`.

## 0. The answers

**1. F1's last-turn exit: the AI's path holds the line; its BODY over-rotates.** His "it turns too hard" is the car's yaw, not its line.
- **The path:**
  - over 13 laps (2-14), the AI runs **1.5-1.9 m outside the line** on rows 1400-1469, 0.3-0.8 m outside by the lap line, and back on it by
    row 40;
  - its path radius follows the line's: 85-139 m against 87-152 on rows 1400-1460.
- **The body:**
  - its nose sits **11-22° into the turn** at the apex, then swings to **41-49° in** on rows 1450-1469, with the steer still into the turn
    (bin medians −0.31 and −0.15);
  - it then snaps through to **16° the other way** at the lap line and damps out by row 50.
  - Every lap is the same to within about 1°.
- **The room:** the line runs down the road's **centre**, 15.2 m from each edge by the road mesh (the AI line file says 15.5 m each side).
  The AI leaves **13.3-15.5 m unused on the outside** through the exit.
  - F1's line is the track builder's exported AI line for its F1 fixture, not a line he drove. So "against his line" here means against
    that centred line. inferred: the room he sees on the outside is the line's design, not the AI's.

**2. His slip and steer on L-S2, corner by corner, for C's least-steer line.** Committed beside this file:
- **`exo_memory/handback/p-l293-f1exit-slipsteer-P_2026-12-05_evidence/ls2_his_corners.csv`** (35 corners, sha256 5be5cddd4bcedf2c…)
- **`…_evidence/ls2_his_slip_steer_by_row.csv`** (9,629 rows, sha256 549dbfa8efb9fbf1…)

**What the files say:**
- **He drives L-S2's corners with the nose well into the turn.**
  - On the 16 corners where his median steer is over 50°, the per-corner median slip into the turn is **13-31°**.
  - Over all 35 corners it runs 2-64°. It reaches 64° on rows 2003-2218, and on 3 corners where he barely steers it is still 19-43°.
- **The steer is into the turn and rises with the slip:**
  - the median into the turn is 10-23° at the wheel where his slip is under 15°;
  - about 94° at 15-25°;
  - near his largest reading (156-158°) at 25-40°.
- On 7 corners his median steer is over 100° (111-156°, 0.62-0.87 of the AI's −1..1 scale).

## 1. F1's last-turn exit

**The corners** (`f1\corners.js`, plan curvature over ±10 rows, at least 1/1000 m⁻¹ for at least 20 rows): F1 has two long turns of one
sign. They are rows 306-864 (least radius 111 m, 306 km/h) and **rows 887-1477, the last turn** (least radius 85 m at row 1438,
229.5 km/h). Its exit runs over the lap line (row 1490/0).

**How it was read** (`f1\exit.js`):
- **Road edges:** across each row, the contiguous span of the track's road triangles (`1ROAD_p*` in `t180b_f_lap_bowl.kn5`, aprons apart)
  that holds the line. They agree with `fast_lane.ai`'s sideLeft/sideRight to 0.3 m.
- **The AI:** car 1's A lines, p209 = 1, laps 2-14 (lap 1, the grid start, is left out).
- **The bins:** the median over the 13 laps' medians, [least, most].

| rows | the line's km/h | the line's radius (m) | **AI offset (m, + inside)** | **AI room to the outside edge (m)** | **AI steer (−1..1)** | **AI slip, nose vs velocity (°)** | AI km/h |
|---|---|---|---|---|---|---|---|
| 1400-1409 | 291 | 125 | −1.91 [−1.91, −1.90] | 13.3 | −0.324 | 21.6 [21.4, 21.8] | 242 |
| 1410-1419 | 273 | 136 | −1.92 | 13.3 | −0.301 | 18.9 | 228 |
| 1420-1429 | 250 | 116 | −1.75 | 13.4 | −0.265 | 13.7 | 217 |
| 1430-1439 | 232 | 87 | −1.49 | 13.7 | −0.251 | 10.9 | 211 |
| 1440-1449 | 240 | 93 | −1.55 | 13.6 | −0.292 | 16.9 [15.5, 18.6] | 209 |
| **1450-1459** | 256 | 152 | −1.81 | 13.4 | −0.305 | **40.9 [39.4, 42.4]** | 210 |
| **1460-1469** | 271 | 305 | −1.55 | 13.7 | −0.150 | **46.4 [45.5, 48.0]** | 215 |
| 1470-1479 | 285 | 678 | −0.84 | 14.4 | +0.020 | 19.1 | 226 |
| 1480-1490 | 299 | 2,857 | −0.33 | 14.9 | +0.049 | 10.0 | 239 |
| 0-19 | 317 | straight | +0.31 | 15.5 | −0.042 | 8.8 | 257 |
| 20-39 | 340 | straight | +0.20 | 15.4 | −0.001 | 5.7 | 279 |
| 40-59 | 361 | straight | −0.01 | 15.2 | +0.021 | 3.3 | 302 |
| 100-150 | 416-435 | straight | 0.02-0.05 | 15.2-15.3 | about 0 | 0.4-1.1 | 362-384 |

- **The slip's direction is checked on one lap** (t 73.7-75.9 s, every 10 rows):
  - from row 1400 to 1470 the heading runs ahead of the velocity in the turn's direction by 11.4-48.9°, so the nose is INTO the turn;
  - at rows 1490-1 it is 16° the other way, and by row 51 it is −3°;
  - the AI's path radius over ±0.05 s is 85-139 m at rows 1400-1460, close to the line's.
- **The command leads the steer at the swing** (p203 is the command, steer what the car applied):
  - row 1460: command −0.132, steer −0.230;
  - row 1470: command +0.055, steer −0.036.
  - inferred: the steer is rate-limited, so it is still turning in while the nose is already 49° in.
- inferred: the nose swing at rows 1450-1469 is what he reads as "turns too hard". The car's path does not turn harder than the line.

## 2. His corner slip and steer on L-S2

**How it was read** (`ss\slipsteer.js`; per row, the mean of his frames on it, ground only):
- **Steer:** the replay's f16 at +212, read as degrees at the steering wheel.
  - The car's `STEER_LOCK` is 180 (its data, not his tunes), so ÷ 180 is the AI's −1..1 scale.
  - His largest reading on the lap is 158.4, and 155.88 recurs as a plateau. **inferred, unchecked:** that the field is degrees.
- **Slip:** the angle from his velocity (±0.03 s) to the body's forward (front axle mid minus rear axle mid, from the wheel quad), in the
  road plane (the plane of his four wheels).
- **The turn's sign:** κ_g's sign from `ls2_geodesic_by_row_L.csv` (L292 item 3). Slip and κ_g are signed by the same cross product, so
  `slip_into_deg > 0` is the nose toward the turn's centre.
- **The steer's sign is the replay's own,** and steering into the turn reads negative against κ_g.
  - checked on his low-slip corner rows (|κ_g| > 2×10⁻³; |slip| under 3°: 37 rows, 81%; 3-8°: 385 rows, 75%).
  - So `steer_into_deg` = −steer × turn, and + is into the turn.
- **Checks:**
  - on straights (|κ_g| < 2×10⁻⁴, over 300 km/h, 474 rows) his slip is −0.23° median (p10-p90 −0.75 to 0.54) and his steer 0°;
  - at frame 3000 the four wheels sit about 26° off his path, which is the body's own angle.
  - The slip has no second orientation channel to check it against.

**The per-row file** (9,629 rows): `row, s_m, air, n_frames, kmh, steer_deg (raw), turn, steer_into_deg, steer_into_norm, slip_into_deg`.
- 5,849 rows are measured; the rest have `n_frames` 0 and are empty.
- `turn` is 0 where κ_g is empty, and the "into" columns are empty there.
- No positions or curvature: no track geometry in the file.

**The corner file** (35 corners): stretches of |κ_g| ≥ 1/1000 m⁻¹ for at least 20 rows, one sign, gaps of up to 5 rows bridged.
- **Columns:** `corner, rows_from, rows_to, turn, kmh_min, kmh_median, steer_into_deg_median, steer_into_deg_p90, steer_into_norm_median,
  slip_into_deg_median, slip_into_deg_p90, slip_into_deg_min, rows_measured`.
- **The tight corners** (median steer over 100°):

| corner | rows | km/h median | steer into (median) | slip into (median, p90) |
|---|---|---|---|---|
| 2 | 346-1678 | 492 | 133.9 | 22.3, 29.1 |
| 3 | 1694-2000 | 413 | 111.4 | 24.0, 50.9 |
| 6 | 2851-3091 | 358 | 155.6 | 27.1, 32.8 |
| 9 | 3581-3711 | 281 | 155.9 | 31.0, 51.2 |
| 13 | 4470-4745 | 456 | 125.8 | 22.8, 29.4 |
| 27 | 6859-7068 | 401 | 124.4 | 31.3, 61.3 |
| 29 | 7189-7650 | 379 | 155.9 | 29.4, 38.2 |

- **The odd ones:**
  - corner 4 (2003-2218, 293 km/h) has a median slip of 64° with a median steer of only 18°;
  - corners 15 and 22 (the slowest, 260 and 285 km/h) have median steer about 0 and slip 38-43°.
  - inferred: there he is rotated by the slide, not steering it. C should weigh those corners with that in mind.

## 3. Checked, and inferred

- **Checked** (§4):
  - F1's corners, road edges, the AI's offset, room, steer, slip and path radius;
  - the slip's direction on one lap;
  - his steer and slip by row and by corner;
  - the slip on straights;
  - the steer's sign on low-slip rows;
  - both files' sha256.
- **Inferred:**
  - that the swing is what he reads as "turns too hard";
  - that the steer is rate-limited;
  - that the room on the outside is the line's design;
  - that +212 is degrees;
  - that he is rotated by the slide on corners 4, 15 and 22.

## 4. Commands

**Item 1,** in `C:\consonance-scratch\p-l293\f1\` (`R` = `C:/consonance-scratch/e-ls1w/runs/f1split95p`):
- `node corners.js R/removed/car/data/t180_profile_e_l286_f1.csv`
- `node exit.js R/rec R/removed/car/data/t180_profile_e_l286_f1.csv R/removed/track/t180b_f_lap_bowl.kn5 R/removed/track/ai/fast_lane.ai`

**Item 2,** in `C:\consonance-scratch\p-l293\ss\`:
- `node slipsteer.js ../../p-l292/rep/his_270826-042552.acreplay ../../p-l292/lap_270826-042552.json ../../p-l292/cap/ls2_landing1_capped_his_bank_L.csv ../../p-l292/geo/ls2_geodesic_by_row_L.csv`
- It writes both CSVs, which were copied to the evidence folder.

Scripts (sha256, first 16): `corners.js` b26d60243a85b7b5, `exit.js` 6b1f5f7b547a004f, `slipsteer.js` 4c70bd594807dbe9; `../rec.js`
0d92928e255aac70.

NEXT: librarian reads this when the ring lands; the chair hands C §2's corner file for the least-steer line and B §1's nose swing on F1's exit
