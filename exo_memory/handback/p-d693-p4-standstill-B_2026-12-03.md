# D693: the standstill steer (pane B, machine D, 2026-12-03)

Packet: `exo_memory/loop/packet_t180_ai_driver_on_D_2026-12-03.md`, "Collated 14:3x (2)" and "Ruled 14:3x (2)" (room 457f539f6); the
chair's order of 20:33:43Z. Evidence: E's run 2, `handback/p-d693-p4-run2-E_2026-12-03.md` §P3, record
`C:\consonance-scratch\e-d693\p4\run2\rec`. Tier: prove it. No AC launch.

**The answer, with the part that is NOT green first:**
- **The fix the order names is built, and it removes the chatter.** In the pit exit, under 15 km/h, the aim frame is the chassis.
  The car is `carout-stand`, on `carout-settle`, so it carries the pit exit, the settle and this fix.
  - On run 2's recorded first second, replayed open loop, the command changes sign **once** (the record: 21; today's driver
    offline: 23).
  - Under 10 km/h the command no longer moves at all when the direction of travel is turned 90°. On today's driver it moved by
    up to 1.92.
- **The order's line, "the replayed command stays within ±0.3 in the first second", is NOT met: 0.729.** This is not chatter. It is
  the chassis-frame aim from a box 4 m off the pit line, and the record shows the real car's driver giving the same number:
  - before the velocity frame switched on (under 0.1 m/s, t 11.568 to 11.664), the recorded command ramped smoothly from -0.056 to
    -0.736;
  - the fix reproduces that and then holds it, instead of flipping.
- **The ±0.3 line was mine (P3), registered on run 1's geometry, so it is my error, not the order's.** There the box sat 2 m off the
  pit line and the offline command was -0.209. Run 2's boxes sit 4.00 m off (A's P2c, E's P5 note).
- **Lowering the gain at a standstill does not reach it either.** A scratch copy with the steer `kP` held at 1 under 15 km/h, not a
  car, gives 0.338. The aim angle plus the pull to the line from 4 m is simply larger than 0.3.
- **My recommendation:**
  - score this order by T13b and T13c (no dependence on the direction of travel, at most 2 sign changes), which name the failure
    run 2 showed;
  - strike T13a's ±0.3 as a proxy set on the wrong geometry.
  - I have not changed or weakened T13a. It stays in the tool, failing on `carout-stand`, until the chair rules.
  - If the chair wants a magnitude bound at the box, that is a change to the exit's steering law (gain and line term), not a frame
    change. It would be its own packet.
- **Clone commit `e869b96d13ebfb7d5913f7d352e656406237da01`, local, not pushed.**
- **The new car folder is `C:\consonance-scratch\b-d693\final141stand\b_d691_t180_ai`.** `final141pit` (`e0051ad80f8dd7c4`) and
  `final141settle` (`84167d7798c74204`) are unchanged.

## 1. What run 2's record shows, read at the frame lines

- The record has every-frame lines (`A`, 1,020 for car 1 in 11.552-12.561 s) beside the 0.1 s samples. Under 0.5 m/s the recorder's
  `vdir` is the heading, so the record does not hold the direction of travel at a standstill.
- **The pit exit starts at t 11.568** (209 = 6). The car is at 0.175 km/h, offset -4.00 m.
- **11.568-11.664:** the command ramps from -0.056 to -0.736. The car is under 0.1 m/s (0.365 km/h at 11.662), so the driver
  is in the chassis frame there (`profileSteer`: velocity frame only above 0.1 m/s).
- **From 11.665:** as the speed passes about 0.36 km/h, the command jumps to +0.822. It then swings between about -0.74 and +0.82
  every few frames while the car moves at 0.17-0.7 km/h and its heading rises smoothly from 2.6° to 10°.
- checked: `node -e` over `read286.js` `readRecord(...).A` (car 1, sign changes listed with the lines around them).

## 2. The fix (`carout-stand`)

- **One line in `profileSteer`**, plus a constant and a comment:
  `if noBackFrame and car.speedKmh < PIT_CHASSIS_KMH then velForward = chassisFwd end`, with `PIT_CHASSIS_KMH = 15`.
  `noBackFrame` is set only by the pit exit, so the profile driver on the track is unchanged.
- **Why 15:** the record's sign changes run on inside ±0.3 until t 12.033 at 10.2 km/h (E's P3). 15 is above that. At 15-20 km/h
  the record's heading and travel direction differ by under 1° (12.161 s: 31.5° against 30.9°), so the hand-over to the velocity
  frame is a small step. inferred: not measured at the switch itself.
