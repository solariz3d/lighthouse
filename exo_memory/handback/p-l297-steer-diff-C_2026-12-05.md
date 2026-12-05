# L297 piece 1 (pane C, machine L): car9's steering against run 3's. One change adds both gain and lag at 2.5-7 Hz on flat ground: the rate part of the pull to the line. One removes a damper: the aim frame. The proposal is to turn the rate part off

Seat: pane C (L). This answers the chair's L297 piece 1 (sent 09:27:01Z). Read only: no test run, nothing built, nothing installed.
- BASE: room 43258ba2e.
- TIER: just do it.
- Car code stays in scratch. This file cites by file and line only.
- "run 3" is `C:\consonance-scratch\e-l286\cars\run3\...\data\script_opponent.lua` (sha256 2c41083d707ded8f…).
- "car9" is `C:\consonance-scratch\c-l296\car9\...\data\script_opponent.lua` (sha256 9d02aa3f50d89176…).

## 1. What actually differs on flat ground

**The split run swapped the driver and nothing else.**
- checked, `p-l293-split-E` :10-11: f1split95p put car7's `script_opponent.lua`, `t180_profile.lua` and `t180_airpitch.lua` on run 3's car.
- `diff -rq` showed only those files and the sweep.

**Most of car9's additions do nothing on F1.**
- The bank terms read weight 0 there. checked, B `p-l293-jack-B` :147-149: the body tilted at most 2.2°, and the terms start at 10°.
- The lip window, the jack and the flight code need air rows, and F1's profile has none (E :15).
- The landing recovery needs a flight.
- The least-steer line needs a per-track file, and F1 has none.

**`t180_profile.lua`'s changes touch speed only.** checked, `diff` of run 3's against car9's:
- the take-off floors;
- `aheadRow` and `lipAhead`;
- the pit line.
- Its locating and row geometry are unchanged, so `profilePlace` gives the same row, line point and direction.

**Unchanged** (checked, `diff` of the line ranges):
- the head's `updateSteer`: run 3 :108-122 = car9 :174-188;
- both PIDs' construction: run 3 :87-102 = car9 :153-168;
- `pid_v2.lua`: `cmp` byte-equal;
- `DRIFT_GAIN` and `FRONT_STEER_GAIN`: car9 :443 (1.0, 0.6) = run 3's `driftGain` and `frontSteerGain`, :16-17.

