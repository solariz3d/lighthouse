# Hand-back: his own nose against travel on L-S1's straights, and his wheels' travel (pane P, machine L, 2026-12-03)

Packet: `loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md`, "Ruled 07:2x", P's line (librarian 9bcbdf4; the chair's message of 13:19Z). Tier
check-it, a read in scratch.

The track is "L-S1" by label. His replay was read from a copy.
The reader and its outputs are in `C:/consonance-scratch/p-grip/`: `wiggle_his.js`, `wiggle_his.json`, `wiggle_his_w2_s6.json` and `wiggle_his_w1_s2.json`.

## §0000 The answer

- **By E's method exactly (2 s windows, the line's heading steady within 2°), his lap keeps NO window.**
  - All 70 of his 2 s windows over 100 km/h fail the steadiness gate. The steadiest spans 2.05°, and the median 25°.
  - At his straight-line speeds a 2 s window is about 280 to 400 m of road. On L-S1, E found 0.2% of rows hold their heading within 0.5° over ±60 m.
  - So by E's own rule this bar is **not decided at 2 s.** Two variants, each labelled, give it.
- **1 s windows, gate 2° (`wiggle_his_w1_s2.json`): 15 straight windows at 426 to 748 km/h.**
  - **His nose against travel: 1.0° p2p at the median, 2.6° at the 90th percentile, 6.6° at most.**
  - The 6.6° window (128.4 s, 580 km/h) is **the jump's landing**: it starts 0.1 s after the flight frames left out (5047 to 5082, 127.26 to 128.31 s from lap start). All four wheels move 0.43 to 0.53 m in it, and his roll swings 2.9° sd.
  - Without it the most is 2.6°.