- **Built:** script `7c1b1135d246270d`, reader `9b87e9988f58eabc`, both in `parts/carout-stand/expect.sha256`.
- **Built-script checks, all pass:**
  - `parseall`, `selfcalls`, `profcalls`, `sdkcheck` (0 problems);
  - `placecheck '!checkPutBack@runProfileControl'`, `fxtest`, `linetest`.
- **`final141stand`** is `final141` with the two files; `diff -rq` shows those two only, 141 files.

## 3. The test: `pitexit.js --standstill <record>`, T13

    node pitexit.js <parts dir> <pid_v2.lua> <2b export> C:\consonance-scratch\e-d693\p4\run1\rec --standstill C:\consonance-scratch\e-d693\p4\run2\rec
    <pid_v2.lua> = C:\consonance-scratch\b-d693\final141\b_d691_t180_ai\data\pid_v2.lua
    <2b export>  = C:\consonance-scratch\a-d693\out\ladder_2b_turns_r206\t180b_ladder_2_flat_turns_r_206 (its pit line is the one run 2
                   placed: sha256 fc4f210c1c6c768b both ways)

- **The replay.** Open loop, 333 physics steps of 1/333 s from the first 209 = 6 line. Each step feeds the driver the recorded car's
  own state from the latest frame line:
  - position and heading;
  - speed from `kmh`;
  - the direction of travel from the record's own displacement over the last 30 ms, or the heading when that is under 1 mm.
    The record holds no better direction there.
- **The checks:**
  - **T13a:** the order's line, |command| ≤ 0.3.
  - **T13c:** at most 2 sign changes.
  - **T13b:** under 10 km/h in the pit exit, the same states with the direction of travel turned 90° either way change the command
    by no more than 1e-6.
- **Red on `carout-settle`** (`C:\consonance-scratch\b-d693\stand_red_settle.out`):
  - T13a 1.000;
  - T13c 23 sign changes (the record's 203: 21);
  - T13b 1.918.
- **On `carout-stand`** (`C:\consonance-scratch\b-d693\stand_green.out`), 41 ok, 1 FAIL:
  - **T13a FAILS at 0.729**;
  - T13c 1 sign change;
  - T13b 0.000000 over 154 steps under 10 km/h;
  - T1-T12 all pass.
- **The open loop's limit:** it feeds recorded states, so it shows the command the fixed driver would give on run 2's car states, not
  the path it would then drive. Whether the car leaves the box differently is the two-car run's question.
- **Seeds:**
  - `node seeds_stand.js <parts> <pid> <export> <run 1 rec> <run 2 rec>` → `applied 4 / caught 4 / NOT APPLIED 0`
    (`C:\consonance-scratch\b-d693\seeds_stand.out`). A seed counts only if T13b or T13c catches it, since T13a fails on the car
    itself. The seeds:
    - no chassis frame;
    - the frame only under 1 km/h;
    - the frame only when still;
    - a half-and-half frame.
  - `seeds_settle.js` on `carout-stand` → `applied 7 / caught 7 / NOT APPLIED 0`.
  - `seeds_pit.js` on `carout-stand` → `applied 13 / caught 12 / NOT APPLIED 0`. **The survivor is "the frame may point backward"**
    (T7): T7's creep is 0.2 m/s, 0.72 km/h, which the new line already covers. The backward-frame clause is kept, and is now
    tested only through the new line; above 15 km/h, backward in the pit exit, it is untested. Output:
    `C:\consonance-scratch\b-d693\seeds_pit_stand.out`.

## 4. Corrections

- **P3's ±0.3 (my pit-exit hand-back §6):** registered as a bound on the command, when what it was meant to catch was the run 1
  flip. On a 4 m box the honest command is 0.73, so the line fired on a correct aim as well as on the chatter. I named the
  unwelcome outcome in advance, but not the geometry it depended on.
- **E's inference in P3** ("the command chatters where the velocity's direction is noise, the regime `noBackFrame` switches on") is
  half right. The chatter is the velocity frame's noise, confirmed by T13b's 1.92. But `noBackFrame` was not switching: the
  velocity at 0.2-0.6 km/h is forward-ish noise and rarely backward. What switched was the 0.1 m/s threshold between the chassis and
  the velocity frame.
  inferred: from the sign of the swings against the heading, not traced per step.
