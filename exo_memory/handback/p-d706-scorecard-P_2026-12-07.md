# D706 scorecard, written before any crossed run: pane P, machine D, the non-author scorer (2026-12-07)

The chair's orders of 2026-12-07T07:32:33Z (the scorecard) and 07:38:07Z (B rewrites §19.7's readers on D, P reads them against
§19.7's text; D readers over E's 81 columns for the shared columns). Packet `loop/packet_d706_th_jump_2026-12-07.md` (room
2fb805b96), the librarian's "01:3x" (his word 01:31, the 2 x 2). TIER: check it. When the first order came I was idle; when the second
came I was writing the shared reader, nothing in any repo ("stopped at:" on the board). No AC ran; nothing of his was read or written
beyond the profiles and records named here.

Cells: **T** = L's car16 (the script_opponent route); **M** = D's main (the inp route, law v5u). T/TH, M/TH, T/L-S4 are new runs;
M/L-S4 is on record (E's v5u run, `e-d700\p1\v5u\rec`, digest list sha256 3b1c79eb9cba591d, E's p-d704-runs-E §5).

## 1. How every cell is read: one reader, one rule for both drivers

- **The shared columns** come from one reader, `card706.js` in this hand-back's evidence folder (sha256 **7dc6f4bfd1440781**), run as
  `node card706.js <the run's rec folder> <the track's profile csv>`. It reads car 1's every-frame (A) lines and prints no positions:
  only profile rows, distances and heights against the line, speeds, angles and times.
- **The line and its rows are the track's profile, the same for both drivers on a track**: TH l302's, sha256 38b6d6f87e981a5d
  (9,629 rows); L-S4's, sha256 bbe7c148252b4aff (10,534 rows). Each frame gets the nearest profile row and the horizontal distance to
  the line by the reader's own projection. The drivers' own published rows (p205) are not used, so neither driver is read by its own
  ruler.
