# L292: L-S2's landing-1 profile capped at his own speed, and its nine-column twin (pane P, machine L, 2026-12-04)

Packet: `exo_memory/loop/packet_t180_ai_driver_ls2_on_L_2026-12-04.md`, "Ruled 03:3x" ("P builds the landing-1 file capped at his own speed
row by row, with its twin, before the run"), the chair's message of 09:28Z (room 9d9b27f). Tier: prove it; this file drives the run.
- Offline only; no AC. Labels only. Nothing written under d693-transfer\. His tunes unopened. No track geometry leaves scratch.
- Everything is in `C:\consonance-scratch\p-l292\cap\`. The method is N2-3's 4b (`handback/p-l291-capped-profile-P_2026-12-04.md`), with
  the same `cap.js`, byte for byte.

## 0. The files

| file | what | sha256 |
|---|---|---|
| `ls2_landing1_capped_his_bank_L.csv` | ten columns, with the bank | `1fa2b267c0fb51bd81696e422423b594bf3e8812d866882f6b379bb13beb7c4b` |
| **`ls2_landing1_capped_his_L.csv`** | **the nine-column twin, the run's file** | **`38b6d6f87e981a5d208626cec56d76cd0335dafe6c932c45fdd4d746b17033de`** |

- **Input:** the ruled landing-1 pair, `ls2_landing1_bank_L.csv` (f424c019…) and its twin `ls2_landing1_L.csv` (d5077266…), re-hashed
  before the run; and his 27 Aug lap as `flights.js` read it (`lap_270826-042552.json`, 30ddf7eb…).
- **checked, the input:** its first nine columns equal `ls2_landing1_L.csv` byte for byte (`cmp`).
- **checked, the twin:** both files have 9,629 rows. The twin's every line is the ten-column file's first nine fields, header included:
  **0 rows differ** (`cap.js` re-reads the twin from disk), and `cmp` of `cut -d, -f1-9` of the ten-column file against the twin agrees.
- **Rows that hold 0:** **0** in the input and **0** in both capped files (`awk -F, '$9==0'`). The cap does not touch `holds`.

## 1. How it is capped

`node cap.js ../ls2_landing1_bank_L.csv ../lap_270826-042552.json ls2_landing1_capped_his_bank_L.csv ls2_landing1_capped_his_L.csv`

- **His speed by row:** each of his 5,855 ground frames goes to the nearest row within 5 m in 3D; **0 frames were farther**. 5,853 rows got
  a frame; the rest are interpolated between neighbours, round the lap (`his_by_row.json`, 10a26b25…).
- **The cap:** on every ground row except the lip row (5322), `ceiling_kmh` becomes min(itself, max(his speed, `floor_kmh`)).
  - **9,449 ceilings lowered**, every non-lip ground row. No floor is over his speed on any row (0), so the max never bites.
  - **checked, nothing else moved:** `cmp` of columns 1-6 and 8-10, input against output: equal. `speed_kmh`, floors, air, holds and bank,
    the lip row and all 179 air rows (5323-5501) are byte for byte the ruled file's. `cap.js` also throws on any such move.
  - **The landing row (5502):** the landing-1 rule had raised its ceiling to 475.5; the cap brings it to his speed there, 457.3. The car's
    target there is the model × 0.50 (226.7) in both files, so the landing rule's purpose (no braking back through the air to the lip)
    is kept: the lip and air rows are unchanged, below.

## 2. The reader check: what the car will aim at, at skill 0.50 (the ruled skill)

`ROWS=4900,5123,5222,5300,5321,5322,5323,5400,5501,5502,5503,5520 node targetcheck.js ../ls2_landing1_L.csv ls2_landing1_capped_his_L.csv his_by_row.json 0.50`
- The car's own reader (the staged `t180_profile.lua`, 9f62ade5…) under LuaJIT through the clone's `luarun.ps1`. `targetcheck.js` is 4b's
  with one change: the printed rows come from `ROWS` (4b's rows are N2-3's and do not exist here).
- **Both twins parse, and both are read as a closed lap.**

| check, 9,449 ground rows that are not the lip | result |
|---|---|
| **rows where the capped target is over his speed by more than 0.15 km/h** | **0** |
| lip and air rows whose target differs from the uncapped file's | **0** |
| uncapped: rows over his speed (by up to) | 4,673 (190.9 km/h) |
| capped: rows equal to the lower of (uncapped target, his speed) | 8,313 |
| capped: rows under it | 1,136 (61 stretches, at most 68.6 km/h under, row 4262) |

**Why 1,136 rows sit under the lower of the two** (checked by `why.js`; both causes are the reader's rules, as on N2-3):
1. **Braking at 30 m/s² (`DROP_MS2`).** His speed falls faster than that on 1,297 row steps. Rebuilt by hand (the lower of the two, then
   the braking pass), the rebuild matches the reader on every ground row but 45. Example: row 4262, his 473.1, target 403.3, braking
   ahead of his 375 at row 4290.
2. **The climb chain (L286 run 8).** The 45 rows are 5185-5229, all under the rebuild (at most 13.8 km/h), all in the jump's run-up. There
   the model × 0.50 is 316-349, under him. The reader lifts the road toward the lip's floor at 8 m/s², but past his dip at row 5222 (396.2,
   the steer at −5.1) the chain carries on from that lower value: 392.0 at row 5210 where he did 405.1. Never over him.

**The run-up**, the 400 rows before the lip:
- 397 rows changed; most lowered 190.9 km/h.
- **Its least target is now his least speed: 237.6 at row 5031** (his brake to about 238 at −3.12 s). Uncapped, it was 398.2 at row 5079.
- From the lip back: row 5321 452.7 (his 452.8), 5300 442.3 (his), 5222 395.2 (his 396.2), 5123 315.4 (his).
- **The lip row and the flight are unchanged:** 452.9 on row 5322 and every air row, the lip speed by `takeoffFloors`.

**The target's lap** (the sum of row length ÷ target, as the model lap): **uncapped 90.50 s, capped 98.14 s**, his speed by row 88.57 s
(his replay lap is 89.235 s). inferred: the capped car is asked for about 9 s more than he took, from braking at 30 m/s² where he braked
harder and from the model × 0.50 under him elsewhere. The gap between 88.57 and 89.235 is the by-row sum against his own path; not checked
further.

## 3. Checked, and inferred

- **Checked** (each by a command above): the input against its ruled twin; the mapping (0 frames over 5 m); that only the ceiling moved,
  and only on non-lip ground rows; holds 0 rows = 0; the twin against the ten-column file (0 rows differ, two ways); the car's reader on both
  twins at 0.50 (both parse, closed, 0 rows over him, 0 lip or air rows changed); the cause of every row under the lower of the two.
- **Inferred:** that the 0.15 km/h margin is rounding (ceilings are written to 0.1 km/h); the lap-time reading. The target lap is not a
  driven lap.

## 4. Not done

- **No raised run-up.** "Ruled 03:3x (4)" names two raised run-ups (600 and 820 km/h at the lip); they were not dispatched to me, and C's
  A7 (616a51320) reads neither as reachable. This file asks for his speed on the run-up and his lip, 452.9, which C's sim says falls short
  without the jack (Ruled 03:3x (2)).
- **Not placed in E's `lines\`.** E or B takes it from `C:\consonance-scratch\p-l292\cap\ls2_landing1_capped_his_L.csv` by the sha256 above.

Scripts (sha256 first 16): `cap.js` c29ba78de559e249 (= 4b's), `targetcheck.js` a53fb9508d7a1848, `summ.js` f8b861ab9e81d12e, `why.js`
9fb48a8a90b8c72b; `his_by_row.json` 10a26b25d1d8d220; `targets.json` from the run above.

NEXT: librarian reads this when the ring lands; E takes the capped twin by its sha256 for the run at skill 0.50
