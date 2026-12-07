# D706: the non-author read of A's sweep car sweep706 (pane O, 2026-12-07)

Answers the chair's order of 10:20:04Z: one non-author read of A's sweep car, BLOCKING only (p-d706-sweep-A_2026-12-07.md,
daa891477). TIER: check it. No AC. stopped at: nothing.

## 1. Verdict

**Re-read of fix 1 (§6): no blocker.** The finding below is fixed in A's build_fix1, tree b7e8c8cf.

**BLOCKING, one finding.** The override half of the grid does not do what its pass lines say. In AC, a cell with override 0 would fly
with car16's override pressed, because the pass's cell is cleared at the lip, on the ground, before the flight starts. That is 48 of
the 96 cells per lip, and the pass line would still say "override 0".

The other three checks pass: the car differs from car16 only where registered, nothing touches car 0, and no other state carries
from one pass into the next. Each pass logs what it was asked, with two notes in §3.

## 2. The blocker: `sweepCell` is cleared at the lip, before the flight

- **The code** (sweep706 `data/script_opponent.lua`, sha256 31bc3e7dc2032831):
  - `sweepCell` is set only in jackStep's release branch (:1138).
  - `sweepOverride` (:1081-1083) acts only when `self.sweepCell` is set, and runs only in the flight branch (:1756).
  - jackStep runs on every GROUND step (:1769). When the car's row reaches the lip, `d = lip - i <= 0` (:1097) calls `sweepAdvance`
    (:1099), which sets `self.sweepCell = nil` (:1070).
  - A flight begins only once the wheels are more than 0.45 m off the ground (`profileInFlight`: `near` → false). The lip is the first
    air row (t180_sweep.lua `M.lips`), so the car is still on the ground there for some steps.
- **The car does take ground steps at the lip.** checked: E's car16 record on TH (`e-d706\p1\tth\rec`, car 1), the frames between the
  lip row 5324 (`tth-csp.log` "jack released … before the lip at row 5324") and the first `p209 = 4` frame:

| pass | flight (p209 4) begins | ground frames (p209 1) already at row ≥ 5324 |
|---|---|---|
| 1 | row 5324, t 71.914 | 3 (0.009 s) |
| 2 | row 5325, t 142.548 | 3 (0.006 s) |
| 3 | row 5324, t 243.260 | 2 (0.004 s) |
| 4 | row 5325, t 343.995 | 5 (0.010 s) |

  The CSP log agrees: "flight from row 5324/5325 ended …", that is `fx.row`, the row the flight began at.