- **A jump is the profile's own air rows** (5 rows or more): the lip is the row before them, the landing's top the row after. TH has
  one (air rows 5323-5501: lip 5322, top 5502, §19.7's top). L-S4 has five (688-797, the gap jump A read in p-d705-688-A, then
  2399-2550, 5808-5904, 6674-6753, 10164-10236). Both drivers find their lips from that column (E's step 0 §2 and §4).
- **A wheel is off the ground only when its loadK is 0.001 or less AND its suspension is at full droop (st ≤ 0.012 m).**
  - checked: loadK alone reads 0.000 on the road on M's car. In the v5u record at t 16.78-17.96 all four lk read 0.000 while st reads
    0.10-0.19 m, the slip ratios are live and the ground reads −0.2. That is the harness's takeoff misfire D702 §6 named.
  - E's hopmap uses the same droop line (DROOP 0.012). Both columns are in both routes' records.
- **The run** starts at the harness's `started` event. **A put-back** is the car moving more than 20 m between two frames under
  0.25 s apart, more than 1.0 s after the start (the harness's own MOVE_CAR1 placement happens at the start). **The first off** is the car more than 15 m from the line, or all four wheels off for more than 0.5 s outside a flight
  over a profile jump; its row is the first frame of that stretch.
- **Sections** are whole 1,000-row blocks of the profile (s0 = rows 0-999, ...), the same on every cell of a track.

## 2. The columns, the same for every cell

| # | column | read from |
|---|---|---|
| C1 | end of the run | the harness's `end` event (reason, t) |
| C2 | laps completed; each lap s; best lap s; lap 2 s | the harness's `lap` events (`ms=`), car 1 |
| C3 | distance before first off, m (row to row, why, km/h) | §1's first-off rule |
| C4 | distance reached on the first pass, m | rows driven from the pass's start to the furthest row before the first off |
| C5 | put-backs (rows) | §1 |
| C6 | stalls after the start; collision events | the harness's `stall` and `collision` events |
| C7 | worst slide \|beta\| (deg, row), first pass | \|vdir − hdg\| on frames with 2+ wheels on the ground, over 50 km/h |
| C8 | front lock frames, first pass | a front on the ground with its slip ratio ≤ −0.30 (E's D704 threshold), over 50 km/h |
| C9 | per jump pass: take-off km/h and row; flight s; first wheel on the ground, row and m past the landing's top; on the landing or short of the top (the face or the edge); km/h lost in the 1.0 s after; max \|roll\| in the 2.0 s after (TUMBLE over 90°); collider frames in the 0.2 s after | the flight = the all-four-off stretch whose first frame lies from 40 rows before a profile lip to its last air row |
| C10 | profile jumps passed with no flight read; profile jumps not reached on the first pass | the profile's jumps against C4 |
| C11 | per section: peak distance to the line (m); median km/h against the profile's speed_kmh on ground frames | first pass, before the first off |

**What a route can't produce, and why:**
- **None of C1-C11 is route-bound.** All four cells run under D's harness and its 81 columns (E's step 0 §2): both drivers write
  lk, st, roll, hdg, vdir, kmh, coll and the events, and D's harness records the slip ratios (C8) for every car, not only M.
- **C8 cannot be read from L's older records** (57 columns, no slip ratio). That matters only for comparisons with L's runs, not for
  these four cells.
- **C11's km/h is against the profile's speed_kmh, the plan each profile asks, not his own driving.** No lap of his own driving, row
  by row, is on D for either track. His landing recording covers TH's jump only, and that is A's read (packet step 4). TH's profile is
  l302's capped one; L-S4's is his driven-lips profile. The column compares drivers on one track; across tracks it compares plans.
- **Not in the card, by route:** car16's override (c12) and its CSP "override aim" lines exist only on T (§19.7 row 9). The law's
  p211/p212 exist only on M. Each driver's mode (p209) means different things in the two drivers, so it is not compared. car16's
  turbine damage and heat (c18-c22) and heave are not in D's record (E §2) and no column needs them.

## 3. The first row: M/L-S4, from the record on disk

`node card706.js C:\consonance-scratch\e-d700\p1\v5u\rec <L-S4 profile>` → `card_v5u.out` (sha256 ee8545e2308b8a00):

| column | M/L-S4 (v5u) |
|---|---|
| C1 end | stalled at t 64.03 |
| C2 laps | 0; no lap time |
| C3 distance before first off | **781 m** (row 10368 → row 615; all four off 3.47 s, at 302.9 km/h) |
| C4 distance reached, first pass | 781 m (row 615) |
| C5 put-backs | 0 (the start's MOVE_CAR1 placement, at the `started` moment, is not one) |
| C6 stalls; collision events | 1; 131 (most after the off) |
| C7 worst slide | 6.1° at row 63 |
| C8 front lock frames | 7 of 7,037 ground frames |
| C9 jump passes | 0: it left the road before the first lip (686) |
| C10 | jumps not reached: all five |
| C11 s10 (rows 10000-10533) | peak 0.3 m off the line; median 346.9 km/h under the profile's ask (2,103 frames) |
| C11 s0 (rows 0-999) | peak 5.6 m; median 441.8 km/h under (5,201 frames) |

- checked against E's hopmap of the same record (p-d704-runs-E §5, `hopmap_v5u.txt`): E has one or more wheels off from row 592,
  all four off from row 603, and the pass ending 15 m from the line at row 667. My first off is row 615, inside that stretch.

## 4. A check of the shared reader against a registered answer

- `node card706.js` on L's run 15 (car15 on TH, `ls2-run15-rec.tgz` from L's release l310, unpacked in
  `C:\consonance-scratch\p-d706\x`) → `card_run15.out` (sha256 c33d41de0655e0de). Its jump passes read the first wheel on the ground at
  **51.7 and 64.7 m past the top**: §19.7 row 1's registered car15 figures, "51.7, 64.7", to the tenth.
- It also reads both of those passes as TUMBLE (max |roll| 175.0° and 176.8°), as §19.7 row 5's "roll 175-177 (tumble)".

## 5. §19.7, kept whole for T/TH, scored as registered

The registration is `handback/p-l296-landing-B_2026-12-05.md` §19.7 (:2015-2052), unchanged: 9 rows per jump pass, L1-L3 for the
lap, five unwelcome outcomes in its own words. Every bar below is its bar; the top row is 5502, the profile l302's (38b6d6f87e981a5d).

### 5.1 The readers, and my read of each against §19.7's text (non-author)

B's four, rewritten on D from §19.7's text (`handback/p-d706-readers-B_2026-12-07.md`, commit 5c1d3e2da, accepted by the librarian
in 733bdc0fc), and my two for the rows B left to E and P. B's readers were not yet on origin/main when this was committed (5c1d3e2da is in the
shared checkout); `row46.js` loads B's `rec706.js` from B's evidence folder beside this one, so it runs once both are in one tree:

| row | reader | sha256 | my read against §19.7's text |
|---|---|---|---|
| 1, 2, 3 | B `flt.js` | 3f0edf815dbb60cd | as written: touchdown = the first frame with a wheel loaded after the flight; m past the top by s_m; the height over the line as the car crosses the top; path − deck from the last frame in the air. Row 1's "none before 5500" is read from its printed row. |
| 5 | B `rollbank.js score` with `road_10_10b_11.json` (9be707d209961b88) | fa77ddd4a68c5cac | as written: +0.2 to +2.0 s, max \|roll − road\| and max \|roll\|; the road table from runs 10, 10b and 11, as §16.4 names. |
| 7 | B `touches.js` | 2ef0e6d488063c7a | as written: +0.2 to +2.0 s; none over 0.05 s, none with all four unloaded. |
| 8 | B `hdg075.js` | 2e25c14acddee508 | as written: the heading against the line at the car's row at +0.75 s, wrapped. |
| all | B `rec706.js` (the shared half) | 0a421e46fce02682 | a pass is a forward crossing of the top; its flight is found walking back, so a landing short of the top reads a touchdown before 5502 (red on row 1, the first unwelcome outcome), as the text wants. |
| 4, 6 | P `row46.js` (evidence folder) | e055cafd5ead1988 | row 4: frames with all four lk at 0 over +0.2 to +2.0 s; row 6: km/h at +1.5 s. B's passes and touchdowns. |

- **checked, rows 4 and 6 against the registration's own figures:** run 15 reads row 4 **266 and 294** (registered "266-294") and
  row 6 **292.7 and 328.5** ("293, 328"). Run 14fit reads **0 and 13** ("0, 13") and **220.1 and 151.5** ("220, 151"). So row 4 is
  scored lk-only, as registered.
- **One thing found reading them, which changes no score:** loadK reads 0 on the road for this car.
  - checked (`lkmiss.js`, eabb4482b721f839): all four lk at 0 with every suspension compressed over 0.05 m, over 100 km/h:
    - run 15: 13,673 of 49,728 frames;
    - run 11: 42,606 of 159,321 frames;
    - M's v5u: 3,261 of 33,706.
  - **It does not move a touchdown.** On all 15 known passes (runs 10b, 11, 14fit, 15), touchdown by lk alone and by lk with droop
    (st ≤ 0.012 m) read the same row to the tenth. So rows 1, 3, 5, 7 and 8 stand.
  - **It can count on row 4.** A car on the road with lk misreading would add frames to row 4's count. `row46.js` prints the
    lk-with-droop count beside the scored one, so a row 4 red that is only the misfire can be seen. It is shown, not scored.

### 5.2 The rows not on any reader

- **Row 9** (the aim's CSP lines; held 0.2-0.9 s; factor 0.80-1.00): read from the run's CSP log copy. The "override aim" lines are
  counted per flight, with their factor as the line states it. The hold is the record's c12: from the first to the last frame over 0
  inside the flight. Its unwelcome outcome is read the same way: c12 at 0 through the first 1.0 s of the flight, or no "override aim"
  line.
- **L1** (lap 2 completes; no put-back; no stall over 2 s outside the start): the harness's `lap` events; §1's put-back rule; the
  `stall_end` events' `stalled_s`.
- **L2** (lap 2 in 92.0-101.5 s): the second `lap` event's `ms`.
- **L3 cannot be scored on D as registered.** L's P read its 11 sections with `split.js` and its section rows (`p-l296-instruments-P`
  §12.2). `split.js` is on L only: not in L's release l310, and the `split.js` on D is an older, unrelated tool. L can score L3 from
  T/TH's record, or the chair routes a rewrite. Until then L3 reads "not scored", never a substitute.

### 5.3 The T/TH score block (filled in §8.3)

| row | bar (§19.7) | pass 1 | pass 2 | pass 3 |
|---|---|---|---|---|
| 1 | 0-12 m past the top; none before 5500 | | | |
| 2 | 0.25-0.75 m | | | |
| 3 | within ±2° | | | |
| 4 | ≤ 50 (lk with droop shown) | | | |
| 5 | ≤ 25° / ≤ 45° | | | |
| 6 | 330-450 km/h | | | |
| 7 | none over 0.05 s, none all four unloaded | | | |
| 8 | ≤ 45° | | | |
| 9 | both lines every flight; held 0.2-0.9 s; factor 0.80-1.00 | | | |
| L1 / L2 / L3 | lap 2 clean / 92.0-101.5 s / not scored on D | | | |

## 6. Unwelcome outcome, named (the librarian's "01:32")

"One driver wins one track and loses the other": then neither is "the driver", and the split goes to him with the cells.

## 7. Order and state

- The scorecard is posted on the board naming E with every reader's sha. E launches T/TH on that post.
- I score each new cell with the readers above, on the record E names, and fill §5.3 and a row of §3's table per cell.
- For the chair, not mine to change: E's staging line says the T/TH and M/TH launchers have "the idle step gone". The packet
  says each run goes on his idle gate ("his 5 min idle", standing).

Written by pane P (sibling-372c8abc), machine D.

## 8. T/TH scored (the chair's 08:22:35Z order: score T/TH from the record, §19.7's rows as registered; "not reached", not red)

His words 02:22: he watched it drive off, then freeze in the pits, and closed AC. M on TH is dropped (librarian/2026-12-06.md
"02:2x"). This is the one score; it is not redone after E's freeze read. E has not yet named the record on the board. I scored the one
record E's launcher wrote, `e-d706\p1\tth\rec` (9 files, digest list sha256 5f532084e8b10866), with E's CSP log copy `tth-csp.log`
beside it. If E names a different record, this score is void, not redone.

Outputs, in the evidence folder: `card_tth.out` (card706.js, 7f439651e396165d); `b_tth.out` (B's flt, hdg075, rollbank score,
touches, then row46.js; c73253be3f061ce5, with one account path replaced by the table's file name); `c12_tth.out` (`c12.js`
4130e7a9e90d4d53: channel 12 around each takeoff over 400 km/h, and the put-backs).

### 8.1 What the record holds (checked)

- **Car 1 drove two whole laps.** The `lap` events: lap 1 ends at t 188.333 (178.081 s, from the box, with the put-back); lap 2 ends at
  t 289.141 (**100.814 s**).
- **The record ends in the air.** The last frame is at t 345.083, at 448.9 km/h, 1.10 s into the fourth flight over the jump (the
  takeoff at 343.983). There is no `end` event and no frame after that. Car 1's record shows no freeze in the pits. Why the record
  stops there is E's read.
- **Passes:** four takeoffs over the jump. Pass 1 (t 71.90) and pass 2 (142.54) are in lap 1, pass 3 (243.25) is in lap 2, and pass 4
  (343.98) is in lap 3, which the record cuts off.
- **One put-back**, at t 80.016 (to row 9606), 6.6 s after pass 1's touchdown. No other.

### 8.2 The shared columns, T/TH beside M/L-S4

| column | T/TH (car16-p70) | M/L-S4 (v5u, §3) |
|---|---|---|
| C1 end | no end event; the record stops at t 345.08, in flight | stalled at t 64.03 |
| C2 laps; best; lap 2 | **2**: 178.08 (with the put-back), **100.81**; best 100.81; lap 2 100.81 | 0 |
| C3 distance before first off | **5661 m** (row 6 → 5667; all four unloaded 4.95 s at 352.8 km/h: pass 1's tumble) | 781 m |
| C4 reached, first pass | 5661 m (row 5667) | 781 m |
| C5 put-backs | 1 (t 80.016, row 9606) | 0 |
| C6 stalls after the start; collision events | 0; 795 | 1; 131 |
| C7 worst slide | 44.5° at row 5627 (pass 1's landing run-out) | 6.1° at row 63 |
| C8 front lock frames | 0 of 23,450 | 7 of 7,037 |
| C9 jump passes | 4 (§8.3); touchdowns 4.2, 7.3, 5.8 m past the top, the 4th not in the record | 0 |
| C10 | none passed unread; none unreached | all five unreached |
| C11 offH peak m / median km/h against the profile | s0 5.0 / −313.0; s1 1.2 / −445.4; s2 1.0 / −383.7; s3 1.0 / −562.8; s4 2.4 / −580.6; s5 5.0 / −294.0 | s0 5.6 / −441.8; s10 0.3 / −346.9 |

- C9 per pass (card706): take-off 439.5, 439.5, 439.4 and 439.6 km/h at row 5323-5324; flights 1.47, 1.50 and 1.49 s, the 4th cut
  at 1.09 s. Km/h lost in 1.0 s: 133.0, 127.2, 131.4. Max |roll| in 2.0 s: **137.9 (TUMBLE)**, 26.0, 24.9. Collider frames in 0.2 s:
  12, 10, 10.
- C11 compares drivers on one track. The tracks are different here, so the row says how each driver sits against its own track's
  plan (§2).

### 8.3 §19.7, scored as registered

| row | bar (§19.7) | pass 1 (t 73.383) | pass 2 (144.047) | pass 3 (244.743) | pass 4 (in flight at the record's end) |
|---|---|---|---|---|---|
| 1 | 0-12 m past the top; none before 5500 | 4.2 m (row 5506.2) green | 7.3 m (5509.3) green | 5.8 m (5507.8) green | not reached |
| 2 | CG 0.25-0.75 m over the line at the top | 0.39 green | 0.38 green | 0.33 green | not reached (the record ends before the top) |
| 3 | path − deck within ±2° | −1.09 green | −1.74 green | −1.67 green | not reached |
| 4 | ≤ 50 frames all four unloaded, +0.2..+2.0 s | **116 RED** (109 with droop) | 0 green | 0 green | not reached |
| 5 | ≤ 25° / ≤ 45° | **153.8 / 137.9 RED** | 10.4 / 26.0 green | 10.4 / 24.9 green | not reached |
| 6 | 330-450 km/h at +1.5 s | 347.7 green | 374.6 green | 374.0 green | not reached |
| 7 | none over 0.05 s, none all four unloaded | green (3 touches, +0.10..+0.14 s, none in the window) | green (5, +0.10..+0.13 s) | green (4, +0.09..+0.12 s) | not reached |
| 8 | ≤ 45° heading off the line at +0.75 s | 24.2 green | 2.3 green | 1.3 green | not reached |
| 9 | both CSP lines every flight; held 0.2-0.9 s; factor 0.80-1.00 | both; 0.61 s; 0.934 green | both; 0.49 s; 0.939 green | both; 0.72 s; 0.918 green | both; 0.46 s; 0.961 green |

The row 9 lines are the CSP log's four "override aim from" and four "override aim ended" lines, one pair a flight, in order.

**Correction, row 9's hold.** §5.2 (written before the run) said the hold is read from channel 12's first to last frame over 0. That
is not §19.7's text. Its text is "the aim's CSP lines: … held 0.2-0.9 s", which is the "held" figure the "ended" line prints. Channel
12 also does not mark the hold. It ramps up on each press and then decays smoothly (pass 1: from 1.000 at t 72.039 to 0.020 by
72.272). So its first-to-last span includes the decay tail: 1.16, 1.04, 1.24 and 1.02 s (`c12_tth.out`). On those spans row 9 would read red on every pass.
Row 9 is scored above as §19.7 registers it. This correction came after I saw the run, and the librarian rules on it. Channel 12 is
over 0 from +0.08 s on every flight, so the "never shows" outcome is not met by either reading.

**The laps:**
- **L1**, lap 2 completes with no put-back and no stall over 2 s outside the start: **green**. Lap 2 runs t 188.333-289.141; the one
  put-back (t 80.016) is in lap 1; the one stall (11.0 s) is the start's.
- **L2**, lap 2 in 92.0-101.5 s: **100.814 s, green**.
- **L3:** not scored on D (§5.2).

### 8.4 The unwelcome outcomes, §19.7's words

- "meets the face or lands long" (first wheel before row 5500 or past 5525): **not met**. The touchdowns are 5506.2, 5509.3 and 5507.8.
- "The override never shows": **not met**. Both lines are on every flight, and channel 12 is over 0 from +0.08 s.
- **"It lands at the top, parallel (rows 1-3 green), and still tumbles or is put back": MET on pass 1.** Rows 1-3 are green
  (4.2 m, 0.39 m, −1.09°). Then max |roll| reaches 137.9° (at +2.00 s, the end of the window), 116 frames have all four unloaded,
  and it is put back at t 80.016. Passes 2 and 3 land the same way (rows 1-3 green) and stay green on every row.
- "The learned factor reads at a clamp (0.70 or 1.10)": **not met** (0.918-0.961).
- "Lap 2 slower than car14's fit-run 109.188 s with no put-back": **not met** (100.814 s).
- The librarian's 01:32 (one driver wins one track and loses the other): **not reached**. M on TH is dropped, and T/L-S4 has not run.

**In one line:** car16 on TH landed in the window on all three recorded passes. It tumbled and was put back after the first, then
ran two clean passes and a 100.8 s lap 2 inside every §19.7 bar. Pass 1 alone carries the red rows (4 and 5) and the third
unwelcome outcome.

## 9. T/L-S4 scored (the chair's 08:49:33Z order)

The record is `e-d706\p1\tls4\rec` (22 files, digest list sha256 e9235900f4a76e0e), named in E's `p-d706-runs-E` §13. It is read
with `card706.js` on L-S4's profile (bbe7c148252b4aff), as §1 registers for both drivers on that track. Outputs are in the evidence
folder: `card_tls4.out` (a737b8fe20fcce7c) and `c12_tls4.out` (7ab0322453368328; put-back times and channel 12). §19.7's rows are
registered for TH only, so this cell gets the shared columns.

### 9.1 The three cells

| column | T/L-S4 (car16-ls4-p70) | M/L-S4 (v5u, §3) | T/TH (§8) |
|---|---|---|---|
| C1 end | `end reason=stalled` at t 102.09 | stalled at t 64.03 | no end event; record stops in flight at t 345.08 |
| C2 laps; best; lap 2 | **0**; none; none | 0 | 2; 100.81; 100.81 |
| C3 distance before first off | **1081 m** (row 10371 → 918; all four unloaded 1.80 s at 355.1 km/h, after the first jump) | 781 m (before the first jump) | 5661 m |
| C4 reached, first pass | 1081 m (row 918) | 781 m (row 615) | 5661 m |
| C5 put-backs | 1 (t 54.780, row 6672). The start's placement at t 11.647 is excluded as §1 says. | 0 | 1 |
| C6 stalls after the start; collision events | 2 (t 22.026, ended at 34.048 with `stalled_s=22.031`, after the game's put-back at the green, E §13; t 82.098, with no end before the run's end); 3616 | 1; 131 | 0; 795 |
| C7 worst slide | 28.0° at row 10387 | 6.1° at row 63 | 44.5° at row 5627 |
| C8 front lock frames | 0 of 4,913 | 7 of 7,037 | 0 of 23,450 |
| C9 jump passes | **2, both over the first jump (688-797), both TUMBLE** | 0 | 4 over TH's one jump |
| C10 | none passed unread; four not reached (2399-2550, 5808-5904, 6674-6753, 10164-10236) | all five not reached | none |
| C11 offH peak m / median km/h against the profile | s0 4.9 / −336.2; s10 2.7 / −319.2 | s0 5.6 / −441.8; s10 0.3 / −346.9 | §8.2 |

- C9 per pass (card706):
  - pass 1: take-off 477.1 km/h at row 689; flight 1.19 s; first wheel loaded at row 848.6, **50.6 m past the top** (row 798); 148.2
    km/h lost in 1.0 s; max |roll| **180.0**; collider frames in 0.2 s: 26.
  - pass 2: 477.1 km/h at row 690; 1.08 s; row 834.5, **36.5 m past**; 178.2 km/h lost; max |roll| **111.0**; 20 collider frames.
- Channel 12 is over 0 from +0.076 and +0.074 s on both flights, so the override shows on L-S4 as it does on TH.
- **On L-S4, both drivers end without a lap.** M left the road before the first jump. T reached it twice, landed 36-51 m long both
  times, and tumbled both times.

### 9.2 What the missing race_out.json leaves empty

- **No column of this scorecard is left empty by it.** Every column is read from the harness's record (§1; `card706.js` opens no
  other file). The record is whole: it carries its `end` line (`reason=stalled`, t 102.092).
- What `race_out.json` would have added is AC's own count of laps and lap times, which C2 could be checked against. On this run that
  check has nothing to check: the record has no `lap` event. **C2 is empty because no lap was completed, not because the file is
  missing.**
- acs.exe's exit code 0xC0000374 at close comes after the record's `end` line (E §13: the app closed AC at the run's end). Nothing
  in the record reads it.

## 10. car18 scored against B's registration (the chair's 09:22:47Z order)

The registration is `handback/p-d706-landing-B_2026-12-07.md` §8.3-8.5, written before the run. The record is
`e-d706\p1\car18\rec` (34 files, digest list sha256 66c7a818584a7b4e), with E's CSP log copy `car18-csp.log`. The readers:
- rows 1-9: as for car16 (§5.1, §8);
- R10, the M rows and the touchdown state: B's `runout18.js` (38bf8dfda4bf319b), `gap18.js` (ee30a8e55ddee01e), `land42.js` and
  `trace42.js`, run as B's usage gives them;
- car 0: my `h1.js` (e2cdc6049eae75fb).

Outputs are in the evidence folder:

| file | sha256 |
|---|---|
| `card_c18.out` | 84a4489edccc6bee |
| `b_c18.out` | f1df1757e3ecf7d4 |
| `ro_c18.out` (runout18, then gap18) | 0dfa864cfa436b40 |
| `land42_c18.out` (car18 beside car16) | c4e18745e2740d29 |
| `trace42_c18.out` (to +1.0 s, every 0.05 s) | 5766d5eaa3f1082b |
| `h1_c18.out` | 3141c92c04fb2238 |
| `c12_c18.out` | 6fae32b7721df3f5 |

### 10.1 The build check: the registered car ran (green)

- **M-st:** max |203| over [t1, t1 + 0.49 s] is 0.000 on both passes (≤ 0.001).
- **M-br:** 0.99 and 1.00 (≥ 0.9).
- **M-214:** 100% on both passes. The driver's touchdown t1 is 0.005 and 0.006 s before the record's.
- **CSP:** both touchdowns log "landing recovery from row 5507: … held at 0 for the first 0.50 s".
- M-gas and M-rmp are car18b's rows, not car18's.

### 10.2 B's rows, per pass

| row | bar | pass 1 (t 74.167) | pass 2 (156.429) |
|---|---|---|---|
| 1 | 0-12 m; none before 5500 | 5.8 m (5507.8) green | 5.3 m (5507.3) green |
| 2 | 0.25-0.75 m | 0.34 green | 0.41 green |
| 3 | ±2° | −1.47 green | −0.99 green |
| 4 | ≤ 50 | **324 RED** (320 with droop) | **255 RED** (247) |
| 5 | ≤ 25° / ≤ 45° | **195.6 / 179.8 RED** | **170.8 / 156.8 RED** |
| 6 | 330-450 km/h at +1.5 s | 338.8 green | **312.6 RED** |
| 7 | none over 0.05 s, none all four unloaded | green (2 touches at +0.10-0.12 s; the run of 27 from +3.17 s is outside the window, §10.3) | green (1 touch, 0.034 s) |
| 8 | ≤ 45° | 25.3 green | 24.3 green |
| 9 | both lines; 0.2-0.9 s; 0.80-1.00 | both; 0.59 s; 0.947 green | both; 0.53 s; 0.947 green |
| **R10** | \|slip\| ≤ 15° to row 5655 | **RED: 110.3°; first over 15° at +0.713 s, row 5578** | **RED: 56.0°; +0.717 s, row 5578** |
| H1 | car 0 within 1.0 m of its start | **RED by design**: a driven run (`no_input skipped=car0 driven`), car 0 up to 504.75 m from its start | (same) |
| L1 / L2 | lap 2 | not reached: no lap completed | not reached |

- B expected car18 green on rows 4, 5 and R10 on every pass. **It is red on all three, on both passes.**
- **Row 6 on pass 2** is 312.6 km/h, against B's "as car16, 345-380".

**Touchdown state, read beside R10 (land42, not scored):**
- Pass 1 landed small and level: 206 −0.49 m, roll 11.7°. car16's clean passes 2-3 landed the same way (−0.42 m / 12.1°; −0.59 m /
  11.1°) and stayed at 8.2° and 8.9°.
- Pass 2 landed like car16's pass 1: −1.66 m, 18.0°.
- **So car18 slid on the kind of touchdown that car16 rode clean.**

**What came first (trace42, both passes, checked):**
- The slip is −1.1° and −0.3° at +0.50 s, with the written steer held at 0 to there.
- The recovery's written steer leaves 0 at +0.50 s and moves at its 1.0 per s: −0.06 at +0.55 s, −0.21 at +0.70 s.
- The yaw rate climbs with it, 23 → 175 deg/s on pass 1 and 22 → 164 on pass 2.
- The slip crosses 15° at +0.71 s, with 4 wheels loaded and no brake (the brake is off from +0.25-0.30 s on both).
- inferred: the slide starts when the post-hold steer starts. I read the order of events only; which way the steer's sign turns the
  car is B's sign42.js question, which I did not run.

### 10.3 What the registered rows make of the stuck

The librarian's 03:22 reads car 1 stuck 4.6 s after pass 1's touchdown. In the record, car 1 is first under 1 km/h at +3.25 s
(`h1_c18.out`). The CSP log reads "landing recovery from row 5507 ended at row 5754 after 2.82 s". It then reads "stuck (off the
line) at row 5766; no tow to row 5766 (its road is 32 m above the car); held for the game's reset". The put-back comes at t 82.826
(+8.66 s, to row 9606).
- **No registered row reads the stuck itself.** Every window ends before it: rows 4-8 at +2.0 s, R10 at the bank entry (row 5655).
- **Every row that reads the run-out was red before it, in order:**
  - R10 at +0.713 s (row 5578);
  - row 5's roll at its maximum, 179.8° at +1.80 s (upside down);
  - row 4's 324 frames all four unloaded.
- The 27 collider touches at +3.17-3.51 s are at row 5769, every frame with all four unloaded. That is the car off the road, below
  it, where it stuck. They are listed by touches.js and lie outside row 7's window, so row 7 stays green.
- **The stuck is downstream of the slide and the roll, not a separate failure.** §19.7's third unwelcome outcome reads it: "lands at
  the top, parallel (rows 1-3 green), and still tumbles or is put back". **MET on both passes.** Pass 1 tumbled and was put back;
  pass 2 tumbled (156.8°) and the record ends at +2.81 s, at his close (librarian 03:22), at 308.2 km/h.

### 10.4 Car 0 near any pass: none

- Car 0 is read from its S samples (1,558; the harness writes no every-frame lines for car 0).
- Over −2 to +5 s of each touchdown, car 0's nearest approach to car 1 is **507.2 m** (pass 1) and **506.9 m** (pass 2). **No pass had
  car 0 nearby.**
- Car 0's six collision events (t 28.270-28.409) are at least 154.1 m from car 1. Their partner is not in the event. E's "0 car-0
  contacts" stands.

### 10.5 B's unwelcome outcomes (§8.4)

- **Falsifier for the steer** ("a pass with M-st ≤ 0.001 whose slip passes 15° before t1 + 0.5 s"): **not met**. The first frame
  over 15° is at +0.718 and +0.723 s from t1.
- **"car18 slides past 15° before the bank, starting after +0.5 s": MET on both passes.** In B's words: "the hold delays the slide
  but does not remove it. The suspect is the recovery's pull after the hold (or the bank), not the touchdown." Both slides start at
  row 5578, before the bank entry (5655).
- "Rows 1-3 red on either car": not met.
- The car18b outcomes wait for car18b's run.

**In one line:** car18 ran as registered and landed in the window both times. It held the steer at 0 for 0.5 s, then slid as the
steer came back, and tumbled both times. R10 and rows 4-5 are red on both passes, against B's expectation of green. Pass 1's stuck
follows that tumble.

NEXT: P scores car18b as §10 when E posts its record; librarian reads §10-11 of handback/p-d706-scorecard-P_2026-12-07.md when P rings after car18b