- **2 s windows, gate loosened to 6° (`wiggle_his_w2_s6.json`): 2 straight windows,** at 707 and 655 km/h: **1.3° and 1.9° p2p.**
- **Beside car 1** (E's table, 2 s windows):
  - car 1 on L-S1's straights: 6.1 to 31.2° at 194 to 549 km/h;
  - car 1 on 2b's straights: 16 to 23° at about 300 km/h.
  - **His straights carry 0.2 to 2.6° outside the one bump.**
  - His three slowest straight windows, in car 1's speed range, read 2.5° (426 km/h), 2.1° (449) and 0.6° (462).
  - inferred: on this measure his car is about ten times steadier than car 1. The window lengths differ (1 s against 2 s); a 1 s window holds one full cycle of the ~1 Hz swing E measured.
- **His wheels' travel: the replay carries it.** Each wheel centre's world position (in the frame, at +92) is read along the body's own up axis, from the body's own rotation (§1).
  - **On straights (1 s windows): 0.022 m p2p per wheel at the median, 0.093 m at the 90th percentile, 0.53 m at most** (the jump's landing, at 128.4 s).
  - **Over the whole lap:** each wheel moves within −0.22 to +0.29 m about the body (5th to 95th percentile −0.08 to +0.19 m, a 0.27 m band). All four wheels are alike.

## §1 How it was read

checked: `node wiggle_his.js`, with `WIN` and `STEADY` set for the variants; diagnostics with `DIAG=1`.

- **E's method, ported.** `wiggle.js` reads E's own record format, so its steps were rewritten for the replay:
  - samples every 3rd frame (0.09 s; E's are about 0.1 s, so nothing above ~5 Hz shows);
  - consecutive non-overlapping windows over 100 km/h, unbroken, never rolled past 90°;
  - the line's heading taken from his nearest row of A's `ls1_profile.csv` (the ±5 profile car 1 drives; copy sha256 3d326dc0b8ba4af5), at most 13.4 m from him;
  - kept when that heading's residual from a straight-line fit against s spans under the gate; a straight when the line turns under 3°;
  - each signal detrended by a straight line in time inside its window.
  - nose = body heading − direction of travel; travel = direction of travel − the line's heading; pitch = body pitch − the CSV's slope; roll = body roll.
- **The body's rotation is in the replay frame.** It is three half-floats right after the position (+12, +14, +16): yaw, pitch and roll in radians.
  - checked: the yaw equals the wheel-axle heading of `acreplay.js` with its sign flipped (frames 1000 to 5060, within 0.01 rad), and the pitch matches the axle pitch.
  - The roll's sign was picked as the one whose up axis agrees with the wheels' plane: dot-product sum 749 against 261.
  - **Cross-check:** the nose read with the axle heading instead of the body yaw agrees within 0.5° in all 15 windows (0.06 to 6.56 against 0.19 to 6.62).
  - The half-float yaw's step is about 0.2° at its size, so a window under about 0.4° is at the read's floor.
- **Wheel travel** = (wheel centre − body position) · body up, per wheel (FL, FR, RL, RR). It is detrended in each window, and raw over the lap. That it is the real suspension is `acreplay.js`'s own reading ("recorded wheel-centre world positions — real suspension"); not shown otherwise.
- **His steer is not read.** The replay frame's steering has not been found (C's 12-02 read found it only in a separate telemetry dump).

## §2 The 15 straight windows (1 s, gate 2°)

| t s (from lap start) | km/h | nose p2p ° | travel p2p ° | pitch sd ° | roll sd ° | wheel p2p m (FL/FR/RL/RR) |
|---|---|---|---|---|---|---|
| 0.0–1.0 | 748 | 1.00 | 1.42 | 0.40 | 0.60 | 0.076 / 0.086 / 0.015 / 0.022 |
| 1.1–2.1 | 656 | 0.74 | 1.57 | 0.32 | 0.23 | 0.018 / 0.020 / 0.034 / 0.033 |
| 14.1–15.1 | 614 | 1.52 | 1.58 | 0.76 | 1.63 | 0.030 / 0.024 / 0.026 / 0.026 |
| 15.1–16.1 | 668 | 1.44 | 1.55 | 0.75 | 1.31 | 0.021 / 0.013 / 0.022 / 0.017 |
| 27.0–28.0 | 667 | 0.97 | 0.99 | 0.66 | 1.00 | 0.019 / 0.022 / 0.017 / 0.016 |
| 40.2–41.2 | 608 | 1.28 | 1.94 | 0.56 | 1.01 | 0.076 / 0.097 / 0.090 / 0.093 |
| 48.8–49.8 | 426 | 2.52 | 1.68 | 1.90 | 1.70 | 0.089 / 0.052 / 0.065 / 0.048 |
| 71.5–72.5 | 449 | 2.07 | 2.24 | 0.17 | 0.80 | 0.021 / 0.019 / 0.022 / 0.015 |
| 115.4–116.4 | 605 | 0.80 | 1.58 | 0.20 | 0.56 | 0.029 / 0.035 / 0.014 / 0.010 |
| 116.5–117.5 | 650 | 2.58 | 1.39 | 0.45 | 0.43 | 0.013 / 0.014 / 0.021 / 0.019 |
| 125.1–126.1 | 462 | 0.58 | 1.18 | 0.20 | 1.28 | 0.026 / 0.030 / 0.021 / 0.026 |
| 126.2–127.2 | 530 | 0.91 | 1.30 | 0.21 | 0.89 | 0.048 / 0.066 / 0.060 / 0.069 |
| 128.4–129.4 | 580 | **6.62** | 2.98 | 1.27 | 2.86 | **0.474 / 0.433 / 0.532 / 0.483** |
| 154.3–155.3 | 601 | 0.19 | 1.19 | 0.12 | 0.45 | 0.019 / 0.021 / 0.007 / 0.007 |
| 155.4–156.4 | 668 | 0.45 | 1.70 | 0.06 | 0.47 | 0.005 / 0.005 / 0.006 / 0.006 |

- The lip is crossed 127.35 s from lap start (frame 5050). Windows 125.1–126.1 and 126.2–127.2 s are the run-up and the ramp; 128.4–129.4 s is the landing. The flight frames themselves are left out.
- **Steady curves**, for scale:
  - 1 s: 3 windows, nose p2p 9.1° median, 12.9° at most, at 501 to 569 km/h;
  - 2 s at the 6° gate: 6 windows, 7.4° median, 17.0° at most, with wheel p2p up to 0.51 m.

## §3 Not known

- His steer through these windows (not found in the replay frame).
- Whether the ~1 Hz swing is in him at all: no window is long enough at E's gate to read a rate, as for car 1 on L-S1.

## §4 Corrections

- My first draft of this file called the 128.4 s window a bump and the 48.8 s window the ramp. The lip is at 127.35 s from lap start, so 128.4 s is the landing and 48.8 s is an ordinary straight. Corrected before the commit.
- My first run, by E's settings, kept 0 windows and printed empty tables. It is kept as `wiggle_his.json`, and §0000 says why before giving the variants.

SOURCES (local): `C:/consonance-scratch/p-grip/` (`ls1_r1.acreplay` and `ls1_profile.csv` copies; `wiggle_his.js` and its three outputs); E's `C:/consonance-scratch/e-l286/tools/wiggle.js` and `handback/p-l286-harness-E_2026-12-03.md`'s wiggle section, read.

## Where I stopped, 07:4x (close-out for all of P's L286 work and L288)

- **checked:** all seven of P's L286 hand-backs are committed. `git status` on them is clean.
  - `p-l286-ls4-flight`, `-ls1-flight`, `-ls4-driven`, `-grip-his`, `-ls2-jump`, `-fwd-brake` and this one, 7d86d4a to f5e8c9a.
  - Each has its line in `exo_memory/map/P.md`.
- **Read:**
  - L-S4's ghost: layout, the first jump and five flights;
  - L-S1's replay: the jump, gas and brake bytes, the body rotation, the wheels;
  - L-S4's driven line (`C:/consonance-scratch/p-ls4-flight/ls4_driven.json`, sha256 d205ccbf…);
  - his sideways, forward and braking g on both laps;
  - L-S2's jump (local note `C:/consonance-scratch/p-ls2-jump/JUMP.md`, sha256 4e231423…);
  - his nose against travel on L-S1's straights, and his wheels' travel.
- **NOT done:**
  - his steer in the replay frame, not found;
  - whether byte −35's bit is the clutch, inferred only;
  - L-S4's five flights re-tested by mesh clearance, as L-S2's one was;
  - his throttle anywhere on L-S4 or L-S2, which no file on L carries.
- **The exact next step:** none is owed by P on L286. The open reads above wait for a ruling. The first would be the L-S4 mesh-clearance re-test (`clearance.js` in `p-ls2-jump`, pointed at L-S4's road model).
- **L288, as it stands:**
  - branch `ci-shards` 4d9ff48 on origin, as pushed (checked: `git rev-parse ci-shards origin/ci-shards`);
  - its hand-back `handback/p-builder-ci-shards_2026-12-03.md`;
  - **NOT done:** "Ruled 05:4x"'s one change (export-isolated kept out of any slice holding a Chrome page file), the `--list` check, the push, and the re-run of that slice. All were gated on AC, which is still up at 07:4x (checked: `tasklist`, acs.exe count 1). No worktree for it exists.
  - Nothing merges; main is untouched.
- **Nothing is left running:** no background task of mine, no worktree (checked: `git worktree list` has no `p-shards`).
