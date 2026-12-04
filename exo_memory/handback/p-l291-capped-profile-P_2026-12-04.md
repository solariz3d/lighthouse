# L291 item 4b: N2-3's profile capped at his own speed, and its nine-column twin (pane P, machine L, 2026-12-04)

Packet: `exo_memory/loop/packet_t180_ai_driver_n23_on_L_2026-12-04.md`, "Ruled 01:2x" (item 4b) and "Ruled 01:4x" item 6 (the chair's message of
07:44Z; room main b62ab8fa2). Tier: prove it; this profile drives run 2.
- Offline only; no AC; labels only.
- Nothing was written under d693-transfer\ or in E's folder.
- Everything is in `C:\consonance-scratch\p-l291\cap\`.

## 0. The files

| file | what | sha256 |
|---|---|---|
| `n23_capped_his_bank_L.csv` | ten columns, with the bank | `39a7950428987a2df102b3873e66ad772b4ef3be5d7574142564e77ff83f1ea8` |
| **`n23_capped_his_L.csv`** | **the nine-column twin, the run's file** | **`f39a4369dfabb8ea83b0c040f336a12f555af26ce52b210a768c47f63baa102a`** |

- **Input:** run 1's file, `n23_driven_lips_bank_runup1_L.csv` (sha256 5848418e241aab4f…), and his 21 Aug lap read by the profile hand-back's
  `flights.js` (`lap_0821.json`).
- **checked:** the input's first nine columns equal E's run-1 twin (`e-n23\lines\n23_driven_lips_runup1_9col_L.csv`) byte for byte, by `cmp`.
- **checked, the twin:** both files have 32,217 rows. The twin's every line is the ten-column file's first nine fields, header included: **0 rows
  differ** (`cap.js` re-reads the twin from disk and compares).

## 1. How it is capped

`node cap.js ../n23/n23_driven_lips_bank_runup1_L.csv ../n23/lap_0821.json n23_capped_his_bank_L.csv n23_capped_his_L.csv`

**His speed by row:**
- Each of his 17,143 ground frames goes to the nearest row within 5 m in 3D. **0 frames were farther than 5 m.**
- Where several frames land on one row, his speed there is their mean. 17,021 rows got a frame.
- Rows with none are filled by straight interpolation between their neighbours, round the lap.
- The result is `his_by_row.json`.

**The cap:**
- **On every ground row except the 8 lip rows, `ceiling_kmh` becomes min(itself, max(his speed, `floor_kmh`)).**
  - The car's target is min(model speed × skill, ceiling), so this makes it the lower of the two, as ruled.
  - **No floor is over his speed on any row**, so the max never bites.
- 30,635 ceilings were lowered.
- **Left byte for byte:**
  - `speed_kmh`;
  - every floor, air flag, holds flag and bank;
  - all 1,472 air rows and the 8 lip rows (the lip floors and flight rows are unchanged, as ruled).
- `cap.js` throws if any other column or any air or lip row moves, or if a ceiling falls under its floor.

**A first build was wrong, caught before anything left scratch.**
- It lowered `speed_kmh` as well as the ceiling. The car multiplies `speed_kmh` by the skill, so the target became his speed × 0.65 (339 km/h before
  #3), not the lower of the two.
- The reader check (§2) showed it. That build was deleted and its two sha256 values (ab683deb…, c0b3847f…) are void.

## 2. The reader check: what the car will actually aim at

`node targetcheck.js uncapped9.csv n23_capped_his_L.csv his_by_row.json 0.65`
- The car's own reader (the staged `t180_profile.lua`, 9f62ade5…) parses both twins and builds its target at skill 0.65. It runs under LuaJIT
  through the clone's `luarun.ps1`.
- **Both parse, and both are read as a closed lap.**

| check, 30,737 ground rows that are not lips | result |
|---|---|
| **rows where the capped target is over his speed by more than 0.15 km/h** | **0** |
| lip and air rows whose target differs from run 1's | **0** |
| rows equal to the lower of (run 1's target, his speed) | 26,374 |
| rows under it | 4,363 (154 stretches, at most 85.9 km/h under, 13760-13987) |

**Why 4,363 rows sit under the lower of the two** (checked, and both causes are the reader's own rules, not the cap's):

1. **Braking.** The reader slows the target ahead of a slower stretch at no more than 30 m/s² (`DROP_MS2`). His speed falls faster than that on
   4,300 ground rows, so before those places the target comes down earlier than he did.
   - Rebuilt by hand (min of the two, then the braking pass), this matches the reader on every ground row but 920.
2. **The climb chain.** All 920 rows that the hand rebuild misses are under it, never over, and all are within 1,500 rows before a lip.
   - Going backward from a lip, the chain carries on from what each row can hold.
   - Where his speed is now that row's ceiling, the chain carries on from the lower value. That is the L286 run-8 rule in `buildTarget`.
   - Example: rows 14584-14589 before #4's lip, 444 against 454.

**The run-ups**, the 800 rows before each lip, capped against run 1:

| | rows changed | most lowered (km/h) | least target, run 1 / capped | his least speed |
|---|---|---|---|---|
| #3 | 696 | 120.1 | 462.2 / 404.8 | 404.8 |
| **#5** | **0** | 0 | 470.0 / 470.0 | 552.2 |
| #6 | 708 | 124.4 | 442.9 / 334.6 | 334.6 |

- **#3's corner now asks for his speed.** At rows 12221 and 12432 the target is 440.8 and 414.3, against run 1's 489.8 and 522.
- **#5's run-up is the same as run 1's, row for row.** The target there was already under his speed on all 800 rows, by up to 144 km/h.

**So run 2 can separate the cause at #3 and not at #5.** At #5 the car is asked for the same speed as in run 1, so it will not be asked to take that
corner at his speed.
- To test #5 at his speed, the target there would have to be **raised** to his speed. That is a different file, not a cap, and was not ordered.
- C's registered line, *"whether the corners before #3 and #5 still slide at his speed"*, needs that wording changed for #5. **This is the chair's
  call, before the run.**

**The target's lap time**, the sum of 1 m ÷ target over all rows: 262.7 s for run 1, **289.7 s capped**, against his lap of 266.5 s. inferred: the
capped car is asked for about 23 s more than he took. That comes from the reader braking at 30 m/s² where he braked harder, and from the model ×
0.65 being under him elsewhere.

## 3. Checked, and inferred

- **Checked** (each by a command above):
  - the mapping (0 frames over 5 m);
  - that only the ceiling moved, and only on non-lip ground rows;
  - the twin against the ten-column file (0 rows differ);
  - the input against E's run-1 twin;
  - the car's reader on both twins: both parse, 0 rows over him, 0 lip or air rows changed;
  - the cause of every row under the lower of the two;
  - the three run-ups.
- **Inferred:**
  - that the 0.15 km/h margin is only rounding (the ceilings are written to 0.1 km/h);
  - the lap-time reading above. The target lap is not a driven lap.

## 4. Not done

- **The file was not placed in E's `lines\`.** E or B takes it from `C:\consonance-scratch\p-l291\cap\n23_capped_his_L.csv` by the sha256 above.
- **No raised file for #5.**

Scripts (sha256 first 16): `cap.js` c29ba78de559e249, `targetcheck.js` e1852b2c34ef6e05; `his_by_row.json` c592ab25fc969f45.

NEXT: librarian reads this when the ring lands; the chair rules whether run 2 goes with #5 untested at his speed, before E and B launch it