**So on F1, car9's steer path differs from run 3's in exactly three things:**
- the aim frame (#2 below);
- the rate part (#1);
- the drift loop's zones and their resets (#3).

B's zone split (`p-l293-jack-B` :137-139) leaves two of the three on straight-gain blocks:
- blocks wholly on the straight gains swing 5.23°;
- those straight gains are run 3's own, and the blocks have no reset.

So the base 5° comes from #1 or #2, or both.

## 2. The diff list (steer path, run 3 against car9)

**How the band figures were made.** checked, `node C:/consonance-scratch/c-l297/tools/gains.js` (sha256 460a035379fa992b…). It computes complex arithmetic only, from the code's constants:
- the steer PID's kP at its floor of 1, and kD 0.1 on the measurement;
- the output smoothing, 0.05 s;
- the rate part, 0.065 × 0.3 s × v, at v = 100 m/s, filtered at 0.05 s.

| # | change | run 3 | car9 | at 2.5 / 4 / 7 Hz | runs on |
|---|---|---|---|---|---|
| 1 | **The pull to the line's rate part** (B, L286 12-03, "carout-rate") | :545 (offset only, × 0.065) | constants :473-476; `lineTerm` :799-812; used :877 | **Adds gain and lag.** The offset's rate is v × the travel's angle to the line, so this is a second, lagged term on the travel angle. The travel-angle gain rises ×**2.40 / 2.00 / 1.52**, with **23° / 28° / 29°** more lag. The chain from travel angle to steer goes from leading (+19° / +17° / +12°) to lagging (−4° / −12° / −17°). The added gain is 0.0195 × v, so it grows with speed | F1 and L-S2 |
| 2 | **Aim frame from the velocity** (`PROFILE_DIR_BLEND` 1; run 3 0.2) ("carout-steer") | :20, :521-522 | :404, :826-827 | **Removes a damper; adds no gain.** Run 3's aim sees 80% of the nose's angle off the travel and steers against it: **1.17 / 1.35 / 1.49** steer per rad. Car9's aim sees none of it. In both drivers the rear drift loop's setpoint is the steer command (run 3 :111, car9 :991), so steer jitter becomes commanded slip. In car9, nothing in the front law sees that slip | F1 and L-S2 |
| 3a | **Entry gains** on the rear drift loop (0.5 / 0.5 / 0.05; straight 0.2 / 0 / 0.02) | none: run 3 :95-102 is the straight gain everywhere | :441-442, :991, :1630 | **Adds gain at entries only.** The rear's response to the steer command is 163 / 240 / 404° per unit steer at entries, against 67 / 97 / 162° on the straights (2.4-2.5×). The loop's D term acts on the error, so it rises with frequency. On F1 entry blocks read 5.29° and straight blocks 5.23° (B :137-138), so this is not the F1 swing | corner entries |
| 3b | **The drift loop's reset at every zone change** | none | :987 (zones set at :1534, :1614, :1630) | **A step, so broadband.** The reset zeroes the output and the integral and skips one D tick, so the rear angle jumps. Blocks that cross a zone change read 9.82° (B :139); confounded, as B names, with corners beginning and ending | each entry's start and end; each lip, in and out; each flight |
| 4 | **The bank terms** (chord off the aim, curvature fed forward) | none | :856-879 | **Adds gain from roll to steer** (inferred; size not measured). The weight rises 0.1 per degree of tilt between 10° and 20° (:858) and multiplies the chord in both the aim and the feed-forward. The feed-forward is added *after* the PID's 0.05 s smoothing (:879), so it reaches the steer unfiltered. Not measured: no chord was read on L-S2's banks | L-S2 banks only (tilt over 10°) |
| 5 | **The lip window** (yaw damp, capped at ±0.02, for 0.4 s before a lip; drift loop frozen) | none | :950-980, :1624-1630 | **Lowers gain inside the window, but switching in and out is a step.** It also forces two resets of #3b per lip | L-S2 lips only |
| 6 | **The landing recovery** (B's, run 8) | none | :1616-1647 | **Adds lag:** a slew limit of 1.0 per s for 0.5 s after touchdown, then 4 per s to rejoin. Not continuous | after touchdown only |
| 7 | **My least-steer hunks** | none | :397, :683-705, :714 | **No term in the law.** The line moves profile points once, at load. See below | moved rows of L-S2 only |

**#7, measured on the line file** (`t180_line_<L-S2 track id>.csv`). checked:
- `node c-l297/tools/linecurv.js <csv>` (sha256 a889b6a470cb6c7e…):
  - 967 rows in 4 runs;
  - every run's ends at 0.001 m, so there is no step on or off his line;
  - the added curvature is at most 4.0e-3 per m over 5 m (row 8835) and 2.15e-3 over 20 m;
  - that is a radius of 250-465 m, inside the corners it reshapes.
- `node c-l297/tools/lineband.js <csv>` (sha256 2ef8c57ceb040031…): band.js's moving means at 100 m/s, applied to the offsets → at most 0.17 m, p90 0.075 m.
- inferred: not the source.
  - Run 8, which had the line, reads 5.26° against run 7's 5.06° without it (P's table, `p-l296-score-P` :184-185).
  - F1's 5.61° had no line file at all.

## 3. The one change I would make (a proposal; not built)

**Turn the rate part off:** `LINE_RATE_T_S` 0.3 → 0 at car9 :474. The pull to the line then equals run 3's (:545) exactly, and nothing else moves.
- It is the only change that adds both gain and lag in the band on flat ground (#1).
- Its gain grows with speed, and L-S2's corners are taken at about 360 km/h.
- It is one constant, cheap to undo.
- B's ledger ranked it "the weakest case for keeping" (`p-l292-nextcar-B` §1 #7). On 2b it did not take out the weave it was built for (E's R2 fired).

**Registered before any run:**
- **Prediction:** car7's or car9's driver with only this constant changed, on F1 parked as f1split95p was set up. On blocks wholly on the straight gains, B's `band.js` reads a nose p2p of **≤ 2.5°** (from 5.23°).
- **The unwelcome outcome, in its own words: "the rate part is not the weave."** If those blocks read **≥ 4.5°**, the aim frame (#2, blend 1 → 0.2) is next. Between 2.5° and 4.5°, both are in it.
- **Its cost, named.** The rate part was built for the 1 Hz weave on 2b, and on 2b it helped there.
  - checked, E's `e-l286\runs\{drift,rate}-2b.wiggle1.json`, 1 s windows:
    - steady-curve nose p50 0.49° with the rate part, 1.34° without;
    - p90 4.58° with it, 16.88° without.
  - Taking it out may bring that slower weave back, and he may read that as "changes its line lots" too.

**A cheaper discriminator, before any car is built.**
- E's `drift-2b` and `rate-2b` cars differ only by the rate part. checked:
  - `diff` of the two `script_opponent.lua`: the rate constants, `lineTerm` and its call, plus a moved block and the step counter;
  - `diff -rq` of the two cars: no other file differs.
- Both records carry `hdg` (checked, `rate-2b-rec/rec_0000.tsv` header).
- Run B's `band.js` on `drift-2b-rec` and `rate-2b-rec`:
  - if rate-2b swings clearly more in the band, the rate part is the source;
  - if they read alike, it is the blend, since both have blend 1.
- I did not run it: `acs.exe` was up (checked, `tasklist`, PID 18764), so I ran no reader over a record.

**My bias, stated.** The gain sums are mine, and they favour #1 because #1 is the term that *adds*. #2 removes a damper, and that is as able to make a weave. B ranked #2 "keep", for run 4's slide and L-S1's aim swing.

## 4. Corrections

- **To the brief:** car9 :174 is the head's `updateSteer`, kept only for the head's own driver. The profile driver runs the redefinition at :982-997.
  - checked: grep, `headUpdateSteer` at :981, and the fallback at :983.
- **To the brief:** `DRIFT_GAIN` and `FRONT_STEER_GAIN` (:443) equal run 3's values. They are not a change.

## 5. Left as found

- P's record files were not opened. car10 and `lipStep` were not touched. Nothing was built, installed or run in AC.
- No test was run.
- The three calc scripts are in `C:\consonance-scratch\c-l297\tools\`; they read only the line file and constants.

NEXT: librarian reads this via call_librarian now that the diff list and the one proposal are written; then the chair decides between E's 2b band read (`drift-2b` against `rate-2b`, when AC is down) and building the one-constant car.