- **Proved in A's own harness**, on the sweep car. My case H is added to a copy of A's `sweep_test.lua`
  (`C:\consonance-scratch\o-d706\sweepread\sweep_test_o.lua`, sha256 556471d5e534568e), run through B's luarun.ps1 (`run.lua`), output
  `h.out` sha256 74d08bc5ba032767. Cell `0.5 0.11 0 1.0` (override 0); ground jackSteps up to the lip row 101; then the flight:
  `burnerHold = true` (airControl's press), then `sweepOverride()`.
  - **H0**, no ground step at the lip (A's `drive()` order, `sweep_test.lua:92`: an air row never runs jackStep) → `sweepCell true,
    burnerHold false, advanced 0`. Override 0 obeyed.
  - **H1**, 3 ground steps at the lip (the order E's record shows) → **`sweepCell false, burnerHold true, advanced 1`**. Override 0
    ignored.
- **Why A's test is green:** test G sets `sweepCell` by hand and calls `sweepOverride` directly. `drive()` treats every air row as
  flight, so jackStep never runs at the lip row. The real sequence, release then ground at the lip then flight, is not tested.
- **What it costs if run as is:**
  - every override-0 pass flies with car16's override aim (48 of the 96 cells at each lip);
  - its pass line (a) says "override 0";
  - E's recorder c12 would show the burner pressed, so the data would expose it afterwards. But the run (about 2.7 h on TH, 2.9 h on
    L-S4, A §1) gives no override-off flights, and §3's "outside what C fitted" passes would be mislabelled.
- **A fix, A's to choose:**
  - keep the pass's cell through its own flight: take `self.sweepCell = nil` out of `sweepAdvance`, and clear it at touchdown (the
    `if self.air then` branch, :1761) and in `checkPutBack`;
  - or capture it into the flight at `profileInFlight`'s flight start.
  - The test should step jackStep on the ground AT the lip row before the flight, as H1 does. It is red on today's car.

## 3. The other checks

- **Differs from car16 only where registered: holds.**
  - checked: `diff c-d706\car16.sha a-d706\sweep\build\sweep706.sha` → 3 lines: `script_opponent.lua` 3bfde48d… → 31bc3e7d…, plus
    `t180_sweep.lua` cdc0ab53… and `t180_sweep.txt` 6245ae57… added.
  - car16.sha is sha256 ef0504b405a15944, the registered one. sweep706.sha is sha256 ce711509bf8748df, A's tree sha.
  - checked: `sha256sum -c ../sweep706.sha` in the car → 123 of 123 OK, and 123 files on disk.
  - checked: `diff` of car16's script_opponent.lua against the sweep car's, CR stripped → 80 changed lines (`o-d706\sweep-opp.diff`).
    They are exactly A's §2 edits: the header note, `require('t180_sweep')`, sweepInit at profileInit with buildTarget on the view, the
    three methods, sweepAdvance in jackStep's forget branch, the reach from maxT, the cell's lead and hold, the pass line, the window
    `lead + hold`, and sweepOverride after airControl. Nothing else.
- **Every pass logs what it pressed: holds as asked, with two notes, neither blocking.**
  - The pass line (:1139-1142) carries the hold asked and held, the release asked and at, the override, the speed ×, the target and
    km/h at the release.
  - A hold-0 cell goes through the release branch at `tl <= lead`, so it writes "no jack" and its pass line.
  - Note 1: "override %d" is the cell's ask, not the press. What was pressed is E's recorder c12 (A §4 (e)), and with §2 unfixed the two
    disagree.
  - Note 2: "at v km/h" is the speed at the release, 0.05-0.17 s before the lip, not at the lip. The lip speed is the record's kmh at
    the lip frame.
  - A let-go-early pass writes no pass line; A §5 already counts it lost.
- **Nothing touches car 0: holds.**
  - checked: `script.lua:30` `if car.index ~= 0 then aiDriver = require('script_opponent')({}) end`. The sweep lives only in
    script_opponent and t180_sweep.
  - checked: t180_sweep.lua (90 lines) has no `io.`, no `ac.storage`, no car index and no global. It only parses, picks the cell and
    makes the scaled view.
- **No state left for the next pass: holds, apart from §2.**
  - `burnerHold` is cleared every step (:1676).
  - jackFor, jackSpent and jackHeldS are cleared at the advance (:1098).
  - The view is rebuilt from the base profile with each lip's own factor (`Sweep.scaled(self.baseProfile, …)`), so factors do not
    compound.
  - A put-back before the lip repeats the same cell (the count does not advance), as A §1 says.
  - Not blocking: the advance runs at the lip (on the ground, §2), not at touchdown as A §5 inferred, so the target is rebuilt for
    the NEXT cell's speed as the car takes off. The flight is unaffected: airControl reads only p.x, p.y, p.z, p.n and p.closed from
    the profile (checked: grep over :1570-1670). The rows after touchdown that are still air rows carry the next cell's factor for the
    landing.
  - A fix for §2 that keeps `sweepCell` past the advance has to clear it at touchdown and at a put-back. Otherwise it becomes the state
    the next pass inherits.

## 4. Corrections

- None.

## 5. Scope

- Read only: A's car, A's tools, car16's tree, E's tth record and log.
- Added: `C:\consonance-scratch\o-d706\sweepread\` (my harness copy with case H, run.lua, h.out) and `o-d706\sweep-opp.diff`.
- A's files are not edited. No AC.

## 6. Re-read: A's fix 1 (the chair's 10:31:09Z order; p-d706-sweep-A §7, faf621b49)

This is the one re-read of a BLOCKING fix. It was stopped at 10:32:35Z for the car19 read (p-d706-read19-O_2026-12-07.md, b0cc50811)
and finished after it.

**Verdict: no blocker.** The cell now lives through its own flight and is cleared at its landing. Each pass advances once, after its
flight. Nothing else changed.

- **Only script_opponent.lua changed:**
  - checked: `sha256sum build_fix1/sweep706.sha` → b7e8c8cf51556def, A's tree sha.
  - checked: in the car, `sha256sum -c ../sweep706.sha` → 123 of 123 OK, and 123 files on disk.
  - checked: `diff build/sweep706.sha build_fix1/sweep706.sha` → one line, `script_opponent.lua` 31bc3e7d… → 481a08d0…. t180_sweep.lua
    and t180_sweep.txt are unchanged.
- **The script's diff is the fix and nothing else:**
  - checked: `diff` of the two script_opponent.lua files with CR stripped (`o-d706\fix1-opp.diff`, sha256 1e1d21a1584925dd, 55 lines).
  - Its hunks: two comments; the init of `sweepDue` and `sweepFlown`; `self.sweepCell = nil` taken out of `sweepAdvance`; the new
    `sweepPassOver` and `sweepLanded`; the forget calls `sweepPassOver`; a due pass advances when a lip comes in reach (:1143); the
    release keeps `sweepLip` with the cell; a put-back clears the cell and the flown mark; touchdown calls `sweepLanded` (:1791).
  - checked: on the lip row, `Profile.lipAhead` returns nil (`t180_profile.lua:269`: an air row gives nil). So :1143 cannot advance
    the pass on the ground steps at the lip, and the release cannot run twice there.
- **Case H on the fix** (my H unchanged, in a copy that adds H2, `o-d706\sweepread\sweep_test_o2.lua` sha256 c4fd2a66454ea4a4). It was
  run through B's luarun.ps1 with `run_fix1.lua` (fix 1) and `run_old2.lua` (sweep706): `h2_fix1.out` sha256 17811aa04b1df013 and
  `h2_old.out` sha256 6fad2fbbdac5d283.
  - **H0:** "sweepCell true, burnerHold after sweepOverride false, advanced 0", on both cars.
  - **H1** (3 ground steps at the lip): sweep706 gives **"sweepCell false, burnerHold … true, advanced 1"**; fix 1 gives **"sweepCell
    true, burnerHold … false, advanced 0"**. Red, then green.
- **H2, three laps in the car's order.** A closed loop of 400 rows with one lip at row 201 and cells alternating override 0 and
  override 1. Each step follows the fix's runProfileControl order:
  - in a flight, the press (`burnerHold = true`), then `sweepOverride`;
  - on the ground, `if self.air then sweepLanded`, then jackStep;
  - K ground steps on the lip row before the flight.
- What H2 printed:

| case | fix 1: burner in each flight (on / off steps), laps 0, 1, 2 | sweep706 |
|---|---|---|
| K = 3 (E's record) | 0/414, 414/0, 0/413 | 414/0, 414/0, 413/0 (override 0 ignored) |
| K = 0 | 0/417, 417/0, 0/416 | the same as fix 1 |

  - The log order on fix 1, each lap: pass line, flight, landing, then "pass N next". lipPass is 3 after 3 laps.
  - **No flight (K none, A's untested case):** 3 pass lines and 2 advances, each at the next lip in reach. The third is still due when
    the run ends before the next lip. lipPass 2, so once per pass.
  - **Put-back mid-flight (H2p, A's untested case):** the put-back by the game (reset counter rose) cleared the cell. The flight ran 0/240
    up to it; on sweep706 it ran 240/0. The pass advanced once, at the next ground step, and the next three passes ran 413/0, 0/413 and
    413/0. lipPass is 4 after 4 passes.
  - The stubs: H2p gives the PID objects a no-op `reset`. The four "D/E … ERROR none" lines are the real-profile cases with no CSV
    given, as in my first run's h.out.
- **Not blocking:**
  - After a pass with no flight, the cell stays set until the next release overwrites it. K none ends with "sweepCell at the end true".
    It reaches a flight only if the next pass is let go early, and then that pass writes no pass line, which A §5 already counts as lost.
    Clearing the cell at :1143 too would close it.
  - A hop of more than 0.45 m between the release and the lip would land, clear the cell and mark it flown. The real flight would then
    fly car16's override. The record shows none: the car is on the ground until the lip, §2.
  - AC's own frame order is still the last check. That is A's falsifier (fix 1): c12 pressed in an override-0 flight, or an advance
    line before its pass's "flight from row … ended".
- **Corrections:** none.
- **Scope:** read only on A's files. Added `fix1-opp.diff`, `sweep_test_o2.lua`, `run_fix1.lua`, `run_old2.lua` and the two outputs
  in scratch. No AC.
