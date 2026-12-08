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

## 11. car18b scored, beside car18; why pass 1 was put back; what stuck both; the steer and the ride beside his TH driving

The orders: 10:06:06Z (the steer's smoothness, beside his TH recorder files), 10:07:06Z (the ride columns), 10:08:56Z (score car18b:
B §8.3, R10, the M rows; name where the post-touchdown over-correction shows), 10:10:46Z (heave and height-over-road power in 1-5 Hz,
and a one-line camera-or-car answer), and 10:11:51Z (why pass 1 was put back before the jump; what stuck pass 2, beside car18's;
car18 and car18b in one table).

The record is `e-d706\p1\car18b\rec` (47 files, rec_0045 last; digest list sha256 a0f4e9e3229c2cd2), with E's CSP log copy
`car18b-csp.log`. E's §20 reads it as parked (`H car0 parked`), AC exiting 0 at his close. The readers are the same as for §10. Three
are new and mine, in the evidence folder: `why706.js` (car 1 step by step against the line, and its events), `smooth706.js` (§11.5),
and B's `sign42.js` run as its usage gives it.

**Pass numbering.** E counts three passes at the jump (64.5 s, 144 s, 224 s). The first never reached the jump (§11.3). So my
passes 1 and 2 below are E's passes 2 and 3, at touchdowns t 144.443 and 224.403.

Outputs (sha256 in §11.7): `card_c18b.out`, `b_c18b.out`, `ro_c18b.out`, `land42_c18b.out`, `trace42_c18b.out`, `c12_c18b.out`,
`sign42_c18b.out`, `h1_c18b.out`, `why_c18b_p1.out`, `why_stuck.out`, the `sm_*.out` files and `rows_shared.txt`.

### 11.1 car18 and car18b, one table (B §8.3, §19.7's rows, R10, the M rows)

| row | bar | car18 p1 (t 74.167) | car18 p2 (156.429) | car18b p1 (144.443) | car18b p2 (224.403) |
|---|---|---|---|---|---|
| M-st | max \|203\| ≤ 0.001 over [t1, t1 + 0.49 s] | 0.000 | 0.000 | 0.000 | 0.000 |
| M-br (car18) | max 202 ≥ 0.9 | 0.99 | 1.00 | (car18b: 0.00, as built) | (0.00) |
| M-gas (car18b) | min 201 / max 202 = 1.000 / 0.000 | n/a | n/a | **1.000 / 0.000** | **1.000 / 0.000** |
| M-rmp (car18b) | 202 over its ramp ≤ 0.01 | n/a | n/a | 0.003 | 0.002 |
| M-214 | 100% | 100% | 100% | 100% | 100% |
| CSP | the recovery line names the build | "held at 0 for the first 0.50 s" | (same) | "… held at 0 for the first 0.50 s; full gas, no brake for 0.50 s, then the brake at most 0.50 per s" | (same) |
| 1 | 0-12 m past the top; none before 5500 | 5.8 m | 5.3 m | 8.4 m (5510.4) | 5.7 m (5507.7) |
| 2 | CG 0.25-0.75 m | 0.34 | 0.41 | 0.42 | 0.33 |
| 3 | path − deck ±2° | −1.47 | −0.99 | −1.87 | −1.40 |
| 4 | ≤ 50 frames all four unloaded | **324 RED** | **255 RED** | **563 RED** (546 with droop) | **322 RED** (304) |
| 5 | ≤ 25° roll − road / ≤ 45° roll | **195.6 / 179.8 RED** | **170.8 / 156.8 RED** | **198.8 / 165.9 RED** | **111.9 / 97.8 RED** |
| 6 | 330-450 km/h at +1.5 s | 338.8 | **312.6 RED** | 364.5 | 365.3 |
| 7 | none over 0.05 s; none all four unloaded | green | green | green (6 touches, +0.09-0.12 s) | green (5) |
| 8 | ≤ 45° off the line at +0.75 s | 25.3 | 24.3 | 36.4 | 36.8 |
| 9 | both lines; held 0.2-0.9 s; factor 0.80-1.00 | both; 0.59; 0.947 | both; 0.53; 0.947 | both; 0.46; 0.940 | both; 0.59; 0.948 |
| **R10** | \|slip\| ≤ 15° from touchdown to row 5655 | **110.3° RED**, first > 15° at +0.713 s | **56.0° RED**, +0.717 s | **49.2° RED**, +0.665 s (row 5596) | **45.1° RED**, +0.667 s (row 5594) |
| touchdown (land42) | not scored | 206 −0.49 m, roll 11.7° | −1.66 m, 18.0° | −0.40 m, 12.2° | −0.42 m, 11.6° |
| km/h at +0.5 s | not scored | 335 | | 477 | 480 |
| H1 | car 0 within 1.0 m of its start | RED by design (driven, 504.75 m) | | **green: 0.01 m** (parked) | |
| car 0 nearest, −2..+5 s | not scored | 507.2 m | 506.9 m | 507.2 m | 507.2 m |

- **The build check is green on car18b.** It ran as registered. It held the steer at 0 and gave full gas and no brake for 0.5 s from
  t1 (t1 is 0.008 and 0.006 s before the record's touchdown). Then the brake ramped at 0.5 per s, and 214 was on for the whole window.
  `gap18.js` reads pass 1: the last flight frame is 0.011 s before touchdown, and 214 is on from −0.008 to +2.192 s. **gap18 crashes
  on pass 2** (TypeError at gap18.js:14) because the record ends 1.58 s after that touchdown. The crash is shown in `ro_c18b.out`, not
  fixed (it is B's file).
- **Pass 2's windows are cut at +1.58 s, where the record ends** (his close). Rows 4, 5 and 7 are read to there, and row 6 (+1.5 s) is
  inside it. Row 5 is red before the cut.
- **B expected car18b green on rows 4, 5 and R10, and row 6 at 355-400.** Rows 4, 5 and R10 are red on both passes. Row 6 is 364.5 and
  365.3, inside B's inference.
- **Row 9 is read from the CSP lines.** 2 "override aim from" and 2 "ended" lines, one pair a flight. Channel 12 is over 0 from
  +0.078 and +0.082 s (`c12_c18b.out`). The two takeoffs over 400 km/h at t 134.5 and 214.5 are an earlier jump, with no aim, and
  are not passes here.
- **The card columns.** The C3 distance before the first off is 4554 m (row 4560: the excursion of §11.3). Put-backs: 2 by the game
  (t 70.700 and 150.545, both to row 9606). Stalls: 2. Collision events: 711, all car 1's. Worst slide on the first lap: 30.4° at row
  2750. Front lock: 0 of 22,938 frames. Laps: 0.

**B's unwelcome outcomes (§8.4):**
- "a pass with M-st ≤ 0.001 whose slip passes 15° before t1 + 0.5 s": **not met** on either car.
- "car18 slides past 15° before the bank, starting after +0.5 s": **MET** (§10).
- "car18b slides where car18 did not": **not met**. Both slide, on every pass.
- "car18b slides past 15° within +0.5 s with M-gas and M-st green": **not met**. The first frame over 15° is at +0.673 s from t1 on
  both passes.
- "Rows 1-3 red on either car": **not met**.
- §19.7's third ("lands at the top, parallel, and still tumbles or is put back"): **MET on every pass of both cars.**

### 11.2 Where the post-touchdown over-correction shows (his 04:07 eyes: "lands well … then over-corrects into oversteer")

From `trace42_c18b.out` (every 0.05 s to +1.0 s), `sign42_c18b.out` and `why_stuck.out` (every 0.25 s to the stuck). Checked; the
two passes are alike to within a few degrees, so pass 1's figures stand for both:

- **The landing is clean, as he saw.** From +0.10 s all four wheels are loaded. Slip stays within −1.5° to +4.0° and yaw within −60
  to +9 deg/s while the steer is held at 0 (to +0.50 s). The car gains speed under the gas: 453 → 477 km/h.
- **The written steer (203) starts it.** At +0.50 s the hold ends. 203 leaves 0 and moves at its 1.0 per s: −0.063 (+0.55),
  −0.111 (+0.60), −0.162 (+0.65), −0.210 (+0.70), and the 0.25 cap at +0.75 s, held to +0.80 s.
- **The yaw follows the steer at once and leads the slip:** 8 deg/s (+0.50) → 38 → 123 → 191 → 241 → 249 (+0.75). The slip goes
  −0.2° → 1.5 → 5.9 → 12.9 → 21.1 → 31.9, and passes 15° at +0.665 s with 203 at −0.177 and the brake at 0.09. Its peak is 48.5°
  at +0.85 s.
- **The slide goes the way the steer turns** (B's `sign42.js`: "side=steer yes" on all four passes of car18 and car18b). The mean
  203 over the 0.1 s before the slide is −0.128 on car18b and −0.17 on car18. So car18b slid on less steer than car18, at 477 km/h
  against 335.
- **Then the second correction overshoots the other way.** 203 unwinds (−0.055 by +1.00 s) and the yaw reverses (−97 and −124
  deg/s at +1.00 s). The steer crosses to +0.19 and +0.25 at +1.25-1.50 s, and the slip swings through 0 to −39° (+1.50) and −131°
  (+2.25). **The car leaves the road at +1.25 s** (E's pass 2: all four off, the ground ray lost, 10.8 m off the line by row 5657),
  at the bank entry, at 366 km/h.
- **The rows that show it:** R10 (first over 15° at +0.665 s, rows 5596 and 5594); row 4 (563 and 322 frames all four unloaded, from
  +1.25 s on); row 5 (198.8° and 111.9° roll against the road). Row 8 reads 36.4° and 36.8° off the line at +0.75 s. That is the slide
  itself, inside row 8's 45° bar.
- Read only: these are the numbers, not the fix.

### 11.3 Why E's pass 1 was put back at 64.5 s, before the jump

`why_c18b_p1.out` (car 1 every 0.5 s, t 52-71, against the line) and the CSP log. Checked, except where marked:

- **The record has a hole: 1.23 s with no lines at all, t 63.166 to 64.395.** There are no S lines for either car and no A lines for
  car 1 (the last at 63.254). It is the only such hole in car18b's record. The car was in a flight that began at 61.950 at 375 km/h,
  and the first frame after the hole is its landing (64.395, 464 km/h, 6.5 m off the line).
- **The driver read the hole as a put-back.** CSP: "put back by the game at row 4505 (moved 124 m, reset counter unchanged)". The
  driver's own rule (script_opponent.lua :10) is "a put-back by the game (a teleport to the pit box: a one-step move over 20 m or a rise
  of car.resetCounter) is a fresh start there". 124 m in one step is 1.1 s at 375-464 km/h. **The reset counter did not rise:** the
  game did not move the car. inferred: the driver's step did not run during the hole, so its next step saw the flight's 124 m as a
  teleport.
- **So it stopped driving on the track at speed.** Mode 209 goes to 5 at 64.52 s ("5 held at the box after a put-back", :444). The
  speed falls 464 → 374 → 151 km/h by 65.0 s. It leaves the road at 65.255 at 110.8 km/h, and is in the air or off the road for
  5.44 s, drifting to 27 m off the line. The game's own reset (CSP "put back … at row 9606 (moved 392 m, reset counter rose)") comes
  at t 70.700. That is E's "put back to its box".
- **car18's record has one hole too** (t 33.29 to 34.04, 0.75 s). Its CSP log has no "reset counter unchanged" line, so the hole
  did not trip the rule there. T/TH and T/L-S4 have none.
- inferred: what made the hole (the game, the recorder, or the machine) is not in the record. The record and the CSP log show only
  that both the record's writer and the driver's step missed the same 1.1-1.2 s.

### 11.4 What stuck car18b's pass 2 (E's numbering), beside car18's pass 1

`why_stuck.out` (car 1 every 0.25 s from touchdown) and the CSP lines. Checked:

| | car18 pass 1 (td 74.167) | car18b E-pass 2 (td 144.443) |
|---|---|---|
| the slide | over 15° at +0.713 s; steer then crosses to +0.25 by +1.25 s | over 15° at +0.665 s; steer crosses to +0.25 by +1.50 s |
| off the road | +1.25-1.50 s, row 5627-5650, 6-9 m off the line, 340 km/h | +1.25 s, row 5657, 10.8 m off the line, 366 km/h |
| then | spins (slip to −158°, +135°) and falls: 30 m below the road and 61 m off the line by +3.25 s, where it stops (2 km/h, two wheels on terrain) | spins (slip to −131°) and is still falling at 359-366 km/h: 64 m below the road and 231 m off the line at +4.5 s |
| stuck (209 = 7) | +4.75 s; CSP "stuck (off the line) at row 5766; … its road is 32 m above the car; held for the game's reset" | +4.0 s; CSP "stuck (off the line) at row 5775; … its road is 44 m above the car" |
| put back | t 82.826 (+8.66 s), to row 9606 | t 150.545 (+6.10 s), to row 9606 |

- **The same thing stuck both: the over-correction of §11.2 put the car off the road at the bank entry.** It fell below the road, and
  the driver's tow check found its road 32-47 m above it ("no tow", so held for the game's reset).
- The difference: car18 had braked to 335 km/h, landed on the terrain below and stopped there. car18b, under full gas, left at 366
  km/h and was still in the air when the stuck was declared. The stuck is declared from the place, not the speed.
- car18b's last pass (my pass 2, E's 3) has the same CSP line ("stuck … at row 5774 … 47 m above") after the record's last frame. The
  record ends 1.58 s after that touchdown, so the record cannot show it.

### 11.5 The steer and the ride, beside his TH driving (the 10:06-10:10Z orders)

**Camera or car: the physics record is no bumpier than his own driving over the same TH stretches at the same speed. His heave in
1-5 Hz is 433 m²/s⁴ against car18b's 172, and his pitch sd 3.79° against 2.30°; only roll is higher on car18b, 2.30° against 1.90°.
So the extra bumpiness he saw from the cockpit view is the camera, not the car's body. Two things are in the physics: the road's own
bumps (height over road sd 0.037 m on TH, near run 11's 0.047 on the same stretches), and the nose's 2.5-7 Hz swing (§11.6).**

**The reader.** `smooth706.js` (evidence folder) runs one pipeline on an AI record (car 1's every-frame A lines) and on his recorder
files (lib-l310's `his-landing-2026-12-05.tgz`, jump_practice 0.1.0, 32 files, their F lines at about 100 Hz). The steps:
- **Frames:** on the road (AI: every wheel's suspension over 0.012 m; his: the recorder's air flag 0), over 100 km/h, no gap over 0.05 s.
- **Blocks:** each stretch is resampled to 100 Hz and cut into 1 s blocks.
- **The band:** band.js's 2.5-7 Hz band (a 0.4 s centred mean removed, then a 0.07 s mean).
- **Steer** in wheel degrees: the AI's normalised steer × 180 (STEER_LOCK 180 in car16's car.ini), and his recorded degrees.
  - inferred: his car's lock is the same 180. His files do not say.
  - Reversals count direction changes after a move of 1° or more.
- **Heave:** y differentiated twice (±0.03 s), the same way on both sides.
- **Height over road:** the AI's `ground` ray, in blocks over 150 km/h. His recorder has no ray, so his column **cannot be produced**.
- **Pitch and roll:** sd after a linear detrend.
- **Same stretches:** the AI's blocks and his are placed on the TH profile (B's rec706 placement). Only the 100-row bins that both
  sides cover are kept: 19 bins (`rows_shared.txt`), 59 blocks each.
- **Same speed:** the third and fourth columns keep only blocks with a median of 250-420 km/h (`KMH=250-420`).

**Commands** (in `C:\consonance-scratch\p-d706`, `PR` the TH profile l302, `ROWS` the second line of `rows_shared.txt`):
```
ROWS=$ROWS node smooth706.js his his/jump_practice $PR             > sm_his.out
ROWS=$ROWS node smooth706.js ai  <e-d706>/p1/car18b/rec $PR st      > sm_c18b.out
ROWS=$ROWS KMH=250-420 node smooth706.js his his/jump_practice $PR  > sm_his_k.out
ROWS=$ROWS KMH=250-420 node smooth706.js ai <e-d706>/p1/car18b/rec $PR st > sm_c18b_k.out
ROWS=$ROWS node smooth706.js ai <e-d706>/p1/car18/rec $PR st        > sm_c18.out
ROWS=$ROWS node smooth706.js ai <e-d706>/p1/tth/rec $PR st          > sm_tth.out      (car16, T/TH)
ROWS=$ROWS node smooth706.js ai <b-d706>/l310/ls2-run11/.../rec $PR st > sm_run11.out  (run 11, car11)
node smooth706.js ai <run 11 rec> $PR st > sm_run11_all.out;  node smooth706.js ai <car18b rec> $PR st > sm_c18b_all.out
```

**The table** (p50 / p90 over 1 s blocks; checked, from the outputs named):

| measure | **his TH** (sm_his) | **car18b** (sm_c18b) | his, 250-420 km/h (sm_his_k) | car18b, 250-420 (sm_c18b_k) | car18 | car16 T/TH | run 11 |
|---|---|---|---|---|---|---|---|
| blocks | 59 | 59 | 39 | 41 | 43 | 86 | 131 |
| km/h, block median | 356 / 468 | 308 / 455 | 315 / 390 | 308 / 392 | 308 / 434 | 315 / 444 | 336 / 447 |
| steer reversals per s (the wheel: his pad's steer; the AI's AC steer) | 0.0 / 3.0 | 0.0 / 0.0 | 1.0 / 3.0 | 0.0 / 1.0 | 0.0 / 0.0 | 0.0 / 0.0 | 0.0 / 1.0 |
| steer 2.5-7 Hz power (deg²) | **101.4** / 214.0 | **0.9** / 8.9 | 113.0 / 240.1 | 1.0 / 10.4 | 1.3 / 9.4 | 1.2 / 7.9 | 1.1 / 5.3 |
| steer 2.5-7 Hz p2p (wheel deg) | 39.0 / 61.8 | 3.9 / 12.1 | 43.9 / 64.3 | 4.5 / 12.4 | 4.8 / 12.2 | 4.4 / 12.2 | 4.5 / 9.8 |
| written 203: reversals per s | cannot (no 203) | **18.0** / 41.0 | cannot | 18.0 / 40.0 | 18.0 / 38.0 | 18.0 / 41.0 | 18.0 / 37.0 |
| written 203: 2.5-7 Hz power (deg²) | cannot | 3.8 / 23.3 | cannot | 4.1 / 25.5 | 4.8 / 22.3 | 3.8 / 22.3 | 5.8 / 22.6 |
| **nose p2p, 2.5-7 Hz (deg)** | cannot (no heading) | **3.65** / 8.62 | cannot | 4.17 / 9.35 | 4.18 / 8.54 | 4.24 / 8.55 | 4.46 / 6.55 |
| heave: vertical accel sd (m/s²) | 29.67 / 46.50 | 19.73 / 33.56 | 30.23 / 48.61 | 22.49 / 33.56 | 19.62 / 33.83 | 19.77 / 37.15 | 23.14 / 42.21 |
| **heave power, 1-5 Hz (m²/s⁴)** | **433** / 1424 | **132** / 1082 | **433** / 1868 | **172** / 1093 | 115 / 1052 | 175 / 1013 | 256 / 810 |
| heave dominant frequency | 1 Hz | 1 Hz | 1 Hz | 1 Hz | 1 Hz | 1 Hz | 1 Hz |
| height over road sd (m), > 150 km/h | cannot (no ray) | **0.036** / 0.079 | cannot | 0.037 / 0.089 | 0.035 / 0.078 | 0.036 / 0.078 | 0.047 / 0.088 |
| **height over road power, 1-5 Hz (m² × 10⁻⁶)** | cannot | **1283** / 5962 | cannot | 1375 / 7792 | 1186 / 5832 | 1296 / 5991 | 2103 / 6985 |
| pitch sd on the ground (deg) | 3.15 / 9.91 | 1.94 / 3.50 | 3.79 / 10.22 | 2.30 / 3.51 | 2.08 / 3.49 | 2.08 / 3.46 | 1.83 / 5.10 |
| roll sd on the ground (deg) | 2.20 / 4.46 | 2.23 / 4.07 | 1.90 / 4.13 | 2.30 / 4.05 | 2.27 / 4.30 | 1.89 / 4.06 | 1.75 / 4.05 |

What the table says, checked unless marked:
- **The wheel he watches (AC's steer) is not where the AI's jank is.** In 2.5-7 Hz its p2p is 3.9° against his pad's 39°, and it
  makes no 1° reversals in a typical second. The written 203 is jittery: it moves by 1-3 wheel degrees step to step (t 110.00-110.12
  in the raw lines: −0.133, −0.126, −0.119, … −0.069, −0.083), 18 reversals of 1° or more a second at 100 Hz. AC's steer follows it as
  a smooth ramp (−0.129 → −0.098 over the same 0.12 s), so the jitter is filtered out before the wheel.
- **The nose is where it is.** car18b's nose swings 3.65° p2p in 2.5-7 Hz on the shared stretches, and 3.96° (p90 7.09; 153 blocks)
  over its whole record (`sm_c18b_all.out`). That is the "nose-swing item" of L, the same on car18, car16 and run 11 (4.18-4.46°
  on the same stretches). His side has no heading, so his nose cannot be put beside it.
- **The ride.** The heave's dominant frequency is 1 Hz on every side: the road's rises and dips taken at 300-450 km/h. In 1-5 Hz,
  car18b's heave power is under his: 132 against 433 on the same stretches, and 172 against 433 at the same speed. The height over
  the road reads 0.036 m on car18b, about as car18 and car16 (0.035-0.036), below run 11's 0.047 on the same stretches. B's
  oval reference was 0.006 (`p-l292-run6-jackride-B`), from a different reader. Read only: the numbers, not the fix.

### 11.6 The bar for car17's rebase: the nose number

- **On `smooth706.js` (st rule): car18b reads 3.96° p50 (p90 7.09, 153 blocks) over its whole record, 3.65° (8.62, 59 blocks) on the
  stretches his files cover.**
- **Run 11, on the same reader, reads 3.40° (p90 6.96, 466 blocks).** B's figure is 3.24° (p90 5.45, 148 blocks), from B's `band.js`
  (sha256 df8f90710ef8e7a3). **That file is not on D, and I did not reproduce its figure.** I tried four ground rules on run 11 (the
  outputs are not kept; the commands are `node smooth706.js ai <run 11 rec> $PR <rule>`):

| rule | p50 | p90 | blocks |
|---|---|---|---|
| all four lk over 0 | 4.48 | 9.68 | 230 |
| lk and suspension | 4.29 | 9.92 | 205 |
| no ground test | 4.10 | 8.10 | 717 |
| the ground ray and suspension | 3.40 | 8.37 | 463 |
| suspension (the rule used) | 3.40 | 6.96 | 466 |

  The rule used is the closest median, not a match. inferred: band.js keeps blocks by a test its text does not state.
- **So C should register car17 against a figure on one reader.** Either car18b's 3.96° and run 11's 3.40° on `smooth706.js`, or both
  re-read with B's band.js on L. Mixing B's 3.24° with this reader's numbers would compare two instruments.

### 11.7 Evidence (sha256, first 16)

| file | sha256 |
|---|---|
| `card_c18b.out` | 76acbc593adf8d06 |
| `b_c18b.out` | 8940cb8aeee881bc |
| `ro_c18b.out` | e3e4ff795e5d7b42 |
| `land42_c18b.out` | 17e2fb5bca8bd351 |
| `trace42_c18b.out` | d89af171b88f48a1 |
| `c12_c18b.out` | 97de6ef72586fd0f |
| `sign42_c18b.out` | 7a17db6bef90d781 |
| `h1_c18b.out` | a2707c1429ce69fb |
| `why706.js` | df68f77eeb8a84fc |
| `why_c18b_p1.out` | 03bc60e2f82e6da4 |
| `why_stuck.out` | f02ca9e1c9e0be1f |
| `smooth706.js` | 280d1e6a9c061d53 |
| `rows_shared.txt` | 62e695e8ea6f448c |
| `sm_his.out` | 3793f1ed72e90467 |
| `sm_c18b.out` | 109a0de5a90dc509 |
| `sm_his_k.out` | 500872f7036f6abc |
| `sm_c18b_k.out` | 91b30060e540820d |
| `sm_c18.out` | a42f094b7a31a631 |
| `sm_tth.out` | ea480df28d607619 |
| `sm_run11.out` | 2903aab5fd2e279c |
| `sm_run11_all.out` | a806acaa4823d615 |
| `sm_c18b_all.out` | 64e33a36770f0ebf |
| `sm_his_all.out` | 7bf68e7da5c6b83c |

`why706.js` and `smooth706.js` read B's `rec706.js` from B's readers folder beside this one, as `row46.js` does (§5.1), or from the path in `B706`. B's `sign42.js`, `runout18.js`, `gap18.js`, `land42.js` and `trace42.js` are B's, in `p-d706-landing-B_2026-12-07_evidence` (the car18 pair in its `car18/`), run as their usage gives them.

**In one line:** car18b ran as registered. It landed clean and level both times, then slid at +0.665 s as the recovery's steer came
back. That is the over-correction he saw: the yaw leads the slip, the slide goes the steer's way, and the counter-steer throws it off
the road at the bank. It got stuck below the road as car18 did. E's pass 1 was no crash: the driver read a 1.2 s hole in its own steps
as a teleport. The ride in the record is no bumpier than his, so the bumpiness he saw is the camera. The jank is the nose's 2.5-7 Hz
swing, about 3.7-4.0°, which becomes car17's bar.

## 12. car19c read before its run, blocking only, as the non-author (the chair's 10:40:25Z order)

The car is C's car19c (handback/p-d706-car17-C_2026-12-07.md, 8d27c4442): list sha256 e16f1139…, script aaf3702a0c61f780, built on
B's car19 (list 8e86da1f…, script 9b2408d561f501b5). Read only; no AC. **No blocker.** One thing named for the score (12.2).

### 12.1 It differs from car19 only in the intercept law (checked)

- Both trees pass `sha256sum -c` against their lists: 121 files each. The lists differ on one line, `data/script_opponent.lua`.
- **The change is car17's own, read independently of C's diff file.** I unpacked `script_opponent.lua` from L310's `car15.tgz` and
  `car17.tgz` on D (sha256 992a17829cb1bca1 and e2a7aaa9e6c273e8, the hashes C names). The `<`/`>` lines of `diff car15 car17` and of
  `diff car19 car19c` are byte-equal (`cmp`): 81 lines each. That is the ICPT constants, `lineAt`, `interceptSteer`, its call in the
  line law, the drift loop's aim, and the `icptActiveWas` line.

### 12.2 The cap bounds the steer it writes: yes for 203; the rear drift loop is not under it (checked, from the script)

- **203 (Data.steer, `autoSteer`) is bounded.** `interceptSteer` returns through `profileSteer` (:953-956), before the landing recovery
  (:1795-1810) acts on `steer`. So the recovery shapes C-I1's steer:
  - it is held at 0 to +1.3 s;
  - then it is clamped to ±0.25 at 0.5 per s until LAND_REC_S 2.0 s;
  - then it rejoins at 0.5 per s.
  The lip step replaces the recovery as in car19. In a flight the steer is 0 and `airSteer` drives (unchanged).
- **The rear wheels are not under the hold or the cap.** `updateSteer` (:1088-1110) drives the rear wheels (`steeringAngleRear` →
  `wheel_RL/RR`, :1896-1900) by the drift loop. In car19 its aim is the written steer, which is 0 in the hold. In car19c, whenever
  `interceptSteer` ran that step (every ground step at 100 km/h or more, the hold included), the aim is `-icptNose`. That is C-I1's
  line-turn target −K_S κ_L:
  - clamped only to ±1;
  - rate-limited at 1.0 per s;
  - after a flight it **starts at the target, not from 0** (`icptActiveWas` is false in the air).
  C names this in its §1 ("the drift loop aims at the line's turn whenever C-I1 ran that step"). It is not among its unwelcome
  outcomes.
  - inferred: in the hold, car19c's rear steer acts where car19's held 0 did not.
  - It is recorded on channel 211 (the drift loop's output). If car19c slides in the first 1.3 s where car19 did not, 211 is the
    first place to read.
  - Not a blocker: it is C-I1 as registered, and the record can show it.

### 12.3 The bar can be scored from E's record, with a block margin to watch (checked)

- I ran the registered reader (`smooth706.js` at 9654c72c1, sha256 280d1e6a9c061d53, `st`, all rows) on E's car19 record
  (`e-d706\p1\car19\rec`, rec_0034 last, closed, `H car0 parked`). It reads nose p50 **3.98°** (p90 7.09) on **109 blocks**
  (`sm_c19_all.out`). Every column the reader needs is in E's 81-column record.
- **The margin:** 109 blocks from a 170 s record, all at rows 59-5582, because the car never drives past the landing. §3.1's floor is
  100 blocks, below which the bar reads "not reached". A car19c run as short as car19's, or one stuck sooner, could fall under it.
  So **E should let car19c's run go its length** (CAP_S 480) unless the chair says otherwise.

### 12.4 Nothing touches car 0 (checked)

- `script.lua:30` loads the driver only for `car.index ~= 0` ("Car 0 runs exactly as before"). `script.lua` is byte-equal in both
  lists, and the change is inside `script_opponent.lua` alone.
- E's car19 run was parked (`H car0 parked`).

**In one line:** car19c is car19 plus car17's 81 lines exactly. The cap and the hold bound the steer it writes on 203, but not the
rear drift loop, which aims at the intercept target from the first ground step. The bar is scorable on E's record format with a thin
margin over 100 blocks. Car 0 is untouched. No blocker.

## 13. car19 scored (the chair's 10:40:25Z order, job 2): it lands smooth, then runs wide where the line bends during the hold

The registration is B's `handback/p-d706-zone-B_2026-12-07.md` §11 (3d46f775b; unchanged at 22a09516c): R10 to row 5655 and on to
5700, the hold, his hand-back rate, rows 4 and 5, the put-back. The chair adds: row 8 at the bank, the steer and ride numbers, and
smooth706's nose. His eyes, 04:39: "lands smooth but doesn't aim left into the banking for the next right turn".

The record is `e-d706\p1\car19\rec` (rec_0034 last; 170.04 s; `H car0 parked`), with E's CSP log copy `car19-csp.log`. The readers
are §10-11's, plus a new one of mine, `wide706.js` (evidence folder). It reads where the car is against the line's own turn:
- **One sign for the whole run-out:** the direction of the bend from row 5650 to 5800, which turns 79.8°. So no handedness is
  assumed.
  - `in m` is the car's offset from the line: + toward the inside of that bend, − toward its outside.
  - `nose` is the car's heading less the line's, with the same sign.
- It also scores B's hold, rate, R10-to-5700 and put-back rows from the every-frame lines.

inferred, from his words: the 79.8° bend from row 5650 is his "next right turn". Rows 5506 to 5600 bend 4.8° the other way. That is
his "aim left into the banking".

### 13.1 The rows (checked)

| row | bar | pass 1 (t 74.761) | pass 2 (164.047) |
|---|---|---|---|
| build: M-st / M-gas / M-rmp / M-214 | as car18b | 0.000 / 1.000-0.000 / 0.003 / 100% | 0.000 / 1.000-0.000 / 0.003 / 100% |
| **hold** (B §11) | 203 = 0 on every frame to +1.3 s | **green**: 203 first leaves 0 at t1 + 1.298 s (−0.002). wide706 prints 0.002 RED over [t1, t1 + 1.3] for the 2 ms of the driver's own clock against the record's | **green**: first off 0 at t1 + 1.299 s |
| **his hand-back rate** (B §11) | while 214 = 1, \|Δ203\| over 0.1 s ≤ 0.055 | **green, 0.053**, with the driver steering (209 = 1); see the note | **green, 0.053** |
| **R10 to 5655** | \|slip\| ≤ 15° | **green, 4.4°** | **green, 3.9°** |
| **R10 to 5700** (B's extension) | \|slip\| ≤ 15° | **green, 13.5°** | **green, 12.8°** |
| slip after 5700 (not scored) | | over 15° at +1.637 s, row ~5705; peak **27.6°** at +1.99 s | +1.638 s; **27.1°** at +1.97 s |
| 1 / 2 / 3 | 0-12 m; 0.25-0.75; ±2° | 4.5 m; 0.38; −1.02 | 6.1 m; 0.34; −1.47 |
| 4 | ≤ 50 all four unloaded to +2.0 s | **0** green | **0** green |
| 5 | ≤ 25° roll − road / ≤ 45° roll | **40.6 RED** (at +1.99 s) / 12.8 | **36.7 RED** (+2.00 s) / 10.5 |
| 6 | 330-450 km/h at +1.5 s | 372.8 | 370.5 |
| 7 | none over 0.05 s; none all four unloaded | green (the touches at +1.93-2.0 s are single frames, rows 5727-5730) | green |
| 8 | ≤ 45° off the line at +0.75 s | −4.8 green | −4.8 green |
| **row 8 at the bank** (the chair) | heading off the line | at the bank entry (row 5657, +1.2 s): nose **+3.1°**, 11.1 m inside; at 5700 (+1.6 s): **−16.9°**; at 5719 (+1.8 s): **−50.7°** | at 5659: +3.4°, 9.3 m inside; at 5701: −17.5°; at 5720: −51.5° |
| 9 | both lines; held 0.2-0.9 s; factor 0.80-1.00 | both; 0.51 s; 0.957 | both; 0.55 s; 0.941 |
| **put-back** (B §11) | every put-back line "reset counter rose"; any "not a put-back" line recorded | **green**: one line, "put back by the game at row 9606 (moved 908 m, reset counter rose)"; no "not a put-back" line | the same ("moved 915 m … rose"), after the record's last frame |
| H1, car 0 | within 1.0 m; nearest | green, 0.01 m; nearest 506.9 m | 507.3 m |
| off the road | | all four off at **+2.081 s, row 5733.4**, 267 km/h, **5.7 m outside**, nose −76.9° | **+2.049 s, row 5733.2**, 275 km/h, 5.8 m outside |
| stuck | | 209 = 7 at +4.46 s, row 5764. CSP "stuck (off the line) at row 5768; … its road is 66 m below the car" | +4.44 s, row 5767; "… row 5771 … 66 m below" |

- **The two passes are alike to a tenth of a metre and a degree.** Every figure below is pass 1's, and pass 2's is within the table.
- **The rate note.** 214 stays 1 to the stuck (+4.46 s), because the recovery never rejoins: the CSP has "landing recovery from row
  5506 ended at row 83 after 9.14 s". Read over every frame with 214 = 1, the rate is 0.519 at +4.462 s: that is the stuck hold
  setting the steer to 0 (209 = 7), not the recovery. B's text reads the rate while 214 = 1. I score it with the driver steering
  (209 = 1), and I give the literal figure here for the librarian's ruling. It changes nothing about where the car went.
- **`gap18.js` crashes on pass 2**, as on car18b. Here the cause is that 214 is still on when the record ends (+6.0 s). It is shown
  in `ro_c19.out`, not fixed (it is B's file).
- **The card:**
  - C3: 5728 m (row 5734; all four unloaded 4.99 s, 267 km/h: the run-out below);
  - put-backs: 1 in the record (t 81.822, to row 9606);
  - stalls: 1; collision events: 414;
  - front lock: 0 of 24,885;
  - laps: 0;
  - jump passes: 2. Each lost only 24-26 km/h in the first second (car18b: 85-86), and max |roll| over 2.0 s was 18.5° and
    11.7°: no tumble in the window.

### 13.2 Where it runs wide (his 04:39 eyes)

From `wide_c19.out` (every 0.1 s to +3.0 s). car16's clean passes 2 and 3 (`wide_tth.out`) ride the same rows, as the reference:

| +s | row | the line's turn over 20 rows | car19: in m / nose / 203 / slip | car16 pass 2: in m / nose / 203 |
|---|---|---|---|---|
| 0.0 | 5507-5509 | 0 | +1.7 / −1.3 / 0 / 3.6 | +0.4 / −2.6 / −0.009 |
| 0.3 | 5541-5544 | **−2.0** (the left bend, by his words) | +3.0 / +3.0 / **0** / −0.3 | +0.1 / −9.4 / **−0.009, after −0.104 at +0.1** |
| 0.6 | 5568-5584 | −0.1 to −1.3 | +5.9 / +5.3 / 0 / 0.0 | −0.1 / −1.1 / −0.023 |
| 1.0 | 5607-5635 | 0 | +9.9 / +3.5 / 0 / −0.1 | +0.1 / −2.3 / +0.006 |
| 1.2 | 5627-5657 | 0 (the bank entry at 5655) | **+11.1** / +3.1 / 0 / −0.1 | −0.1 / +1.5 / +0.008 |
| 1.4 | 5648-5678 | +1.1 | +12.2 / +0.6 / **−0.056** / 2.2 | −0.1 / +1.5 / −0.009 |
| 1.6 | 5669-5699 | +4.4 (the right bend starts) | +12.3 / **−16.9** / −0.155 / 13.2 | 0.0 / −2.1 / −0.024 |
| 1.8 | 5690-5719 | +8.9 | +7.6 / **−50.7** / **−0.250** / 23.9 | +0.1 / −1.0 / −0.007 |
| 2.0 | 5710-5731 | +13.1 | −2.1 / −78.8 / −0.172 / **27.5** | 0.0 / +1.6 / **+0.025** |
| 2.1 | 5719-5734 | +14.7 | **−6.6, all four off** (row 5733-5734) | −0.1 / +3.2 / +0.044 |
| 2.6-3.0 | car16 to 5762-5791 | +20 to +25 | (off the road) | −1.3 to −2.0 / +6.5 to +12.0 / **+0.11 to +0.13** |

**Where it runs wide: during the hold, from touchdown to row ~5680 (+1.3 s), through the line's left bend (rows 5506-5600, 4.8°).**
- With 203 held at 0, car19 goes straight through it. Its nose stays 3-5° toward the inside of the coming right bend.
- It ends **11-12 m off the line on that side by the bank entry** (row 5657, +1.2 s). That is the right side, if the bend is his
  right turn.
- car16's recovery steered into the left bend at once (−0.104 at +0.1 s). It kept within **0.5 m** of the line to row 5738, and within 2.0 m to row 5790.

**Then the recovery's steer comes back the wrong way for the bend ahead.** At +1.3 s the line law asks for the line, which is now
11-12 m to the car's left (the outside of the right bend).
- 203 moves at 0.5 per s, within B's rate: −0.056 (+1.4), −0.155 (+1.6), −0.25 cap (+1.8 s). That is toward the line,
  and away from the right bend that starts at row ~5680.
- The nose swings out with it: −16.9° at row 5699, −50.7° at 5719, −78.8° at 5731.
- The slip follows it, as on car18 and car18b (B's sign42: "side=steer yes" on both passes). It passes 15° at +1.637 s, just past
  row 5700, and peaks at 27.6°.
- The car crosses the line (−2.1 m at +2.0 s) and **leaves the road on the outside of the right bend at row 5733, 5.7 m out, at
  267 km/h**, with 203 at −0.13.
- car16 at the same rows steers **+0.11 to +0.13 into the bend**, the opposite sign.

**In his words: it does not aim left into the banking.** The hold keeps the wheel straight through the left bend. Then the correction
toward the line is a left turn too late. It is taken where the road already turns right, so it carries the car off the outside.

### 13.3 B's unwelcome outcome (§11) and falsifiers

- **"car19 does not slide, but runs wide at the bank entry and leaves the road on the outside, its steer at 0 or under 0.25": MET in
  substance on both passes, not word for word.**
  - It is wide at the bank entry: 11-12 m off the line with the steer at 0.
  - It leaves the road on the outside of the bend with 203 at −0.13, under 0.25.
  - But the wide side at the bank entry is the inside of the coming bend. The car crosses the line and goes off the outside only
    after the recovery's steer returns.
  - And it does slide, 27.6°, though only after row 5700. So R10, as extended, stays green.
- **The falsifier "slides past 15° before row 5655 on 2 of 3 passes": not met** (4.4° and 3.9°). The hand-back rate is not shown
  to be the cause.
- **The falsifier "leaves the road wide at the bank with no slide": not met as worded either.** Both outcomes B named are partly
  true. The record says the hold is what puts the car 11-12 m off the line, and the rejoin's direction is what takes it off. Which
  of B's two readings that is, B and the librarian rule.
- inferred, read only: the hold that fixed the slide in the first 1.3 s is the same hold that keeps the wheel straight through this
  track's left bend. B's §11 already named it: "the hold is then too long for this bank, however right it is for his body".

### 13.4 The nose and the ride (smooth706.js at 9654c72c1, sha256 280d1e6a…)

| measure (p50 / p90) | car19, whole record | car19, shared stretches | car18b, shared (§11.5) | his, shared |
|---|---|---|---|---|
| blocks | 109 | 45 | 59 | 59 |
| **nose p2p, 2.5-7 Hz (deg)** | **3.98** / 7.09 | 4.03 / 8.31 | 3.65 / 8.62 | cannot |
| AC steer 2.5-7 Hz p2p (wheel deg) | 4.3 / 10.9 | 4.7 / 12.3 | 3.9 / 12.1 | 39.0 / 61.8 |
| written 203: reversals per s / band power | 25.0 / 3.7 | 20.0 / 4.3 | 18.0 / 3.8 | cannot |
| heave power 1-5 Hz (m²/s⁴) | 155 / 1044 | 143 / 1044 | 132 / 1082 | 433 / 1424 |
| height over road sd (m) | 0.036 / 0.070 | 0.036 / 0.079 | 0.036 / 0.079 | cannot |
| pitch / roll sd (deg) | 1.73 / 1.65 | 1.87 / 1.97 | 1.94 / 2.23 | 3.15 / 2.20 |

- car19's nose is car18b's (3.98° against 3.96° on the whole record). It changed only the run-out, so the jank is unchanged, as C's
  §3.1 inferred. car19c's bar stays 2.62°.
- At 250-420 km/h on the shared stretches (`sm_c19_k.out`, 32 blocks):
  - car19's heave power is 161 against his 433;
  - pitch sd 2.33° against his 3.79°;
  - roll sd 2.41° against his 1.90°.
  So the record is as §11.5 found: no bumpier than his, apart from roll.

**In one line:** car19 lands smooth and does not slide through the bank entry (R10 green to 5655 and to 5700, rows 4, 6 and 8
green). But with the wheel held straight for 1.3 s it misses the line's left bend and sits 11-12 m off at the bank entry. The steer
that then pulls it back toward the line turns it out of the right bend: it slides 27°, crosses the line and leaves the road on the
outside at row 5733 on both passes, then sticks. Row 5 is red at the end of the window. B's named unwelcome outcome is met in
substance.

### 13.5 Evidence (sha256, first 16)

| file | sha256 |
|---|---|
| `wide706.js` | a37ae61b87b5d4e1 |
| `wide_c19.out` | 6ade5f3ce45df925 |
| `wide_tth.out` | c7ee8741b786c481 |
| `card_c19.out` | 26ed649edc2e2f40 |
| `b_c19.out` | 787ae832c11f2796 |
| `ro_c19.out` | 003b80bb2a86d645 |
| `land42_c19.out` | 417dcfb385cacf41 |
| `trace42_c19.out` | 12a2f8da548dcf3d |
| `sign42_c19.out` | 253058bad9a6a9c4 |
| `c12_c19.out` | ba1934917dd7a28c |
| `h1_c19.out` | 1119572c60d6d0b6 |
| `sm_c19_all.out` | 8e4c340e2534b324 |
| `sm_c19.out` | 9b9989a730c1fbbc |
| `sm_c19_k.out` | 9ed4c53da8f4e8d3 |

Commands, in `C:consonance-scratchp-d706` (`PR` the TH profile l302): `node wide706.js <car19 rec> $PR 3.0 0.1` and the same on `tth/rec` (car16); the rows as in §10-11 (`card706.js`, B's `flt`, `hdg075`, `rollbank score`, `touches`, `row46.js`, `runout18` and `gap18`, `land42`, `trace42 <prof> <rec> 2.0 0.1`, `sign42`, `c12.js`, `h1.js <rec> 74.761 164.047`); the nose and ride as §11.5 with `smooth706.js` at 9654c72c1. `wide706.js` reads B's `rec706.js` as `row46.js` does, or from `B706`.

## 14. car19c's two exits (the chair's 10:53:55Z order): both leave at the start of the left kerb's gap, rows 3103-3156

car19c ran before the chair's withdrawal reached E (E, 04:46-04:51; the restore read SAME, the track BYTE-EQUAL). His eyes, 04:50:
"it never reached the jump, and drove off where the kerb comes and goes". The record is `e-d706\p1\car19c\rec`, with
`car19c-csp.log` beside it.

**The rows the order names are where the car came to rest, not where it left.** The CSP log has:
- "stuck (off the line) at row 3261; … its road is 73 m above the car";
- "stuck (no ground) at row 4252; … its road is 53 m above the car".

Both departures are earlier, at the same place on the two laps:
- **Lap 1:** last wheel loaded at t 47.462. Over air at **t 47.466, row 3140.5, 280 km/h**.
- **Lap 2:** last wheel loaded at t 109.900. Over air at **t 109.903, row 3142.2, 279 km/h**.
- "Over air" means no `1ROAD` surface within 3 m below the car's centre and no wheel loaded.

What happened after each departure:
- **Lap 1** came down at t 49.8 on the paved pit area, a `1ROAD` surface in another of the track's model files, 22 m below rows
  3189-3232. It moved about on it for 8 s, then dropped off its edge at about t 58. It was 98 m below the line by t 62, when the
  CSP logged the stuck at row 3261.
- **Lap 2** fell straight to the ground. Rows 4252-4262 are only the line passing overhead where it landed.

**The reader is new: `exit706.js`.** It reads the road from the track's own physics meshes, in place and read-only, with A's
`kn5.cjs` (`lines-l302/tools/A`).
- The meshes are every `1ROAD_*` mesh in all five model files the layout loads. `1ROAD_KERB_L` and `1ROAD_KERB_R` are the kerbs;
  the rest is the deck.
- **The cross-section:** at each row it walks out from the line point along the line's left normal and back the other way, every
  0.05 m. At each step it keeps the upward-facing `1ROAD` triangle nearest the line's height. The road's edge is where that runs out.
- **Left** is `cross(up, t)`, which car17's `interceptSteer` calls "n-hat its left". Three things agree on the side: the kerb meshes
  on that side are named `_L`, and the car's FL and RL wheels lost their load first (AC's wheel order).
- **"car16's law"** is car19's `profileSteer` without the intercept (script :851-913): two aim points, the PID with
  kP = clamp(|d|/2, 1, 4) and kD 0.1, the pull 0.065 per m, and the bank feed-forward. It is computed in the car's plane, with up
  taken as the road's normal under the car.
  - **Checked against car19's own record**, where that law wrote 203. The gap between the two (`law16_check_c19.out`):
    p50 0.007, p90 0.026, max 0.069 over t 46-52 (rows 2850-3410, 2370 frames); p50 0.007 / p90 0.026 over t 135-141; p50 0.010 /
    p90 0.031 / max 0.21 over t 20-45.
  - Where no road lies under the car, up falls back to vertical; the table marks those frames with bank 0.

### 14.1 The two exits, offset to the line and to the road edge (checked)

| | lap 1 | lap 2 |
|---|---|---|
| left wheels unloaded (FL, then RL) | t 47.027 and 47.069, rows ~3101-3104 | t 109.434 and 109.474, rows ~3101-3104 |
| all four unloaded first | t 47.152 (event "takeoff" 47.146), row ~3112 | t 109.597 (takeoff 109.563) |
| over air (no road under the centre) | t 47.466, row 3140.5, 280 km/h | t 109.903, row 3142.2, 279 km/h |
| **offset to the line there** | **+4.77 m (left)** | **+4.92 m (left)** |
| **the road's left edge there** | 4.82 m from the line: **the car's centre is at the edge**, half the car over it | 4.97 m: at the edge |
| the road's right edge there | 13.33 m | 13.18 m |
| speed into the gap → over air | 365 → 280 km/h | 365 → 279 km/h |
| at row 3096-3098 (0.5 s before), on the kerb | +2.25 m, edge 4.37 m, margin 2.13 m, kerb under the car (1.60-4.40) | +2.30 m, edge 4.52 m, margin 2.23 m |
| at row 3106-3108 (0.4 s before), first rows of the gap | **+2.42 m, edge 2.32 m, margin −0.10 m** | **+2.41 m, edge 2.47 m, margin +0.07 m** |

**car19 and car16 on the same rows** (car16's law, in its own record), 4-wheel frames at 0.05 s:
- over rows 2850-3160, at most 0.73 m off the line (car19) and 0.77 m (car16);
- over rows 3095-3145, at most **0.33 m** left (both).

car19c on the same rows: up to 4.72 m off the line, 2.41 m of it to the left.

### 14.2 The kerb's gaps there (checked; `gap_3100.out`, every 4 rows; `exit_c19c.out`, every row)

Rows are 1 m of the line here (s_m 3103 at row 3103). The left side, from row 2941:

| rows | left kerb | its width | the road's left edge from the line | right edge |
|---|---|---|---|---|
| 2941-2996 | KERB_L, with one-row breaks at 2953, 2973 and 2996 (inferred: seams between kerb pieces) | 0.05-1.85 m | 2.2-4.4 m | 12.3-13.2 m |
| 2997-3102 | KERB_L | 1.80-2.85 m | 3.4-4.8 m (the kerb's outer edge) | 12.1-16.2 m |
| **3103-3156** | **none: 54 m with no kerb** | — | **2.32 m at 3106**, widening to 6.0 m at 3154 | 15.7 → 12.0 m |
| 3157-3288 | KERB_L | 2.00-2.95 m | 8.9-15.5 m | 2.4-11.6 m |

**The gap's first row is where the edge steps in.**
- At row 3102 the kerb's outer edge, the road's edge, is 4.80 m left of the line. At row 3106 the deck's own edge is 2.32 m from it,
  with nothing outboard: 2.5 m of road gone at once.
- No other model's `1ROAD` surface fills the gap at the road's height. I re-ran it with all five files.
- No kerb on the right side, rows 3086-3170.

At rows 3261 and 4252, where the car came to rest, the road overhead is not where it left:
- the left kerb is continuous at row 3261 (3157-3288);
- the car was never on the road near row 4252.

### 14.3 What car17's intercept wrote against what car16's law would have (lap 1; lap 2 below the table)

203's sign: − steers left (toward the line when the car is right of it), + steers right. The law reproduces car19's 203 in sign and
size, as above.

| +s | row | line m | edge m / margin | intercept's 203 (recorded) | car16's law (from this state) | its bank feed-forward |
|---|---|---|---|---|---|---|
| −2.5 | 2912 | **−4.59** (right) | 3.52 / 8.12 | **+0.136** | **−0.852** (full lock left, plus the bank's +0.15) | +0.148 |
| −1.5 | 3006 | −2.70 | 4.72 / 7.42 | +0.118 | −0.764 | +0.152 |
| −1.0 | 3049 | +0.20 (crossing) | 3.97 / 3.77 | +0.059 | +0.165 | +0.049 |
| −0.7 | 3077 | +1.45 | 3.42 / 1.98 | +0.107 | +0.280 | +0.004 |
| −0.5 | 3096 | +2.25 (on the kerb) | 4.37 / 2.13 | **+0.022** | **+0.253** | −0.005 |
| −0.4 | 3106 | +2.42 (gap) | **2.32 / −0.10** | **+0.018** | **+0.360** | 0.000 |
| −0.3 | 3116 | +2.59 | 2.97 / 0.39 | +0.049 | +0.360 | −0.004 |
| −0.2 | 3125 | +3.20 | 3.57 / 0.37 | +0.057 | +0.579 | 0.000 |
| −0.1 | 3133 | +4.00 | 4.32 / 0.33 | +0.068 | +0.938 | +0.004 |
| 0.0 | 3140.5 | +4.77 | 4.82 / 0.06 | +0.313 | +1.008 | +0.008 |

Lap 2 at the same steps: line m −4.64, −2.58, +0.31, +1.57, +2.30, +2.41, +2.69, +3.36, +4.17, +4.92; the intercept's 203 +0.135,
+0.117, +0.057, +0.099, +0.015, +0.063, +0.050, +0.234, +0.186, +0.320; car16's law −0.836, −0.742, +0.142, +0.280, +0.264, +0.229,
+0.393, +0.638, +1.004, +1.009.

**Before the line (−2.5 to −1.2 s, rows 2912-3030).** The car was 4.6-1.1 m to the right of the line, travelling parallel to the line and
then up to 4° toward it, with its body yawed 17-24° right (the crab of C §1's drift loop, aimed at the line's turn).
- The intercept wrote +0.08 to +0.15. That is about the bank's own turn: car16's law's feed-forward there is +0.12 to +0.20.
- So it let a miss of up to 4.7 m stand while the course closed. It aims to meet the line D = max(20, V × 0.6) ≈ 50-60 m on, not to
  bring the car back to it.
- car16's law, from the same state, asks full lock toward the line (−0.85 with the feed-forward).

**Through the line and onto the kerb (−1.0 to −0.5 s).**
- The car crossed the line at about row 3045 and went on left: +2.25 m by row 3096, on the kerb's inner half.
- The intercept wrote +0.02 to +0.11 against car16's law's +0.17 to +0.28.

**Into the gap (−0.4 s to the departure).**
- At row 3103 the kerb ends and the edge steps in to 2.3 m. The car's centre, at +2.42 m, is at the edge, and its left wheels are
  over it: FL and RL unloaded at rows ~3101-3104.
- Over the next 0.4 s the intercept wrote +0.02 to +0.07 (lap 2: +0.05 to +0.23). car16's law, from the same states, asks +0.36 to +0.94
  (lap 2: +0.23 to +1.00). Then it was +0.31 against +1.0 as the car left at row 3140.
- The car's travel turned further left, from about +1.5° to +6° against the line. It lost 85 km/h and went over the edge, 37 m into
  the gap.

**The caveat, read only:** "car16's law" is that law's answer to car19c's state, frame by frame. It is not what car16 would have done
over the run. car16's own law never put the car there: car19 and car16 stayed within 0.33 m on these rows.

**In one line:** car19c left on both laps where his eyes say. Before the line, the intercept let the car run 4.7 m right of the line
and wrote only the bank's turn. The car crossed and ran 2.4 m left, onto the kerb. At row 3103 the kerb stops and the road's edge
steps in to 2.3 m, so the car's left wheels were over the edge. The intercept's steer back stayed at 0.02-0.07 (lap 2: 0.05-0.23)
while car16's law, from the same states, asks 0.25-1.0. The car went off the left edge at row 3140-3142, 37-39 m into the 54 m gap, at 280 km/h.

inferred, for car19d's read: at the gap's first rows the line runs 2.3-2.6 m from the deck's edge, so a car 2 m or more left of
the line there has its left wheels over it. car16's law came no closer than about 2.0 m to it (0.33 m left at most). The registered "turns in before row 5655" cannot be scored on a run that never
reaches the jump. The first thing car19d's record must show is that it passes rows 3100-3160 within about 1 m of the line.

### 14.4 Evidence (sha256, first 16)

| file | sha256 |
|---|---|
| `exit706.js` | 3068d0e6ce9300b6 |
| `ov706.js` | 5f4a888f85d1f66d |
| `exit_c19c.out` | 48b794619216cdba |
| `gap_3100.out` | 44e910b2eb74d51f |
| `law16_check_c19.out` | 3b12cb66e2a6cf1e |
| `ov_c19c.out` | c874e3647b854586 |
| A's `kn5.cjs` (lines-l302/tools/A, not copied) | 909b2dcb0c300867 |

Commands, in `C:consonance-scratchp-d706`, with `B706` as `row46.js`, `KN5` the path of `kn5.cjs`, and `K` the five model files the layout loads, comma-separated:
- `node exit706.js <car19c rec> $PR $K 45:48.6 108:111.5`;
- `SECTIONS=3086:3170:4 node exit706.js x $PR $K 0:1`;
- `VALIDATE=46:52` (and `135:141`, `20:45`) `node exit706.js <car19 rec> $PR $K 0:1`;
- `node ov706.js <rec> $PR 0 125 1.0`, and at 0.05 s for the offsets over rows 2850-3160.

The track's files are read in place, read-only.

## 15. car19d's exit and his lag hypothesis (the chair's 11:14:43Z, 11:15:56Z and 11:19:51Z orders)

**Is he right? Yes, where 214 stays on after the 2.0 s window, and no elsewhere.** Where 214 is 0, neither the cap nor the lag stays on.
After touchdown + 2.0 s, the recovery's rejoin moves 203 toward car16's law at no more than 0.5 per s (`LAND_STEER_RATE_OUT`; car19
set it to 0.5, and the script's comment says it was 4.0). The recovery (214 = 1) ends only once 203 has caught the law. On car19d's
lap 1 it never caught it. The car left the road 0.66 s after the window closed, with 203 1.15 s behind the law. Where 214 is 0, 203
is car16's law: p50 gap 0.001-0.019, 0.00-0.01 s late, changing by up to 0.13-0.16 per 0.1 s, three times the cap.

The record is `e-d706\p1\car19d\rec` (E §26, the restore BYTE-EQUAL). car19d's script against car19's, read whole: 203's three
changes are all gated on `landRec` inside `LAND_REC_S` (2.0 s):
- the intercept replaces `profileSteer`;
- the drift loop aims at the intercept's nose;
- the hold is 0 (car19: 1.3 s).

Outside that, it is car19's script. So car19d is car16 outside the window, except for two things it shares with car19:
- the 0.5/s rejoin;
- `landRec` surviving a put-back (A §3a).

### 15.1 Two corrections to the record as rung

- **The "9.6 s flight from t 20.8" was not a flight.** The E lines' take-offs come from the recorder's `lk` keys, which read 0 on all
  four wheels on 2365 of the 2370 frames in t 20.8-30.4. On those frames `st` (the tyre load) reads all four loaded, the car is on the
  road, and p209 is 1.
  - car19 has the same: 10,519 such frames on lap 1, rows 401-5506.
  - car19d had all four tyres unloaded for 0.1 s or more exactly twice: t 71.38-72.83 (the jump, rows 5324-5500) and from t 75.48
    (the exit, row 5788). So it reached the jump on lap 1, as E §26 says.
- **214 did not stay 1 for all of lap 2 (checked).**
  - The A lines: 345 at 1.000 in t 97.0-97.998, then 0.000 on all 9,201 to the end.
  - The S lines, which E's `air706.js` reads, agree: 10 at 1 in t 97-98, then 0 on all 442.
  - The CSP log: "landing recovery from row 5500 ended at row 54 after 6.10 s".
  - inferred: E's "214 still reads 1 … to the last sample" read 214 only at p209's mode changes, and the last change is at t 97.012.

**Lap 2's cap leak, in one line:** 214 = 1 from the put-back (mode 5 at t 80.5) through the box and pit lane, then in mode 1 from
t 97.012 (row 31, 60 km/h) to t 97.998 (row 54). There, 203 changed by at most 0.053 per 0.1 s and trailed the law by 0.33 s (gap
p50 0.22, max 0.55). From row 54 on, 214 is 0 and 203 is the law (t 98-99: p50 0.001). car19's lap 2 had the same leak, longer: to
t 102.834, row 83 (gap p50 0.29, max 0.67, 0.053 per 0.1 s).

The record ends at t 145.806 on lap 2, at row 4526, 411 km/h, on the road and 0.33 m off the line. No exit happened there. E §26
infers that he closed AC; acs.exe exited at 05:14:02 local, his "not even making it to the jump now".

### 15.2 Lap 1's exit, beside car19's lap 1 (checked; `exit_c19d.out`, `exit_c19_l1.out`)

| | car19d lap 1 | car19 lap 1 |
|---|---|---|
| jump | jack 1.11 s at 436 km/h, override 0.62 s; flight rows 5324→5500, 1.43 s | (§13) |
| touchdown | t 72.819, row 5502.2, 455 km/h; 214 from 72.806 | t ~74.76, 214 from 74.754 |
| what wrote 203 to +2.0 s | the intercept, capped ±0.25, 0.5 per s; no hold | 0 to +1.30 s, then the law capped ±0.25, 0.5 per s |
| the window's end (+2.0 s) | **row 5733.8**, where car19 left | after it left |
| left the road (last wheel loaded → no `1ROAD` within 3 m below) | **t 75.471 → 75.479, row 5786.9, +2.66 s, 298 km/h** | t 76.840 → 76.842, **row 5733.4**, +2.08 s, 267 km/h |
| 214 there | 1 (in the rejoin, 0.66 s after the window) | 1 (in the window) |
| offset to the line | **+5.55 m (left, the outside of the right bend)** | +5.70 m (left) |
| the road's left edge | 4.72 m: the centre is 0.83 m past it, over `KERB_L` 2.75-4.75 | 3.72 m: 1.98 m past it |
| slip | up to 17.3-18.5° at rows 5734-5743 (+2.0 s); 3.8° at the exit | 22.0° at the exit, nose 77° off the line |
| came to rest | stuck (mode 7) at +5.10 s; CSP "row 1084 … its road is 36 m below the car"; put back 715 m to the box | stuck at row 5768/5771 (§13) |

The run-in on the same rows. 203's sign: − steers left, + steers right. "law" is car16's law from the same state, in the car's
plane (§14; checked against car19's 203 at p50 0.007).

| row | car19d +s | line m | margin | 203 | law | 214 phase | car19 row | line m | 203 | law |
|---|---|---|---|---|---|---|---|---|---|---|
| 5649 | +1.17 | −0.18 | 4.9 | −0.001 | −0.011 | window, intercept | 5655.4 | **−11.02** | 0.000 (hold) | −0.999 |
| 5701 | +1.66 | −0.73 | 4.8 | +0.033 | −0.137 | window | 5697.5 | −12.36 | −0.147 | −1.000 |
| 5721 | +1.86 | −1.76 | 5.1 | +0.092 | −0.234 | window | 5717.2 | −8.30 | −0.246 | −0.935 |
| 5730 | +1.96 | −2.22 | 5.8 | +0.127 | −0.339 | window (ends +2.00, row 5733.8) | 5730.0 | +1.12 | −0.183 | +1.085 |
| 5740 | +2.06 | −2.54 | 6.8 | +0.100 | −0.469 | rejoin, 0.5/s | 5733.4 | **+5.70, left** | −0.132 | +1.000 |
| 5749 | +2.16 | −2.54 | 7.2 | +0.050 | −0.496 | rejoin | | | | |
| 5758 | +2.26 | −2.34 | 7.2 | −0.001 | −0.314 | rejoin | | | | |
| 5766 | +2.36 | −1.36 | 6.3 | −0.050 | +0.097 | rejoin | | | | |
| 5774 | +2.46 | +0.63 | 4.3 | −0.041 | +0.739 | rejoin | | | | |
| 5781 | +2.56 | +3.15 | 1.7 | +0.007 | +1.135 | rejoin | | | | |
| 5787 | +2.66 | **+5.55, left** | −0.8 | +0.056 | +1.000 | rejoin | | | | |

(car19d's +s is from touchdown, t 72.819; the rows are the 0.1 s steps of `exit_c19d.out` before the departure at t 75.479. car19's rows are its own nearest 0.1 s steps, `exit_c19_l1.out`.)

**The lag, by stretch** (`exit706.js` `LAG=`; |law − 203|; the shift that best fits 203(t) to law(t − d); 203's fastest change per
0.1 s; `lag_c19d.out`, `lag_c19d_b.out`):

| stretch | 214 | gap p50 / max | 203 trails the law by | 203's fastest change |
|---|---|---|---|---|
| car19d window, t 72.81-74.80 (intercept, ±0.25, 0.5/s) | 1 | 0.089 / 0.522 | 0.48 s | 0.054 |
| **car19d rejoin, t 74.81-75.47, to the last loaded frame** | 1 | **0.545 / 1.146** | **1.15 s** | 0.054 |
| car19 hold and window, t 74.80-76.05 | 1 | 0.998 / 1.001 | ≥ 1.50 s (the search's end) | 0.000 |
| car19 window, t 76.06-76.75 | 1 | 0.864 / 1.305 | ≥ 1.50 s | 0.052 |
| car19d lap 2, mode 1, t 97.02-97.99 (the leak) | 1 | 0.219 / 0.548 | 0.33 s | 0.053 |
| car19d lap 1, t 16-30 | 0 | 0.014 / 0.438 | 0.01 s | 0.156 |
| car19d lap 1, t 46-52 (the kerb gap, rows 2850-3410) | 0 | 0.019 / 0.160 | 0.01 s | 0.132 |
| car19d lap 2, t 98-99 | 0 | 0.001 / 0.059 | 0.00 s | 0.074 |
| car19, t 46-52 | 0 | 0.012 / 0.084 | 0.00 s | 0.125 |

**What happened at the exit, in order:**
1. In the window, the car stayed within 2.3 m of the line to row 5730, 2.5 m inside the right bend at most. It did not run wide
   the way car19 did (11-12 m at row 5655).
2. Through rows 5701-5730, the intercept steered 0.03-0.13 further into the bend than the law, which asked −0.14 to −0.34 (out).
   The slip grew to 17-18.5° at rows 5734-5743, as the window closed at row 5733.8.
3. In the rejoin, 203 followed the law's −0.5 at 0.5 per s, from +0.13 down to −0.05. Then the car snapped back: the nose went from
   −19° to +27° in 0.5 s. The law turned to +0.74 to +1.14 to catch it, while 203 could climb only to +0.06. The car went over the
   left edge at row 5787, 298 km/h.

inferred: a 203 free to move at the law's own rate (0.13-0.16 per 0.1 s off the window) would have met the snap. That is his "the
twitchy steering is what kept it on track". This is not proved: "law" is the law's answer to car19d's state, frame by frame, not
what car16 would have done over the run.

**Rows 3100-3160 (§14's first check for car19d):** within about 1 m of the line on both laps: at 0.05 s over rows 3095-3165, at most 0.34 m (lap 1) and 0.35 m (lap 2), both
to the left (`ov706.js`; `ov_c19d.out` has the 1 s steps). 214 was 0 there, and 203 was the law.

### 15.3 Evidence (in `p-d706-scorecard-P_2026-12-07_evidence/`)

- `exit706.js` (sha256 98c444c1232bacb7), which now prints 214 and has `LAG=t0:t1[,…]`, the lag reader above. Also `ov706.js`
  (5f4a888f85d1f66d) and `wide706.js` (a37ae61b87b5d4e1).
- `exit_c19d.out`, `exit_c19_l1.out` (`NEAR=5750`, windows 73.3:77 and 75.3:78); `lag_c19d.out`, `lag_c19d_b.out`;
  `ov_c19d.out` (`ov706.js … 0 160 1.0`); `wide_c19d.out` (`wide706.js … 3.0 0.1`).
- The 214 and load counts are one-off node reads of the A and S lines (`p214`, `p209`, `lk0-3`, `st0-3`), not kept.

The track's files are read in place, read-only.

## 16. car19e scored (the chair's 11:34:05Z order): on the road through row 5900 on 3 of 3, but it spins about 330° at rows 5755-5787 on every pass

**In one line:** the bar is green on 3 of 3 passes (2 of 2 registered), and the falsifier cannot be met because it never left the
road. But each pass is already 18.7-23.0° sideways at the window's end, row 5735-5739. The 4 per s rejoin swings 203 from +0.14 to about
−0.45 in 0.15 s, and the car then spins about 330°, through backwards, at rows 5755-5787, down to 152-158 km/h. It stays on the road
and drives on. By B's scope, the slide row is the window's on all three passes.

The record is `e-d706\p1\car19e\rec`: three laps, t 0-319.27, record ending at row 9628 of lap 3.
- acs.exe ran 11:35:13Z-11:40:42Z (329.2 s, exit 0); his track BYTE-EQUAL at step 3.
- The restore was still running when I read; it is E's to report.
- The car: B's tree (B §13, 505e02a8…), checked 121 of 121 against `car19e.sha`. Its script differs from car19d's by B's two anchors
  only (diff read whole): `LAND_STEER_RATE_OUT` 0.5 → 4.0, and the put-back clears `landRec` and `self.air`.

### 16.1 The rows (`score19e.js`, new, on car19e, car19d and car19; `score_c19e.out`)

| row | pass 1 | pass 2 | pass 3 |
|---|---|---|---|
| touchdown (t, row, km/h) | 73.377, 5506.9, 456 | 174.089, 5508.8, 453 | 274.691, 5505.7, 453 |
| **bar: on the road through row 5900** | **green**: row 5900 at +4.68 s, 299 km/h, 0.04 m off the line | **green**: +4.70 s, 298 km/h, 0.05 m | **green**: +4.70 s, 302 km/h, 0.04 m |
| **falsifier: leaves with 214 = 0** | not met: never left | not met | not met |
| \|slip\| at the window's end (row) | **23.0° (5739)** | **22.1° (5738)** | **18.7° (5735)** |
| **the chair's slide row, B's scope** (no \|slip\| over 15° within 0.7 s of the window's end, read only where under 15° at the end) | **the window's**: over 15° at the end, so not scored as the rejoin's | the window's | the window's |
| **O §4: 214 ends within 0.5 s of the window's end** (scored where 209 = 1 through the end + 0.5 s) | **green**: +0.169 s, row 5753 | **green**: +0.148 s, row 5750 | **green**: +0.137 s, row 5747 |
| CSP: "landing recovery … ended … after" | 2.17 s, at row 5753 | 2.15 s, at row 5750 | 2.15 s, at row 5747 |
| R10 from touchdown to 5655 / 5700 (max \|slip\|) | 4.0 / 4.0 | 7.3 / 7.3 | 8.5 / 8.5 |
| first over 15° | +1.90 s, row ~5730 | +1.90 s, row ~5729 | +2.0 s, row ~5736 |

**Bar: on the road through row 5900 on 3 of 3 passes read.** There were no holds and no put-backs: no 209 = 5, 7 or 8 frames in the
record. 214 was 1 only inside the three windows (t 73.372-75.541, 174.083-176.231, 274.688-276.825) and 0 everywhere else.

**O §4's two notes:**
1. The law far off: not seen. Each recovery ended at 2.15-2.17 s on the CSP's own line.
2. A hold: none in the run.

**On the scorer** (`score19e.js`, sha256 481395f859da8177), run on the earlier cars as a check:
- car19d: the bar reads "LEFT at row 5786.9, +2.66 s, 214 = 1", as §15.
- car19: both passes left at row 5733, as §13.
- The window's end there was already 16.6° (car19d) and 26-27° (car19): B's scope puts those in the window as well.

### 16.2 What happens at the window's end (checked; `wide_c19e.out`, `spin19e.out`)

Pass 1, every 0.1 s from touchdown. "in m" is the offset toward the inside of the right bend from row 5650. Nose and slip are in
degrees, + the way the bend turns.

| +s | row | in m | nose | slip | 203 | 214 | km/h |
|---|---|---|---|---|---|---|---|
| 1.80 | 5720.7 | 2.5 | 12.7 | −9.8 | +0.088 | 1 | 340 |
| 1.90 | 5730.2 | 2.9 | 17.5 | −15.4 | +0.132 | 1 | 328 |
| 2.00 | 5739.4 | 3.1 | 23.2 | −23.0 | +0.141 | 1 (the window ends) | 318 |
| 2.10 | 5748.2 | 2.9 | 9.0 | −12.3 | **−0.267** | 1 (rejoin, 4 per s) | 279 |
| 2.20 | 5755.6 | 1.8 | −51.1 | 37.6 | −0.239 | 0 | 251 |
| 2.30 | 5762.2 | 0.0 | −123.6 | 106.0 | +0.307 | 0 | 245 |
| 2.40 | 5768.0 | −1.6 | −171.9 | 158.8 | +0.444 | 0 | 222 |
| 2.50 | 5773.1 | −2.5 | 120.1 (−240) | −126.1 | +0.418 | 0 | 179 |
| 2.60 | 5777.5 | −2.7 | 27.5 (−333) | −30.1 | +0.305 | 0 | 165 |
| 2.80 | 5785.8 | −3.0 | 8.3 | −5.5 | +0.228 | 0 | 152 |

Passes 2 and 3 are the same shape at the same rows (`wide_c19e.out`).

| | pass 1 | pass 2 | pass 3 |
|---|---|---|---|
| 203 in the rejoin (window's end → 214 = 0) | +0.141 → −0.507 | +0.150 → −0.426 | +0.111 → −0.429 |
| the heading over the next 1.5 s | turned to 333°, net 311° | to 338°, net 310° | to 333°, net 305° |
| backwards (\|slip\| over 90°) from | row 5760 | row 5759 | row 5758 |
| lowest speed | 152 km/h, row 5786 | 152, 5787 | 158, 5785 |
| the offset through it | +3.1 → −3.0 m, on the road (four tyres loaded on most frames) | +2.7 → −2.9 m | +2.4 → −2.7 m |

The raw heading, pass 1, read every 0.05 s:
- the car turns 20° into the bend to t 75.40;
- then 336° the other way by t 76.05, while the direction of travel turns 38°;
- speed falls 311 → 160 km/h.

This is a spin, not a wrap in the reader.

**car19d and car19e from the same state.** At the window's end both are sideways and 2.5-3 m inside, with 203 at +0.14 (car19d at
row 5732: 16.6°, 203 +0.137). After that:
- car19d's 0.5 per s rejoin left 203 near +0.1 while the car went out over the left edge at row 5787 (§15);
- car19e's 4 per s rejoin brought 203 to −0.43 to −0.51 within 0.15-0.17 s, toward car16's law, and the car spun.

inferred: this is the snap B named for a 4 per s rejoin, starting from the window's slide. B's scope puts that pass in the window
(C-I1), because the slide was over 15° before the rejoin began. Neither rejoin rate brings the car through row 5787 without either
leaving the road or spinning, once the window ends 18-23° sideways.

### 16.3 His lag hypothesis on car19e (`exit706.js` `LAG=`, `lag_c19e.out`)

| stretch | 214 | gap p50 / max | 203 trails the law by | 203's fastest change per 0.1 s |
|---|---|---|---|---|
| the windows (2.0 s each), passes 1/2/3 | 1 | 0.202 / 0.056 / 0.097 p50; max 0.86 / 0.68 / 0.54 | 1.50 (the search's end) / 0.43 / 0.48 s | 0.053 / 0.052 / 0.053 (the cap) |
| the rejoins (0.13-0.17 s) | 1 | 0.43 / 0.27 / 0.21 | 0.44 / 0.44 / 0.20 s | **0.42 / 0.41 / 0.42 (4 per s)** |
| 1.5 s after 214 = 0 (through the spin) | 0 | 0.22 / 0.23 / 0.22 | 0.05-0.07 s | 0.66 / 0.54 / 0.42 |
| lap 1, t 16-30 | 0 | 0.012 / 0.44 | 0.01 s | 0.157 |
| lap 1, t 46-52 (the kerb gap) | 0 | 0.018 / 0.17 | 0.06 s | 0.141 |

- The rejoin now ends within 0.14-0.17 s of the window's end, so the cap no longer rides the lap.
- Off the window, 203 is the law, as on car19d.
- The 0.22 gap through the spin is my law's reconstruction failing at slips of 30-180°. It was checked only to 0.007 p50 on car19's
  ordinary driving (§14). It is not a lag: the best shift there is 0.05-0.07 s.

**Rows 3095-3165, the kerb gap where car19c left (§14):** at most 0.33 m off the line on all three laps (0.33 at row 3099, 0.32 at
row 3098, 0.33 at row 3098; to the left; 0.05 s steps).

### 16.4 The steer, the nose and the ride, beside car19d and his TH (`smooth706.js` at 9654c72c1, as §13.4)

| measure (p50 / p90) | car19e, whole | car19d, whole | car19e, shared | car19d, shared | his, shared (whole) |
|---|---|---|---|---|---|
| blocks | 283 | 96 | 62 | 37 | 59 (151) |
| **nose p2p, 2.5-7 Hz (deg)** | **4.13** / 7.70 | **4.64** / 6.85 | 4.43 / 8.38 | 4.32 / 6.84 | cannot (no heading in his files) |
| AC steer 2.5-7 Hz p2p (wheel deg) | 4.1 / 11.7 | 4.5 / 10.8 | 4.9 / 12.3 | 4.5 / 12.1 | 39.0 / 61.8 (31.9 / 60.9) |
| written 203 reversals per s / band power | 14.0 / 3.3 | 22.0 / 3.6 | 17.0 / 4.9 | 17.0 / 3.4 | cannot |
| heave power 1-5 Hz (m²/s⁴) | 125 / 673 | 145 / 1130 | 167 / 904 | 140 / 1063 | 433 / 1424 (194 / 824) |
| height over road sd (m) | 0.035 / 0.064 | 0.036 / 0.068 | 0.036 / 0.070 | 0.033 / 0.071 | cannot |
| pitch / roll sd (deg) | 1.50 / 1.47 | 1.61 / 1.95 | 2.20 / 2.25 | 1.63 / 2.23 | 3.15 / 2.20 (2.72 / 1.96) |

At 250-420 km/h on the shared stretches (`sm_c19e_k.out`, 43 blocks; car19d's `sm_c19d_k.out`, 27; his `sm_his_k.out`, 39):

| | car19e | car19d | his |
|---|---|---|---|
| nose | 4.75° | 4.89° | — |
| heave | 167 | 140 | 433 |
| pitch sd | 2.52° | 1.74° | 3.79° |
| roll sd | 2.27° | 2.36° | 1.90° |

- **The nose is car19d's, and above the 2.62° bar** registered for car19d: 4.13° whole, 4.43° shared. car19e changed only the
  rejoin and the put-back, so the jank is unchanged.
- The ride is no bumpier than his apart from roll, as for every car since §11.5.
- On the shared stretches his wheel moves about 8 times as far in the 2.5-7 Hz band as the AI's (39.0° against 4.5-4.9°). inferred: his car's lock is the same 180
  (§11.5).

### 16.5 Evidence (in `p-d706-scorecard-P_2026-12-07_evidence/`)

- New: `score19e.js` (481395f859da8177) and `spin19e.js` (56a3d3191eb416e8).
- Outputs: `score_c19e.out`, `score_c19d.out`, `score_c19.out`, `spin19e.out` (its car19d and car19 lines are after those cars had
  left the road, so they are not comparable), `wide_c19e.out`, `lag_c19e.out`, `ov_c19e.out`, and `sm_c19e{,_all,_k}.out`,
  `sm_c19d{,_all,_k}.out`.
- Commands, in `C:\consonance-scratch\p-d706` (`PR` the TH profile l302, `ROWS` line 2 of `rows_shared.txt`, `B706` B's rec706.js):
  - `node score19e.js <rec> $PR`;
  - `node spin19e.js <rec>`;
  - `node wide706.js <rec> $PR 3.0 0.1`;
  - `NEAR=5750 LAG=… node exit706.js <rec> $PR <kn5s> 0:1`;
  - `node ov706.js <rec> $PR 0 320 1.0`, and at 0.05 s over t 46-49, 146-149.5 and 246-249.5 for rows 3095-3165;
  - `smooth706.js ai <rec> $PR st`, with `ROWS` and `KMH=250-420` as §11.5.

The track's files are read in place, read-only.

## 17. car20r scored (the chair's 11:49:32Z and 11:54:02Z orders): car16 again, 2 clean and 2 bad, split by the lip yaw on 4 of 4

**In one line:**
- **The bar:** on the road through row 5900 on 2 of 4 passes.
- **The scored slip row:** scores no pass. Passes 2 and 3 were clean (max |slip| 11.6° and 12.0° to row 5800) but touched down at
  13.1° and 13.3° of roll, so they fall outside the registered gate (under 13°). The two bad passes are far outside it: 1.8 m and
  19-20°.
- **A's prediction** (clean where |lip yaw| < 10°/s, bad where ≥ 10°/s) **held on 4 of 4**.
- **B's named risk occurred once:** car16's 20 m put-back rule read a 1.54 s record hole on lap 2 as a put-back, and the car went
  off the road at row ~2233.

The record is `e-d706\p1\car20r\rec`: t 0-480.004.
- acs.exe ran 11:54:48Z-12:02:59Z (491.6 s, exit 0). The restore is E's to report.
- The record ends at E's 480 s cap, in a fifth flight (row 5338, mode 4). There is no touchdown, so that flight is not scored.
- The car: B's tree (B §14), checked 121 of 121 against `car20r.sha`. Its script is car16's (3bfde48d814136c4) plus B's 8 added
  lines, and nothing else (diff read whole).

### 17.1 The rows, per pass (`score20r.js`, new; `lip.js`, A's, sha256 0880060cb6d73920, run unchanged)

`score20r.js` is §16's `score19e.js` plus the gate: |206| ≤ 1.0 m (land42's measure) and roll under 13° at the touchdown frame. Its
lip yaw is A's tumble window (touchdown −1.45 to −1.30 s, the record's heading). Checked on car16's record (`score20r_tth.out`): it
gives −12.1, −7.3 and −8.2°/s, against A's −12.3, −7.4 and −8.3 (A's §2.1 read the heading from the wheel axles).

| pass | lip yaw, yawL / yawT (°/s) | touchdown 206 (m) / roll | the gate | bar: through row 5900 | max \|slip\| to 5800 (first >15°) | A's outcome | A's prediction |
|---|---|---|---|---|---|---|---|
| 1 (t 73.0) | **−12.2 / −12.8** | **−1.77 / 19.8°** | outside: upstream | **LEFT** at row 5664.5, +1.70 s, 5.97 m left, 214 = 1 | 179.9 (row 5528, +0.20 s) | slide → spin → off | **held** (≥ 10, bad) |
| 2 (t 200.1) | −7.9 / −7.9 | −0.38 / **13.1°** | outside by 0.1° of roll | **ON** (+4.37 s, 0.01 m off) | **11.6**, never | clean | **held** (< 10, clean) |
| 3 (t 300.4) | −8.4 / −8.5 | −0.56 / **13.3°** | outside by 0.3° of roll | **ON** (+4.32 s, 0.01 m off) | **12.0**, never | clean | **held** (< 10, clean) |
| 4 (t 400.8) | **−12.1 / −12.2** | **−1.78 / 19.1°** | outside: upstream | **LEFT** at row 5668.0, +1.74 s, 6.44 m left, 214 = 1 | 180.0 (row 5529, +0.19 s) | slide → spin → off | **held** (≥ 10, bad) |

For A's table, the upstream passes (`lip_c20r.out`, A's columns):

| pass | lip row | lip km/h | lip offset | touchdown row | touchdown offset (206) | roll / pitch | pitch against the deck |
|---|---|---|---|---|---|---|---|
| 1 | 5323.0 | 439.1 | 0.17 | 5504.9 | −1.81 (−1.77) | 19.8 / −16.4 | −5.5 |
| 2 | 5322.8 | 439.0 | 0.16 | 5507.9 | −0.35 (−0.38) | 13.1 / −16.7 | −5.4 |
| 3 | 5323.0 | 439.1 | 0.17 | 5508.1 | −0.53 (−0.56) | 13.3 / −16.7 | −5.6 |
| 4 | 5322.9 | 439.1 | 0.17 | 5506.0 | −1.80 (−1.78) | 19.1 / −16.6 | −5.4 |

- **The split is bimodal, as A found.** The lip yaw is −12.1 to −12.2 or −7.9 to −8.4°/s, and nothing falls between. Each high-yaw
  pass touched down at 1.8 m and 19-20°; each low one at 0.35-0.56 m and 13.1-13.3°.
- The lip itself is the same on all four: row 5323, 439 km/h, 0.16-0.17 m off. The jack released 0.047-0.048 s before the lip after
  1.11 s held, on the CSP's lines.
- **car20r is car16 again.** car16 on TH (`score20r_tth.out`): −12.1 bad, −7.3 and −8.2 clean, with clean max |slip| 12.1° and 11.2°.
  car20r: 2 bad and 2 clean, the same way round.

**A's falsifier, scored as written** (p-d706-lip-A, bcd022fc7):
- **A low-group pass sliding past 15° before row 5800:** none. The low group is |lip yaw| ≤ 8.1°/s within 0.6 m and 13°.
  - Pass 2 has yaw 7.9 and 0.38 m but roll 13.1°, so as written it is outside A's low group too.
  - Pass 3 (8.4°/s) is outside it by its yaw.
  - Both stayed within 12.0°.
- **A high-group pass (≥ 11.2°/s) staying within 15° to row 5800:** none. Both high passes passed 15° at +0.19-0.20 s.
- **A yaw between the groups (−9 to −10.5°/s):** none.
- So A's falsifier is not met, and the prediction holds on 4 of 4.

**B's unwelcome outcome** (an inside-gate pass sliding past 15° before row 5800) is not met, because no pass is inside the gate.

inferred: the gate's 13° sits 0.1-0.3° under car20r's clean touchdowns. car16's clean passes touched down at 12.1° and 11.1°,
and car19e's pass 2 at 12.98° (A). A 14° gate would score passes 2 and 3 green. That is the
librarian's or the chair's call, not mine; I scored the row as registered.

### 17.2 The put-backs, and the named risk (checked; CSP log, `ov_c20r.out`)

**Passes 1 and 4.** Stuck at rows 5778 and 5772: "its road is 40 m (35 m) above the car". Each was put back to the box with the
counter rising: 943 m and 941 m.

**Lap 2, between passes 1 and 2, B's named risk:**
1. The record has one hole, t 116.168 → 117.712 (1.54 s, no frames; checked over the whole record, no other gap over 0.25 s).
   Across it, the script's row (205) goes 2079 → 2080 while the car's placed row reaches 2207, and the speed goes 259 → 349 km/h.
   inferred: the game or the script stalled 1.5 s while the car ran on, about 125 m at that speed.
2. car16's rule read the step as a put-back: "put back by the game at row 2207 (moved 125 m, reset counter unchanged)".
3. The car went into the box's settle mode (209 = 5, 203 = 0) at 336 km/h. CSP: "not settled after 2.00 s (… 11.7 km/h, roll rate
   104, yaw rate −89 …); holding".
4. It left the road at row ~2233 and was about 8 m below the road by t 122. The game put it back to the box (407 m, the counter rose).

This is the car18b pass 1 kind that B named. It cost lap 2 before the jump: pass 2 came 127 s after pass 1, where the other laps' passes
are 100 s apart.

**The clear (car19e's lines):**
- There is no "cleared by the put-back" line. Each recovery had already ended, at 2.00-2.17 s ("ended at row 5696 / 5708 / 5708 /
  5701"), before the stuck or the put-back.
- 214 was 1 only inside the four windows (checked over the whole record: t 73.002-75.064, 200.095-202.091, 300.363-302.356,
  400.752-402.910). `score20r.js` counts 2 frames before pass 2's touchdown: those are the window itself, which opens 8 ms before
  touchdown.

### 17.3 Evidence (in `p-d706-scorecard-P_2026-12-07_evidence/`)

- `score20r.js` (sha256 in the commit); `score20r_c20r.out`, `score20r_tth.out` (car16), `score20r_c19e.out`.
- `lip_c20r.out`: A's `lip.js` (0880060cb6d73920, in `a-d706\lip`, run from there unchanged:
  `node lip.js car20r <rec> <the TH profile csv>`). Its car16 check reproduces A's table: −11.9 / −7.6 / −8.1 yawL.
- `ov_c20r.out` (`ov706.js … 0 481 1.0`). The record's gaps were read with a one-off node read of the A lines' `t`, not kept.

car19e through the same gate (`score20r_c19e.out`), for the record: its touchdowns were +2.73 m at −1.4°, −0.56 m at 13.0° (inside),
and −1.70 m at 18.9°, with lip yaw +0.7, −8.1 and −12.0°/s. All three spun the same way at rows 5755-5787 (§16). On car19e, the
inside pass is RED by the slip row (first over 15° at row 5729): the spin there is the run-out's, whatever the touchdown.

The track's files are read in place, read-only.

## 18. car19f scored (the chair's 12:04:13Z order), with car20r as the control: 3 of 3 on the road, one pass of each lip class

**In one line:**
- **The bar:** on the road through row 5900, **3 of 3**.
- **The reader's prediction (B §15):**
  - **|slip| ≤ 12° to row 5800: RED on 3 of 3, by 0.14-0.52°** (12.14, 12.38, 12.52).
  - **|206| ≤ 0.5 m at row 5738: green 3 of 3** (−0.20 to −0.21).
  - **No spin: green 3 of 3.**
- **Both falsifiers are not met.** No pass went over 15° before row 5800, and none slid before row 5655.
- **The unwelcome outcome (car19f spins as car19e did, at the same rows) did not occur.** At row 5730 the yaw rate is −35 to −40°/s,
  where car19e's was −89 to −97.
- **Every lip class landed clean:**
  - one high (−11.6 / −12.0°/s, touchdown 1.71 m and 17.7° of roll);
  - one low (−7.8);
  - one near zero (−3.5, touchdown +1.06 m and 5.1°).
  - car20r, the control, slid and spun on both its high passes.
- **The 12° row is at car16's law's own bend slip:** car16's clean passes reach 11.2-12.1° and car20r's 11.6-12.0°. On car19f the
  maximum comes at rows 5747-5794, after the hand-over, under the law.

The record is `e-d706\p1\car19f\rec`: t 0-316.775, 3 laps. acs.exe ran 12:10:19Z-12:15:49Z (330.4 s, exit 0, launch exit 0). The
restore is E's to report. The record ends on the road at row 9628, 503 km/h, with no fourth touchdown.

The car: B's tree (B §15), checked 121 of 121 against `car19f.sha` (a34b4f865e5133fb). Its script against car19e's (diff read
whole) is B's six edits, and nothing else:
- `LAND_STEER_WIN_S = 1.2`, read by C-I1's gate and the recovery's `inWin`;
- the pedals' own clock `landPedT` to LAND_REC_S, cleared by a lip and a put-back;
- the start line.

### 18.1 The rows, per pass (`score19f.js`, `yaw5730.js`, new; A's `lip.js` 0880060cb6d73920, unchanged)

`score19f.js` is §17's `score20r.js` plus B §15's rows. The hand-over is 214's first 0 after touchdown. Row 5738 is the first frame
at or past it.

| | car19f 1 | car19f 2 | car19f 3 | car20r 2 | car20r 3 | car20r 1 / 4 |
|---|---|---|---|---|---|---|
| lip yaw, yawL / yawT (°/s) | **−3.5 / −3.5** | **−11.6 / −12.0** | −7.8 / −7.8 | −7.9 / −7.9 | −8.4 / −8.5 | −12.2 / −12.8, −12.1 / −12.2 |
| lip class (A) | near zero | **high** | low | low | low | high |
| touchdown 206 / roll | +1.06 m / 5.1° | −1.71 m / 17.7° | −0.45 m / 12.5° | −0.38 / 13.1° | −0.56 / 13.3° | −1.77 / 19.8°, −1.78 / 19.1° |
| hand-over: +s, row, km/h | +1.21 s, 5659.8, 380 | +1.19 s, 5653.9, 381 | +1.21 s, 5659.5, 377 | +1.99 s, 5707.4, 353 | +1.99 s, 5707.9, 353 | +2.06 s, 5695.4; +2.16 s, 5700.8 |
| at the hand-over: \|slip\| / 206 / 203 | 2.8° / −0.37 / −0.113 | 0.8° / +0.05 / −0.004 | 1.4° / −0.37 / −0.094 | 1.4° / −0.25 / +0.027 | 1.4° / −0.25 / +0.025 | 48.7°, 48.5° (already spinning) |
| R10: max \|slip\| to 5655 / 5700 | 5.3 / 7.8 | 8.8 / 8.8 | 7.3 / 7.3 | 8.6 / 8.6 | 10.3 / 10.3 | 58.4, 60.9 |
| yaw rate at 5700 / 5730 / 5760 (°/s) | −32 / −35 / −76 | −19 / −40 / −81 | −27 / −36 / −81 | −23 / −37 / −93 | −22 / −36 / −82 | −126 / −152 / −1; −150 / −156 / −17 |
| **row 1:** max \|slip\| to 5800 (where) | **12.14** (5746.8) | **12.38** (5794.2) | **12.52** (5791.4) | 11.55 | 12.00 (over 12 past the 2nd decimal) | 179.9, 180.0 |
| **row 2:** 206 at row 5738 | **−0.199** | **−0.207** | **−0.203** | −0.211 | −0.209 | off the road |
| **row 3:** spin to 5800 | no | no | no | no | no | yes |
| first over 15° before 5800 | never | never | never | never | never | row 5528, 5529 |
| bar: through row 5900 | **on**, +4.04 s | **on**, +4.03 s | **on**, +4.02 s | on | on | left at 5664.5, 5668.0 |
| A's outcome (`lip.js`) | clean | clean | clean | clean | clean | slide → spin → off |

car19e and car16 at row 5730 (`yaw_car19e.out`, `yaw_tth.out`):
- car19e: −94, −97 and −89°/s, with |slip| 14.7-15.9°. That is the reader's −89 to −97, reproduced.
- car16's clean passes: −38 and −39.

**The falsifiers, as registered:**
- **15° before row 5800 with 214 = 0 from before row 5690:** not met. 214 was 0 from rows 5654-5660 on all three passes (the
  hand-over came before row 5690), and no pass reached 15° before row 5800.
- **A slide before row 5655:** not met. The maximum to row 5655 was 5.3-8.8°.

**A's lip-yaw prediction under car19f.** A's rule (clean under 10°/s, bad at or over it) fails on pass 2. That pass is high
(−11.6 / −12.0) and touched down 1.71 m off at 17.7°, like car20r's two bad passes and car16's pass 1. It stayed clean to row 5900:
max 12.4°, never over 15°. A scoped the rule to car16's run-out, and under car16's run-out it held: car20r 4 of 4 (§17). Under
car19f's run-out, the lip yaw does not decide the pass.

Pass 1 had the flattest touchdown of the three: −3.5°/s, +1.06 m, 5.1° of roll. It is the kind of car19e's pass 1 (+0.7°/s, +2.73 m,
−1.4°), which spun under car19e's run-out (§16). Under car19f it stayed clean.

inferred: this is the reader's mechanism B, read on the record:
- C-I1 to row ~5655-5660 brings the car to within 0.4 m of the line at 0.8-2.8° of slip, from every touchdown here. On pass 2 that is
  from 1.71 m and 17.7°.
- car16's law from there turns at car16's own rate (−35 to −40°/s at row 5730, against −36 to −39 on car16's and car20r's clean
  passes).
- car19e kept C-I1 to 2.0 s (row ~5735) and turned at −89 to −97.

Not proved here: three passes, one of each class.

### 18.2 The row that went RED

**Row 1 (|slip| ≤ 12° to row 5800) is RED on all three passes, by 0.14, 0.38 and 0.52°.**
- On passes 2 and 3 the maximum is at rows 5791-5794. On pass 1 it is at row 5746.8. All three are after the hand-over, with 214 = 0
  and the law steering.
- The same law on its own clean passes reaches the same: car16 12.1° and 11.2° (A's table), car20r 11.55° and 12.00° (RED by under 0.005).
- inferred: the 12° bar sits at the law's own bend slip. It reads the bend, not the landing. A bar the law itself fails on 2 of these 4
  on clean passes cannot separate a good hand-over from a bad one. The bar is the reader's and the librarian's to restate, not mine. I
  scored it as registered.

### 18.3 The record's hole, and the put-back rule (checked)

The record has one gap over 0.25 s: t 164.196 → 165.160 (0.96 s, lap 2):
- The script's row (205) goes 4610 → 4632 while the car's placed row reaches 4743.5.
- CSP: "moved 110 m in one step near row 4632 with the reset counter unchanged; not a put-back".

So car19f's rule (car19's, the counter's) passed over a hole like car20r's lap-2 hole of §17.2. car16's 20 m rule turned that hole
into a lost lap.

There were no stucks and no put-backs. 214 was 1 only in the three windows: 73.121-74.336, 173.159-174.355, 273.077-274.290. Each
window lasted 1.20-1.22 s, with the CSP's "ended at row 5660 / 5654 / 5659 after 1.22 / 1.20 / 1.22 s".

### 18.4 Evidence (in `p-d706-scorecard-P_2026-12-07_evidence/`)

- `score19f.js` (sha256 eea6d26af201d420) → `score19f_c19f.out`, `score19f_c20r.out` (the control), `score19f_c19e.out`.
- `yaw5730.js` (a57ba44773cf54ed) → `yaw_car19f.out`, `yaw_car20r.out`, `yaw_car19e.out`, `yaw_tth.out`.
- `lip_c19f.out`: A's `lip.js`, run from `a-d706\lip` unchanged (`node lip.js car19f <rec> <the TH profile csv>`).
- `ov_c19f.out` (`ov706.js … 0 317 1.0`).

The track's files are read in place, read-only.

## 19. car19f's window, per pass by lip class, for the port (the chair's 12:19:09Z order)

**(1) Which lines:**
- Every score in §17 and §18 read E's **A lines** (every frame of car 1): `score20r.js`, `score19f.js`, `yaw5730.js`, A's `lip.js`,
  `ov706.js` and this section's `window19f.js`.
- None reads the S lines (~10 Hz).
- checked, `window_c19f.out`: car19f's A lines are 74,307 frames over 316.8 s, median dt 4.00 ms (250 Hz), mean 235 per s. car20r's
  are 116,572 over 480.0 s, median 4.00 ms, mean 243 per s.
- That is faster than O's ~208 Hz. Each figure here is the record's own count.

**(2) What the window did** (`window19f.js` → `window_c19f.out`). The window is C-I1, the cap 0.25, 0.5 per s and no hold, for
1.2 s from touchdown. The pedals are full gas for 0.5 s, then the brake ramp to 2.0 s. Then the 4 per s rejoin to car16's law.

| | near zero (pass 1) | high (pass 2) | low (pass 3) |
|---|---|---|---|
| lip yaw | −3.5°/s | −12.0°/s | −7.8°/s |
| touchdown: 206 / roll / \|slip\| / km/h | +1.06 m / 5.1° / 3.3° / 455 | −1.71 m / 17.7° / 3.8° / 455 | −0.45 m / 12.5° / 3.6° / 453 |
| +0.2 s | +1.33 m, roll −0.7°, yaw +21/s | −2.24 m, roll 6.4°, yaw +26/s | −0.59 m, roll 1.8°, yaw +24/s |
| +0.4 s (the most off and the most slip) | **+1.43 m**, \|slip\| 4.4°, 473 km/h | **−2.26 m**, \|slip\| **8.8°**, yaw +37/s, 469 | **−0.65 m**, \|slip\| 7.1°, 467 |
| +0.6 s | +1.02 m, yaw −14/s | −1.37 m, yaw **−39/s** | −0.41 m, yaw −22/s |
| +0.8 s | +0.31 m, slip 0.2° | −0.86 m, slip 0.0° | −0.50 m, slip 0.6° |
| +1.0 s | −0.10 m, 427 km/h | −0.34 m, 424 | −0.43 m, 423 |
| **the hand-over** (214's first 0) | **+1.21 s, row 5660, 380 km/h, −0.37 m, \|slip\| 2.8°** | **+1.19 s, row 5654, 381, +0.05 m, 0.8°** | **+1.21 s, row 5659, 377, −0.37 m, 1.4°** |
| 203 over the window: range | −0.092 … −0.002 | −0.092 … +0.016 | −0.076 … +0.005 |
| the game's steer, +0 … +1.2 s | −0.024 … 0.000 | −0.065 … +0.006 | −0.049 … +0.001 |
| gas / brake at +0.2, +0.6, +1.0, +1.2 s | 0.67/0, 0.76/0.01, 0.52/0.14, 0.19/0.23 | 0.65/0, 0.73/0.01, 0.51/0.14, 0.18/0.23 | 0.74/0, 0.77/0.01, 0.54/0.14, 0.20/0.23 |
| after: hand-over +0.3 s / +0.8 s | −0.34 m, yaw −33/s / −0.18 m, slip 7.0°, yaw −69/s | −0.02 m, +5/s / −0.24 m, 4.5°, −45/s | −0.22 m, −26/s / −0.19 m, 7.0°, −74/s |

**What it did, in words, for B:**
- **On every class, the window steered little.**
  - 203 stayed within −0.09 … +0.02. The cap is ±0.25, and it was never reached.
  - The game's steer stayed within −0.065 … +0.006.
  - 203's change was at most 0.041, 0.053 and 0.051 per 0.1 s on spans ending by +1.18 s, which is the cap rate (checked, a one-off read of the A lines). The "fastest" 0.052-0.095 per 0.1 s in the table's run includes the
    rejoin's last 0.01 s at 4 per s, inside 214 = 1.
- **The first 0.4 s:** the car rolled level (17.7° → 6.4° on the high pass; 12.5° → 1.8° on the low), yawed right at +21 to +37°/s,
  and drifted 0.2-0.6 m further from the line. That is where the most slip was: 8.8° on the high pass, 7.1° low, 4.4° near zero.
- **+0.4 to +1.0 s:** it came back, at −14 to −39°/s, with slip ≤ 1.1° by +0.8 s and speed peaking at 467-479 km/h at +0.4-0.6 s
  (rows 5556-5586).
- **The hand-over came at +1.19-1.21 s, rows 5654-5660, 377-381 km/h.** On every class: within 0.37 m of the line, |slip| ≤ 2.8°, 203
  within 0.11 of 0.
  - From −1.71 m and 17.7° (high), the window reached +0.05 m.
  - From +1.06 m and 5.1° (near zero), it reached −0.37 m.
  - From −0.45 m (low), it held −0.37 m.
- **The pedals:** the recorded gas is 0.62-0.77 to +0.8 s (not 1.0; the column is the game's input as written), falling to 0.18-0.20
  by the hand-over. The brake starts at +0.6 s and reaches 0.23-0.24 at the hand-over. The same numbers on all three classes, to 0.03.
- **After the hand-over** car16's law turned in: −26 to −74°/s at +0.3-0.8 s, slip up to 7.0° at row ~5739, within 0.34 m.

inferred, for the port:
- What carries to his real car is the targets, not 203's values:
  - **by +1.2 s / row ~5655-5660: within 0.4 m of the line, |slip| under 3°, ~380 km/h;**
  - with the deepest excursion at +0.4 s (up to 0.55 m further off, 9° of slip on a high-yaw lip).
- The steer that did it here is small. Under 0.1 of 203, it is this car's lock and hub; B's hub steer will need its own value for the
  same path.
- Not measured here: how much of the recovery is the steer and how much the car settling by itself. car20r's clean passes (car16's
  run-out, no C-I1) reach similar offsets by row 5700 (−0.25 m at the hand-over, §18.1), but not from a high-yaw touchdown.

Evidence: `window19f.js` (sha256 in the commit) → `window_c19f.out`, `window_c20r.out` (the control, the same columns), in
`p-d706-scorecard-P_2026-12-07_evidence/`.

The track's files are read in place, read-only.

## 20. car0a scored (the chair's 12:49:10Z order): it never left the pit area, so R1, R2, R5 and R8 have nothing to read

**In one line:**
- car0a, his whole car in the car-0 slot on his tyres, never reached TH's line in a way the rows can read.
- From box 0, 52 m off the line, the pure pursuit drove it into a wall 25 m off the line. It slid along the wall at 57 km/h, then fell
  off an edge at rows 140-150 and was put back in the box. That happened 17 times in 360 s.
- **Rows:**
  - **R7 is RED.**
  - **R3, R4 and R6 are green.** R6 is green only vacuously: every frame over 100 km/h was a fall.
  - **R1, R2, R5 and R8 are not read:** no landing, no ground frame at 150-300 km/h, no lap.
- **Neither falsifier can be tested.** The run did not test the law on the line.

The record is `e-d706\p1\car0a\rec`: t 0-360.000, E's cap. acs.exe ran 13:02:40Z-13:08:47Z (366.3 s, exit 0, launch exit 0).
- E's "SPAWN OK: car 0 started in AC_PIT_0".
- E also left a folder `car0a-try1` (one record file). It is E's to report, and I did not score it.

**The frames (the chair's point 2): the A lines of car 0 are present.**
- 150,194 A lines, median dt 2.00 ms (500 Hz), beside 3,555 S lines.
- 203, 204, 206, 207 and 209 are finite on every frame.
- Every row below reads the A lines (`score0a.js`, `plant0a.js` and the one-off reads named in 20.3).
- car19f's car 0 had S lines only (`score0a.js` with CAR=0 on it says so on its first line). E's record now carries what B §8 asked
  for.

### 20.1 The rows as registered (B §7; `score0a.js` → `score0a_c0a.out`)

| row | registered | car0a | verdict |
|---|---|---|---|
| R1 | per landing: +0.4 s ≤ 0.55 m more off and \|slip\| ≤ 8.8°; +1.2 s ≤ 0.37 m and ≤ 2.8° | **0 landings** (no pass over row 5502) | **not read** |
| R2 | on the road through row 5900 | no pass | **not read** |
| R3 | F1-F5 green on the built car; the run's car is `car0a.sha` (121 OK) | B's `car0test_car.out` (7613ec79bb3810da): 49 passed, 0 failed, F1-F5 ok. E 0c: "list sha256 4753e702…; 121 files, 121 listed; EQUAL". My own `sha256sum -c` in B's car folder: 121 OK | **green** |
| R4 | his car 0 untouched outside the run: snapshot and restore SAME, race.ini included | E 5: Documents 1645 equal → SAME (race.ini is among the 4 the run changed, and was put back); AC 42741 equal → SAME. E 6 and 6b: his track and his installed car BYTE-EQUAL after. E 7: no acs.exe | **green** |
| R5 | course rate against the column on ground frames at 150-300 km/h, column steady 0.3 s: K in −1.0 … −4.0 | **no frame qualifies**: with all four tyres loaded car 0 never passed 85.6 km/h (t 339.76); all 18,806 frames over 100 km/h have no tyre loaded, the falls of 20.2 | **not read** |
| R6 | above 100 km/h, 0 sign flips with \|column\| > 0.5 | 0 frames over 0.5 above 100 km/h (max \|203\| 0.43), 0 flips | **green, vacuously** (every frame there is a fall) |
| R7 | within 6 m of the line within 20 s of the green, no wall contact | the green at t 10.381 (209 leaves 2), 206 52.4 m. First within 6 m at **t 337.65 (+327.27 s)**. Collision events from +2.69 s: 1,138 in the first 20 s, **10,726 in the run** | **RED** |
| R8 | one flying lap timed | **no lap event** for car 0 | **not read** |

**The falsifiers:**
- **R5 outside −1.0 … −4.0:** not testable; R5 has no frame.
- **R1 met with the ask at its bound on more than half of touchdown … +1.2 s:** not testable; there is no landing.

**The unwelcome outcome (B §7):** "his car on his tyres cannot hold TH's line at his own speeds with this law". This run does not
reach it either way. The car failed before the line, at the pit exit. B §4 lists the pit exit as not ported: car 0 drives from its
box by the plain pure pursuit, under 60 km/h until it is within 6 m of the line.

**R8's reference, named as ordered:**
- B :202 reads "slower than his 100.8 s (A's step 0)". **100.8 s is not his.** It is car16's TH lap 2 at p70: 100.814 s, §8 of
  this scorecard, E's lap event "lap=2;ms=100814".
- **His lap is 88.5 s** (the brief :333), and that is the goal.
- R8 reads against car16's 100.814 s. car0a gave no lap to read against either.

### 20.2 What car 0 did (`plant0a.js` → `plant0a_c0a.out`, `plant0a_end.out`; `steps_c0a.out`; `cycle_c0a.out`; `fall_c0a.out`)

**One cycle, t 99.5-117.5 (`cycle_c0a.out`, 0.5 s steps).** The 17 cycles repeat it to within a few rows.
1. **From the box** (206 ≈ 52 m), the law turned toward the line: 203 −0.03 → −0.61, the target 60 km/h. 206 went 52 → 27 m in
   2.5 s.
2. **At 206 ≈ 24-25 m it met a wall.** Collision events started (5 per 0.5 s), and the column swung to +1.0, then +0.76.
3. **Along the wall, rows 3-134, t 103-111.5:**
   - 57 km/h and 206 25.3 m, steady;
   - 203 a steady 0.76 (the game's steer ~137°); the law's ask 207 −0.38 rad/s;
   - |slip| 25°;
   - 6-43 collision events per 0.5 s, mostly 20-30.
   - The course rate is ~0 (t 14-21: +0.002 rad/s; t 195-225: −0.000). The wall holds the car's course while the column asks a
     turn into it.
4. **At the wall's end, rows 134-147:** slip −100 → ±178° (it turned round). It left the ground at row ~144 (2 then 0 tyres loaded),
   23 m off the line.
5. **It fell** (`fall_c0a.out`): −0.9 m at +0.5 s, −16.6 m at +2.0 s, −91.7 m at +4.5 s, at 152 km/h, with 0 tyres loaded. The
   "speeds" of 118-175 km/h in this run are these falls.
6. **The put-back** (`steps_c0a.out`): a step of 211-221 m, 114-121 m up, to the box. The driver then read row 9621 and 206 ≈ 52.4 m.
   This happened 17 times: t 27.64, 45.96, 63.60, … 327.53, every 17.6-18.3 s. One more was a 25 m step at t 131.05, at standstill.
   The CSP log has 18 "car 0: jumped; clock restarts at 0, gear 1st".

**The end, t 337-360.** After the last put-back, it got to the line: 206 15.2 → −0.6 m at rows 9596-27, t 337-341. Then:
- the column went to +1.00 and stayed there to the end (t 343-360), at 20-30 km/h in gear 6;
- 206 went from 6.2 to 18.9 and back to 2.7 m;
- the heading turned at 15-20 rad/s while the course turned −0.05 to −0.07 rad/s (`plant0a_end.out`). inferred: it spun on the
  spot, sliding.

**The plant at low speed, for B (not R5):**
- On the wall, the steady-column fit at 30-80 km/h reads K −0.03 rad/s per unit. That is the wall, not the plant.
- At full column off the wall (t 343-357), the course rate is −0.06 per unit with the car spinning. That is not a plant either.
- One unsteady stretch, t 337-341 (wall to line), reads +0.376 rad/s at a mean column of +0.111, a ratio of +3.4. Its sign is
  against B's K_HAT −2.0. inferred: this is one swing, not a fit. It is named only so the next run checks the sign first.
- **This record does not identify the plant on car 0.** R5 needs ground frames at 150-300 km/h.

inferred, for B and the chair:
- car16's pit exit, which car20r and car19f carry ("leaves its box along the pit line … to the merge at row 92", in car20r's CSP log, §17.2), avoids this wall.
- The plain law from box 0 cannot, because the line it pursues is on the far side of a wall from the box.
- Either a pit-line exit, as car16's, or a start placed on the line, would let R1-R8 read the law. This run tested only the pit
  exit.

### 20.3 Evidence (in `p-d706-scorecard-P_2026-12-07_evidence/`)

- `score0a.js` (sha256 95d8c6aca4c70065) → `score0a_c0a.out`. It reads B §7's rows from the A lines and recomputes the driver's
  μ(Fz)·g/v bound from the car's `tire_lat_curve.lut` for the premise falsifier.
  - Checked on car19f's car 1 (CAR=1): R1 3 of 3, R2 3 of 3, its laps 100.082 and 99.817 s. That run is not this row's; the check
    only shows the reader reads.
- `plant0a.js` (e53f53793755c34f) → `plant0a_c0a.out` (stretches and fits), `plant0a_end.out` (`ST=337:341,343:357,…`).
- `steps_c0a.out`, `cycle_c0a.out`, `fall_c0a.out`: one-off node reads of the A lines and E lines (car 0), kept as outputs. Their
  commands print t, rows, 206, km/h, the pedals, 203, slip, the collision count per 0.5 s, and the height change. No position is
  printed.

The track's files are read in place, read-only.

## 21. car0c2 scored, why first (the chair's 14:41:15Z and 14:42:56Z): the loop's plant gain grows with speed, and the course lags the yaw

**The mechanism (measured):**
- The law steers the course rate with a fixed plant, K_HAT −2.0 per unit column.
- His car's yaw per unit column grows with speed. On grip frames it is −1.4 at 20-80 km/h, −1.9 at 80-150, −3.3 at 150-250 and −7.3
  at 250-320, while the course follows 0.4-0.6 s late.
- So at 250-300 km/h the column the law asks for yaws the car 1.6-3.7 times as fast as the law assumes. The slip builds past 15° in
  0.15-0.45 s and the course hardly moves. The law sees no course change, adds column, then swings it the other way.
- That is the "drunk" swing he saw.

**Where:** each of the three fast departures starts where the slip passes 15°:
- t 21.45: row 171, 260 km/h;
- t 39.65: row 172, 279 km/h;
- t 65.40: row 142, 248 km/h.

All three are in section 1 of C's table (rows 9150-200, "The Back Straight"). His band there is 0.0-3.4°.

The record is `e-d706\p1\car0c2\rec`, car 0's A lines: 27,502 frames, t 0-115.0, at 4.00 ms (250 Hz). The run was ended early at his
word (acs.exe 14:38:43Z-14:40:52Z, 128.7 s, exit 0). E's restore reads SAME (Documents 1645, AC 42741), his track and his installed
car are BYTE-EQUAL, and no acs.exe was left running.

### 21.1 The five reads the chair asked for

**R5, the plant gain (`why0c2.js` (1) → `why_c0c2.out`):**
- **As registered: not read.** No ground frame at 150-300 km/h held the column steady for 0.3 s. The column never settles at speed.
- **The wider read:** grip frames are all four tyres loaded, |slip| < 15°, 209 = 1 or 6, |203| ≥ 0.02. Each fit takes the rate at
  its best lag.

| km/h | frames | yaw rate per unit column (lag) | course rate per unit column (lag) |
|---|---|---|---|
| 20-80 | 4,479 | −1.36 (0.42 s), corr −0.70 | −0.33 (0.26 s), corr −0.34 |
| 80-150 | 479 | −1.87 (0.18 s), corr −0.80 | −1.01 (0.60 s), corr −0.86 |
| 150-250 | 332 | **−3.28** (0.02 s), corr −0.85 | −1.43 (0.42 s), corr −0.69 |
| 250-320 | 77 | **−7.31** (0.12 s), corr −0.99 | +1.02 (0 s), corr +0.77 |

- At 150-250 km/h the course-rate gain, −1.43, is inside B's −1.0 … −4.0, but only at a 0.42 s lag.
- The 250-320 km/h row is 77 frames, mostly from the departures, where the car turned one way while its course went the other.

**R6, sign flips with |column| > 0.5 above 100 km/h:**
- **1 flip**, at t 23.55, row 301, 114 km/h, with **0 tyres loaded**. That is the car tumbling after the first departure, not a swing
  on grip.
- The lock-to-lock swings came at slip, before that point:
  - in the pit exit at 57 km/h, the column went +0.58 → −1.00 in under 1 s, then held full lock for 2 s;
  - in the departures it went +0.43 → −0.91 (t 39.5-40.4) and +0.37 → −1.00 (t 65.35-66.25).
- Each reversal crossed zero at a slip already over 20° (29-31°, 48° and 43°).

**The ask against the measured rate (`why0c2.js` (2), `dep0c2.js` → `dep_c0c2.out`):**

| stretch on the line | km/h | course rate behind the ask | yaw rate behind 203 |
|---|---|---|---|
| t 18.95-20.86, rows 48-133 | 100-208 | 0.08 s, corr 0.49, gain 1.29 | 0.02 s, −3.25 per unit |
| t 37.30-39.13, rows 48-135 | 100-253 | 0.68 s, corr 0.60, gain 2.03 | 0.02 s, −4.47 |
| t 39.22-40.60, rows 141-245 | 252-264 | 0.56 s, corr 0.88, gain 0.38 | 0.40 s, −4.72 |
| t 63.67-65.44, rows 66-145 | 100-248 | 0.52 s, corr 0.84, gain 1.38 | 0.36 s, −3.83 |

- **Is the loop oscillating? Yes, and the swing grows.**
  - On the line the column's half-swing grows from the first half of each stretch to the second, on all four (0.14 → 0.31,
    0.06 → 0.08, 0.19 → 0.47, 0.14 → 0.23).
  - Its half-period is about 0.9-1.0 s, so about **0.5 Hz** (inferred, from the swings in `dep_c0c2.out` and `tl_c0c2.out`).
  - No stretch completes two swings before it departs, so no period is fitted.
- **One departure, read at 0.05 s (t 21.0-22.4):**
  - At rows 141-171 the column sat at −0.20 to −0.01, the yaw rate went up to +1.0 rad/s, the course rate went only 0.07 → 0.39,
    and the slip grew 1° → 15°.
  - The ask turned the column to +0.43 by row 210. The yaw went to −2.3 rad/s while the course was still +0.46 (row 206), then to
    −3.2.
  - 206 went from −2.1 to +7.5 m, the slip from 2° to 93° by row 247, and the tyres unloaded at row 235.
  - Gas was 1.00 throughout. At 206 > 6 m the target falls to 60 km/h, and the brake came on at row 210 (0.41, then 1.0), with the
    car already yawing at −3 rad/s.

**The clutch (his corner-control pedal):**
- **What the law sent:** 0, where his press bin is ≥ 0.5 and the brake is 0, at **rows 191-210** on each pass (his bins 19-20).
  That is 1,041 frames on the line, t 20.45-99.16.
- **When:** each departure's slide started before row 191 (slip past 15° at rows 142-175).
- inferred: the clutch did not start the slides. It does sit inside the first spin's second rise (rows 194-210).
- The game's clutch column also reads 0 where the law sent 1 (for example rows 140-156 on passes 2 and 3). I did not separate those.
  inferred: his car's own shift clutch.

**Where each crash starts (`why0c2.js` (5); a spin, four tyres unloaded for 0.2 s, or a collision; events within 3 s grouped):**
- **The pit exit.** It overshoots the pit line from 14.4 m to −14 m and −25 m, at full lock for 2 s and 30-70° of slip, at 57 km/h.
  Contacts at t 15.33 (pit row 53) and t 32.20 (pit row 45).
  - Exits 3 and 4 gave up at 25 m (pit rows 36-38). The profile law then drove from there.
- **The line, section 1 (rows 9150-200).** The three fast departures named above, at rows 142-175 and 248-279 km/h. Each ends with
  the tyres unloaded and a fall, and then the game put the car back at t 27.24, 46.46 and 71.18.
- **The pit area.** After the give-ups:
  - spins at the start line at rows 9592-9628 (t 51.67, 400 events; t 76.30, 619 events);
  - the wall 25 m off the line at rows 42-140 (t 88.76-108.53, 441 events), as in car0a's run (§20).

**The mechanism in one line:**
- The law closes its loop on the course rate with a gain fixed at −2.0, while his car's yaw per unit column is −3.3 to −7.3 at
  150-320 km/h and its course follows 0.4-0.6 s behind the yaw.
- So the law over-rotates the car into slip, sees no course change, adds column, then reverses: a growing 0.5 Hz swing that ends in a
  spin at 250-300 km/h.
- measured: the gains, the lags and the order of events. inferred: that this order is the cause.

**For the AI car's law (inferred):**
- A law on this car needs the yaw rate, not the course rate, as its measured state, and a gain that falls with speed.
- Or it needs a slip state: his own drift is 20-60° in most sections (C's table).

### 21.2 R1-R9 and PE1-PE3, as registered (`score0c.js`, base rows → `score0c_c0c2_base.out`; `r9c2.js` → `r9_c0c2.out`)

| row | car0c2 | verdict |
|---|---|---|
| PE1-PE2 | four exits: 1 and 2 reached pit row 91, while 3 and 4 gave up at 25 m. Max \|206\| 14.39, 24.95, 24.99, 24.96 | **RED** |
| PE3 | the first exit ends at +7.45 s, with 3 collision events before it | **RED** |
| the port's falsifier | 9 collision events with 209 = 6 | **MET** |
| R1, R2 | 0 landings | not read |
| R3 | E: "123 files, 123 listed; EQUAL" (09da5ca5…); B's `car0c2_car.out`: 123 passed | green |
| R4 | SAME / SAME, BYTE-EQUAL ×2, no acs.exe | green |
| R5 | no frame qualifies (21.1) | not read |
| R6 | 1 flip, airborne (21.1) | RED as registered |
| R7 | within 6 m at +7.46 s, 6 collision events in 20 s | **RED** |
| R8 | no lap | not read |
| R9 | section 1: median \|drift\| 21.0° against his 0.0-3.4°, 1,090 spin frames → **slid (spin)**. Section 2: 60.8° against 9.4-34.8° → **slid high**. Sections 3-22 not reached | **slid** |

- B §11.5's R9 prediction ("grips everywhere, slides low") is wrong on the two sections the car reached. It slid high and spun.
- B's car0c bound rows (§10's 300 row, C1 and the bound's falsifier) were not computed. The chair's 14:42:56Z put the mechanism first
  and the car-0 route is closed.

### 21.3 Evidence (in `p-d706-scorecard-P_2026-12-07_evidence/`)

- `why0c2.js` → `why_c0c2.out`
- `dep0c2.js` → `dep_c0c2.out`
- `tl0c2.js` → `tl_c0c2.out` (every 0.25 s)
- `r9c2.js` → `r9_c0c2.out`
- `score0c.js` with `env0c.js` → `score0c_c0c2_base.out`. PLAN was unset, so car0c's bound block did not run.

They print numbers, rows and collision depths, and no position. The track's files are read in place, read-only.

## 22. car11 on D, timed (the chair's 14:47:09Z and 14:55:10Z): A §5's control reads "the physics version"

The record is `e-d706\p1\car11\rec`, car 1, the AI car (car 0 is his, parked). E's checks:
- the car is exactly its sha list: "146 files, 146 listed; EQUAL" (3c7bd610…);
- the restore reads SAME / SAME;
- his track is BYTE-EQUAL;
- no acs.exe was left running;
- exit 0.

**Laps** (`lap11.js` → `lap_c11_D.out`, `cmp11.js` → `cmp_c11.out`; the timed laps are lap 2 on, with no pit frames):

| run | timed laps, s | mean | spread |
|---|---|---|---|
| **car11 on D** (this run) | **99.475, 99.280, 99.392** | **99.382** | 0.195 |
| car11 on L (run 11, from lib-l310) | 99.642, 99.787, 99.514, 99.590 | 99.633 (A: 99.616) | 0.273 |
| car19f on D (E §32) | 100.082, 99.817 | 99.950 | 0.265 |

- Laps 1 and 2 (189.954 s and 194.993 s) carry pit frames and put-back steps. They are not timed and I did not read them.
- Against the times the chair named:
  - car11 on L, 99.5 s: −0.1 s;
  - car16, 100.8 s: −1.4 s;
  - **his 88.5 s: +10.9 s (+12.3 %).**

**A's §5 reading: ~99.6 means the physics version; ~99.95 means the machine or the track copy.**
- **Ruled: the physics version.** car11 laps 99.28-99.48 on D. That is no slower than on L (0.25 s faster), and 0.34-0.80 s under
  car19f's 99.817-100.082, outside A's 0.2 s window.
- So D's machine and track copy do not cost car11 the 0.578 s.
- A's falsifier ("laps within 0.2 s of car19f's 99.817-100.082") is not met.
- By section, car11's D run matches its L run within ±0.07 s everywhere. Its whole difference from car19f is car19f's own:

| | car11 on L | car11 on D | car19f on D | car19f − car11 on L |
|---|---|---|---|---|
| on the ground (20 sections) | 95.157 | 94.925 | 95.739 | **+0.582** (A: +0.578) |
| the jump and the run-out (sections 14-15) | 4.471 | 4.450 | 4.203 | **−0.268** (A: −0.252) |

- car19f's largest ground losses are S2 (rows 200-1650) +0.201, section 17 (rows 6250-6800) +0.149, section 10 (rows 4050-4450)
  +0.105 and section 8 (rows 3450-3700) +0.101. My section edges are C's, not A's pieces, hence the 0.004 s and 0.016 s differences.
- inferred: the 0.578 s lives in car19f's physics, the v0.12.0 car files, against car11's head. The driver is not the cause (A §1)
  and the machine is not the cause (this run).

**Against his 88.5 s, by section: not read.** His whole TH lap is not on D:
- his speed by row (`his_by_row.json`) and his lap file are on L only (L292);
- his recorder files here are short practice runs;
- his one replay is not a whole lap.

On D, car11 is 10.9 s slower than him over the lap. Where that time goes needs his lap on D, or L runs `lap11.js` against
`his_by_row.json`.

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`): `lap11.js`, `cmp11.js`, `lap_c11_D.out`, `lap_c19f_D.out`, `lap_run11_L.out`,
`cmp_c11.out`. They print lap and section times and rows, and no position.

## 23. car21 scored (the chair's 15:23:44Z; `handback/p-d706-car21-B_2026-12-07.md` §4, §4a, as registered): sideways where he asked, 1.05 s slower than car19f

**The run:**
- The record is `e-d706\p1\car21\rec`, car 1 (car 0, his car, parked).
- E's car is `car21-p70`: B §6's 124-file list, line for line, plus one file, `data/t180_pace_sweep.txt`, the skill 0.70 sweep. Its
  list reads "125 files, 125 listed; EQUAL" (bc6abf28…).
- The restore reads SAME / SAME, his track is BYTE-EQUAL, no acs.exe was left running, and the run exited 0.
- Laps 2 and 3 are timed. Lap 1 is the out-lap.

**What it shows:** his "more sideways" (09:05) is met in all three places. car21 is inside his p50 ±10° at the Chicane, the Bus
Stop and Cup Corner's exit, and both controls are outside on the low side, 17-44° under his p50. It does that with 0 lock-to-lock swings, with
no spin, inside his band in every one of C's 22 sections, and with car19f's landing rows green. It costs 1.05 s a lap against car19f,
mostly in S2 (rows 200-1650).

### 23.1 The ±10° rows (B §4a; `side21.js` → `side_car21.out`, `side_car19f.out`, `side_car11.out`)

This is the section median |drift| over ground frames (209 = 1, all four tyres loaded) on the timed laps. Drift is the record's
heading less its velocity's direction, folded to 0-90°. The record carries no local velocity, so this is the same proxy §21 used.

| row | his p50 ±10° | **car21** | car19f (control) | car11 (control) | his words met? |
|---|---|---|---|---|---|
| R9-CH, the Chicane (rows 3450-3700) | 29.0-49.0 | **32.3, inside** | 9.0, outside | 9.3, outside | **yes** |
| R9-BS, the Bus Stop (rows 2000-2200) | 40.6-60.6 | **48.4, inside** | 9.2, outside | 6.8, outside | **yes** |
| R9-CX, Cup Corner's exit (rows 7550-7750) | 20.4-40.4 | **35.7, inside** | 13.0, outside | 13.8, outside | **yes** |

- Per lap, car21 reads 32.4 / 32.3, 48.3 / 48.4 and 35.7 / 35.8. There is no spin frame in any of the three.
- All three are inside his band too.
- B §4a's prediction, "inside ±10° in all three", is right. Its "wrong if" (outside in two or more, or under a control in two or
  more) is not met.
- The Bus Stop drives 48.4° against W-d's 50.6° setpoint, and the Chicane 32.3° against the law's 35.1°. The car reaches within
  3° of its setpoint.

### 23.2 The other rows

- **D1, the drunk row (0 lock-to-lock swings a lap):** 0 on lap 2 and 0 on lap 3. **Green.** No ground frame over 100 km/h reaches
  |203| ≥ 0.8. On the ground 203 stays within −0.345 to +0.292. The controls are 0 too.
- **R9 (C's table, `side_car21.out`):** inside his band in **all 22 sections**, with no spin.
  - B §4's prediction is right: in the band in S2 (17.9° against 9.4-34.8), Parabola (23.9 against 7.8-32.8), Eagle (22.7 against
    17.1-31.3) and Cup Corner (25.7 against 21.4-36.8).
  - The controls sit low in five sections each (S2, the Bus Stop, Parabola, Eagle and Cup Corner). car11 is also high in the run-out (19.0° against 0.0-4.4).
- **car19f's landing rows** (`score19f.js` → `score19f_c21.out`, 3 passes):

| row | pass 1 | pass 2 | pass 3 | verdict |
|---|---|---|---|---|
| L1, on the road through row 5900 | yes, −0.04 m | yes, −0.04 m | yes, −0.05 m | **green** |
| L2, \|206\| ≤ 0.5 m at row 5738 | −0.172 | −0.177 | −0.174 | **green** |
| L3, no spin to row 5800 | none | none | none | **green** |
| L4, \|slip\| ≤ 12° to row 5655 | 6.4 | 5.8 | 5.9 | **green** (car19f's own: 5.3-8.8) |

- The slip reaches 46.7° by row 5800, first over 15° at row 5741. That is in the bend from row 5700, where the drift target asks for
  angle by design. B §4 does not carry that row (P §18.2).

### 23.3 The lap (`lap11.js` → `lap_c21_D.out`; `cmp11.js` → `cmp_c21.out`)

| run on D | timed laps, s | median |
|---|---|---|
| **car21** | **101.015, 100.991** | **101.003** (spread 0.024) |
| car19f (E §32) | 100.082, 99.817 | 99.950 |
| car11 (§22) | 99.475, 99.280, 99.392 | 99.382 |

- **T1, against car19f:** +1.053 s. B predicted 0.3-1.5 s slower, so **inside the prediction**. Not faster and not over 3 s, so
  not wrong.
- **P1, faster than car11's 99.382:** +1.621 s. **Fails**, as B §4a predicted for v0.12.0's physics.
- **T2, against his 88.5 s:** +12.5 s (+14.1 %). B predicted the gap would stay near 11-13 s: inside.
- **Where it loses and gains against car19f, by C's sections** (the whole ground loss is +1.065; the jump and run-out −0.008):
  - It loses most in S2 (rows 200-1650), **+0.897**. Then section 10 (4050-4450) +0.311, section 17 (6250-6800) +0.240,
    section 3 (1650-2000) +0.168 and section 21 (8100-8400) +0.150.
  - It gains in Cup Corner, section 19 (7230-7700), **−0.388**, the Chicane, section 8 (3450-3700), **−0.344**, and Parabola,
    section 6 (2700-3100), −0.192.
  - inferred: S2's 0.9 s is the ceiling's cost that B §2 put on S2's targets. The gains are where the drift target turns the car
    sooner.
  - Not read: the speed by row against the targets, which would tell the ceiling from the drift.

**The unwelcome outcome named in B §4** (leaving the road or spinning on a lap where car19f did not, or more than 3 s slower) **did
not happen.**

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`): `side21.js`, `side_car21.out`, `side_car19f.out`, `side_car11.out`,
`score19f_c21.out`, `lap_c21_D.out`, `cmp_c21.out`. They print rows, angles and times, and no position.

## 24. car22 scored why first (the chair's 16:31:11Z; E §51): past his peak the law loses the force that held car21's drifts, and the car spins off at the Bus Stop entry on every pass

**The mechanism, in one line:**
- car21 drove its drifts with its tyres 2-8 times past his peak angle. There its ceiling held each wheel's force at his peak.
- car22's law gives only his fall-off level at those angles. So the yaw the drift starts is not stopped.
- At the Bus Stop entry car22's yaw builds to −7.4 rad/s with both commands at their stops, where car21's decays to −0.5. The car
  spins past 90°, and its tyres leave the road at row 2078-2080 (258-260 km/h), the same on all 11 passes.
- measured: the rows, speeds, rates, commands and x below. inferred: that the missing force is the cause. The force itself is not in
  the record; it follows from the law's code (`t180_tyre.lua`, `script_opponent.lua` `Wheel:update`) and x.

The run is E §51: `e-d706\p1\car22\rec`, car 1 (car 0, his car, parked). Car list "126 files, 126 listed; EQUAL" (e8d4fb1a…), the
restore SAME / SAME, his track BYTE-EQUAL, no acs.exe left, exit 0. It finished no lap (0 lap events in 480 s), so B §3's lap and
plant rows are not read.

### 24.1 Where it leaves the road: the Bus Stop entry, not row 6933

| every one of the 11 passes | car22 |
|---|---|
| S2 (rows 200-1650) | slides past 90° (381-412 frames past 90 a pass) |
| all four tyres unloaded for 0.2 s | first at **row 2078-2080**, 258-260 km/h |
| more than 8 m off the line | first at row 2098-2100 |

- Row 6933 is where the line's nearest row lands once the car is below the road. The script's log says "no tow to row 6933 (its road
  is 11 m above the car); held for the game's reset". The game put the car back each time.
- car21 at the same rows: S2 at most 54-55° on every lap, never past 90°, never more than 1.87 m off the line.

### 24.2 The seconds before (rows 1990-2085; `why_c22_busstop_pub.out`)

car22 is pass 1; car21 is its lap 2, at the same rows (laps 1 and 3 agree within a few hundredths). x is the slip at each axle in the
law's own wheel frame over his peak angle (24.5). Yaw is in rad/s.

| row | car22 km/h (target 204) | car22 slip | car22 yaw | car22 203 / 211 | car22 x F / R | car21 km/h (204) | car21 slip | car21 yaw | car21 203 / 211 | car21 x F / R |
|---|---|---|---|---|---|---|---|---|---|---|
| 2014 | 290 (291) | 5 | −3.9 | 0.21 / 0.15 | 0.3 / 1.5 | 288 (291) | 8 | −2.6 | 0.07 / 0.77 | 0.4 / 4.0 |
| 2022 | 286 (287) | 19 | −4.5 | 0.36 / 0.10 | 0.8 / 1.2 | 280 (288) | 16 | −5.4 | 0.13 / 0.39 | 0.7 / 8.1 |
| 2030 | 281 (282) | 38 | −4.1 | 0.47 / −0.07 | 1.3 / 0.0 | 274 (283) | 41 | −4.9 | 0.16 / 0.16 | 1.3 / 3.5 |
| 2041 | 276 (284) | 67 | −5.2 | 0.70 / −0.42 | 2.3 / 2.3 | 261 (283) | 67 | −2.8 | 0.19 / −0.32 | 1.9 / 6.0 |
| 2045 | 275 (282) | 82 | **−6.4** | 0.84 / −0.56 | 2.9 / 3.3 | 257 (283) | 73 | **−1.8** | 0.18 / −0.31 | 2.0 / 5.8 |
| 2049 | 275 (282) | **past 90** | **−7.4** | **1.00 / −0.71** | 3.9 / 4.5 | 254 (282) | 75 | **−0.5** | 0.18 / −0.27 | 2.0 / 5.1 |
| 2053 | 274 (282) | past 90 | −7.3 | 1.10 / −0.84 | 4.6 / 5.5 | 253 (282) | 73 | +0.6 | 0.17 / −0.21 | 1.9 / 4.0 |
| 2060 | 269 (285) | past 90 | −4.6 | 1.10 / −1.00 | 4.5 / 6.5 | 254 (284) | 61 | +1.5 | 0.14 / −0.08 | 1.7 / 1.7 |
| 2080 | 258 (289) | past 90, **tyres 0** | −1.9 | 1.11 / +1.00 | | 271 (289) | 40 | −0.6 | 0.10 / −0.03 | 1.0 / 0.5 |

- **Speed against the grip ceiling:** car22 is at or under its target (204) through the entry: within 1 km/h to row 2030, then up to 16
  under. So the speed is not the cause. car21 runs 3-29 km/h under it.
- **The drift ask:** from row 2000 the law asks 50.6° (W-d; log line "rows 2000-2200 driven at 50.6 deg … blended from the law over
  30 rows"). The setpoint channel (215) is not in the record, so the ask by row is not read.
- **The friction circle:** gas is 0.03-0.43 through the entry. At the static load the circle does not act here, so it is not the cause
  at the Bus Stop.
- **Slip per axle against his peak:** both cars enter with both axles past his peak by slip 30-40°. car21's rear was already at 4-8×
  his peak from row 2013. The difference is the force each law gives there:
  - car21 holds its ceiling, his peak at the row's load (`Grip:wheelCap`);
  - car22 gives his fall-off level (`Tyre.shape` past x = 1).
  - car22's commands go to their stops (203 to full lock, 211 to −1.0) and the yaw keeps building. car21's small commands are enough,
    and its yaw turns round at row 2052.

### 24.3 Before that, the first spin of each pass: S2 at rows 222-405 (`why_c22_pub.out`, `why_c22_signs_pub.out`)

- On every pass the slip passes 15° at row 222 (316 km/h) and 90° at row 309, 1.01 s later.
  - It then swings back through 0° at row 352 and out the other way to 144° by row 405, on four tyres and at 314-334 km/h.
  - The car stays on the road here. It slides on through S2 and leaves at the Bus Stop.
- **car21's own out-lap** is the fair control: every car22 pass starts from the pit, as car21's lap 1 did.
  - At these rows it is at the same speed (315-322 km/h) and gas (0.9-1.0), and the yaw starts the same way.
  - It slides to 53° at row 308, is back to 0° by row 348, then holds 26-28°.
- car22's rear crosses his peak at rows 233-242 (slip 25-32°). Both axles are past it from row 242. This holds under all four
  pairings of the command signs.
- **The circle in S2** (inferred, at the static load): under full gas the law's drive command takes part of his circle from row 77 to
  row 250 (and again from row 302), so the lateral force is scaled down on both axles. car21's law has no circle. This is a second contributor in S2, not at the
  Bus Stop.

### 24.4 The stall after each put-back: the box wait, not the tyre law

- After each put-back the script logs:
  - "settled after 0.61-0.83 s";
  - "a car is within 15 m ahead of the box; waiting";
  - "drives off from the box … (waited 10.0 s)".
- The car ahead is his parked car in pit box 0. car11's run logs the same wait twice ("waited 10.0 s").
- The low-speed drive works:
  - from the same start, car22 reaches row 155 0.65 s after car21;
  - after each wait it leaves the pit line and is over 300 km/h by row 240-460 (`tl_c22.out`).

### 24.5 How x was read, and what is not printed

- **x:** the axle's slip angle in the law's own wheel frame, over his FRICTION_LIMIT_ANGLE.
  - The law turns each wheel's frame by the car's drift angle plus a command: front 203 × 0.6 × 180 × ρF degrees, rear
    211 × 180 × ρR degrees (`script_opponent.lua`).
  - So x is the yaw term at the axle less the command times ρ. The yaw term comes from the record's body slip, yaw rate and speed,
    and the axle distances.
  - ρ is taken at the script's static load (`C22_FZ0`) and vertical g 1. The per-wheel load is not in the record.
- **The command signs** against the record's angles were fitted on car21's grip frames. The fit is weak (median x 0.42 against 0.57
  for the other pairing), so the rear's crossing is stated only where all four pairings agree.
- **car21** is read against his peak with ρ = 1. Its law is linear, with the ceiling at his peak.
- **Not printed** (his car data, the strike's rule): ρ, his peak force and angle, his fall-off level, the share of his peak, the mass,
  and the circle's numbers. `why22.js` reads them in place and prints none with `PUBLIC=1`. The full output stays in scratch.

**Falsifier:** the mechanism is wrong if a car22 whose past-peak force is held at his peak (car21's ceiling in place of the fall-off)
still spins at rows 2041-2053. That is B's car22b to run.

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`): `why22.js`, `why_c22_pub.out`, `why_c22_busstop_pub.out`,
`why_c22_signs_pub.out`, `tl_c22.out` (every 4 s). They print rows, speeds, rates, commands and x, and no position and no value of his.

## 25. car22b scored why first (the chair's 17:12:37Z; E §52): every wheel held at his peak and it still spins; the difference from car21 is speed, not the force past the peak

**The mechanism, in one line, as a candidate:**
- car22b, like car22, drives at the speed window: 315-327 km/h through S2's entry and 274-276 at the Bus Stop. car21 drives 10-65 km/h
  under it at rows 236-316, and 18-29 under at the Bus Stop, with more gas.
- With every wheel held at his peak, car22b still slides past 90° at row 301-302 on all 16 passes. Its drift loops then swing between
  their stops, and it leaves the road at rows 530-594, on 15 passes of 16.
- measured: the rows, speeds, gas, commands, yaw and counts below. inferred: that the speed is the cause. car21's past-peak wheels
  scrub it down under the window, and the window asks more than his peak gives while the car is sideways. Not proven: that is a
  falsifier to run, not a finding (25.5).
- **This corrects §24.** §24's mechanism, the force lost past the peak, is not enough. car22b holds every wheel at his peak and still
  spins at rows 2041-2053, which is §24's own falsifier in the servo's form. §24.2's "so the speed is not the cause" was wrong. I read
  car22 against its own target, when the control, car21, ran 3-29 km/h under it.

The run is E §52: `e-d706\p1\car22b\rec`, car 1 (car 0, his car, parked). E's checks:
- the car list "126 files, 126 listed; EQUAL" (13fc8d05…);
- the restore SAME / SAME, his track BYTE-EQUAL, no acs.exe left, exit 0.

The CSP log carries car21's two lines, car22's tyre-law line and car22b's servo line, with no "drives as car21" warning. So it counts
under B §8.3. It finished no lap.

### 25.1 Where it leaves the line (not rows 663 or 1258-1334)

| | car22b, 16 passes (`why_c22b_pub.out`) | car21, laps 1-3 |
|---|---|---|
| slip past 15° | row 222-223, 316 km/h, every pass | |
| slip past 90° | **row 301-302, 0.91-0.92 s later, every pass** (car22: row 309, 1.01 s) | never; S2 at most 54-55° |
| all four tyres unloaded 0.2 s | **rows 530-594 on 15 passes**; pass 2 at row 2110 | never |
| more than 8 m off the line | rows 537-603; pass 2 at row 2105 | at most 1.87 m |

- **Rows 1258-1334** are where the stuck check finds the nearest row once the car is under the road. The log says "no ground … its
  road is 23-104 m above the car" (one pass, 22 m below). They are not where it left.
- **Row 663** is pass 11 (t 321-335 s). It left at row 594 (tyres) and 603 (8 m) like the others. It was then seen "stuck (off the line)
  at row 663; towing", and the game put it back.
- After each put-back it waits 10.0 s for his parked car in the box, as car22 did (§24.4).

### 25.2 The seconds before: S2's entry, rows 200-560 (pass 1; `why_c22b_s2_pub.out`)

car21 L1 is its out-lap from the same pit start (laps 2 and 3 agree within 0-4 km/h). Yaw is in rad/s.

The x column is car22's steer without the servo: the slip the commands **asked** for, over his peak angle. The servo turns each wheel
so its own slip is at most his peak (25.3), so the slip it **got** is min(ask, 1) per wheel. The record keeps no wheel's steer, so no
per-wheel slip is read.

| row | car22b km/h (target 204) | gas | 203 / 211 | slip | yaw | x asked F / R | car21 L1 km/h | gas | 203 / 211 | slip | yaw |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 218 | 317 (318) | 0.87 | −0.19 / 0.05 | 12 | 1.6 | 0.6 / 0.1 | 316 | 0.89 | −0.11 / 0.20 | 19 | 1.0 |
| 236 | 315 (318) | 0.70 | −0.24 / 0.49 | 27 | 1.5 | 0.8 / 3.2 | 308 | 0.72 | −0.11 / −0.17 | 24 | 0.7 |
| 258 | 315 (324) | 0.47 | −0.39 / 0.35 | 42 | 1.6 | 1.5 / 2.3 | 305 | 0.59 | −0.17 / 0.27 | 24 | 0.6 |
| 276 | 319 (332) | 0.43 | −0.59 / 0.49 | 58 | 2.6 | 2.3 / 3.3 | 302 | 0.69 | −0.23 / −0.12 | 29 | 1.6 |
| 298 | 322 (338) | 0.59 | −0.46 / 0.24 | **85** | 3.2 | 1.9 / 1.7 | **285** | 0.90 | −0.15 / 0.15 | 47 | 2.4 |
| 316 | 327 (347) | 0.76 | −0.07 / 0.90 | past 90 | 2.4 | 0.4 / 6.6 | **282** | 0.97 | −0.02 / 0.23 | 44 | −2.4 |
| 353 | 342 (372) | 0.97 | 0.39 / −0.71 | past 90 | **8.7** | 1.1 / 4.5 | 307 | 1.00 | 0.00 / 0.16 | 3 | −1.3 |
| 429 | 343 (360) | 0.75 | 0.26 / −0.84 | 90 | **−9.4** | 1.2 / 6.4 | 304 | 1.00 | 0.11 / −0.01 | 26 | −1.5 |
| 488 | 356 (390) | 0.98 | 0.38 / 1.00 | past 90 | 3.4 | 1.4 / 8.2 | 300 | 1.00 | 0.07 / −0.03 | 23 | −1.0 |
| 507 | 355 (398) | 0.99 | 0.68 / −0.06 | 76 | **12.2** | 3.5 / 0.9 | 309 | 1.00 | 0.06 / −0.18 | 18 | −1.0 |
| 544 | 308 (403) | 1.00 | 1.14 / 0.73 | past 90, **tyres 0** | 7.2 | | 326 | 1.00 | 0.07 / 0.15 | 15 | −1.3 |

- **Speed against the window:** car22b stays within 1-20 km/h of 204 through rows 218-316. car21 falls to 282-308, 10-65 km/h
  under it, with more gas (0.59-0.97 against 0.43-0.76) and no brake. Neither car brakes.
  - inferred: car21's wheels past his peak (asked x 2-8) point away from their own travel. Its capped force then has a part along the
    travel, which slows it (B §8.2's "leans against the travel").
  - car22b's servo turns each wheel toward its own velocity, so that part is gone. It holds the window's speed into the slide.
- **The slide:**
  - car22b's front command goes to −0.59 by row 276, against car21's −0.23. The slip still grows to 85° at row 298, and past 90°.
  - Past the peak, more command gives no more slip and no more force (the servo holds it at the peak). So the loops' commands buy
    nothing.
  - From row 316 the commands swing between their stops: 211 from −0.84 to +1.00, 203 from −0.07 to +1.14. The yaw swings +8.7, −9.4,
    +12.2. On two tyres at row 507, on none by row 544.
  - car21's yaw stays within −2.4 to +2.4 and its commands within ±0.7.
- **The drift ask:** the setpoint (215) is not in the record. In S2 the law's ask is −0.64 s × the turn rate (W-c), not read by row.
- **The friction circle** (§24.3) still acts under gas on car22b's law. Gas is 0.43-0.76 in the slide, so it is a contributor there, not
  read by row.

### 25.3 The servo's counts lines (`counts_c22b.out`)

| line | ground steps F / R | servo acting F / R | x past his peak F / R | **past ÷ servo-acting** F / R |
|---|---|---|---|---|
| to the start of lap 1 | 0 / 0 | 0.0% / 0.0% | 0 / 0 | – |
| 60 s (×7) | 15,861-19,294 / 15,450-19,197 | **7.2-12.8% / 17.5-27.5%** | 699-1,123 / 1,670-2,429 | **0.479-0.512 / 0.484-0.511** |

- **B §8.3 S2** (the servo acting on 1-30% of the front's steps and 10-60% of the rear's): inside on every 60 s line. Not read per lap,
  since there is no timed lap.
- **B §8.3 S1** (x past his peak on 0 steps): **fails as registered**: 699-2,429 a line.

### 25.4 What points at the wiring (for B's bench, in parallel)

- **The past-peak steps are half the servo-held steps, on every line and both axles: 0.479-0.512 in all 14.** A servo that did not run
  would give no such fixed ratio. A wrong axle or a wrong limit would not give one half either.
- inferred: the servo sets each held wheel's slip to exactly his peak, so x is exactly 1 there. The count's test is
  `x > 1 + 1e-9`. If the game's vectors are single precision (CSP's `vec3`; not checked), the rounding in `localVel` (about 1e-7) puts
  half of the held steps a hair over 1 and half under. The bench runs in doubles, which is why B6 read 0.
- **Falsifier:** on the bench, round `localVel`'s three parts to single precision (`Math.fround`, or a float `vec3`). S1 should then
  read about half of the servo-acting steps. If it still reads 0, this is not the cause.
- Nothing else in the record or the log points at the wiring:
  - the servo's line is in the log;
  - the servo's shares are inside B's S2;
  - the counts are 0 in the box, under 20 km/h.
- The count cannot say **how far** past 1 those steps were. If any step sits well past 1, it is a wiring fault the ratio hides.
  - A count with the test at `x > 1 + 1e-4`, or counting x past 1 only on steps where the servo did not act, would tell them apart.

### 25.5 B §8.3's other bars, and the falsifier

- **B** (no spin at the Bus Stop or in S2): **fails.** Every pass is past 90° from row 301-302. Pass 2, the one that reached the Bus Stop:
  - it is past 90° at row 2053 with 203 at full lock (1.10), 211 at −0.82 (−1.00 by row 2060) and yaw −6.6;
  - car21 lap 2 at the same row: 73°, yaw +0.6 (`why_c22b_busstop_pub.out`);
  - car22b runs 274-276 km/h there against a window of 282-286, while car21 runs 253-264.
- **H5** (a lap finished): fails. **H1-H4 and T** are not read, since there is no timed lap.
- **B §8.4's first unwelcome outcome is what happened:** it spins with S1 at 0 in effect (25.4). B's next step there is "the speed
  window, not the steer".
- **The hold arm** (`car22b-hold`, B §8.3: run it "only if car22b fails B") is now routed by B's own rule. It tests what is left of §24:
  - the force held at the peak with car22's steer, so the past-peak wheels still point away from their travel.
  - If it keeps car21's speeds and does not spin, the scrub is the difference, and the speed reading stands.
- **Falsifier of the speed reading:** car22b with its window lowered to car21's driven speed by row (car21 L1's 204 less its shortfall)
  still slides past 90° at rows 290-320. Then speed is not the cause.

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`):
- `why22.js` (now with `PASS=n` for the window's pass) and `counts22b.js`;
- `why_c22b_pub.out`, `why_c22b_s2_pub.out` and `why_c22b_busstop_pub.out`, written with `PUBLIC=1`;
- `counts_c22b.out`.

They print rows, speeds, rates, commands, x and counts, and no position and no value of his. why22.js's x for car22b ignores the servo,
so it is read as the ask, as 25.2 says.

## 26. car22c-r2 scored (the chair's 17:27:21Z; B §10.4-§10.5, §12-§13; E's car22c-r2 run): O3, and at car21's own speed it still spins at the Bus Stop

**Which registered outcome happened: O3, neither** (B §10.5).
- Not O2: no frame past 90° at rows 290-320 on any of the 9 passes that reach them.
- Not O1: no lap finished, the game put the car back 11 times, and every pass spins past 90° at the Bus Stop, from row 2050-2051 at
  248 km/h.
- So by B's registration neither "the tyre and the servo work" nor "the servo or the law is wrong" follows.
- **S1 holds** as §12.2 states it for car22c-r2: x past his peak is F 0 and R 0 on all 8 counts lines.

**The mechanism, in one line, as a candidate:**
- With the speed capped at car21's, car22c-r2 still spins where car21 does not: at the Bus Stop (rows 2045-2065) and at rows 6919-6955.
- In both places its commands go to their stops (203 to 1.06-1.12, 211 to −1.00) and the yaw keeps building to −4 to −7 rad/s.
  car21 at the same rows, faster, holds the car with 203 at 0.05-0.18.
- inferred: past the peak the servo fixes each wheel's force to his peak, across the wheel's own velocity. The commands then change
  neither the force's size nor its direction, so the drift loop has nothing to steer with.
  - car21's past-peak wheels keep their force at the ceiling along the commanded wheel's frame. Its commands still turn that force.
- measured: the rows, speeds, commands, yaw and counts below. inferred: that lost authority, not speed, is the cause.
- **This corrects §25.** §25's speed candidate holds for S2's entry: capped at car21's speed, the S2 spin is gone. It fails at the Bus
  Stop and at rows 6919-6955, where car22c-r2 is at or under car21's speed and still spins.

**The run:** E's `p1/car22c-r2/rec`, car 1 (car 0, his car, parked).
- **Its car:**
  - E's tree list reads "127 files, 127 listed; EQUAL" (f0b19b94…).
  - `diff -rq` of E's `car22c-r2-p70` against B's `run22c2\cars\car22c-r2`: only the added `t180_pace_sweep.txt`.
  - Its `script_opponent.lua`:195 reads `> 1 + 1e-4`.
  - So it is car22c-r2 as §13 built it.
- **The log:** car21's two lines, car22's tyre-law line, car22b's servo line and car22c's cap line ("skill 0.70: 9295 row(s) lowered,
  by 39.1 km/h on average; 165 held at a take-off floor"). No "drives as car21" warning, no "(car22c)" warning. So it counts (§10.4).
- **The checks:** the restore SAME / SAME, his track BYTE-EQUAL, no acs.exe left, exit 0.
- **The first car22c run (E, 17:32Z) was VOID** by E's own spawn check: acs.exe exited with code 0 after 5.0 s, during car loading,
  with no record. Its cause is not in either log. It was car22c (the 1e-9 count), not r2, and is not scored.

### 26.1 Where it leaves the line (`score_c22c.out`)

| pass | spin past 90° at rows 290-320 / 222-405 | at rows 2000-2200 | first spin | leaves (all four tyres unloaded 0.2 s; over 8 m) |
|---|---|---|---|---|
| 1-4, 7-10 (8 passes) | 0 / 0 | 959-976 frames | row 2050-2051, 248 km/h | rows 2274-2288; 2273-2299 |
| 5 | 0 / 0 | 968 frames | row 2050, 248 km/h | recovers, drives rows 2373-6930 on four tyres, leaves at rows 6919-6955 (over 8 m at 6982) |

- In pass 5, `score_c22c.out`'s "tyres unloaded at row 5324" is the jump (rows 5298-5658), not a departure. The next "pass"
  (rows 3673-3681, 9-75 km/h) is the car off the road after it.
- The stuck rows in the log (4873-5130) are where the stuck check finds the nearest row once the car is under the road.
- car21 on all three laps: no frame past 90° anywhere on the line, never more than 1.87 m off it (§23, §25).

### 26.2 S2's entry: the cap removes the spin (`why_c22c_s2_pub.out`, pass 1, against car21 lap 2)

| row | car22c-r2 km/h (204) | gas | 203 / 211 | slip | yaw | car21 L2 km/h (204) | 203 / 211 | slip | yaw |
|---|---|---|---|---|---|---|---|---|---|
| 221 | 303 (304) | 0.74 | −0.21 / 0.03 | 14 | 1.8 | 312 (318) | −0.11 / 0.31 | 21 | 1.3 |
| 264 | 300 (299) | 0.29 | −0.42 / 0.33 | 42 | 1.4 | 306 (326) | −0.19 / −0.21 | 22 | 0.6 |
| 284 | 283 (287) | 0.12 | −0.52 / 0.52 | 58 | 2.3 | 298 (334) | −0.22 / −0.01 | 31 | 2.3 |
| 304 | 277 (285) | 0.12 | −0.20 / 1.00 | 79 | 2.2 | 287 (340) | −0.09 / 0.26 | 52 | 2.1 |
| 323 | 277 (287) | 0.22 | 0.09 / 0.63 | 79 | −0.9 | 286 (350) | −0.01 / −0.16 | 30 | −2.7 |

- car22c-r2 runs 6-15 km/h under car21 here and reaches 83° at most, under 90. car22b reached 85° at row 298 and spun at row 301-302,
  at 315-327 km/h (§25.2). car21 reaches 52°.
- Its commands still run larger than car21's (203 to −0.52, 211 to 1.00).

### 26.3 The Bus Stop: at car21's speed it still spins (`why_c22c_busstop_pub.out`, pass 1, against car21 lap 2)

x is the slip the commands **asked** for, over his peak angle, before the servo. The servo holds each wheel's slip at or under the peak,
and S1 = 0 says it did.

| row | car22c-r2 km/h (204) | gas | 203 / 211 | slip | yaw | x asked F / R | car21 L2 km/h | 203 / 211 | slip | yaw |
|---|---|---|---|---|---|---|---|---|---|---|
| 2013 | 274 (273) | 0.08 | 0.17 / 0.25 | 13 | −2.6 | 0.3 / 1.8 | 288 | 0.07 / 0.87 | 10 | −2.4 |
| 2024 | 262 (260) | 0.04 | 0.37 / 0.10 | 19 | −4.2 | 0.7 / 1.1 | 279 | 0.15 / 0.44 | 22 | −5.3 |
| 2035 | 253 (253) | 0.02 | 0.51 / −0.16 | 45 | −3.4 | 1.3 / 0.6 | 268 | 0.18 / −0.26 | 55 | −3.9 |
| 2045 | 249 (254) | 0.02 | 0.75 / −0.40 | 68 | −4.1 | 2.2 / 2.0 | 257 | 0.18 / −0.31 | 73 | −1.8 |
| 2055 | **247** (253) | 0.08 | **1.06 / −0.70** | **past 90** | **−6.0** | 3.9 / 4.1 | **253** | **0.16 / −0.17** | 70 | **+1.1** |
| 2065 | 245 (259) | 0.19 | 1.10 / −0.99 | past 90 | −4.0 | 4.1 / 5.9 | 257 | 0.07 / −0.03 | 51 | +1.0 |
| 2085 | 254 (276) | 0.46 | 0.51 / 1.00 | past 90 | −1.7 | 2.0 / 5.4 | 274 | 0.07 / −0.05 | 40 | −0.6 |
| 2129 | 270 (274) | 0.65 | 0.05 / −1.00 | past 90 | −0.3 | 0.2 / 6.0 | 275 | 0.16 / −0.10 | 49 | −1.0 |

- **Speed:** car22c-r2 is within 6 km/h of its capped target (204) to row 2055, and 5-20 km/h **under** car21's driven speed. So
  speed is not the cause here.
- **The same rows, the same slip, different commands:** both cars are at 68-73° by row 2044-2045 with the yaw at −4.1 against −1.8.
  - car21 turns the yaw round by row 2054 with 203 at 0.16-0.18.
  - car22c-r2's 203 goes to full lock (1.06-1.10) and 211 to −0.70…−1.00, and its yaw builds to −6.0.
- **The rear command at its stop for 60 rows:** from row 2075 to 2152, |211| reads 0.96-1.00 at every printed row, and the slip stays past 90°.
- The drift ask at the Bus Stop is W-d's 50.6° (the log's car21 line). The setpoint by row (215) is not in the record.

### 26.4 Pass 5 at rows 6919-6955 (`why_c22c_p5_pub.out`, against car21 lap 2)

- The car is at 298-327 km/h, 15-53 km/h under car21's 338-351 at the same rows.
- The slip goes 24° (row 6910), 40° (6919), 59° (6932), 89° (6944), past 90° (6955).
- 203 goes 0.30 → 1.12 and the yaw holds −3.0 to −7.2. Tyres 3, 2, then 0 by row 6955.
- car21 at the same rows: slip 27-37°, 203 0.05-0.14, yaw −2.3 to +0.2.

### 26.5 The registered rows

| row (B) | registered | read | verdict |
|---|---|---|---|
| **S1** (§12.2) | x past his peak F 0 R 0 on every counts line | **F 0 R 0 on all 8** (the start line and seven 60 s lines); the servo acting F 1.0-6.5%, R 7.7-23.2% | **holds**: no wheel past his peak by more than 1e-4 of his peak angle |
| S2 (§8.3) | servo on 10-60% of the rear's and 1-30% of the front's steps, per timed lap; wrong if the rear is under 2% | no timed lap. Per 60 s: rear 7.7-23.2% (one line, 7.7%, under 10), front 1.0-6.5% | not read per lap; never under 2% |
| **O2** | a frame past 90° at rows 290-320 on any pass | 0 frames on 9 passes | **did not happen** |
| **O1** | 3 laps, no put-back, no frame past 90° at rows 222-405 or 2000-2200 | 0 laps, 11 put-backs, 959-976 frames past 90° at rows 2000-2200 on every pass | **did not happen** |
| **O3** | neither | | **this** |
| the cap held (§10.4) | p204 within 0.1 km/h of the cap of its row or the next, unless a take-off floor holds it | 627 of 167,311 frames over it, on 165 rows (row 5299 and rows 5322-5485, the jump's take-off), by up to 13.0 km/h | held: 165 rows is the cap line's "165 held at a take-off floor", at the take-off. Not checked row by row |

- `score_c22c.out`'s "S1 (B 12.2): holds" uses `S1=zero`. Without it the scorer applies §10.2's band, which §12.2 replaced for this
  car. Under that band, 0 past reads as a fault.

### 26.6 What would test the candidate

- **The hold arm with the cap** (B §8.2's `car22b-hold` plus §10.4's cap): no servo, and the force past the peak held at his peak along
  the commanded wheel's frame, as car21's ceiling does. That keeps the commands' authority over the force's direction.
  - If it holds the Bus Stop at car21's speed without a spin, the servo's fixed direction is the cause.
  - If it still spins there, lost authority is not the cause, and the difference from car21 is elsewhere: the load, the friction circle,
    or the fall-off on the wheels under the peak.
- The hold arm was not run, by the chair's 17:15:51Z order (B §10.3). This candidate is why it would now earn its run. The call is
  the chair's.
- **Falsifier of this reading:** car22c-r2's servo never acts on either axle at rows 2045-2065. The 60 s lines say it acts on 1-23% of
  steps, but not which rows. A per-row count would tell.

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`):
- `score22c.js` → `score_c22c.out` (with `S1=zero`);
- `why_c22c_s2_pub.out`, `why_c22c_busstop_pub.out` and `why_c22c_p5_pub.out` (`why22.js`, `PUBLIC=1`; `PASS=5` for pass 5).

They print rows, speeds, rates, commands, x and counts, and no position and no value of his. why22.js's x for car22c-r2 ignores the
servo, so it is read as the ask.

## 27. car22d scored (the chair's 17:57:59Z; B §14.3; E's car22d run): D2, it still spins at the Bus Stop at the law's angle

**Which registered outcome happened: D2** (B §14.3).
- All 7 passes that reach row 2000 spin past 90° at rows 2000-2200, first at **row 2088-2089, 259 km/h** on every one.
- car22c-r2, the control, spun first at row 2050-2051, 248 km/h.
- So by B's registration the AI's steering control itself fails at the Bus Stop, even at the law's angle. The forced 50.6° was not the
  trigger: taking it away moves the spin 38 rows later, and does not remove it.
- **S1 holds** as §12.2 states: x past his peak F 0 R 0 on all 8 counts lines.

**The mechanism, in one line, as a candidate:**
- At the law's angle car22d's slip grows past what the law asks and keeps growing: 25° at row 2046, 58° at 2073, 87° at 2087, then past
  90°. The ask is 15-19° there (B §15's bench, at 248 km/h).
- Meanwhile the rear command goes to its stop (211 −0.33 → −0.85 → −1.00) and the yaw stays at −2.0 to −3.7 rad/s through rows 2056-2094.
- car21 holds 40-74° on the same rows (rows 2031-2160) with 203 at 0.07-0.19 and 211 within −0.30…−0.02.
- inferred: the angle the control is asked to hold is not the limit. car22's control loses even a 15-19° ask with its rear command at
  the stop, which is §26's lost authority again.
- measured: the rows, speeds, commands, yaw and counts below. inferred: the cause.

**The run:** E's `p1/car22d/rec`, car 1 (car 0, his car, parked).
- **Which car (B §14.2):**
  - E's tree list reads "126 files, 126 listed; EQUAL" (58f2e981…).
  - `diff -rq` of E's `car22d-p70` against B's `run22d\cars\car22d`: only the added `t180_pace_sweep.txt`. No `t180_drift_*` file is in
    its data.
  - The log has car21's "no t180_drift_<track id>.txt; the law on every row" (1 line) and no "rows 2000-2200 driven at" line (0).
  - So it is car22d.
- **The log:** car22c's cap line ("9295 row(s) lowered, by 39.1 km/h on average; 165 held at a take-off floor"), no "drives as car21"
  warning.
- **The checks:** acs.exe exited with code 0 after 486.5 s, SPAWN OK, the restore SAME / SAME, his track BYTE-EQUAL, exit 0.

### 27.1 D1/D2, pass by pass (`score_c22d.out`, with `D=1 S1=zero`)

| pass (start, s) | frames past 90° at rows 2000-2200 | first spin | where it leaves |
|---|---|---|---|
| 17.2 | 663 | row 2088, 259 km/h | recovers past the jump, over 8 m off at row 6985 |
| 164.3 | 665 | row 2088 | rows 2403-2407 |
| 212.1 | 659 | row 2089 | recovers past the jump, over 8 m off at row 6970 |
| 311.9 | 656 | row 2088 | rows 2397-2413 |
| 360.0 | 657 | row 2088 | rows 2395-2402 |
| 408.6 | 655 | row 2088 | rows 2266-2270 |
| 455.2 | 657 | row 2088 | still on the line at row 2288 when the 480 s cap ends the run |

- Every pass is still on the road at row 2200: it spins and slides on through the Bus Stop. B §14.3 counts that as D2: "a frame past
  90° at rows 2000-2200 on any pass".
- Two passes recover after the Bus Stop and are over 8 m off at rows 6970-6985, near car22c-r2's pass 5 (rows 6919-6955, §26.4). That is outside
  the change, so it is recorded and decides nothing (B §14.3).
- The rows that read as "passes" from rows 3671 and 5095 are the car off the road after a departure, not a pass.
- No pass at rows 290-320 or 222-405 spins (0 frames). No lap finished, and the game put the car back 7 times.

### 27.2 The Bus Stop, row for row (`why_c22d_busstop_pub.out` against car21 lap 2; car22c-r2 from `why_c22c_busstop_pub.out`)

Pass 1 of each. Yaw is in rad/s.

| row | car22d km/h (204) | 203 / 211 | slip | yaw | car22c-r2 (control) 203 / 211 | slip | yaw | car21 L2 km/h | 203 / 211 | slip | yaw |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2013 | 274 (273) | 0.20 / 0.05 | 6 | −2.7 | 0.17 / 0.25 | 13 | −2.6 | 284 | 0.08 / 0.71 | 1 | −4.0 |
| 2028-2031 | 258 (257) | 0.29 / −0.02 | 15 | −2.1 | 0.45 / −0.06 | 37 | −3.7 | 271 | 0.19 / −0.20 | 48 | −4.5 |
| 2045 | 250 (255) | 0.35 / −0.49 | 25 | −1.0 | 0.75 / −0.40 | 68 | −4.1 | 256 | 0.18 / −0.30 | 74 | −1.5 |
| 2055 | 249 (253) | 0.49 / −0.33 | 36 | −2.1 | **1.06 / −0.70** | **past 90** | −6.0 | 253 | 0.16 / −0.16 | 69 | +1.3 |
| 2063-2066 | 247 (257) | 0.54 / −0.42 | 43 | −2.0 | 1.10 / −0.99 | past 90 | −4.0 | 259 | 0.07 / −0.03 | 48 | +0.8 |
| 2073-2076 | 250 (267) | 0.52 / −0.61 | 58 | −3.2 | 0.93 / −1.00 | past 90 | −2.9 | 269 | 0.09 / −0.02 | 41 | −0.2 |
| 2083 | 255 (274) | 0.32 / −0.80 | 79 | −3.7 | 0.65 / −1.00 | past 90 | −2.4 | 273 | 0.08 / −0.03 | 40 | −0.7 |
| 2087-2089 | 258 (277) | 0.25 / −0.85 | **87, past 90 by row 2088** | −3.3 | 0.45 / 1.00 | past 90 | −0.6 | 276 | 0.09 / −0.06 | 40 | −0.6 |
| 2105 | 269 (277) | 0.04 / **−1.00** | past 90 | −1.2 | 0.26 / −0.96 | past 90 | +1.6 | 281 | 0.15 / −0.08 | 43 | −1.0 |
| 2140 | 271 (276) | −0.04 / −1.00 | past 90 | −1.1 | −0.01 / −1.00 | past 90 | −1.0 | 275 | 0.15 / −0.10 | 50 | −0.5 |

- **Speed:** the same cap as car22c-r2. car22d is at its target within 0-5 km/h to row 2056, and 4-19 km/h under car21's driven speed.
  Not the cause, as §26.3 found.
- **The angle:** car22d is asked 15-19° (B §15's bench: 15.2° at row 2030, 17.4° at 2050, 19.0° at 2100, the law's largest 22.3°).
  It is at 25° by row 2045 and past 90° by row 2088.
  - Under the forced 50.6°, car22c-r2's slip reached 68° by row 2045 with its yaw at −4.1.
  - car21 is forced to 50.6° too (its own section file, B §14.1) and holds 40-74° on rows 2031-2160.
- **The commands:**
  - car22d's front command peaks at 0.54 (row 2063), then falls to 0.04 by row 2105 as the slip passes 90°.
  - Its rear command is at −0.97…−1.00 from row 2094 to 2140, and −0.78 at row 2159.
  - car21 holds the same rows with 203 under 0.2 and 211 within −0.31…−0.02.
- **The yaw:** car22d's yaw never goes past −3.7. It is smaller than car22c-r2's −6.0, and it does not turn round: −0.9 to −3.7 from row
  2045 to 2160.
  - car21's turns round from −4.5 at row 2031 to +1.3 at row 2055.
- The setpoint by row (215) is not in the record. The asks above are the bench's, at 248 km/h.

### 27.3 What it says, and what would test it

- B's D2 reading stands: the steering control fails at the Bus Stop even at the law's angle.
- **The S2 spin stays gone** (0 frames at rows 222-405 on 7 passes), as under car22c-r2's cap.
- inferred, the same candidate as §26: past his peak the servo fixes each wheel's force, so the rear command at its stop buys nothing.
  The slip then drifts out past the ask while the yaw holds at −2.0 to −3.7 rad/s.
  - Not checked: which rows the servo acts on. The 60 s lines give the rear 7.3-26% of steps but not where. A per-row count would tie
    the slip's growth to the servo's rows. Without it, a control that is wrong for another reason reads the same.
- B §14.5 names what replaces the servo under car21's loops if D2: C's step 2 (his yaw-rate loop, per-wheel slip targets, the clutch).
  That is the chair's to route.

### 27.4 The registered rows

| row | registered | read | verdict |
|---|---|---|---|
| **D2** (§14.3) | a frame past 90° at rows 2000-2200 on any pass | 7 of 7 passes, first at row 2088-2089 | **happened** |
| D1 | every pass that reaches row 2000 clears it and is on the road at row 2200 | 0 of 7 clear it (all 7 are on the road at row 2200, spinning) | did not happen |
| Void | no pass reaches row 2000, or the which-car check fails | 7 reach it; the law line present, the forced line absent | not void |
| **S1** (§12.2) | x past his peak F 0 R 0 on every counts line | F 0 R 0 on all 8; the servo acting F 0.8-2.3%, R 7.3-26.0% | **holds** |
| the cap held (§10.4) | as §26.5 | 1,789 of 169,725 frames over it, on 166 rows (5299-5300, 5322-5485, the take-off), by up to 13.0 km/h | held: the take-off floor's rows, as in §26 (one row more, 5300) |

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`):
- `score22c.js` (now with `D=1`: D1/D2 per pass and the which-car lines) → `score_c22d.out`;
- `why_c22d_busstop_pub.out` (`why22.js`, `PUBLIC=1`).

They print rows, speeds, rates, commands and counts, and no position and no value of his.

## 28. car23 scored (the chair's 18:30:12Z; `handback/p-d706-car23-B_2026-12-07.md` §2.2-§2.5; E's car23 run): it never reaches the Bus Stop, because it spins at row 256-258 on every pass

**The Bus Stop (B): not reached.**
- No pass reaches row 2000. All 18 passes spin past 90° at **row 256-258, 285-287 km/h**, and are more than 8 m off the line by row
  276-277. Every one ends with the game putting the car back (18 put-backs).
- So B's row neither holds nor fails: §2.4 is read "on every pass that reaches row 2000", and none does. Neither of B §4's two
  unwelcome outcomes happened: it did not spin at the Bus Stop, and it did not grip and run wide there.

**Y against my §21 yaw bands: not reached as registered, and outside all three as a reading.**
- B §2 scores Y on the timed laps. There is no timed lap, so 0 frames are read in each band.
- Over the whole run (`ALL=1`, a reading, not the row): car23 yaws **1.5-2.1× his** per unit 203, against car21's 3.1-5.6×. That is
  nearer him than any car on the car21 line, and still outside his ±30% in all three bands (26.1 below).

**The lap time:** none.
- 0 laps in 480 s, against car21's 101.003 s (§23.3) and his 88.5 s. Not scored, as B §2.6 says.

**The mechanism, in one line, as a candidate:**
- car21's line law is unchanged, and through his controller it now steers a car whose course follows the column 0.24-0.28 s late,
  against car21's 0.04-0.14 s.
- From the pit merge on, car23 wanders 0.5-1.3 m either side of the line, where car21 stays within ±0.3 m. At 300+ km/h one swing
  grows: the offset goes from −0.5 m at row 197 to −4.1 m at row 231.
- The line law winds the column's line part to full (−0.96 by row 231) and holds it there. The body yaws at +2.0 to +4.4 rad/s, against
  car21's +0.3 to +1.8, while the course turns no faster than car21's (0.1-0.9 rad/s). The slip goes from 9° at row 206 to 85° at row 254, then
  past 90°.
- The drift correction (211, the column's β part) pushes against it, from +0.02 to +0.26, a quarter of the line part or less.
- measured: the rows, offsets, columns, rates and slip below. inferred: the cause.
  - It is §21's mechanism again, the line law built for one plant driving another. car0c2's course lagged 0.26-0.60 s behind its
    column, and its slip passed 15° at row 142-172 at 248-279 km/h. car23's passes 15° at row 210, 307 km/h.
  - B §5.1 named the drift correction's slowness, about 1.7-4 s against τ's 0.5 s, as an inferred risk. That is what the 211 column
    shows here.

**The run:** E's `p1/car23/rec`, car 1 (car 0, his car, parked).
- **Which car (B car23 §1):**
  - E's tree list reads "128 files, 128 listed; EQUAL" (caf7d297…).
  - `diff -rq` of E's `car23-p70` against B's `run23\cars\car23`: only the added `t180_pace_sweep.txt`.
  - The log has car23's controller line: "his steering controller on four wheels … the drift target through the column, tau 0.50 s;
    his steer items read, none nil", each item from the script.
  - It has the section line "rows 2000-2200 driven at 50.6 deg" and the "clip retired" line. There is no "(car23)" warning and no
    "drives as car22c-r2".
  - So it is car23. The log's line of his item values is not copied anywhere.
- **The checks:** acs.exe exited with code 0 after 486.6 s, SPAWN OK, the restore SAME / SAME, his track BYTE-EQUAL, exit 0.
  - E's `try0-collision` file is a first launch that hit a locked file ("being used by another process"). It is not a run, and there
    is nothing in it to score.
- **The cap:** 0 frames over it, on 133,278 frames with a target. The take-off rows were never reached.

### 28.1 The plant rows, as a reading (`y23.js`; `y23_c23.out` registered, `y23all_c23.out` whole run; car21 the same)

Grip frames: all four tyres loaded, |slip| < 15°, 209 = 1 or 6, |203| ≥ 0.02. The rate is ±0.05 s, at the best lag.

| km/h | his (§21.1): yaw per unit (lag); course lag | **car23**, whole run: frames; yaw per unit (lag), × his; course lag | car21, whole run: yaw (lag); course lag |
|---|---|---|---|
| 20-80 | −1.36 (0.42 s); 0.26 s | 52,678; **−2.42** (0.14 s), 1.8×; **0.28 s** | −6.08 (0.22 s); 0.06 s |
| 80-150 | −1.87 (0.18 s); 0.60 s | 6,647; **−3.93** (0.08 s), 2.1×; **0.24 s** | −10.46 (0.08 s); 0.14 s |
| 150-250 | −3.28 (0.02 s); 0.42 s | 8,977; **−5.03** (0.06 s), 1.5×; **0.24 s** | −10.23 (0.26 s); 0.04 s |

- **Y, as registered** (the timed laps): not reached, with 0 frames in each band. As a reading it is outside his band in all three, on
  the high side, and B's "wrong if" would read wrong.
- **C, as registered:** not reached. As a reading the lag is inside 0.26-0.60 s in 1 band (20-80 km/h, 0.28 s) and at 0.24 s in two,
  so B's "wrong if under 0.26 s in 2 or more" would read wrong, by 0.02 s.
- **L, a reading:** the yaw lags 0.14 / 0.08 / 0.06 s against his 0.42 / 0.18 / 0.02 s.
- The whole-run frames are mostly the out-of-pit drives and the 3 s before each departure, not laps. Read them as the plant's
  direction, not its value on a lap.
- **A hole in Y's wording, for B:** on car21's own timed laps only one band has 100 grip frames (150-250 km/h, 455 frames;
  `y23_c21.out`). So a car that laps as car21 does cannot pass Y (2 of 3). As worded ("inside in fewer than 2 of the bands read"),
  that same car reads wrong on one band. C has the same hole. Whether the out-lap's frames count, or the bands change, is B's to
  register before the next car.

### 28.2 Where it leaves: rows 180-300, car23 pass 1 against car21's out-lap (`line_c23.out`, `line_c21L1.out`; `why_c23_s2_pub.out`)

The line part is 203 − 211: car23's 211 carries u − u_line (B car23 §5.1). car21's 211 is its rear drift command, so for car21 the
column is 203. Rates are in rad/s.

| row | car23 km/h | 206, m | 203 / line part / 211 | yaw | course | slip | car21 L1 km/h | 206, m | 203 | yaw | course | slip |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 180 | 307 | +1.09 | −0.05 / −0.02 / −0.03 | −0.2 | −0.4 | 8 | 308 | +0.13 | −0.02 | 0.4 | 0.0 | 2 |
| 197 | 316 | −0.52 | −0.31 / −0.29 / −0.02 | 1.5 | 0.2 | 1 | 322 | +0.03 | −0.07 | 1.4 | 0.2 | 7 |
| 206 | 311 | −1.57 | −0.36 / −0.36 / −0.01 | 2.2 | 0.5 | 9 | 321 | −0.09 | −0.11 | 1.5 | 0.4 | 15 |
| 222 | 295 | −3.32 | −0.65 / −0.70 / +0.05 | 2.3 | 0.7 | 30 | 311 | −0.30 | −0.08 | 1.2 | 0.8 | 21 |
| 231 | 291 | −4.09 | −0.89 / **−0.96** / +0.08 | 2.0 | 0.6 | 37 | 308 | −0.26 | −0.11 | 0.8 | 0.3 | 24 |
| 239 | 292 | −4.84 | −0.89 / −1.01 / +0.12 | 2.9 | 0.1 | 52 | 307 | −0.32 | −0.13 | 0.3 | 0.3 | 25 |
| 247 | 292 | −5.70 | −0.82 / −0.98 / +0.16 | 3.6 | 0.7 | 68 | 306 | −0.54 | −0.16 | 0.3 | 0.5 | 24 |
| 254 | 286 | −6.43 | −0.75 / −0.96 / +0.21 | **4.3** | 0.8 | **85** | 306 | −0.74 | −0.19 | 0.8 | 0.5 | 24 |
| 262 | 285 | −6.95 | −0.69 / −0.94 / +0.26 | 4.4 | 0.1 | past 90 | 305 | −0.96 | −0.23 | 1.2 | 0.7 | 27 |
| 277 | 263 | −8.07 | −0.53 / −0.90 / +0.36 | 3.8 | 0.9 | past 90 | 301 | −1.19 | −0.24 | 1.8 | 1.0 | 30 |

- **Before row 200:** car23's offset changes sign several times from the pit merge, swinging −0.8 … +1.3 m. car21's stays within
  −0.3 … +0.4 m. Through rows 40-199 car23's |203| stays at or under 0.34.
- **From row 197:** one swing to the right of the line keeps growing. The line part goes −0.29 → −0.96 in 34 rows and stays at
  −0.87 … −1.01 to row 284. Then 203 reaches its clamp, −1.50, at row 290, at 227 km/h, already sliding.
- **The body against the course:** car23 yaws +2.0 to +4.4 rad/s from row 206 on. car21 yaws +0.3 to +1.8. The course rates are alike
  (car23 0.1-0.9, car21 0.3-1.0). So the column turns the body, not the path, and the slip is their difference.
- **The speed** is not the cause here. car23 is within 2 km/h of its capped target (204) to row 206, then under it. It runs 10-20 km/h
  under car21's out-lap at the same rows to row 262, and brakes a little (0.01-0.05) where car21 does not.
- **The tyres:** three, then two, are loaded at rows 214-239 (car21: four). The car is back on four by row 247 and slides on them.
- **The same on every pass:** slip past 15° at row 210 (307-308 km/h), past 90° at row 256-258, 0.57-0.60 s later, on all 18
  (`why_c23_s2_pub.out`). The loop (`why0c2.js` (2)): 203's half-swing grows from 0.09 to 0.53-0.55 over rows 42-232, on all 18.

### 28.3 The registered rows

| row (B car23) | registered | read | verdict |
|---|---|---|---|
| W, S (§2.1) | the bench, before any AC run | B §5.2: 12 passed, red first | B's; not re-run here |
| **B** (§2.4) | no spin, no departure at rows 2000-2200, on every pass that reaches row 2000 | 0 of 18 passes reach row 2000 | **not reached** |
| **Y** (§2.2) | inside his band in 2 of 3, on the timed laps | 0 timed laps, 0 frames. A reading: outside in 3 of 3, 1.5-2.1× his | **not reached** |
| C (§2.2) | lag 0.26-0.60 s in 2 of 3, on the timed laps | 0 timed laps. A reading: 0.28 / 0.24 / 0.24 s | not reached |
| L (§2.2) | no bar | a reading: 0.14 / 0.08 / 0.06 s | – |
| H1 (§2.3) | the three ±10° rows on each timed lap | no timed lap; no frame at those rows | not reached. `side_c23.out`'s "OUTSIDE (over)" is a reader artefact of 0 frames (NaN) |
| **H2** (§2.5) | inside his band in all 22 sections, no spin frame | 902-1,041 frames past 90° at rows 222-405 on every pass. With no timed lap, `side_c23.out` reads no ground frame in any section; the car reaches only rows 31-467 | **fails** |
| H3 (§2.5) | 0 lock-to-lock swings a lap | no lap. A reading over the whole run: 0 swings (`d1_c23.out`) | not reached; 0 as a reading |
| H4 (§2.5) | car19f's L1-L4 on every pass over the jump | 0 passes over row 5502 | not reached |
| **H5** (§2.5) | 3 laps under 480 s, no put-back | 0 laps, 18 put-backs | **fails** |
| S1 (§2.6) | a reading, not a bar | x past his peak on 11.4-18.1% of ground steps, per 60 s line and axle (9 lines) | – (his controller passes his peak, as C §3.1 says his car does) |

- B's prediction (§3) was B held, at about 55%, and H1 short in at least one row. Neither row was reached. H2-H5 were predicted held
  except H4; H2 and H5 fail.
- **The registered "wrong if" rows that are met:** H2 and H5.

### 28.4 What it says, and what would test it

- His controller on four wheels yaws the car nearer his rate per unit column than car21's line does (1.5-2.1× his against 3.1-5.6×),
  and its course lags as his does (0.24-0.28 s; his 0.26-0.60). That part of the port is going his way.
- What fails is the loop above it. car21's line law was tuned on car21's fast-course plant, and it winds the column up on this slower
  one: the §21 mechanism, which the room has seen once already on his own car.
- inferred, not checked: the line law's gains, not the port, are the cause.
- **Falsifier:** car23 with the line law's column gain scaled to the plant (car21's yaw per unit ÷ car23's, 2.0-2.7× less) still
  wanders more than 0.5 m before row 200 and spins at rows 250-260. Then the gain is not the cause, and the lag is: a lead or a
  slower ask would be next.
- Not read, and it would separate the two: the line law's course ask (207) is not recorded on these cars (`why0c2.js` (2) prints "corr
  na"). A record with 207 would show whether the ask leads or lags the course.
- What to change is B's to propose and the chair's to route.

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`):
- `run23.sh` (every scorer in one run; set `B706` to B's `rec706.js`);
- `y23.js` → `y23_c23.out`, `y23all_c23.out`, `y23_c21.out`, `y23all_c21.out`;
- `line23.js` → `line_c23.out`, `line_c21L1.out`;
- `score22c.js` (now with `D=23`, read per traversal, and the counts lines of car22b or car23) → `score_c23.out`;
- `side_c23.out`, `score19f_c23.out`, `lap_c23.out`, `d1_c23.out`;
- `why_c23_s2_pub.out` (`why22.js`, `PUBLIC=1`; its x column is car22's law and does not apply to car23, so it is not read).

They print rows, offsets, speeds, rates, columns and counts, and no position and no value of his.

## 29. car23b scored (the chair's 19:13:00Z and 19:13:14Z; `handback/p-d706-car23-B_2026-12-07.md` §6.2-§6.5, §7-§8; librarian "13:12"; E's car23b run): no spin at rows 250-300, but the model's row fails, and the car leaves wide at row 350 on every pass

**The chair's row first (librarian "13:12", registered before the run): fails on all 17 passes.**
- The row: no spin at rows 250-300, AND the offset there 3-8 m (the model's band). I read it as: no frame past 90° at rows 250-300,
  and the largest |206| over those rows inside 3-8 m.
- **No spin:** holds. 0 frames past 90° at rows 250-300 on all 17 passes.
- **The offset 3-8 m:** fails. The largest |206| at rows 250-300 is **2.09-2.10 m**, at row 250, on every pass. The model's is 4.25 m.
- So no spin shows the model plant wrong; the row fails on its other half. At these rows the car runs narrower than the model, and on
  the other side of the line if the model's offset is signed as 206 is (I did not check that).
- The control: car21's largest |206| at rows 250-300 is 1.19-1.28 m (`m23b_c21.out`). So the 3-8 m band reads the model's fidelity,
  not a good line. A car that drives the line well fails it too.

**The bench's Y3 red, beside the score** (B §7.2): on the model, car23b runs **4.4-5.8 m wide** at row 330 at the nominal gain, and
past 8 m at 0.67× or 1.5×, with its slip under 15°. On the car, at the same places (`m23b_c23b.out`, every 10 rows from 160 to 330,
the frame nearest each row; the 17 passes agree within 0.02 m):

| row | 160 | 180 | 200 | 220 | 230 | 240 | 250 | 260 | 270 | 280 | 290 | 300 | 310 | 320 | 330 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| the model's 206, m (B `diag23b.out`, lag 0.26 s, nominal gain) | +0.50 | +0.47 | +0.37 | −0.16 | −0.67 | −1.28 | −1.92 | −2.45 | −2.92 | −3.36 | −3.81 | −4.25 | −4.65 | −4.92 | **−5.02** |
| **car23b's 206, m** (median of 17) | +0.71 | +1.38 | +2.03 | +2.41 | +2.48 | +2.45 | +2.09 | +1.77 | +1.44 | +1.02 | +0.87 | +0.95 | +1.35 | +2.01 | **+3.12** |
| car21's 206, m (the control, its first pass) | +0.14 | +0.13 | +0.01 | −0.27 | −0.28 | −0.28 | −0.49 | −0.73 | −1.02 | −1.24 | −1.26 | −0.95 | −0.37 | +0.10 | +0.15 |

- **Is the model's wide line real?**
  - In size, partly. The car is 2.0-2.5 m off at rows 200-250, and 3.1-3.3 m off around row 330 against the model's 5.0 m.
  - In shape, no. The car goes out early (rows 160-240), comes back to 0.9 m at row 290, then goes out again from row 300. The model's
    offset grows one way from row 210 to row 330.
- **Past the model's last row it goes on:** +4.8 m at row 339 and **+8.1 m at row 350** (pass 1). All four tyres are off the road by
  row 355-361. The model stops at row 330, so it cannot show this.

**N, no spin at rows 250-300 (B §6.3): holds, on all 17 passes.**
- At rows 250-300 there are 0 frames past 90°, the tyres are never unloaded for 0.2 s, and the car is never over 8 m off. The largest
  slip over rows 160-330 is 16.5-16.6°.
- car23 (§28) spun at row 256-258 on all 18 passes. So **the spin §28 traced to the line law's wind-up is gone**. B §6.4's N held, at
  about 60%, lowered to about 45% after the red Y3 (B §7.5).

**R, reach and hold the Bus Stop: fails, as registered.** No pass reaches row 2000, and §6.3 is wrong if fewer than two do.
- Every pass leaves the line at row **350**: over 8 m at row 350, and all four tyres unloaded for 0.2 s at row 355, at 291 km/h. There is
  no spin before it: in pass 1 the slip is 2-9° at rows 339-350.
- That is **B §6.5's second unwelcome outcome**, "holds rows 250-300 but leaves wide … more than 8 m off the line, with no frame past
  90°, at a turn the bound starves". It comes 20 rows past the model's last row.
- The first frame past 90° on each pass is at row 911-915, at 218-236 km/h. By then the car has been off the road for about 560 rows.

**The mechanism, in one line, as a candidate:**
- The car rotates on the line's turn at rows 279-303, yawing at +1.0 to +1.15 rad/s.
- Its course follows late and keeps turning at 0.65-1.0 rad/s through rows 315-339, where the line has eased: car21's course is
  0.1-0.4 rad/s there.
- So the car overshoots to the outside, from +1.0 m at row 303 to +8.1 m at row 350, with its slip falling from 16° to 2°.
- Meanwhile its column stays near 0 (−0.06 → +0.08). The feed-forward (213) turns it only from −0.05 to +0.05.
- The line part's bound is 1 g, 9.81/80.6 = 0.12 rad/s at 290 km/h. That is about a fifth of the course's excess over car21's here.
- measured: the rows, offsets, columns, 213 and rates below. inferred: the cause, that the feed-forward is late and the bounded line
  part returns too slowly after the corner's exit.
  - This is B §8.4's cause 1 ("the feed-forward is late", about 0.1-0.2 s of lead against 0.34 s of lag).
  - It is also B §8.3's untested residual: "the line part's slow return … after the corner's exit". There the model's largest offset
    was at row 330, the end of its span.
  - On the car the miss lands at the exit too, 20 rows later and larger.
- B §7.3 ruled out the bound itself on the model (3 g: 4.98 m).

**The run:** E's `p1/car23b/rec`, car 1 (car 0, his car, parked).
- **Which car (B §7.5):**
  - E's tree list reads "128 files, 128 listed; EQUAL" (5f48d62d…).
  - `diff -rq` of E's `car23b-p70` against B's `run23b\cars\car23b`: only the added `t180_pace_sweep.txt`.
  - The log has the "(car23)" controller line ("his steer items read, none nil") and the "(car23b)" line ("the line law asks a yaw
    rate … bounded at 9.81 m/s2, its integral 3.0 s, held at the bound … |G| 2.42/3.93/5.03/7.31").
  - It has the section line "rows 2000-2200 driven at 50.6 deg". It has no warning and no "drives as" line.
  - So it is car23b. The log's line of his item values is not copied anywhere.
- **The checks:** acs.exe exited with code 0 after 486.6 s, SPAWN OK, the restore SAME / SAME, his track BYTE-EQUAL, exit 0.
- **The cap:** 0 frames over it.

### 29.1 Where it leaves: rows 150-361, car23b pass 1 against car21's out-lap (`line_c23b.out`, `line_c21L1_b.out`)

Rates are in rad/s. 203 and 211 are the record's columns. 213 is the yaw law's feed-forward column (B §6.1).

| row | car23b km/h | 206, m | 203 / 211 / 213 | yaw | course | slip | tyres | car21 L1 206, m | yaw | course | slip |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 201 | 315 | +2.07 | −0.08 / −0.02 / −0.06 | 0.46 | 0.21 | 3 | 4 | +0.01 | 1.53 | 0.24 | 9 |
| 227 | 303 | +2.47 | −0.12 / −0.03 / −0.07 | 0.61 | 0.53 | 6 | 4 | −0.30 | 1.19 | 0.68 | 22 |
| 253 | 302 | +1.95 | −0.12 / −0.02 / −0.08 | 0.72 | 0.67 | 11 | 4 | −0.59 | 0.44 | 0.53 | 24 |
| 279 | 287 | +1.04 | −0.14 / −0.03 / −0.10 | 1.13 | 1.11 | 15 | 4 | −1.24 | 1.95 | 1.01 | 32 |
| 303 | 280 | +1.02 | −0.11 / −0.02 / −0.08 | 1.01 | 1.06 | 16 | 4 | −0.73 | 1.56 | 0.84 | 52 |
| 315 | 279 | +1.66 | −0.06 / −0.01 / −0.05 | 0.73 | **0.87** | 16 | 4 | −0.06 | −2.55 | **0.38** | 42 |
| 327 | 279 | +2.73 | −0.00 / −0.00 / −0.02 | 0.61 | **1.00** | 14 | 4 | +0.17 | −1.55 | **0.20** | 18 |
| 339 | 284 | +4.78 | +0.04 / +0.01 / +0.02 | −0.07 | **0.65** | 9 | 4 | −0.07 | −1.17 | **0.12** | 7 |
| 350 | 290 | **+8.10** | +0.08 / +0.01 / +0.05 | −0.38 | −0.01 | 2 | 4 | −0.34 | −1.27 | −0.03 | 4 |
| 361 | 290 | +10.65 | +0.16 / +0.03 / +0.10 | 0.04 | −0.02 | 1 | **0** | −0.30 | −1.65 | −0.49 | 15 |

- **On the way in** (rows 200-300): car23b stays at slip 3-16°, against car21's 9-52°, with its column about car21's size.
  - It holds the line within +2.5 m and does not wind up: |203| peaks at 0.146 at row 275.
  - §28's line part went to −0.96 here.
- **On the way out** (rows 315-339): car21 swings its tail (yaw −2.55 to −1.17) and its course eases to 0.1-0.4 rad/s. car23b's yaw
  falls to 0, but its course stays at 0.65-1.0, so it keeps turning the way the line has stopped turning.
- **The speed** rises from 279 to 291 km/h through rows 327-354, under gas. car21 L1 is at 282-308 on the same rows.
- **The line part** is not printed as a column. B §6.1's formula, 203 − 211 × the column's clamp − 213, needs the clamp, which the
  record does not carry.
  - With a clamp of 1-1.5 it is +0.017 to +0.022 at row 350.
  - The bound, in column units at 290 km/h, is 0.12 rad/s ÷ |G| 7.31 = 0.017.
  - So the line part sits at or near its bound there. That is inferred, not checked.

### 29.2 car23's rows (B §2.2-§2.5, and §6.3's wording for Y and C)

| row | registered | read | verdict |
|---|---|---|---|
| **the chair's** (librarian "13:12") | no spin at rows 250-300, AND the offset there 3-8 m | no spin on 17 of 17; the largest \|206\| is 2.09-2.10 m | **fails** (the offset half) |
| **N** (§6.3) | at rows 250-300: no spin, no 0.2 s unloaded, never over 8 m | 17 of 17 | **holds** |
| **R** (§6.3) | at least two passes reach row 2000, and B holds on each | 0 reach row 2000; every pass leaves at row 350 | **fails** |
| **Y** (§6.3: all ground grip frames, any lap reached) | inside his band in 2 of 3 | one band read: 20-80 km/h, 48,186 frames, −2.44 per unit at 0.18 s, 1.8× his, outside. 80-150 km/h 61 frames and 150-250 km/h 0 frames, so not read | **wrong as worded** (inside in 0 of 1 read); the pass cannot be met on one band |
| **C** (§6.3) | lag 0.26-0.60 s in 2 of 3 | 0.32 s at 20-80 km/h, inside; the other bands not read | neither pass nor wrong (1 of 1 inside) |
| L | no bar | yaw lag 0.18 s at 20-80 km/h (his 0.42) | – |
| H1 (§2.3) | on the timed laps | no timed lap | not reached |
| H2 (§2.5) | inside his band in all 22 of C's sections, no spin frame (as P §23.2 read it: section medians on the timed laps) | no timed lap and no ground frame in any section. The spin frames (from row 911) come after the car has left the road | not reached on the sections; see below |
| H3 (§2.5) | 0 lock-to-lock swings a lap | no lap. A reading over the run: 0 swings (`d1_c23b.out`) | not reached; 0 as a reading |
| H4 (§2.5) | car19f's L1-L4 over the jump | 0 passes over row 5502 | not reached |
| **H5** (§2.5) | 3 laps, no put-back | 0 laps, 16 put-backs | **fails** |
| S1 | a reading | x past his peak on 0 steps on all 9 counts lines (car23: 11.4-18.1%) | – |

- **Why so few grip frames above 80 km/h.** Of car23b's 73,480 frames at 80-250 km/h:
  - 35,404 are off the line (209 neither 1 nor 6) and 21,582 are on fewer than four tyres, mostly after the departure;
  - 16,433 are on the line with |203| under 0.02, the straight before the turn;
  - 61 are grip frames.
  - Where it turns, the car is at 278-315 km/h, above the top band. So Y and C read only the 20-80 km/h band, as in §28.1. Read it as a
    direction, not a lap's value.
- **H2, a question for the librarian, not a correction.** §28 read car23's H2 as "fails" on its spin frames on the line at rows
  222-405. B §6.3 ruled that H1 with no timed lap is "not reached", but said nothing of H2.
  - For car23b I read H2 as not reached: the sections have no ground frame, and its spin frames are off the road.
  - If H2 with no timed lap should be "not reached" for car23 as well, §28.3's H2 changes from fails to not reached. That ruling is
    the librarian's. §28's other verdicts stand either way.
- **The registered "wrong if" rows met:** the chair's, R, Y as worded, and H5.
- **B's predictions (§6.4):**
  - N held (about 60%; about 45% after §7.5): right.
  - R reached on two or more passes (about 50%): wrong. B held where reached (about 45%): not reached.
  - Y "nearer his than car23's 1.5-2.1×; inside in 2 of 3 (about 35%)": wrong. 1.8× is inside car23's range, inside in 0 of 1.
  - H1 short in at least one row (about 65%): not reached.

### 29.3 What it says

- The line law's refit removed §28's spin. The car now holds the turn's entry at 3-16° of slip with a small column.
- It leaves on the way out. Its course keeps turning for 0.3 s or more after the line has eased, and the bounded line part does not take
  back the excess.
  - That is where B's model put its own residual (B §8.3: "the line part's slow return … after the corner's exit", untested).
  - On the car it happens 20 rows past the model's last row, and larger.
- The model's wide line is not the car's line at rows 250-300: 2.1 m against 4.25 m, and on the other side if the signs mean the same.
  At row 330 the two differ by 2 m in size.
- So Y3's red warned of a real wide line, but not where it is. The car's is at the exit, past the model's span.
- **Falsifier of the candidate:** B §8.4's car23c reads κ_L at the lag's lead (0.34 s ahead on the model, 1.14 m at row 330). If such
  a car still goes over 8 m at rows 340-355 with no spin, lateness is not the cause. Then the line part's slow return is: its bandwidth,
  or its bound at the exit.
- Not read: the yaw law's own ω_ask and line part by row. The record carries 213 but not the clamp, so the line part is inferred. A
  record of the line part (or of the clamp) would settle 29.1's last point.

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`):
- `m23b.js` (the chair's row, N, and the offset at the model's rows) → `m23b_c23b.out`, with the controls `m23b_c21.out` and
  `m23b_c23.out`;
- `line23.js` (now with 213) → `line_c23b.out`, `line_c21L1_b.out` (rows 150-370);
- `run23.sh` (now runs m23b.js) → `y23_c23b.out`, `y23all_c23b.out` (the registered Y and C, by §6.3), `score_c23b.out`,
  `side_c23b.out`, `score19f_c23b.out`, `lap_c23b.out`, `d1_c23b.out`.

They print rows, offsets, speeds, rates, columns and counts, and no position and no value of his.

## 30. car23c scored (the chair's 19:49:24Z; `handback/p-d706-car23-B_2026-12-07.md` §9.4, §10.5; E's car23c run): it misses INSIDE, early, and leaves the road at row 258 on every pass

**Which way it misses: inside, and before the window the order named.**
- car23c never reaches rows 340-360 on the road. On all 19 passes it cuts to the inside from row 160 and leaves the road there, with
  no spin:
  - the tyres first come unloaded at **row 258, 206 +5.67 m**, 303 km/h, slip 12.7° (`off_c23c.out`; every pass within 0.01 m);
  - no tyre is loaded from row 265, and none in the 3 s after;
  - speed falls by 99-119 km/h within 0.1 s at rows 279-282. inferred: it strikes something off the road.
- **The side and the size against car23b, the control, on the same rows** (`m23c_c23c.out`, `m23b_c23b.out`; medians over the passes,
  + is the inside):

  | row | 160 | 180 | 200 | 220 | 240 | 250 | 258 (car23c leaves) |
  |---|---|---|---|---|---|---|---|
  | car23c's 206, m (19 passes) | +0.56 | +1.46 | +2.81 | +4.29 | +5.34 | +5.61 | +5.67 |
  | car23b's 206, m (17 passes) | +0.71 | +1.38 | +2.03 | +2.41 | +2.45 | +2.09 | about +1.9 |
  | car23c further inside by, m | −0.15 | +0.08 | +0.78 | +1.88 | +2.89 | +3.52 | about +3.8 |

  - car23b first comes off four tyres at row 351, +8.15 m, also on the inside (`off_c23b.out`).
- **τ's sign of error: too long.** At 0.48 s the lead turns the car in too early on the entry. It is 3.5 m further inside than car23b by
  row 250, and off the road 93 rows before car23b.
- **Your §29.3 falsifier is not read.** It asks whether a car with the lead still leaves past 8 m at rows 340-360 with no spin, and
  car23c does not get there.
- This is close to **B §9.6's second outcome**, "the lead buys the exit with the entry". The entry fails, but not by a spin: by the
  inside edge, before the exit is reached. Whether the lead would buy the exit is not read.
- **B §10.5's warning was right in sign.** B's own fitted model, which failed P2, liked 0.10 s and put car23c inside. On that model
  (Y4, not a check), car23c is +3.58 m at row 250. The car is +5.61 m.
  - The 2 m it under-reads is the size and sign of the entry miss B found in P2: "1.36-1.81 m short at rows 240-270 … The real course
    turns in faster" (B §10.1).

**How it gets there (pass 1, `line_c23c.out` against `line_c23b.out`):**

| row | car23c 206, m | 203 / 213 | yaw / course | car23b 206, m | 203 / 213 | yaw / course |
|---|---|---|---|---|---|---|
| 162 | +0.64 | −0.032 / −0.036 | 0.14 / 0.06 | +0.78 | −0.006 / −0.007 | 0.03 / 0.02 |
| 174 | +1.16 | −0.052 / −0.059 | 0.28 / 0.13 | +1.21 | −0.020 / −0.019 | 0.10 / 0.04 |
| 187 | +1.90 | −0.069 / −0.074 | 0.39 / 0.22 | +1.65 | −0.050 / −0.040 | 0.25 / 0.11 |
| 200-201 | +2.87 | −0.077 / −0.071 | 0.47 / 0.31 | +2.07 | −0.082 / −0.059 | 0.46 / 0.21 |
| 214 | +3.87 | −0.093 / −0.068 | 0.51 / 0.41 | +2.35 | −0.108 / −0.067 | 0.63 / 0.40 |
| 227 | +4.72 | −0.124 / −0.090 | 0.59 / 0.43 | +2.47 | −0.124 / −0.074 | 0.61 / 0.53 |
| 240 | +5.34 | −0.133 / −0.109 | 0.73 / 0.34 | +2.44 | −0.118 / −0.075 | 0.65 / 0.15 |
| 253 | +5.65 | −0.127 / −0.110 | 0.65 / 0.31 | +1.95 | −0.115 / −0.083 | 0.72 / 0.67 |
| 262 | +5.65 (3 tyres) | −0.133 / −0.105 | 0.40 / 0.21 | +1.70 | −0.136 / −0.095 | 0.71 / 0.46 |

- measured: car23c's column turns in 10-20 rows earlier. At rows 162-187 it is −0.032 to −0.069, against car23b's −0.006 to −0.050.
  Its course rate there is two to three times car23b's.
- From row 200 the two columns are within 0.015 of each other. But car23c is already 0.8 m further inside, and its offset keeps
  growing to +5.67 m.
- With a clamp of 1, 203 − 211 − 213 is within ±0.008 at rows 160-262. So car23c's column is its feed-forward, and the line part adds
  almost nothing while the car runs 3-5 m inside.
- inferred: the earlier turn-in stores a heading toward the inside that the line part, bounded and slow, does not take back. That is the
  same slow return §29 inferred at car23b's exit, now on the entry.

**The registered rows (B §9.4):**

| row | registered | read | verdict |
|---|---|---|---|
| **N** | at rows 250-300, on every pass: no frame past 90°, never 0.2 s with all four unloaded, never over 8 m | all four unloaded from row 265 on every pass, for 0.2 s by row 287-290 (pass 1: under 0.2 s to row 285, two tyres touch at row 287, none from row 288); one pass has 36 frames past 90° from row 298, off the road; the other 18 none | **fails**, 0 of 19 |
| **W350** | on every pass that reaches row 345 on the line, \|206\| ≤ 3 m at row 350; wrong if any is over, or if none reaches row 345 | no pass reaches row 345 on the road. The record's rows past 265 are the nearest row to a car off the road (209 stays 1), and they read 2 of 19 within 3 m by chance | **wrong** |
| **R** | at least two passes reach row 2000 on the line | 0 (the largest row on the line with four tyres within 8 m is 258); 19 put-backs | **fails**; B not reached |
| Y (§6.3) | inside his band in 2 of 3 | 20-80 km/h only, 54,434 frames: −2.44 per unit at 0.18 s, 1.8× his, outside; 80-150 and 150-250 km/h 0 frames | wrong as worded; the pass cannot be met on one band |
| C (§6.3) | lag 0.26-0.60 s in 2 of 3 | 0.32 s at 20-80 km/h; the other bands not read | neither (1 of 1 inside) |
| L | no bar | yaw lag 0.18 s at 20-80 km/h (his 0.42) | – |
| H1 | the timed laps | no timed lap | not reached |
| H2 | as §29.2, ruled | no timed lap | not reached (the librarian's ruling, 13:33) |
| H3 | 0 swings a lap | no lap; 0 swings over the run (`d1_c23c.out`) | not reached; 0 as a reading |
| H4 | over the jump | 0 passes over row 5502 | not reached |
| **H5** | 3 laps, no put-back | 0 laps, 19 put-backs | **fails** |
| S1 | a reading | x past his peak on 0.0-0.3% of ground steps (the rear, 20-45 a minute; car23b 0) | – |

- The spin frames (`score_c23c.out`: first at rows 298-321, 184-208 km/h) come after the car is off the road and has struck. They are
  not a spin on the road.
- **B's odds (§10.5):** N about 65%, wrong. W350 about 35%, wrong. R about 30%, wrong. "The likelier failure has moved … to the
  inside of the turn at rows 280-340": right in side, and earlier than B put it (rows 160-258).

**Correction to §29 (the side).**
- §29 said car23b "overshoots to the outside" at rows 303-350 and leaves "to the other side" of the model. It leaves to the **inside**.
  - + on 206 is the side the line turns toward at rows 250-330, as B §10 reads it.
  - car23b's course turns further that way than car21's at rows 315-339, and 206 grows + as it does.
  - car23c confirms the sign: it turns in earlier and its 206 grows +.
- §29's open question on the model's sign is closed. B's harness uses 206's sign: B §10.1's open-loop model reproduces car23b's
  +0.71 / +2.03 / +3.12. So the model's −5.02 m at row 330 is the outside, and the car's +3.12 m is the inside. They are on opposite
  sides, as §29 said with a caveat.
- The librarian's 13:33 entry carries §29 as "runs wide". On this reading car23b's exit miss was a cut to the inside after the turn,
  not a run wide. Its measured rows and offsets stand.
- §28.3's H2 and §29.2's H2 read **not reached**, by the librarian's 13:33 ruling.

**The run:** E's `p1/car23c/rec`, car 1 (car 0, his car, parked).
- **Which car (B §10.4):**
  - E's tree list reads "128 files, 128 listed; EQUAL" (8d3720fd…).
  - `diff -rq` of E's `car23c-p70` against B's `run23c\cars\car23c`: only the added `t180_pace_sweep.txt`.
  - The log has the "(car23)" none-nil line, the "(car23b)" line, the "(car23c)" line ("the feed-forward reads the line's own
    curvature 0.48 s ahead (a circle over +-10 m), in place of the chord over 0.6 s"), and "rows 2000-2200 driven at 50.6 deg".
  - It has no warning and no "drives as" line. So it is car23c. The log's line of his item values is not copied anywhere.
- **The checks:** acs.exe exited with code 0 after 486.4 s, SPAWN OK, the restore SAME / SAME, his track BYTE-EQUAL, no acs.exe left,
  exit 0.
- **The cap:** 0 frames over it.

**What it says.**
- inferred: car23b's chord leads too little at the exit, and car23c's 0.48 s leads too much on the entry. So one τ in this feed-forward cannot hold both. Or the right τ lies between, with the line part still too slow to take back
  either miss.
- Not read: a τ between them, and whether the line part's return, not the lead, is what lets both misses grow. B §10.5's τ = 0.10 s
  car23c is one constant away.
- **The falsifier for τ alone:** a car23c with τ 0.10-0.20 s that still leaves on the inside before row 300, or after row 330. Then the
  lead is not what fails, and the line part's return is.

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`):
- `m23c.js` (the side and size at rows 280-340, W350, the first row over 8 m, N) → `m23c_c23c.out`, with car23b's `m23c_c23b.out`;
- `off23c.js` (where it leaves the road, per pass) → `off_c23c.out`, `off_c23b.out`;
- `line23.js` → `line_c23c.out` (rows 150-420, pass 1);
- `run23.sh` (now runs m23c.js) → `score_c23c.out`, `y23_c23c.out`, `y23all_c23c.out`, `side_c23c.out`, `score19f_c23c.out`,
  `lap_c23c.out`, `m23b_c23c.out`, `d1_c23c.out`.

They print rows, offsets, speeds, rates, columns and counts, and no position and no value of his.

## 31. The three-arm lead sweep scored (the chair's 20:19:09Z and 20:20:53Z; `handback/p-d706-car23-B_2026-12-07.md` §11.2; E's car23d-000, -010, -020 runs): all three miss inside, so the feed-forward's size is next

**All three arms miss inside** (B §11.2: m250 or m350 past +3 m). m350 is +4.05 m, +5.34 m and +7.67 m, and every arm leaves the road
on the inside, at rows 348-363. **By the chair's rule the feed-forward's SIZE is next, not the lead.**
- **The ranking by §11.2's rule, among the arms:**
  - no arm spins on the road;
  - m350 is defined on all three;
  - ranked by the worse of |m250| and |m350|: **lead 0 first (4.05 m)**, lead 0.10 s second (5.34 m), lead 0.20 s third (7.67 m);
  - the margin between the top two is 1.29 m, so not a tie.
  - So arm 000 ranks first, but it misses inside like the other two, and §11.2 sends the next step to the size.
- **The lead is a monotone lever, and the wrong way for the exit.** Shorter is better at both rows: m250 +0.56 / +1.37 / +2.32 / +5.61
  m and m350 +4.05 / +5.34 / +7.67 / not defined, for leads 0 / 0.10 / 0.20 / 0.48 s. At lead 0 the entry is on the line, and the exit
  still leaves inside. So no lead of this law, at 0 or more, holds row 350 within 3 m.

### 31.1 The one table (`sweep23.js` → `sweep_23d000.out`, `sweep_23d010.out`, `sweep_23d020.out`, `sweep_c23c.out`, `sweep_c23b.out`)

+ is the inside of the turn at rows 160-350 (P §30). "On the road", m250, m350, spin and the departure are §11.2's words, read exactly.

| car | the law | passes | m250 (side) | m350 (side) | spin on the road | leaves the road: median row (rows), side | furthest row on the road | misses inside | §11.2 rank |
|---|---|---|---|---|---|---|---|---|---|
| **car23d-000** | the circle law, lead **0** | 17 | **+0.56 m** (inside) | **+4.05 m** (inside; 17 of 17 reach row 345) | no | **363** (363), inside, 17 of 17 | 363 | yes (m350) | **1st** (4.05 m) |
| **car23d-010** | the circle law, lead **0.10 s** | 18 | +1.37 m (inside) | +5.34 m (inside; 17 of 18) | no | 360 (360), inside, 17 of 18 (the 18th is cut by the 480 s cap at row 284) | 360 | yes (m350) | 2nd (5.34 m) |
| **car23d-020** | the circle law, lead **0.20 s** | 5 (the record ends at 184 s, below) | +2.32 m (inside) | +7.67 m (inside; 5 of 5) | no | 349 (348-349), inside, 5 of 5 | 348 | yes (m350) | 3rd (7.67 m) |
| car23c (control) | the circle law, lead **0.48 s**: the same law's fourth point | 19 | +5.61 m (inside) | not defined (0 of 19 reach row 345 on the road) | no | 287 (287-290), inside, 19 of 19 | 290 | yes (m250) | – |
| car23b (control) | **a different law:** C-I1's chord over 0.6 s, not the circle | 17 | +2.09 m (inside) | +7.84 m (inside; 17 of 17) | no | 350 (350), inside, 17 of 17 | 350 | yes (m350) | – |

- **The labels** (the chair's 20:20:53Z, O §48-49 at 78fd79c60; B §11.1):
  - arm 000 is car23c's circle law at lead 0, not car23b's chord law;
  - the three arms and car23c are one law at four leads;
  - car23b is the chord law.
- **How far each got:** no car reaches row 2000. By rows: 000 363, 010 360, car23b 350, 020 348-349, car23c 287-290.
- car23c's departure here is §11.2's: four tyres unloaded for 0.2 s, at rows 287-290. Its first frame under four tyres is row 258 (P §30).
- arm 020's m350 is the on-road frame within 2 rows of row 350, at row 348 (+7.67 m). Its median at the frame nearest row 350 on any
  frame is +8.50 m (`m23c_23d020.out`), past its departure.

### 31.2 The offset by row, per lead (medians over passes; `m23c_23d000/010/020.out`, `m23c_c23c.out`, `m23b_c23b.out`)

| row | 160 | 200 | 220 | 240 | 250 | 270 | 290 | 300 | 320 | 330 | 340 | 350 | 360 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| lead 0 | +0.82 | +1.91 | +1.79 | +1.20 | +0.56 | −0.53 | −1.22 | −1.21 | −0.44 | +0.40 | +1.81 | **+4.05** | +6.86 |
| lead 0.10 s | +0.76 | +1.91 | +2.04 | +1.83 | +1.37 | +0.56 | −0.05 | +0.02 | +0.95 | +1.81 | +3.29 | **+5.34** | +7.95 |
| lead 0.20 s | +0.70 | +1.99 | +2.43 | +2.60 | +2.32 | +1.76 | +1.22 | +1.29 | +2.34 | +3.46 | +5.35 | **+7.67** (row 348) | off |
| lead 0.48 s (car23c) | +0.56 | +2.81 | +4.29 | +5.34 | +5.61 | off from row 287 | | | | | | | |
| car23b (chord) | +0.71 | +2.03 | +2.41 | +2.45 | +2.09 | +1.44 | +0.87 | +0.95 | +2.01 | +3.12 | +4.98 | +7.84 | off |
| car21 (pass 1, the control of §29) | +0.14 | +0.01 | −0.27 | −0.28 | −0.49 | −1.02 | −1.26 | −0.95 | +0.10 | +0.15 | | | |

- **On the entry** (rows 200-300), lead 0 runs within 2 m of the line, and from row 270 on car21's side (−0.5 to −1.2 m against car21's
  −0.95 to −1.26). The entry is solved at lead 0.
- **At the exit** (rows 320-360), every lead turns inside. Between rows 330 and 350 the offset grows by 3.6 / 3.5 / 4.2 m for leads
  0 / 0.10 / 0.20 s, and by 4.7 m for car23b. The exit's growth hardly depends on the lead; the lead sets where it starts.
- **Lead 0's exit, pass 1** (`line_23d000.out`):
  - at rows 325-337 the column is −0.067 → −0.012 and the yaw 0.72 → 0.28 rad/s, but the course stays at 0.80-0.88 rad/s;
  - by row 349 the course is 0.02, yaw −0.53, and the offset +3.94 m;
  - it leaves at row 363, at 299 km/h with slip 0°.
  - With a clamp of 1, 203 − 211 − 213 rises from +0.010 at row 329 to +0.031 at row 361. The line part's bound is 0.016-0.017 of column
    at 290-298 km/h (9.81/V ÷ 7.31), and about 0.025 with its integral's half.
  - inferred: the line part is at or near its limit through the exit while the car goes from +1.4 m to +7.3 m. The clamp is not in the
    record, so that is not checked.

### 31.3 What it says (inferred)

- The lead fixed the entry, at lead 0: it is within 2 m, and the car no longer cuts in at rows 200-260. It does not fix the exit.
  - At lead 0 the course still turns at 0.80 rad/s at row 337, where the column is near 0, and is at 0.02 only by row 349, about
    0.15 s later. car23b did the same (§29.1). The line part, at or near its bound, takes back too little of the +3.5 to +4.7 m that
    builds between rows 330 and 350 at every lead.
- **The chair's rule names the size next.** B §11.6's view, beside it: it would read a size arm and a line-part-bound arm side by side.
  - This sweep has one fact for that choice. At lead 0 the feed-forward's column at the exit (213, −0.029 → +0.032 at rows 337-361) is
    about the size of the line part (+0.017 → +0.031).
  - A larger or smaller feed-forward would move the exit. A larger line-part bound would take back the miss.
  - Which of the two is the cause is not read here. A size arm that holds the entry at lead 0 and still leaves inside at rows 350-365
    would be the falsifier of "size".
- **B's predictions (§11.5):**
  - lead 0 wins (about 50%): it ranks first by the rule, but misses inside;
  - the order at row 250, lead 0 least inside (about 85%): right;
  - all three miss inside (about 35%): happened;
  - lead 0 misses to the outside (about 20%): no;
  - some arm spins on the road (about 15%): no;
  - some arm within 3 m at both rows (about 35%): no.
  - B §11.4's model-plus-offset directions (lead 0 near 0 and +2 m; 0.10 s near +1 and +6.7 m; 0.20 s near +2 m and past 8 m) were right
    in order. The car is +0.56 / +4.05, +1.37 / +5.34, +2.32 / +7.67.

### 31.4 The readings on every arm (B §11.2: N, W350, R; car23's rows)

| row | lead 0 | lead 0.10 s | lead 0.20 s |
|---|---|---|---|
| N (no spin at rows 250-300, never 0.2 s unloaded, never over 8 m) | holds, 17 of 17 | holds, 18 of 18 | holds, 5 of 5 |
| W350 (within 3 m at row 350) | wrong: 0 of 17 | wrong: 0 of 17 | wrong: 0 of 5 |
| R (two passes reach row 2000) | wrong: 0 | wrong: 0 | wrong: 0 |
| Y (§6.3, any lap) | 20-80 km/h only: 1.8× his, outside; wrong as worded | the same | the same (80-150 km/h 6 frames) |
| C | 0.32 s at 20-80 km/h, inside; neither | the same | the same |
| H1, H2 (the librarian's ruling), H3, H4 | not reached (no lap); H3 0 swings as a reading | the same | the same |
| H5 (3 laps, no put-back) | fails: 0 laps, 17 put-backs | fails: 0 laps, 17 put-backs | fails: 0 laps, 4 put-backs |
| S1 (a reading) | x past his peak 0.0% | 0.0% | 0.0-0.9% |
| the cap | 0 frames over | 0 | 0 |

### 31.5 The runs

- **Which car (B §12.3):**
  - E's tree lists read "128 files, 128 listed; EQUAL" for each arm (000 01fc34f9…, 010 feaeec0f…, 020 82faa08b…).
  - `diff -rq` of each `car23d-<arm>-p70` against B's `run23d\cars\car23d-<arm>`: only the added `t180_pace_sweep.txt`.
  - Each log has the "(car23)" none-nil line, the "(car23b)" line, "rows 2000-2200 driven at 50.6 deg", and the "(car23c)" line with
    **the arm's own lead**: "0.00 s ahead", "0.10 s ahead", "0.20 s ahead". No log prints 0.48.
  - No warning and no "drives as" line. The log's line of his item values is not copied anywhere.
- **The checks:** on each arm, SPAWN OK, the restore SAME / SAME, his track BYTE-EQUAL, no acs.exe left, exit 0. acs.exe exited with
  code 0 after 486.5 s (000), 486.7 s (010) and **190.6 s (020)**.
- **Arm 020's short session.** Its record ends with its own end event at t 184.2 s, reason "stalled": the car was at 0 km/h, mode 8,
  after a stall event at 164.2 s. The game then closed with code 0. E's §61 for arm 020 is not filed as I write, so the cause is not
  stated here.
  - Its 5 passes agree within 0.07 m at rows 250 and 350, so its medians are steady.
  - Its rank does not depend on the missing passes: its m250 alone (+2.32 m) is worse than both other arms' m250, and its m350 is
    worse by 2.3 m.
- **Correction to §30.** §30 said car23c has "no tyre … loaded from row 265, and none in the 3 s after". That is wrong. On pass 1:
  - all four are unloaded from row 265;
  - one tyre touches at rows 271-275, then none;
  - one to three tyres touch at rows 281-287 (the strike);
  - all four are unloaded for 0.2 s from row 288.
  - What holds is that no frame has four tyres loaded after row 258, in the 3 s that follow. §30's N row and its verdict stand.

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`):
- `sweep23.js` (B §11.2's rule, exactly as worded) → `sweep_23d000.out`, `sweep_23d010.out`, `sweep_23d020.out`, and the controls
  `sweep_c23c.out`, `sweep_c23b.out`;
- `m23c_23d000/010/020.out` (the offset by row, N, W350), `line_23d000.out` (lead 0's exit);
- `run23.sh`'s outputs per arm: `score_23d<arm>.out`, `y23_23d<arm>.out`, `y23all_23d<arm>.out`, `side_23d<arm>.out`,
  `score19f_23d<arm>.out`, `lap_23d<arm>.out`, `m23b_23d<arm>.out`.

They print rows, offsets, speeds, rates, columns and counts, and no position and no value of his.

## 32. The size sweep scored (the chair's 21:02:30Z; `handback/p-d706-car23-B_2026-12-07.md` §13.2; E's car23e-055, -070, -085 runs; the control car23d-000 from its existing record): × 0.70 wins

**The winner by §13.2's rule is × 0.70:** −0.04 m at row 250 and −0.54 m at row 350, with no spin.
- **"× 0.55 still misses inside at 350" did not happen.** × 0.55 misses to the OUTSIDE at row 350, at −3.54 m. So by the chair's rule
  the line correction's strength is not next on that count. The size is a lever that crosses the line.
- **The rank** (no spin anywhere, m350 defined on all four, then the worse of |m250| and |m350|, smallest first):
  1. **× 0.70: 0.54 m**;
  2. × 0.85: 1.95 m;
  3. × 0.55: 3.54 m;
  4. × 1.00 (the control): 4.05 m.
  - The margin between the top two is 1.41 m, so not a tie. The control does not win, so the size helped.
- **What the rule does not read.** Every arm, the winner included, still leaves the road, later than the control: at rows 373-408.
  - Each leaves on the + side, after row 360, so §11.2's "misses inside" (a departure before row 360) does not count it.
  - No car reaches row 2000, so R fails on every arm.
  - The winner is also 3.02-3.06 m outside at rows 300-310 (medians). × 0.85 is the only arm within 3 m at every tenth row from 160 to 350
    (its largest is −2.05 m at row 300).

### 32.1 The one table (`sweep23.js` → `sweep_23e055.out`, `sweep_23e070.out`, `sweep_23e085.out`, `sweep_23d000_b.out`)

+ is the inside of the turn at rows 160-350 (P §30). On the road, m250, m350, spin and the departure are §11.2's words, read exactly as
§31 read them. "Misses outside" is §13.2's mirror: m250 or m350 past −3 m, or the median pass leaving to the − side before row 360.

| arm (lead 0, the circle law) | passes | m250 (side) | m350 (side) | spin on the road | leaves the road: median row (rows), side | furthest row on the road | misses | §13.2 rank |
|---|---|---|---|---|---|---|---|---|
| **× 1.00, car23d-000** (the control, its §31 record) | 17 | +0.56 m (inside) | +4.05 m (inside) | no | 363 (363), +, 17 of 17 | 363 | inside (m350) | 4th (4.05 m) |
| **× 0.85, car23e-085** | 15 | +0.26 m (inside) | +1.95 m (inside) | no | 373 (373-374), +, 15 of 15 | 373 | neither | 2nd (1.95 m) |
| **× 0.70, car23e-070** | 17 | **−0.04 m** (outside) | **−0.54 m** (outside) | no | 388 (388), +, 17 of 17 | 388 | neither | **1st (0.54 m)** |
| **× 0.55, car23e-055** | 16 (a 17th cut by the 480 s cap at row 154) | −0.58 m (outside) | **−3.54 m (outside)** | no | 408 (408-409), +, 16 of 16 | 408 | **outside** (m350) | 3rd (3.54 m) |

- **How far each got:** the smaller the feed-forward, the later the car leaves: rows 363, 373, 388 and 408 for × 1.00, 0.85, 0.70 and 0.55.
  None reaches row 2000.
- The passes agree within 0.06 m at rows 250 and 350 on every arm (`sweep_23e*.out`, per pass).
- `sweep23.js` gained the mirrored "misses outside" line for §13.2. It reads car23d-000's passes exactly as §31 did: only the label in
  the first line differs, and m250, m350 and the rest are unchanged (`sweep_23d000_b.out`).

### 32.2 The offset by row, per size (medians over passes; `m23c_23e055/070/085.out`, `m23c_23d000.out`)

| row | 160 | 200 | 220 | 240 | 250 | 270 | 290 | 300 | 310 | 320 | 330 | 340 | 350 | 360 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| × 1.00 | +0.82 | +1.91 | +1.79 | +1.20 | +0.56 | −0.53 | −1.22 | −1.21 | −0.93 | −0.44 | +0.40 | +1.81 | **+4.05** | +6.86 |
| × 0.85 | +0.72 | +1.82 | +1.68 | +0.98 | +0.26 | −1.00 | −1.91 | −2.05 | −1.93 | −1.59 | −0.96 | +0.17 | **+1.95** | +4.25 |
| × 0.70 | +0.63 | +1.74 | +1.56 | +0.74 | −0.04 | −1.54 | −2.72 | −3.02 | −3.06 | −2.92 | −2.57 | −1.85 | **−0.54** | +1.27 |
| × 0.55 | +0.15 | +1.27 | +1.10 | +0.24 | −0.58 | −2.24 | −3.62 | −4.05 | −4.32 | −4.45 | −4.50 | −4.23 | **−3.54** | −2.33 |

- measured: each step of 0.15 in the scale moves the car outside by about 0.7-0.9 m at row 290 and by 2.1-3.0 m at row 350.
- inferred (a straight line between × 0.70 and × 0.85, not a measurement): m350 would be near 0 at about × 0.73.
- **Every arm is past the line on the + side by row 360-410, and leaves there.** On pass 1 the feed-forward column (213) changes sign
  between rows 335 and 352 on every arm (`line_23e*.out`, `line_23d000.out`). So the line's curvature changes sign there.
  - inferred: from about row 350 on, the + side is the outside of the line's next bend. The departures at rows 363-408 run wide on
    that bend rather than cutting the first one. §31's "leaves on the inside" at rows 348-363 is §11.2's sign, read the same way.
  - The scale moves where that departure comes, 45 rows later from × 1.00 to × 0.55. It does not remove it.

### 32.3 What it says, and B's registration (inferred where marked)

- **The size moved the exit as the lead did not.** At lead 0, the scale from 1.00 to 0.55 moves m350 from +4.05 m to −3.54 m. It passes
  the line between × 0.70 and × 0.85. The lead sweep moved m350 only from +4.05 to +7.67 m, all on one side (§31).
- **The cost is mid-turn.** A smaller feed-forward runs outside at rows 270-340: about −2 m at × 0.85, −3 m at × 0.70, and −4.5 m at
  × 0.55. B §13.6's second outcome ("the arm that holds row 350 within 3 m falls outside past 3 m at rows 270-330") holds for × 0.70,
  but only by 0.02-0.06 m at rows 300-310. It does not hold for × 0.85, which stays within 2.05 m along rows 160-350.
- **B's predictions (§13.5):**
  - × 0.85 wins (about 45%): no, it is second;
  - the control wins (about 25%): no;
  - × 0.70 wins (about 20%): **yes**;
  - × 0.55 wins (about 10%): no;
  - × 0.55 leaves outside before row 345 (about 55%): no. It is on the road to row 408, at −4.50 m at its widest;
  - × 0.55 still misses inside at row 350 (about 15%): no;
  - some arm within 3 m at rows 250 and 350 (about 30%): **yes**, × 0.70 and × 0.85;
  - some arm spins on the road (about 15%): no.
- **B §13.4's model directions** were right in side and order. The sizes were about half as large: B's model said −3.5 m at row 310 for
  × 0.85 (the car −1.93), −4.8 m at row 290 for × 0.70 (the car −2.72), and −5.1 m at row 280 for × 0.55, growing (the car −3.02, and
  −4.50 at row 330).
- **B §13.6:** "× 0.55 still misses inside" did not happen. "All three leave outside before 345" did not happen. "An arm spins" did not
  happen. The trade outcome is the near miss above.
- **The registered next step is not named by this result.** The chair's rule names only the line correction, on × 0.55 missing inside,
  and it did not. What the sweep leaves open is the departure past row 360 on every size (R fails). Which change addresses that is the
  chair's to route.

### 32.4 The readings on every arm (B §11.2: N, W350, R; car23's rows)

| row | × 0.85 | × 0.70 | × 0.55 | × 1.00 (§31) |
|---|---|---|---|---|
| N | holds, 15 of 15 | holds, 17 of 17 | holds, 16 of 16 | holds, 17 of 17 |
| W350 | **holds, 15 of 15** (+1.93 to +1.99 m) | **holds, 17 of 17** (−0.52 to −0.55 m) | wrong, 0 of 16 (−3.52 to −3.55 m) | wrong, 0 of 17 |
| R (two passes reach row 2000) | wrong, 0 | wrong, 0 | wrong, 0 | wrong, 0 |
| Y (§6.3) | wrong as worded: outside in 3 of 3 bands (1.8×, 4.9× and 1.9× his) | 20-80 km/h only: 1.8× his, outside | the same as × 0.70 | the same |
| C | **wrong**: under 0.26 s in 2 of 3 (0.16 s, 0.00 s), 0.32 s at 20-80 km/h | 0.32 s at 20-80 km/h; neither | the same | the same |
| H5 (3 laps, no put-back) | fails: 0 laps, 18 put-backs | fails: 0 laps, 17 put-backs | fails: 0 laps, 16 put-backs | fails |
| S1 (a reading) | x past his peak 0.0-5.4% of ground steps | 0.0% | 0.0% | 0.0% |
| the cap | 0 frames over | 0 | 0 | 0 |

- × 0.85's 80-150 and 150-250 km/h bands are 887 and 385 frames. inferred: they come from the restarts after its 18 put-backs (the
  other arms read under 100 there). Its Y and C on those bands are readings of that, not of a lap.
- H1-H4 are not reached on any arm: there is no timed lap.
- **The first car23 arms to hold W350** are × 0.70 and × 0.85.

### 32.5 The runs, and two corrections to §31

- **Which car (B §14.3):**
  - E's tree lists read "128 files, 128 listed; EQUAL" (× 0.55 9f585dde…, × 0.70 287d5ce3…, × 0.85 9056bff7…).
  - `diff -rq` of each `car23e-<arm>-p70` against B's `run23e\cars\car23e-<arm>`: only the added `t180_pace_sweep.txt`.
  - Each log has the "(car23)" none-nil line, the "(car23b)" line, "rows 2000-2200 driven at 50.6 deg", the "(car23c)" line at
    "0.00 s ahead", and **the "(car23e)" line with the arm's own scale**: "scaled x0.55", "x0.70" and "x0.85".
  - No warning and no "drives as" line. The log's line of his item values is not copied anywhere.
- **The checks:** on each arm, SPAWN OK, the restore SAME / SAME, his track BYTE-EQUAL, no acs.exe left, exit 0. acs.exe exited with
  code 0 after 486.8 s (× 0.55), 486.4 s (× 0.70) and 486.5 s (× 0.85).
- **Correction to §31 (the line part's limit).**
  - §31.2 inferred that the line part is "at or near its limit through the exit". That rested on 203 − 211 − 213 (with a clamp of 1)
    reaching +0.031 against an estimated bound of about 0.017-0.025 of column.
  - On × 0.55 the same quantity reaches −0.039 at rows 278-293, at 284-287 km/h (`line_23e055.out`). That is past that estimate.
  - So either the clamp is not 1 there, or the bound is not what §31 estimated. Either way, the comparison does not show the line part
    at its limit. §31's inference is withdrawn, and so is §31.3's "at or near its bound".
- **Correction to §31 (the side past row 350).** As §32.2 says, "inside" in §31 for the departures at rows 348-363 is §11.2's sign.
  - From about row 350, where 213 changes sign, the + side is the outside of the line's next bend (inferred).
  - §31's measured rows and offsets, its rank and its verdict ("all three miss inside", by §11.2's definition) stand.

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`):
- `sweep23.js` (now with §13.2's mirrored "misses outside") → `sweep_23e055.out`, `sweep_23e070.out`, `sweep_23e085.out`, and the
  control's re-read `sweep_23d000_b.out`;
- `line_23e055.out`, `line_23e070.out`, `line_23e085.out` (pass 1, rows 150-420);
- `run23.sh`'s outputs per arm: `m23c_23e<arm>.out`, `score_23e<arm>.out`, `y23_23e<arm>.out`, `y23all_23e<arm>.out`,
  `side_23e<arm>.out`, `score19f_23e<arm>.out`, `lap_23e<arm>.out`, `m23b_23e<arm>.out`.

They print rows, offsets, speeds, rates, columns and counts, and no position and no value of his.

## 33. Why × 0.70 leaves after row 360, read against car21 (the chair's 21:44:58Z; librarian "15:4x"; P §32; TIER check it; no AC run)

**The departure is decided before row 355. The first row where it goes wrong is row 323, and what goes first is the yaw ask.**
- **Row 323** is where the law's own predicted miss, 1.5 s ahead, passes its dead band to the + side: −0.11 m at row 320, then
  **+0.72 m at row 323**. From there, on its own reckoning, the car is set to cross the line.
- At row 323 the column still asks for more turn toward + than the line has: +0.605 rad/s against the line's +0.432.
  - **The law's own ask is under the line's turn** (+0.335: the × 0.70 feed-forward +0.302 and the line part +0.032).
  - **The extra is the column's drift part, +0.270 rad/s**: the drift target β* at −16.6° asked of a car at β −8.0°.
- What follows comes from the car's response, not the ask:
  - **rows 326-347: the yaw rate lags the falling ask** by +0.16 to +0.24 rad/s;
  - **rows 332-365: the body slip unwinds** from −8° to +1°, which adds +0.24 to +0.47 rad/s to the course beyond the yaw.
  - So **the course's angle to the line, ψ, grows from 1.7° at row 323 to 8.0° at row 347**. There the line part reaches its bound on
    17 of 17 passes, with its predicted miss at +15.9 m.
- **Inside rows 355-410 nothing new goes wrong:**
  - the speed is 12-13 km/h under the window;
  - the yaw follows its ask within 0.10 rad/s to row 368;
  - the course follows the line's turn within 0.10 rad/s to row 374;
  - the line part stays at its bound on 16-17 of 17 passes.
  - The car carries the 10-14° angle it built at rows 320-353, and its 206 climbs about 0.23 m a row to +7.35 m at row 386. It leaves
    at row 388.
- **car21 holds it by drifting.** Its body slip is −54° at row 305, swings through 0° at row 347 and reaches +28° by row 389. It yaws
  −1.2 to −2.9 rad/s through rows 314-386, while its course stays within 0.2 rad/s of the line's turn to row 374. Its ψ stays within
  −1.3° to +3.1°, and its 206 within −0.66 to +0.13 m.

### 33.1 The rows (medians: car23e-070 over its 17 passes, car21 over its 3 laps; `why23.js` → `why_23e070.out`)

+ is the side the line turns toward at rows 160-350 (P §30). The line's turn rate V κ changes sign between rows 344 and 347 (§32.2).

| row | 206, m: car23e / car21 | ψ, deg: car23e / car21 | the line's turn V κ, rad/s | car23e ask: column = law + drift part | car23e yaw / course | car21 yaw / course | β, deg: car23e / car21 | line part (bound), passes at it | km/h over the window: car23e / car21 |
|---|---|---|---|---|---|---|---|---|---|
| 305 | −3.05 / −0.66 | −0.2 / +3.1 | +0.617 | +0.950 = +0.529 + 0.421 | +0.838 / +0.780 | +1.467 / +0.746 | −8.3 / −54.1 | +0.097 (0.126), 0 | −4.6 / +0.4 |
| 314 | −3.04 / −0.21 | +0.6 / +2.6 | +0.566 | +0.828 = +0.439 + 0.389 | +0.736 / +0.785 | −1.954 / +0.512 | −8.7 / −48.6 | +0.065, 0 | −1.1 / −0.1 |
| 320 | −2.92 / +0.04 | +1.4 / +1.6 | +0.483 | +0.669 = +0.388 + 0.281 | +0.631 / +0.709 | −2.881 / +0.282 | −8.0 / −34.5 | +0.050, 0 | −4.5 / +0.1 |
| **323** | −2.84 / +0.10 | +1.7 / +1.0 | +0.432 | **+0.605 = +0.335 + 0.270** | +0.682 / +0.654 | −2.669 / +0.227 | −8.0 / −28.0 | +0.032, 0 | −6.4 / −0.1 |
| 332 | −2.46 / +0.10 | +3.2 / −0.8 | +0.280 | +0.291 = +0.193 + 0.098 | +0.504 / +0.743 | −1.405 / +0.178 | −7.8 / −14.2 | −0.004, 0 | −10.2 / +0.2 |
| 341 | −1.74 / −0.09 | +6.1 / −1.3 | +0.094 | −0.022 = −0.011 − 0.011 | +0.213 / +0.630 | −1.240 / +0.093 | −5.5 / −5.6 | −0.077, 0 | −12.4 / −0.0 |
| **347** | −0.99 / −0.23 | **+8.0** / −1.1 | −0.021 | −0.219 = −0.143 − 0.077 | −0.115 / +0.353 | −1.206 / +0.038 | −3.5 / −0.3 | **−0.128 (0.121), 17** | −13.1 / −0.2 |
| 353 | −0.02 / −0.33 | +9.7 / −0.6 | −0.125 | −0.380 = −0.205 − 0.175 | −0.407 / −0.003 | −1.270 / −0.036 | −1.5 / +4.8 | −0.117, 17 | −13.1 / +0.2 |
| 359 | +1.05 / −0.35 | +11.0 / +0.1 | −0.251 | −0.585 = −0.300 − 0.285 | −0.566 / −0.304 | −1.421 / −0.243 | −0.2 / +9.4 | −0.124, 17 | −13.2 / −0.2 |
| 368 | +2.99 / −0.28 | +12.7 / +0.8 | −0.480 | −0.877 = −0.461 − 0.417 | −0.776 / −0.525 | −1.630 / −0.520 | +1.4 / +16.3 | −0.124, 17 | −12.7 / −0.0 |
| 377 | +5.11 / −0.09 | +12.9 / +1.7 | −0.533 | −1.016 = −0.490 − 0.526 | −1.441 / −1.001 | −1.697 / −0.709 | +2.9 / +22.3 | −0.117, 17 | −12.4 / +0.3 |
| 386 | +7.35 / +0.11 | +13.8 / +0.3 | −0.553 | −1.148 = −0.501 − 0.647 | −0.671 / −0.974 | −1.868 / −1.431 | +2.7 / +26.6 | −0.121, 17 | −8.8 / +0.5 |
| 388-410 | off from row 388 / −0.18 to +0.11 | – / −0.8 to −0.1 | | | | car21: yaw −0.6 to −1.6, course −0.9 to −1.2 | – / +25.6 to +28.5 | | – / +0.1 to +0.4 |

- **Speed against the window** (the cap: car21's own recorded speed, row by row): car23e is under it on every row from 290 to 386,
  by 1.1-13.3 km/h. Its gas is 0.03-0.55, against car21's 0.86-1.00, and its brake is 0.00-0.05. **The speed does not go first. The
  car is slower than the car that holds the corner.**
- **Yaw ask against yaw:**
  - The column's ask is −|G| × 203, in the law's own rad/s (yawSteer: col = −ask / |G|). Over rows 200-340 the yaw follows it with
    correlation 0.82.
  - Rows 305-323: within 0.1 rad/s.
  - Rows 326-347: it lags the falling ask by +0.16 to +0.24 rad/s.
  - Rows 350-368: within 0.10 again.
  - Rows 371-374: 0.13-0.27 short. Rows 377-383: 0.3-0.6 over.
- **Slip per axle:**
  - **The record has no steered wheel angle**: wa0-3 read under 0.02° on every wheel while the column moves, and wj flips between 0° and
    180°. So the tyre's own slip angle is not read.
  - **What is read is the angle of each axle's velocity to the body.** car23e's is −7° to −9° on both axles through row 329, near 0° by
    row 359, and +1° to +6° from row 365, the rear more than the front. car21's goes from −55° to +29° on both.
  - Slip ratio: car23e −0.004 to +0.005 on both axles; car21 +0.01 to +0.09 at full gas.
  - No axle of car23e passes 10° anywhere in rows 290-386.
- **The line:**
  - V κ is the line's turn at the car's speed, from 213 at lead 0: −213 × |G| / 0.70.
  - car23e crosses the line at row 353 with ψ at 9.7°, passes +3 m at row 368, and is off at row 388.
  - car21 is within 0.66 m of the line on every row from 305 to 413.
  - At rows 377-386 **both** cars' course rates jump 0.4-1.0 rad/s past the line's turn (car21 too), so this is not read as a cause.

### 33.2 The same reading on the other sizes (`why_23d-000.out`, `why_23e-055.out`)

| size | β at row 320 | predicted miss passes +0.3 m | line part at its bound on 15+ passes (rows 340 on) | ψ at its largest | leaves (§32) |
|---|---|---|---|---|---|
| × 1.00 | −11.1° | row 302 (drift part +0.40 rad/s) | from row 344 (17 of 17 at row 332 already) | 18.0° at row 362 | 363 |
| **× 0.70** | −8.0° | **row 323** (drift part +0.27) | from row 347 | 13.9° at row 383 | 388 |
| × 0.55 | −7.7° | row 341 (drift part −0.02) | from row 362 | 12.8° at row 401 | 408 |

- On every size the line part is pinned at its bound for 30-50 rows before the car leaves. ψ grows to 13-18° on every size, and more
  with more body slip mid-turn.
- At × 0.55 the drift part is already near 0 when the predicted miss turns +. There the extra turn at the crossing is the car's response
  alone: the yaw lag and the body slip unwinding (course over yaw +0.30 rad/s at row 341). **So the drift part's ask is the first
  quantity on × 0.70 and × 1.00, not on every size. The body slip unwinding into the course is common to all three.**

### 33.3 What it says (inferred)

- The law asks a **yaw** rate for the line's turn: ask = V κ plus a line part. But the path follows the **course**, which is the yaw
  plus the rate of the body slip (β̇ = course − yaw).
  - Through the turn the car carries 7-11° of body slip, asked by the drift target through the column.
  - When the drift target unwinds at the exit, that slip returns to zero, and its 7-11° goes into the course toward the + side, on top
    of the line's turn. Neither the feed-forward nor the line part counts β̇.
  - The line part sees the miss coming (its own predicted miss turns + at row 323). It is held near zero to row 332 by its integral,
    still wound up toward + from the mid-turn outside miss: +0.04 to +0.05 rad/s, near its limit of 0.063. Then it is pinned at its
    bound, 9.81 / V, about 0.12 rad/s.
  - At that bound, taking back a 0.17-0.24 rad heading (ψ 10-14°) takes 1.4-2 s. The car has about 0.4 s between rows 353 and 388.
- car21 does the reverse: it yaws hard the other way, at −1.2 to −2.9 rad/s, from row 314. Its large body slip swings through zero
  while its course stays on the line's turn.
- **Readings for B's car23f, not a design:** the departure is a β̇ that neither part of the law asks for, behind a line part that is at
  its bound. The levers that this reading touches are:
  - the drift target's unwinding at the exit;
  - asking a course rate rather than a yaw rate (taking β̇ off the ask);
  - the line part's bound.
  - **The falsifier of "β̇ is the cause":** an arm that removes β̇ from the course (an ask on course, or no body slip carried
    mid-turn), and still builds ψ past 8° by row 350 at × 0.70.

### 33.4 How it was read, and what it cannot see

- **`why23.js`** is new. Per row it takes the medians, from each traversal of the window on 209 = 1, at the frame nearest the row,
  over car23e's passes while on the road (|206| ≤ 8 m, two or more tyres loaded) and over car21's laps.
  - The ask is split as the law builds it:
    - the law's own ask is −|G| × (203 − 211 × m), since steer23 has 203 = (u_line + 211) × m;
    - the feed-forward is −|G| × 213;
    - the line part is the rest, and its bound is 9.81 / V.
  - m is maxSteer / 180, from his item 20, read in memory from the CSP log's line of his values and **never printed**. The axle
    distances come from his suspensions.ini and are **not printed**.
  - The drift target is β* = β + 12 τ × 211 (τ 0.50 s, the log's).
  - The predicted miss is 206 + V × 1.5 s × sin ψ, with ψ = asin((d206/dt) / V) over ±0.05 s.
- **The self-check:** before the bound binds (rows 290-344), the integral's share is the line part less the proportional term, which is
  rebuilt from 206 and ψ alone. It stays within its limit (0.035-0.061 against 0.061-0.063) on every row. So the units of the split, 211
  × m included, hold together.
  - After the bound binds the split is not exact (the line part is clipped), and the integral column there is not read.
- **Not read:**
  - the tyres' slip angles (no wheel angle in the record);
  - the integral itself (it is a remainder, not a channel);
  - why the course rates of both cars jump at rows 377-386.
  - |G| is the law's model gain, not the car's measured one (Y: 1.8× his at 20-80 km/h). So the "ask" is the law's own ask, and the
    yaw-against-ask gap is in the law's units.

### 33.5 Correction to §32 (§32.5's withdrawal is withdrawn)

- §32.5 withdrew §31's inference that the line part is at its limit through the exit. It did so because 203 − 211 − 213 reached
  −0.039 on × 0.55.
  - **That comparison was in the wrong units.** 211 is u − u_line, in u, not in column. It enters the column times m.
  - The bound is a yaw rate, 9.81 / V, so the column has to be converted through |G| first.
- Done as §33.4 does it, the line part **is** at its bound:
  - × 1.00, at 17 of 17 passes by row 332-344 to the departure;
  - × 0.70, from row 347 to 386;
  - × 0.55, from row 362.
- **§31's inference stands, now as a reading.** §31.2's column figures (+0.010 to +0.031, the 0.017-0.025 estimate) mixed the same
  units and are superseded by these rows.

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`):
- `why23.js` (the reader, header states every formula) → `why_23e070.out` (rows 290-415), `why_23d-000.out` and `why_23e-055.out`
  (rows 290-412, the same reading on × 1.00 and × 0.55).

They print rows, offsets, speeds, rates, angles, columns and counts. They print no position, no length, no item of his, and no
value of his.

## 34. car23f scored: neither arm reaches row 373; both leave outside, earlier than the control (the chair's 22:06:48Z, 22:09:35Z and 22:29:14Z; B §15.2; O §52-54; E §65, §67; TIER check it; no AC run)

**Neither arm passes rows 373-410, because neither reaches row 373.**
- **Arm a (the drift ask removed)** leaves the road to the outside at **row 283 on all 18 passes**.
- **Arm b (the drift ask as the rate of a rate-limited β*)** leaves to the outside at **rows 199-214 on all 19 passes** (median 214).
  Its tyres lose the road surface from rows 193-199 (the front wheels' contact first), at about −3.4 m and 311 km/h.
- Neither arm holds, and both rank below the control, car23e-070, which leaves at row 388.

**What it says about the drift ask:**
- **Removing it (arm a)** under-turns the corner. The course turns outward from row 210 (−1.4°) to −11.0° at row 280, while the line
  part is at its bound on 18 of 18 passes at rows 250-280. inferred: the old drift term was carrying turn the corner needs at × 0.70
  (§33.1: +0.42 rad/s at row 305). So × 0.70 is not a size that works without it.
- **The rate form (arm b)** fails on the straight, before any corner:
  - From row 60 its body angle sits at +1.2° to +1.8°, where arm a's and the control's sit at −0.7° to +0.2°.
  - Its course points 1.0-1.5° outward to the line.
  - From row 100 the line part asks +0.095 to +0.126 rad/s back toward the line and reaches its bound on 12-19 of 19 passes at rows
    160-200. The car does not come back.
  - The two arms' trees differ in one line, and every pass of every arm starts the same way. So this comes from the rate form itself,
    not from losing the β term, since arm a has no β term either and holds the straight.
  - Its body angle stays within 0.9-2.7° of β* on the straight (rows 60-190), so the angle is held there, and the course is what goes.
  - Why the rate form turns the course outward is **not read** here.
- **So §33's question (does β̇ put the car across the line at the exit?) is still unread.** Neither arm reaches the exit.
  This is B §15.6's first unwelcome outcome: "Both arms leave outside before row 350."

### 34.1 The table (B §15.2's bars; medians over all passes; + is the inside of the turn at rows 160-350)

| | car23e-070 (control) | car23f-a | car23f-b |
|---|---|---|---|
| passes | 17 | 18 | 19 |
| largest median 206 on the road, to row 410 | +7.92 at row 388 | −7.89 at row 283 | −5.88 at row 215 |
| first row past 3 m (its side) | 299 (−3.01; outside to row 316, then inside from row 369) | 258 (−3.04, outside) | 175 (−3.02, outside) |
| m250 / m350 / m410 | −0.04 / −0.54 / not defined | −1.71 / not defined / not defined | not defined (0 of 19 on the road at row 250) |
| spin on the road, rows 160-410 | no | no | **yes, 1 of 19**, row 213 (see 34.3) |
| how far it got (departure, side) | row 388 on 17 of 17, inside | row 283 on 18 of 18, outside | rows 199-214 on 19 of 19 (median 214), outside |
| holds (within 3 m at rows 160-410, no spin) | no | no | no |
| rank by §15.2 | 1 | 2 (105 rows before the control) | 3 (174 rows before the control) |
| arm b's body angle against β* | (no p215 in its record) | **N/A**: arm a has no β* (not a pass) | **unread on rows 300-410** (no pass on the road there); readings in 34.3 |

### 34.2 Arm a

- The straight is the control's. The rows read every 10 from 100 to 200 have 206 within 0.52 m of the control's and β −0.7° to +0.2°.
  211 reads 0 on every frame of 209 = 1, as B §15.1 says it must.
- Arm a goes wide from the turn's entry:
  - row 200, +2.23 m and course +0.4°;
  - row 230, +0.95 m and −5.3°;
  - row 250, −1.71 m and −9.1°;
  - row 258, −3.04 m;
  - row 280, −7.26 m and −11.0°;
  - it leaves at row 283 at 287 km/h, with a body slip of 3.3°.
- At rows 250-280 its line part is at its bound on 18 of 18 passes.
- **P §33.3's falsifier is unread, not passed.** Arm a never reaches row 350 on the road.
- E §65's 18 "stuck (no ground)" lines at row 5908 come after each departure, not inside rows 160-410.

### 34.3 Arm b, and its body angle against β*

**The record:** the header `cols_S` has 82 names, the last p215 (O §54's first read). β* is p215 × 180/π, and frames with 212 = 2
are dropped (O §54). β is vdir − hdg.
- The sign: the record's yaw has the law's ask's sign (corr +0.82, §33), and a negative yaw rate raises the script's β (O §42). So
  p215 compares with vdir − hdg with no flip. O §54 derives the same from the frames.

**β − β*, medians over the passes in the rows read:**

| rows | 206 (m) | β | β* | β − β* | the asked rate β̇*_rl (rad/s) | tyres |
|---|---|---|---|---|---|---|
| 60 | −0.76 | +1.2 | −0.2 | +1.4 | not read | loaded |
| 100-170 | −1.26 → −2.90 | +1.3 to +1.8 | 0.0 to +0.6 | +0.9 to +1.7 | −0.08 to +0.04 | loaded |
| 180-190 | −3.13 → −3.35 | 0.0 → −1.5 | −1.3 → −4.1 | +1.3 to +2.7 | −0.21 to −0.50 | front wheels' contact lost on some passes from row 193 |
| 195-204 | −3.44 → −3.66 | −2.5 to −2.2 | −6.4 to −10.2 | +4.0 to +8.0 | −0.44 to −0.91 | ground −1 from row 196; all four unloaded from about row 199 |
| 205-209 | −3.70 → −4.07 | −3.0 to −6.8 | −8.9 to −10.9 | +2.5 to +7.5 | −0.63 to +0.16 | unloaded, with contact blips (collision values 0.02-0.12 at rows 203-213) |
| 210-216 | −4.23 → −6.61 | −9.4 → −72.9 | −9.3 to −5.3 | −0.3 → −67.2 | −0.07 to +0.88 | as above; 241 → 154 km/h (302 at row 205) |

- **On the road, rows 60-190:** β − β* is +0.9° to +2.7°, inside the 5° bar's sense.
- **From row 195:** past 5°, but the tyres are leaving the road surface (no ground from row 196, all four unloaded from about row 199, touching at rows 203-213). At rows 211-216 the body
  angle swings to −73°.
- This is a reading, not the bar. §15.2 scores the angle only at rows 300-410 and only if the arm holds. It does not hold, and no pass
  is on the road there.
- β* swings from 0.0° at row 170 to −10.9° at row 207, at rates up to 0.91 rad/s (R is 1.0). That swing comes as the car leaves the road.
  So whether the rate form holds the angle through a turn is not read.

**How it leaves:**
- 6 passes leave at rows 199-210 at 270-309 km/h with a body slip of 1.5-9.6°.
- 13 leave at rows 212-214 at 126-194 km/h with a body slip of 24-138°.
- **The one spin:** pass 1 passes 90° at row 213 while §15.2 still counts it on the road, because contact blips break the 0.2 s
  unloaded run.
- By §15.2's words that is a spin. Read with the wheel columns, it happens to a car whose four tyres have been unloaded since about
  row 199.
- E §67's 6738 collision events (arm a: 0) and 19 "stuck (off the line)" lines at rows 568-1407 come after these departures.
- The control on the same rows: all four tyres loaded, 206 +1.66 to +1.77, and β −0.7° to −3.2°.

**Where arm b leaves the control's straight:**
- Every pass of all three starts the same way: after a put-back, mode 6 to mode 1 at row 31 at 60 km/h. The row-100 reading is
  identical on 18 of 18, 19 of 19, and 12 + 5 of 17 passes (`start_*.out`).
- At row 31 arm b's β is −0.3° (arm a −0.2°, the control −0.2°).
- By row 60 it is +1.2° against −0.7°, and 206 is −0.76 against −0.34 (a) and −0.43 (control).

### 34.4 B §15.5's predictions, read

- arm a holds (15%): no.
- arm b holds (20%): no.
- arm b holds and its angle is within 5° (10%): no.
- arm a misses outside before row 350 (55%): **yes** (past −3 m from row 258).
- arm b misses outside before row 350 (45%): **yes** (from row 175).
- P's falsifier fires on arm a (15%): no. **Unread because arm a leaves first (40%): yes.**
- either arm beats the control (35%): no.
- either arm spins on the road (10%): **yes, by the bar's words**: arm b, 1 of 19, as 34.3 qualifies.
- B §15.6's unwelcome outcomes:
  - "Both arms leave outside before row 350": **yes**.
  - "Arm a reaches row 350 and still builds ψ": no (unread).
  - "Arm b holds the line but not its angle": no (it holds neither past row 195).
  - "Arm b spins in the exit's swing": no. It leaves at the entry, at row 213.

### 34.5 Corrections

- **To §33:**
  - §33 said the line part reaches its bound "at row 347" on × 0.70 and that it was the bound "from row 347 to 386".
  - It is also at its bound at rows 250-290: 17 of 17 at rows 250 and 280, 10-13 of 17 between. That is in the control's outside
    miss at rows 299-316.
  - §33 read rows 290 onward only. Its "from row 347" holds for the inside miss, not for the lap.
  - inferred: the bound binds at both of × 0.70's misses.
- **Withdrawn before use (the chair's 22:09:35Z, O §52-53):** my first draft of this reader rebuilt β* from 211, as why23.js does
  (β* = β + 12τ × 211).
  - On arm a that makes β* = β, a hollow pass.
  - On arm b it reads a rate as an angle.
  - It is gone from `sweep23f.js`: β* is read from p215 alone, arm a's bar is N/A, and with no p215 the bar is unread.
  - why23.js's β* in §33 is car23e's own drift term inverted, which O §52 says holds only for that form while u is inside its clamp. It
    is not used on car23f.
- **Caught before filing:** the reader first printed arm b's angle bar as "within" when no row of 300-410 had a pass on the road (an
  empty set read as a pass). It now prints "UNREAD (no pass on the road at any of rows 300-410)".

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`):
- `sweep23f.js` (§15.2's bars, β* from p215 only; header states every rule) → `sweep23f_a.out`, `sweep23f_b.out`, `sweep23f_c070.out`.
- `early23f.js` (the approach by row: 206, mode, β, β*, β − β*, the asked rate, ψ, the feed-forward, the line part and its bound) →
  `early_{a,b,c070}.out` (rows 100-215, every 10) and `early_{a,b,c070}_fine.out` (rows 195-216, every row).
- `grd23f.js` (ground, contact and collision columns by row) → `grd_b.out`, `grd_b_150.out`, `grd_c070.out`.
- `start23f.js` (where each pass's stretch of 209 = 1 starts) → `start_a.out`, `start_b.out`, `start_c070.out`.

They print rows, offsets, speeds, rates, angles, counts and the record's own column values. They print no position, no length, no item
of his, and no value of his. m and |G| are used in memory only.

## 35. car21's pace read against its own target: the 10.35 s is mostly the car sliding (the chair's 00:04:08Z and 00:06:23Z; librarian "18:0x", "18:06"; B §7.1; TIER check it; no AC run)

**The lead:** car21's two timed laps (101.015 and 100.991 s) are **10.35 s** over its own target. The target is B §7.1's 90.65 s, rebuilt
here from car21's own Lua at 0.70 as **90.654 s**. Split exactly, frame by frame (booked 10.357 of 10.361 s and 10.332 of 10.337 s):

| rank | cause | s per lap (mean of laps 2 and 3) | rows |
|---|---|---|---|
| 1 | **the car sliding**: under its own 204 at a body slip of 15° or more | **+6.57** | 5,152 |
| 2 | **exits**: under 204 at full gas, gas got, slip under 15°, the target 30 km/h or more lower in the 150 rows before | **+1.67** | 1,318 |
| 3 | **early braking**: 204 under the row's target (the look-ahead) | **+1.52** | 4,194 |
| 4 | **the path off the line**: the distance the car covers on a row against the line's 1 m | +0.36 | (every row) |
| 5 | full gas on a straight (no slow point in the 150 rows before) | +0.18 | 129 |
| 6 | part gas | +0.10 | 1,322 |
| 7 | **take-off floors**: rows held by a floor, plus floors that raise 204 over the target | +0.02 and −0.02, net 0.00 | 69 and 728 |
| 8 | flights and held modes | +0.02 | 182 |
| 9 | gas held back with no slide (asked 0.95+, got under 0.9) | −0.00 | 164 |
| 10 | braking (brake got over 0.05) | −0.04 | 1,294 |

How to read the rows column:
- For rank 3 it counts rows where 204 is more than 0.5 km/h under the target.
- For every other rank it counts rows where that state holds most of the row's time.
- A row can be counted under rank 3 and one other.

**What it says:**
- **The car slides for 60 s of each 101 s lap**, at a body slip |hdg − vdir| of 15° or more. Frames that slide carry 6.6 s of the loss.
- **The target is nearly reachable for a car that does not slide.** On clean frames (gas got 0.95+, slip under 5°, four tyres loaded),
  the car accelerates at **23-25 m/s² from 280 to 380 km/h**. Limiting the target by that acceleration adds only **0.48 s** (91.137 s).
  - On all its full-gas frames, slides included, the car accelerates at 3-19 m/s² by band, and the same limit adds 3.74 s (94.397 s).
  - So the target's missing forward-acceleration limit is worth about 0.5 s. The rest of the exits' 1.7 s starts from minima the
    slides made low (35.3).
- **Of the chair's list:**
  - exits: 1.67 s, plus most of the sliding;
  - early braking: 1.52 s;
  - take-off floors: 0.00 s net;
  - the line part: 0.36 s in path length (its share in starting the slides is not read);
  - gas: 0.10 s as part gas, plus 2.42 s inside the slides, on frames where the gas got is under 0.9 (35.4).
- inferred: a pace fix aimed at early braking or at the target's acceleration limit reaches at most about 1.5 s and 0.5 s. The slides
  are the 6-8 s. **What starts a slide is not read here**:
  - the driver's own ask (car21 carries a drift target; 212 reads 1 on 24.4 s of the 60 s and 0 on 35.7 s);
  - the gas;
  - the tyres under car21's grip window.
  Whether a slide is meant is the design's question. Its cost against the target is what is read.

### 35.1 By section (C's 22; mean of laps 2 and 3; s)

| section (rows) | over the target | car / target mean km/h (lap 2) | sliding | early braking | exits | full gas, straight | part gas | path |
|---|---|---|---|---|---|---|---|---|
| 1 (9150-200) | +0.17 | 485.3 / 502.6 | 0.00 | 0.12 | 0.01 | 0.00 | 0.06 | −0.00 |
| 2 (200-1650) | **+1.90** | 388.0 / 450.1 | **1.53** | 0.11 | 0.19 | 0.03 | 0.00 | 0.05 |
| 3 (1650-2000) | +0.45 | 352.7 / 401.8 | 0.16 | 0.10 | 0.00 | 0.13 | 0.01 | 0.02 |
| 4 (2000-2200) | +0.17 | 276.1 / 294.7 | 0.14 | 0.02 | 0.00 | 0.00 | 0.00 | 0.01 |
| 5 (2200-2700) | **+0.80** | 320.6 / 373.1 | 0.61 | 0.06 | 0.10 | 0.00 | 0.00 | 0.01 |
| 6 (2700-3100) | +0.38 | 342.0 / 375.0 | 0.25 | 0.06 | 0.06 | 0.00 | 0.01 | 0.01 |
| 7 (3100-3450) | +0.23 | 391.8 / 421.0 | 0.05 | 0.10 | 0.09 | 0.00 | 0.00 | 0.00 |
| 8 (3450-3700) | +0.40 | 240.7 / 269.3 | 0.30 | 0.07 | 0.02 | 0.00 | 0.00 | 0.00 |
| 9 (3700-4050) | **+0.65** | 306.0 / 361.2 | 0.55 | 0.02 | 0.06 | 0.00 | 0.00 | 0.02 |
| 10 (4050-4450) | +0.40 | 364.7 / 402.3 | 0.01 | 0.09 | 0.13 | 0.00 | 0.02 | 0.03 |
| 11 (4450-4750) | +0.36 | 395.3 / 454.2 | 0.27 | 0.02 | 0.06 | 0.00 | 0.00 | 0.01 |
| 12 (4750-4980) | +0.19 | 344.7 / 374.1 | 0.09 | 0.09 | 0.00 | 0.00 | −0.00 | 0.00 |
| 13 (4980-5200) | +0.28 | 265.0 / 292.2 | 0.18 | 0.04 | 0.05 | 0.00 | 0.00 | 0.01 |
| 14 (5200-5502), the jump | +0.07 | 427.6 / 438.4 | 0.00 | 0.00 | 0.01 | 0.00 | 0.01 | 0.00 |
| 15 (5502-5700), the run-out | **−0.34** | 433.1 / 358.7 | 0.00 | 0.01 | 0.00 | 0.00 | −0.10 | −0.00 |
| 16 (5700-6250) | **+0.61** | 300.6 / 328.8 | 0.30 | 0.15 | 0.09 | 0.00 | 0.00 | 0.04 |
| 17 (6250-6800) | **+1.15** | 282.0 / 335.9 | **0.70** | 0.11 | 0.30 | 0.00 | 0.01 | 0.03 |
| 18 (6800-7230) | +0.28 | 394.7 / 422.5 | 0.11 | 0.05 | 0.09 | 0.00 | 0.01 | 0.03 |
| 19 (7230-7700) | **+0.55** | 305.7 / 338.5 | 0.41 | 0.12 | 0.00 | 0.00 | 0.01 | 0.01 |
| 20 (7700-8100) | +0.29 | 355.4 / 382.0 | 0.13 | 0.02 | 0.11 | 0.00 | 0.03 | 0.01 |
| 21 (8100-8400) | +0.43 | 302.6 / 342.8 | 0.33 | 0.06 | 0.03 | 0.00 | 0.00 | 0.01 |
| 22 (8400-9150) | **+0.94** | 331.2 / 370.8 | 0.45 | 0.10 | 0.28 | 0.02 | 0.03 | 0.07 |

- The car is under its target's mean speed in 21 of 22 sections, by 11-62 km/h. It is over only in 15, the run-out after the jump.
  There the target carries the landing's value, and the car carries 74 km/h more.
- The two laps agree to 0.02 s in every section.
- Sliding reads 0.00 on section 1's straight and is largest in 2, 17, 5, 9 and 22.

### 35.2 The slow points

There are 17 slow points: rows where the target is at its lowest within ±150 rows and at least 30 km/h under its highest in the 400 rows
before.
- At 16 of the 17, the car's lowest speed within −150 to +60 rows is **11-90 km/h under the target's minimum**. The 17th, row 5503,
  is the landing, where the car is over the target.
- The three costliest are rows **8620, 6671 and 6388**: 81-90 km/h under on both laps.

How the car comes in to those three (`dip21_git.out`, medians over both laps; brake got 0.00-0.01 at each minimum):

| slow point | the drop | body slip | gas asked / got |
|---|---|---|---|
| 6388 | 262.5 km/h (row 6368) → 208.4 (row 6388) | 31° → 62° | 0.83-1.00 / 0.28-0.36 |
| 6671 | 308.3 km/h (row 6621) → 209.5 (row 6671), 99 km/h in 50 rows | 22° → 63° | 0.20-1.00 / 0.11-0.56 |
| 8620 | 274.6 km/h (row 8610) → 201.1 (row 8650) | 12° → 50° | 0.85-1.00 from row 8620 / 0.29-0.60 |

- Before 8620's braking, at rows 8490-8540, the car already slides at 34-57° with the gas asked at 0.81-1.00. Its speed falls from
  356.9 to 316.0 km/h with no brake.
- So the speed the car loses under the target at these minima is lost **sliding, not braking**. Its brake got is under 0.12 on every
  row read.

### 35.3 The exits' cost of a lower minimum

- Measured by a forward pass at the car's all-frame full-gas acceleration, from the car's minimum and from the target's, capped by the
  target until the two meet. It is **3.25 and 3.23 s per lap** (`apex21_git.out`).
- The three above cost **0.66, 0.59 and 0.52 s**.
- This is a second view of ranks 1-2, not an addition to the table.

### 35.4 The gas the car gets

- car21 asks its gas as 201 and hands it to AC each step (`ownControls`: `ac.overrideGasInput(gas)`). The record's gas is AC's
  `car.gas`.
- On the timed laps the gas got **follows the ask at about 0.8 per second**:
  - rising toward an ask of 0.95+ from under 0.9: a median of 0.81/s over 16,296 frames (10th-90th percentile 0.25-0.94);
  - falling toward an ask of 0.05 or less: −0.86/s over 10,780 frames (−0.44 to −1.19).
- So after a lift the car takes about a second to have its gas back. Inside the slides, 2.42 s of the 6.6 s is on frames whose gas got
  is under 0.9.
- Where that rate comes from is **not read**: AC's override, the car's own control scripts, or the drivetrain.
- inferred: it is a candidate for both starting slides and prolonging them, and is untested as either.

### 35.5 What this read is, and its limits

- **The target:** car21's own `buildTarget` at 0.70, read by B's bench with a dump step appended (`dump21_tail.lua`).
  - Its own time is 90.654 s in the dump, and the same recomputed by the reader. That equals B §7.1's 90.65.
  - The per-row dump stays in scratch, because its ceilings are built from his tyre data. No target value of a single row is printed
    here or in the evidence: `apex21_git.out` and `dip21_git.out` drop those columns, and only section means are shown.
- **The split:** per row, T is the time the car spends with 205 = r, D is the distance it covers there (km/h × dt), and τ = 1 m / t.
  - The loss T − τ is split exactly into three parts: the path (T − T/D), the target term (1/g − τ, with g the driver's 204 as a
    distance-weighted harmonic mean), and the follow term (T/D − 1/g).
  - The follow term is given frame by frame to the first state that applies: floor, braking, slide, gas held back, then full gas
    (exit or straight), then part gas.
  - Frames whose 204 is 0 or less, or whose mode is not 1, and air rows go to "flights and held modes".
- **Limits:**
  - The 15° slide line and the 30-km/h-in-150-rows exit test are my choices. The slide figure moves with the line, and the order of
    states decides which cause a sliding exit is booked under.
  - The acceleration bands are medians, and the clean set is small at 240-260 km/h (77 and 255 frames).
  - The out-lap (lap 1) is not read.
- **B §7.1's view, "His 'slow' is mostly the 10 s between the car and its own target"**, holds. The 10 s is 10.35 s, and it is mostly
  the car sliding.

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`):
- `pace21.js` → `pace21.out`, `sec21.out` (the split, and the section table above).
- `accel21.js` → `accel21.out`, `accel21_clean.out` (`CLEAN=1`).
- `apex21.js` → `apex21_git.out`.
- `dip21.js` → `dip21_git.out` (rows 8620, 6388 and 6671; A=250 B=80 STEP=10).
- `gasrate21.js` → `gasrate21.out`.
- `dump21_tail.lua`.

They print rows, seconds, speeds, accelerations, angles, counts and the record's own column values. They print no position, no length,
no item of his, and no per-row target.

## 36. The plant check (step 0b): the car23 family against his replays, and car21 on his own corners (the chair's 00:18:03Z; research/realtyre_synthesis_2026-12-07.md; librarian "18:17"; TIER check it; no AC run)

**The lead:**
- **The car23 family's plant is far from his:**
  - At the same speed (250-350 km/h) and the same turn rate of the course, its body angle is **2-11× smaller**.
  - It yaws **1.2-1.5× his** per unit column in grip, and car23 yaws **2.7×** his while sliding.
  - It holds no slide on the road: from car23b on, there is **0 s** of ground frames at a body angle of 20° or more. Every slide past
    20° is in a departure.
  - So its angle growth by pedal state is **unread on the road**, except car23's 9.7 s.
- **car21, the model the synthesis's fallback would balance, is near his plant in body angle per turn rate** (31° against his 33° at
  40-60°/s). On his four corners, aligned to TH rows, it differs from him in **how it drives the angle, not how much angle the car
  carries**:
  - it never brakes, downshifts or lifts into a slide;
  - it never uses full lock or countersteer;
  - it holds 6th gear;
  - it runs 41-65 km/h slower than he does there.
- **By section:** the car23 family has frames only in C's sections 1-2 (rows under about 410). His series covers his four corners
  only, so they share no section, and the car23 family is compared state for state. car21 is compared at his corners' own rows (36.4).

### 36.1 Body angle against turn rate (R1; ground frames, 250-350 km/h; median |β| per band of |course rate|)

| | 20-40°/s | 40-60°/s | 60-90°/s | seconds at 40-60 |
|---|---|---|---|---|
| **his six laps** (four corners) | **23.6°** | **33.2°** | **37.6°** | 20.5 |
| car21 | 21.8° | 31.0° | 26.3° | 22.1 |
| car23 | 8.4° | 68.4° (its spins) | – | 3.7 |
| car23b | 9.0° | 15.2° | 16.1° | 10.9 |
| car23c | 5.5° | – | – | 0 |
| car23d-000 / -010 / -020 | 5.6 / 6.0 / 11.3° | 11.1 / 12.0 / 17.6° | 11.5 / 12.7 / 18.2° | 14.0 / 11.4 / 3.3 |
| car23e-055 / -070 / -085 | 7.0 / 4.8 / 5.2° | 7.3 / 8.5 / 9.7° | 3.5 / 3.9 / 10.2° | 10.2 / 13.2 / 14.1 |
| car23f-a | 3.2° | 2.9° | – | 5.6 |
| car23f-b | (0.0 s) | – | – | 0 |

- At 0-10°/s, a straight, his body angle is 1.4°, car21's 5.6°, and the car23 family's 0.1-1.7°.
- So at a given turn rate the car23 family turns with the body nearly on its path (a grip car). He turns with the body 23-38° across it.
- This matches the synthesis's "body angle per turn rate ~6x smaller" in direction, and puts it at 2-11× by car, at matched speed.

### 36.2 Yaw per column (R2; |column| ≥ 0.1; 250-350 km/h; deg/s per unit column)

| | grip (|β| < 15°) | slide (|β| 20-65°) |
|---|---|---|
| **his** | **239.6** (7.5 s) | **76.5** (40.7 s) |
| car23 | 277.1 (11.1 s), 1.16× | 204.2 (5.0 s), **2.67×** |
| car23b / car23c | 330.6 / 282.8, 1.38× / 1.18× | no frames |
| car23d-000 / -010 / -020 | 334.2 / 346.0 / 314.4, 1.31-1.44× | no frames |
| car23e-055 / -070 / -085 | 357.8 / 352.0 / 343.1, 1.43-1.49× | no frames |
| car23f-a / car23f-b | no frames / 169.9 (0.5 s) | no frames |
| car21 (its own unit, not comparable) | 405.6 | 662.7 |

The units:
- **His column** is his steer column as a fraction of its full lock. The lock is read from the series' own largest |column|, in memory,
  and is not printed.
- **The car23 family's 203** is taken as the same fraction, since B's car23 runs his steering controller (B car23 §1). That is
  assumed, not checked against a wheel.
- **car21's 203** is its own steer command (`updateSteer` with a profile, script_opponent :1202), not a fraction of his lock. So its
  R2 is shown, and no ratio is taken.
- **A common unit was tried and dropped.** That unit was the wheel angle against the body: his `wheelF_deg` against the records' `wa0-3`.
  - The records' `wa0-3` read 0.00-0.02 on every car: CSP does not turn an AI slot's steer joints (librarian 18:12 and the synthesis).
  - His wheel angle carries the part that follows the travel, so yaw per wheel angle changes sign in grip.
- His wheels toward the travel, front / rear (R4, his only): 2.8 / 4.0° at |β| 0-10°, 15.1 / 22.6° at 20-30°, and 32.4 / 38.9° at
  45-65°. This is Fable 7's "all four wheels follow the travel direction".
- In grip, the car23 family's 1.2-1.5× is at or under the bottom of the synthesis's 1.5-2.1× (§28.1, read against his recorder). Against his
  replays at 250-350 km/h, car23 itself is 1.16×.

### 36.3 Angle growth by pedal state (R3; ground, 150+ km/h, |β| 20-65°; median d|β|/dt in deg/s, with seconds)

**His (six laps, four corners; 72.2 s):**

| pedal | full lock in | part in | near zero | counter | all |
|---|---|---|---|---|---|
| brake/downshift | +22 (3.9 s) | +91 (1.7 s) | – | – | **+37 (5.6 s)** |
| lift | +20 (7.9 s) | +70 (4.7 s) | – | – | **+33 (12.7 s)** |
| part gas | +27 (1.6 s) | +47 (0.9 s) | – | – | +27 (2.6 s) |
| full gas | −5 (20.4 s) | −17 (21.2 s) | −38 (5.0 s) | −69 (4.7 s) | **−17 (51.3 s)** |

**car21 (whole record; 135.0 s):**

| pedal | full lock in | part in | near zero | counter | all |
|---|---|---|---|---|---|
| brake/downshift | – | +62 (0.3 s) | −24 (0.5 s) | – | −22 (0.8 s) |
| lift | – | +61 (1.8 s) | −23 (1.2 s) | – | +54 (3.0 s) |
| part gas | – | +32 (23.5 s) | −13 (12.2 s) | – | **+21 (35.7 s)** |
| full gas | – | **+16 (38.3 s)** | −19 (57.2 s) | – | −5 (95.5 s) |

- **His angle is built off the power and bled on it:**
  - It grows at brake/downshift (+37°/s) and on a lift (+33).
  - At full gas it bleeds (−17), more the less column he holds: −5 at full lock in, −17 part in, −38 near zero, −69 counter.
  - Read against Fable 7's table for the same six laps, the sign agrees in all seven of its cells. Mine are smaller in the full-lock
    cells (brake + full lock +22 against its +73), because the cuts differ: ground, 150+ km/h, medians over ±0.05 s, and a downshift
    counted with the brake.
- **car21 never builds the angle his way.** Of its slide time:
  - brake/downshift is 0.6%, against his 7.8%;
  - lift is 2.2%, against 17.6%;
  - part gas is **26.4%**, against 3.6%;
  - it is never at full lock or countersteering, where he spends 53% of his slide time (38.6 of 72.2 s).
  - Its median gear in a slide is 6; his is 3.
- **At full gas with the column part in, car21's angle grows (+16°/s, 38.3 s), where his bleeds (−17°/s).** With the column near zero,
  car21's bleeds at half his rate (−19 against −38).
  - inferred: car21's plant holds or grows the angle under power where his car sheds it. That is one candidate for §35's 60 s of
    sliding per lap.
- **The car23 family:**
  - car23 has 9.7 s on the road at 20° or more, during its spins: part gas **+88°/s** (4.6 s), a lift +103 (0.4 s), full gas countersteer
    −262 (0.4 s).
  - car23b to car23f-b have 0 s. Their angle growth on the road is unread. B §15 and §34 read their slides as departures.

### 36.4 By section: car21 on his four corners (his lap A's metres aligned to TH rows by `align.js`)

**The alignment** correlates his lap A's course rate by metre with car21's median course rate by row, and finds:

| his corner | row | correlation |
|---|---|---|
| Bus Stop | sA − 10 | 0.96 |
| Chicane | sA − 25 | 0.96 |
| Cup | sA − 69 | 0.88 |
| Cup exit | sA − 63 | 0.89 |

So his corners are rows 1921-2409, 3446-3924, 7182-7619 and 7628-7816 (C's sections 3-5, 8-9, 18-19 and 19-20).

| corner | median km/h, his / car21 | R1 at 20-40 / 40-60 / 60-90°/s, his | car21 | slide time by pedal (brake, lift, part, full), his | car21 | growth at full gas, his / car21 |
|---|---|---|---|---|---|---|
| Bus Stop | 321 / 280 | 22.9 / 33.8 / 36.8° | **47.1** / 39.9 / 37.5° | 1.0, 4.0, 1.3, 15.2 s; gear 2 | 0.1, 0.5, **6.0**, 8.4 s; gear 6 | −20 / −16 |
| Chicane | 319 / 259 | 20.1 / 31.0 / 39.7° | 19.6 / 26.1 / 37.8° | 0.8, 3.8, 0.6, 16.4 s; gear 2 | 0.0, 0.0, 2.7, 12.5 s; gear 6 | −33 / −13 |
| Cup | 392 / 327 | 16.7 / 27.9 / 31.5° | 11.1 / 16.1 (0.3 s) / 25.9° | 3.8, 4.4, 0.6, 12.9 s; gear 3 | 0.0, 0.0, 4.5, 7.6 s; gear 6 | −3 / −1 |
| Cup exit | 318 / 267 | 22.4 / 32.5 / 40.7° | **45.2 / 46.0** / 40.0° | 0.0, 0.5, 0.1, 6.8 s; gear 2 | 0.0, 0.5, 1.4, 2.9 s; gear 6 | −25 / **−40** |

Read per corner:
- **Bus Stop:** car21 carries twice his angle at 20-40°/s, and spends 6.0 s at part gas where he spends 1.3 s. His brake/downshift
  builds at +95°/s for 1.0 s; car21 has 0.1 s there.
- **Chicane:** the angle per turn rate is close (within 5°). His lift builds at +88°/s for 3.8 s; car21 never lifts or brakes in a slide
  there. His full gas part in bleeds at −48; car21's holds at +3.
- **Cup:** car21 carries less angle than he does (25.9 against 31.5° at 60-90°/s) and is 65 km/h slower. His 3.8 s of brake/downshift
  and 4.4 s of lift are 0 s on car21.
- **Cup exit:** car21 carries more angle (45-46 against 22-33°) and bleeds it faster at full gas (−40, near zero −98). His only
  countersteer, 1.7 s at full gas at −53°/s, has no counterpart: car21 never countersteers.
- On every corner car21 is 41-65 km/h slower than he is, in 6th gear against his 2nd or 3rd.

### 36.5 What this read is, and its limits

**His data:** Fable 7's per-corner series (six laps A-F, four corners, 3,479 rows at 15 or 30 ms). It is read in place, off git; no
row of it is copied.
- β, yaw and course rates are his series' own columns. Ground means wheels_unloaded = 0, and gear is his.
- His lap A is the reference (1:28.534). The other five run 1-31 m off its path (Fable 7), so their sA is lap A's by nearest point.

**The AI:** E's records (car 1, mode 1).
- β = vdir − hdg, and the rates come from hdg and vdir over ±0.05 s.
- Ground is three or more tyres loaded and `ground` over −0.5. On the road `ground` reads −0.001, so a test of ≥ 0 dropped 96% of frames
  and was corrected before any reading.
- The pedal is 201/202: the hub forces take the asked gas and brake, not AC's car.gas.
- Runs break at a put-back, a mode change or a gap. A first, speed-blind 5 m put-back test was corrected before any reading.

**The classes:**
- Pedal, first that applies:
  - brake/downshift: brake over 0.1, or a lower gear within 0.3 s at gas under 0.95;
  - full gas: 0.95+;
  - lift: under 0.1;
  - part gas: anything else.
- Column: full lock at |col| ≥ 0.9, part at 0.1-0.9, near zero under 0.1. "In" means the column's yaw sign agrees with the course
  rate's direction. The sign is taken per dataset from grip frames, and reads − on all 13.

**Limits:**
- His series covers his four corners only, so his straights and the car23 family's rows (sections 1-2) are not in it. A full-lap
  export of his lap A (Fable 7's `acreplay.js` on its source) would let the car23 family be read on the same rows. The source replays
  are in the librarian's scratchpad copy, not in my folders.
- car21's whole record includes its out-lap.
- Seconds under 0.15 are shown in brackets, with no median.

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`):
- `plant.js` (R1-R4; `his` and `ai` modes; `V0`/`V1` speed window; `ROWS` row windows; `SECTIONS=1`) → `his.out` and
  `his_v250.out`, plus `<car>.out` and `<car>_v250.out` for car21 and the eleven car23-family records.
- `car21_corners.out` (his four corners' rows).
- `align.js` → `align.out`.

They print speeds, angles, rates, seconds, gears, counts and row numbers. They print no position, no length, no lock or other value of
his car's files, and no row of his series.

## 37. car21 against his lap A, section by section: where it loses, tied to §35's causes (the chair's 01:10:55Z; librarian "19:1x"; P §35; TIER check it; no AC run)

stopped at: the car21t start read (the chair's 01:08:59Z), dropped on this order with nothing committed and no AC run open. What it had
read, for the record only: at row 31 the technique takes over in phase R with his brake 1.00 and gas 0.00. Row 31 is the start of his
braking at the lap line (rows 3-240). The car is braked from 60 km/h to 1 km/h by row 41 and held there, with 0 N of drive. m_g was not the cause.

**The lead:** car21's two timed laps (101.015 and 100.991 s, E's p1 record) are **12.467 s over his lap A** (88.534 s), read row by row.
The loss is in every section, 0.08-2.22 s. Five sections hold about half of it (6.17 s): **2, 17, 5, 22 and 16**, at 2.22, 1.27, 1.00, 0.95 and 0.73 s.
Booked by cause, frame by frame (the parts sum to the 12.467 s exactly):

| rank | cause, car21's frame against his row | s per lap |
|---|---|---|
| 1 | **sliding where he slides, both on full gas**: the same input, and car21 is slower | **3.46** |
| 2 | **same inputs, no slide**: mostly speed carried in from a lower minimum (§35's exits) | **3.11** |
| 3 | **part gas in his slides**: he is at 0.9+, car21's gas got is under 0.9 (§35.4's lag) | **2.43** |
| 4 | slides he does not take: car21 at 15° or more, him under | 1.23 |
| 5 | sliding where he slides, he is off gas | 0.71 |
| 6 | air or held | 0.65 |
| 7 | part gas on grip | 0.45 |
| 8 | **no brake where he brakes** | 0.22 |
| 9 | **early braking or lift**: car21 brakes or lifts where he is on full gas | 0.20 |

- **Gears are not a cause in car21's plant.** car21 runs in 6th on every frame, and he is off 6th on 99% of his rows. But car21's drive is
  `5000 × gas` N in any gear (B §9.1), so its gear changes no force. The gears are a lever only on a geared drive, which is car21t's build
  and not this car.
- **car21 slides 59.3 s of the lap against his 47.3 s.** Its slide angle on his sliding rows is close to his in most sections (below),
  so the angle is not where the time goes. What car21 lacks is the speed his slides keep.
- **Braking: the row-level booking undercounts it** (ranks 8-9). That booking charges each frame for the time lost on its own row. A brake
  car21 does not make shows up as a faster entry and a deeper slide later, which is booked under the slide. The braking is read
  directly from the rows instead:
  - **No brake into his corners.** He brakes and car21 does not, in sections 3 (98 rows against 0), 4 (36 against 0) and 22 (80 against 0).
    It also happens at **the Bus Stop**: 74 rows from row 1921 against 20 rows from row 2236, and car21 never lifts below 0.05 there.
    In 19 it is 99 rows against 36.
  - **Early braking.** Section 1 (car21 from row 9538, about 100 rows before his braking at the line), section 10 (110 rows from row 4147,
    against his 18 from row 4240) and section 20 (39 against 12, from row 8061 against his 8088).

### 37.1 By section (C's 22; car21 the mean of laps 2 and 3; s, km/h, degrees)

| sec (rows) | his A / car21 s | over | mean km/h his / car21 | min km/h his (row) / car21 (row) | exit km/h his / car21 | sliding s his / car21 | median \|β\| on his slide rows, his / car21 | brake rows his / car21 (first row) | the largest causes (s) |
|---|---|---|---|---|---|---|---|---|---|
| 1 (9150-200) | 4.564 / 5.037 | +0.473 | 535.2 / 485.3 | 385.9 (199) / 325.0 (199) | 385.9 / 325.0 | 0.00 / 0.00 | - | 195 (5) / 291 (9538) | same inputs 0.27, part gas on grip 0.10 |
| 2 (200-1650) | 11.273 / 13.494 | **+2.222** | 465.8 / 388.1 | 339.3 (244) / 281.8 (313) | 466.5 / 451.9 | 10.07 / 11.80 | 22.8 / 18.1 | 61 / 27 | slide, both full gas 1.55; same inputs 0.26 |
| 3 (1650-2000) | 3.172 / 3.588 | +0.415 | 403.8 / 352.7 | 321.6 (1999) / 289.0 (1994) | 321.6 / 289.4 | 1.85 / 1.86 | 40.6 / 27.7 | **98 (1675) / 0** | part gas in his slides 0.14; same inputs 0.13 |
| 4 (2000-2200) | 2.535 / 2.618 | +0.083 | 281.3 / 276.1 | 242.6 (2065) / 252.9 (2054) | 321.1 / 294.4 | 1.87 / 2.46 | 37.2 / 48.9 | **36 (2000) / 0** | part gas in his slides 0.09 |
| 5 (2200-2700) | 4.628 / 5.624 | **+0.996** | 393.6 / 320.6 | 321.7 (2200) / 243.4 (2259) | 457.9 / 389.7 | 3.40 / 4.71 | 31.4 / 29.2 | 0 / 20 (2236) | slide, both full gas 0.56; part gas in his slides 0.14 |
| 6 (2700-3100) | 3.765 / 4.221 | +0.456 | 386.6 / 341.9 | 326.4 (2946) / 287.9 (2999) | 408.8 / 352.4 | 2.41 / 2.97 | 27.8 / 27.9 | 95 (2786) / 44 (2850) | slides he does not take 0.11; slide, both full gas 0.10 |
| 7 (3100-3450) | 2.918 / 3.218 | +0.301 | 433.7 / 391.8 | 323.1 (3449) / 291.3 (3449) | 323.1 / 291.3 | 0.46 / 1.39 | 16.9 / 36.0 | 134 (3316) / 118 (3332) | same inputs 0.20 |
| 8 (3450-3700) | 3.510 / 3.740 | +0.230 | 263.5 / 240.6 | 211.6 (3532) / 222.2 (3507) | 325.6 / 260.8 | 3.02 / 2.99 | 34.1 / 35.3 | 42 / 52 | slide, both full gas 0.13 |
| 9 (3700-4050) | 3.563 / 4.137 | +0.574 | 359.1 / 306.0 | 315.8 (3777) / 261.8 (3700) | 431.2 / 394.2 | 2.27 / 3.69 | 30.4 / 30.9 | 0 / 0 | slide, both full gas 0.31; air or held 0.10 |
| 10 (4050-4450) | 3.360 / 3.976 | +0.616 | 432.7 / 364.7 | 360.3 (4292) / 301.3 (4276) | 452.1 / 397.5 | 0.40 / 0.49 | 20.1 / 16.5 | **18 (4240) / 110 (4147)** | early braking 0.15; part gas on grip 0.13 |
| 11 (4450-4750) | 2.370 / 2.739 | +0.369 | 459.6 / 395.5 | 448.9 (4605) / 377.3 (4598) | 467.7 / 416.7 | 1.68 / 2.20 | 25.4 / 24.2 | 0 / 0 | slide, both full gas 0.23 |
| 12 (4750-4980) | 2.190 / 2.403 | +0.213 | 376.7 / 344.7 | 281.6 (4979) / 284.3 (4979) | 281.6 / 284.3 | 1.11 / 1.33 | 28.3 / 30.8 | 128 (4767) / 67 (4790) | part gas in his slides 0.12 |
| 13 (4980-5200) | 2.655 / 2.993 | +0.338 | 298.6 / 265.0 | 244.8 (5018) / 204.4 (5032) | 404.7 / 365.1 | 1.24 / 1.76 | **52.7 / 36.5** | 7 / 44 | part gas in his slides 0.16 |
| 14 (5200-5502) | 2.430 / 2.550 | +0.120 | 448.5 / 427.6 | 398.3 (5218) / 366.1 (5200) | 468.8 / 454.0 | 0.00 / 0.00 | - | 0 / 0 | air or held 0.06 |
| 15 (5502-5700) | 1.530 / 1.644 | +0.114 | 465.1 / 433.3 | 392.3 (5699) / 361.5 (5699) | 392.3 / 361.5 | 0.00 / 0.00 | - | 100 (5600) / 92 (5608) | same inputs 0.08 |
| 16 (5700-6250) | 5.895 / 6.627 | **+0.732** | 337.3 / 300.6 | 267.5 (6140) / 239.7 (6160) | 327.8 / 294.1 | 3.27 / 3.66 | **48.0 / 35.8** | 102 / 153 | part gas in his slides 0.32; same inputs 0.24 |
| 17 (6250-6800) | 5.775 / 7.041 | **+1.266** | 346.6 / 282.4 | 287.0 (6387) / **200.3 (6393)** | 398.6 / 336.3 | 2.39 / 3.59 | **44.6 / 30.1** | 93 (6291) / 80 (6317) | part gas in his slides 0.50; same inputs 0.44 |
| 18 (6800-7230) | 3.578 / 3.944 | +0.367 | 433.7 / 394.8 | 381.2 (6931) / 337.1 (6927) | 486.3 / 422.3 | 1.29 / 1.53 | 31.7 / 26.3 | 36 / 51 | same inputs 0.17 |
| 19 (7230-7700) | 4.957 / 5.545 | +0.588 | 349.2 / 305.7 | 258.9 (7599) / 246.9 (7594) | 276.9 / 254.8 | 4.27 / 5.04 | 28.9 / 25.6 | **99 / 36** | slide, he is off gas 0.22; slide, both full gas 0.21 |
| 20 (7700-8100) | 3.635 / 4.058 | +0.423 | 396.5 / 355.3 | 277.2 (7700) / 246.4 (7715) | 500.0 / 399.9 | 0.81 / 1.07 | 42.2 / 47.1 | 12 (8088) / 39 (8061) | same inputs 0.15; part gas in his slides 0.14 |
| 21 (8100-8400) | 2.957 / 3.578 | +0.621 | 370.0 / 302.5 | 312.7 (8235) / 254.8 (8226) | 396.7 / 335.6 | 1.70 / 2.48 | 27.3 / 33.3 | 106 / 94 | same inputs 0.18; slide, both full gas 0.12 |
| 22 (8400-9150) | 7.275 / 8.225 | **+0.950** | 374.0 / 331.1 | 281.1 (8602) / **200.1 (8649)** | 461.4 / 437.9 | 3.77 / 4.33 | 29.2 / 29.6 | **80 (8410) / 0** | same inputs 0.33; part gas in his slides 0.29 |

- **Speed:** car21 is under his mean speed in every section, by 5-78 km/h. Its minimum is under his in 19 of 22 sections (over in 4, 8 and 12). In 17 and 22
  car21's minimum is about 81-87 km/h under his. These are §35.2's slow points 6388 and 8620, now read against him and not against the target.
- **Slide angle:** on his sliding rows, car21's median |β| is within 5° of his in 11 of the 19 sections where he slides. It is **12-16°
  shallower** in 3, 13, 16 and 17, the sections where he slides deepest (40-53°), and 5° shallower in 18. It is **deeper**, by 6-19°, in 4, 7 and 21.

### 37.2 His corners

| corner (rows) | his A / car21 s | over | min km/h his (row) / car21 (row) | exit km/h his / car21 | sliding s his / car21 | median \|β\| his / car21 | brake rows his / car21 (first) | the largest causes (s) |
|---|---|---|---|---|---|---|---|---|
| **Bus Stop** (1921-2409) | 5.565 / 6.243 | **+0.678** | 242.6 (2065) / 243.4 (2259) | **410.9 / 321.0** | 4.42 / 5.48 | 34.3 / 38.7 | **74 (1921) / 20 (2236)** | slide, both full gas 0.31; part gas in his slides 0.27 |
| Chicane (3446-3924) | 5.985 / 6.645 | +0.660 | 211.6 (3532) / 222.2 (3507) | 394.8 / 317.8 | 5.04 / 5.45 | 32.3 / 33.9 | 46 / 56 | slide, both full gas 0.43; part gas on grip 0.13 |
| Cup (7182-7619) | 4.237 / 4.834 | +0.596 | 258.9 (7599) / 246.9 (7594) | 275.2 / 251.8 | 3.88 / 4.23 | 29.0 / 25.3 | 117 / 70 | slide, both full gas 0.21; slide, he is off gas 0.21 |
| Cup exit (7628-7816) | 2.272 / 2.511 | +0.238 | 272.2 (7680) / 246.4 (7715) | 362.8 / 326.0 | 1.08 / 1.76 | 42.2 / 44.6 | 0 / 0 | part gas in his slides 0.16 |
| the opening run (1-2350) | 20.070 / 23.456 | **+3.386** | | 365.8 / 284.5 | 15.22 / 17.84 | 24.3 / 18.7 | 390 / 246 | slide, both full gas 1.75; same inputs 0.66; part gas in his slides 0.50 |

- **The Bus Stop**, which the run opens through:
  - He brakes in from row 1921 and is at his minimum by row 2065.
  - car21 brakes 315 rows later, for 20 rows, and reaches the same minimum (243 km/h) 194 rows later, at row 2259.
  - It leaves **90 km/h slower** (321 against 411), and that is what section 5 then pays: +1.00 s, with car21's minimum 78 km/h under his.
  - So the Bus Stop's loss is not its minimum. It is **where the minimum falls**: car21 takes the corner late, with no brake, and does not exit.
- **The Chicane** has the same exit: 318 against 395 km/h. There car21's braking matches his (46 against 56 rows, both from row 3446).
  Its loss there is the slide on full gas, 0.43 s.

### 37.3 Ranked: where car21 loses, and the §35 cause each loss ties to

1. **Section 2 (+2.22 s): the slide on full gas, 1.55 s.**
   - He and car21 both slide there, both at full gas. He slides 10.1 s and car21 11.8 s, and car21's angle is shallower (18° against 23°).
   - car21 is still 78 km/h slower on average. This is the plant, not an input: the same input in the same slide gives less speed.
   - **§35's "the car sliding"** (35.1: 1.53 s in section 2 against car21's own target).
2. **Section 17 (+1.27 s): part gas in his slides, 0.50 s, and same inputs, 0.44 s.**
   - car21's minimum is 200 km/h against his 287.
   - **§35.4's gas lag**: the gas got follows the ask at about 0.8 per second. The deeper minimum is then carried as §35's exits.
3. **Section 5 (+1.00 s): the Bus Stop's exit**, then the slide on full gas, 0.56 s. **No brake into the corner** (37.2).
4. **Section 22 (+0.95 s): same inputs, 0.33 s, and part gas in his slides, 0.29 s.**
   - **No brake: he brakes 80 rows from row 8410, car21 none.** car21's minimum is 200 km/h at row 8649, against his 281.
   - It is §35.2's slow point 8620, where the car "loses speed sliding, not braking".
5. **Section 16 (+0.73 s): part gas in his slides, 0.32 s**, with car21's angle 12° shallower than his 48°. The §35.4 gas lag again.
6. **Sections 21, 10, 19, 9 and 1 (+0.47-0.62 s each):**
   - **10 and 1 are early braking.** In 10, 110 rows from row 4147 against his 18 from 4240. In 1, from row 9538, about 100 rows before him.
   - **19 is no brake.** 99 rows against 36, with car21 sliding where he lifts.
   - 21 and 9 are the slide and speed carried.
7. The other 12 sections are 0.46 s or under each. Sections 14 and 15, the jump and its run-out, lose 0.12 and 0.11 s.

**Inferred, for car21b:**
- The order of levers by booked time is:
  - car21's speed in a slide at the same input (3.5 s);
  - the speed it carries (3.1 s; where that speed was lost is not split here);
  - the gas lag in slides (2.4 s);
  - the slides he does not take (1.2 s);
  - brakes into the Bus Stop and sections 3, 4, 19 and 22, which pay out as exits;
  - early braking in 1, 10 and 20.
- **Gears are a lever only if the drive is geared.**
- The slide-speed term is the plant. car21's grip in a slide is the `-slip × 300 × clamp(g_y,1,4)` law (B §9.1). That makes it the one item
  on this list that no change of input reaches.

### 37.4 What this read is, and its limits

- **His lap A** is from his replay mapped to TH's rows (`ref.js`, §36). It covers 9616 of 9629 rows, median 1.13 m off. A row's time is
  to his next mapped row, and the lap closes on his 88.534 s.
- **car21** is E's p1 record, timed laps 2 and 3 (from the record's lap events), on the mode-1 frames with 205 on the row.
- **The booking.**
  - A row's loss (car21's time minus his) is shared over car21's frames on the row in proportion to their time.
  - Each frame's share goes to the first state that holds:
    1. air or held;
    2. car21 slides (15°) and he does not;
    3. both slide, he is at 0.9+ gas and car21's gas got is under 0.9;
    4. both slide, by his gas;
    5. he brakes (0.05+) and car21 does not;
    6. car21 brakes or lifts (under 0.05) where he is at full gas;
    7. car21's gas is under 0.9 where his is 0.9+;
    8. the rest.
  - The order decides which cause a frame with two is booked under. The 15° line is the same as §35's.
- **Brake and lift rows** count the rows where car21's frames reach brake 0.05+ (any frame), or where its median gas is under 0.05.
  "First" is the first such row in the window.
- **Not read:**
  - what starts each slide;
  - his laps B-F (lap B is not read here, and laps C-F map at only 28-34% within 5 m; §36);
  - car21's out-lap.
- **The sign:** |β| is compared, never the signed β. car21's β (vdir − hdg) is reversed against his (§36).

Evidence (`p-d706-scorecard-P_2026-12-07_evidence/`): `sec37.js` → `sec37.out`. It prints rows, seconds, km/h, degrees and counts.
It prints no position and no value of his car. His per-row lap stays in scratch.

### 37.5 §36 corrected

§36's "car21 31° against his 33°" is **circular**. car21's body angle is commanded by its drift PID, holding `0.64 s × the line's turn
rate`, which is his own fitted law (B §9.1). The agreement is the setpoint law matching its own fit, not car21's physics.
- On car21's record, the measured |β| / |course rate| at 20°/s or more is **0.439 s**, against the 0.64 s setpoint gain (`outcomes.js`, not
  committed; the figure only).
- So §36's "plant near his" stands withdrawn, as the librarian's 18:57 entry says.
- This read compares the angle only as a description, in 37.1. It is not evidence for the plant.

NEXT: librarian call_librarian with handback/p-d706-scorecard-P_2026-12-07.md when the per-section scorecard is read; B builds car21b from it

## 38. car21b's run: each arm against lap A and his ideal lap, O's falsifier, and every frame against his envelope (the chair's 01:46:24Z; B §10.4; O §69; P envelope 360049392; TIER prove it for the envelope reading, check it for the bars; no AC run by me)

stopped at: nothing open when the order came. The envelope was pushed (360049392) and rung, and no merge, commit, push or AC run was
open. The order was new work.

The source is E's car21b run, read from its record, because E's filing was not on origin when I scored:
- the record: `e-d706\p1\car21b\rec`, 189 files, digest list sha256 bf2a577e7b5321b7;
- the CSP log: `e-d706\p1\car21b-csp.log`, sha256 fbdc2ebd05efc96a;
- the launcher's own exit lines: "trackhash compare … BYTE-EQUAL", no acs.exe after, exit 0.

The arm table is the car's `data\t180_arms.txt` in `e-d706\car21b2` (sha256 c0e43229ef0299f3). His lap A is `ref_rows.tsv` (sha256
92f364c0ce82849d, scratch). Evidence is in this hand-back's evidence folder; every output is listed in 38.7.

### 38.1 The lead: each arm's laps against lap A (88.534 s) and his ideal (87.861 s)

| arm | edits on (B §10.3) | its timed laps, s | mean s | over lap A | over the ideal |
|---|---|---|---|---|---|
| `all` | a, b, c, d | 5: 102.537, 9: 102.530 | **102.534** | +13.999 | +14.672 |
| `ped` | a, b | 2: 102.162, 6: 102.077 | **102.120** | +13.585 | +14.258 |
| `drv` | c, d | 3: 102.942, 7: 103.143 | **103.043** | +14.508 | +15.181 |
| `c21` | none (the control) | 4: 102.258, 8: 102.158 | **102.208** | +13.674 | +14.347 |

- Lap 1, the standing start on arm `all`, took 109.766 s and is not timed.
- **No arm reaches the first target.** The best arm, `ped`, is 13.585 s over lap A.
- **`all` is 0.326 s slower than its own control `c21`.** `drv` is 0.835 s slower than `c21`, and `ped` is 0.088 s faster.
- **The control is itself 1.205 s slower than car21's p1 record** (102.208 against §37's 101.003), on the same car with every edit off.
  So comparing this session with p1 carries about 1.2 s of drift. Within this session the arms compare cleanly against `c21`.

### 38.2 Split and departures: O's §69 falsifier holds on all nine laps

- O's armsplit (driver a1bed40, `armsplit.js`, run as a module) gives **10 passes**. The log gives **0 tows and 0 put-backs**.
- Each of laps 1-9 lies inside exactly one pass, in the order all, ped, drv, c21, all, ped, drv, c21, all, which is the rotation O
  §68 inferred.
- **The falsifier holds on every lap.** Each lap's end has exactly one `(car21b): pass end, arm X` line within 0.5 s, and it names
  armsplit's label for that lap.
  - No pass-end line falls away from a lap end.
  - All nine laps are clean, so **F does not fire**.
- **The pass-end lines' own edit counters:**

| arm | ground steps per pass | a | b | c | d |
|---|---|---|---|---|---|
| `all` | ~32,900-33,400 | ~14,900 | ~5,000-5,400 | ~13,800-14,300 | **0** |
| `ped` | | ~14,800 | ~5,000 | 0 | 0 |
| `drv` | | 0 | 0 | ~14,000 | **0** |
| `c21` | | 0 | 0 | 0 | 0 |

- **Edit (d), the geared drive, never acted on any pass.** Every frame of every arm is in 6th gear (`gearprobe.out`: all 13,671 frames
  in 6th, ped 13,616, drv 13,739, c21 13,627). The car's gear is his on 1.3% of the ground rows on every arm, the same as car21's
  (§37). **So `drv` is edit (c) alone, and `all` is (a) + (b) + (c).**

### 38.3 The sections, per arm against lap A, and the control

Each arm's section times are the mean of its two timed laps, by §37's method (`sec37b.js`, which is §37's `sec37.js` with a lap
filter). The filter reproduces §37 exactly: with no filter, car21's p1 reads 101.003 s, over by 12.467 s.

| section (rows) | his A | all | ped | drv | c21 | all − c21 |
|---|---|---|---|---|---|---|
| 1 (9150-200) | 4.564 | 5.088 | 4.949 | 4.999 | 5.037 | +0.051 |
| 2 (200-1650) | 11.273 | 13.547 | 13.495 | 13.520 | 13.541 | +0.006 |
| 3 (1650-2000) | 3.172 | 4.079 | 4.097 | 3.620 | 3.617 | **+0.462** |
| 4 (2000-2200) | 2.535 | 2.659 | 2.605 | 2.623 | 2.630 | +0.029 |
| 5 (2200-2700) | 4.628 | 5.559 | 5.597 | 5.664 | 5.686 | **−0.127** |
| 6 (2700-3100) | 3.765 | 4.212 | 4.210 | 4.233 | 4.233 | −0.021 |
| 7 (3100-3450) | 2.918 | 3.235 | 3.233 | 3.239 | 3.231 | +0.004 |
| 8 (3450-3700) | 3.510 | 3.770 | 3.763 | 3.773 | 3.769 | +0.001 |
| 9 (3700-4050) | 3.563 | 4.179 | 4.194 | 4.180 | 4.190 | −0.011 |
| 10 (4050-4450) | 3.360 | 3.865 | 3.761 | 3.909 | 3.993 | **−0.128** |
| 11 (4450-4750) | 2.370 | 2.679 | 2.755 | 2.669 | 2.755 | −0.076 |
| 12 (4750-4980) | 2.190 | 2.474 | 2.421 | 2.490 | 2.439 | +0.035 |
| 13 (4980-5200) | 2.655 | 2.972 | 2.995 | 3.010 | 3.028 | −0.056 |
| 14 (5200-5502) | 2.430 | 2.551 | 2.555 | 2.558 | 2.560 | −0.009 |
| 15 (5502-5700) | 1.530 | 1.654 | 1.644 | 1.653 | 1.653 | +0.001 |
| 16 (5700-6250) | 5.895 | 6.593 | 6.593 | 6.662 | 6.660 | −0.067 |
| 17 (6250-6800) | 5.775 | 7.382 | 7.302 | 7.667 | 7.394 | −0.012 |
| 18 (6800-7230) | 3.578 | 4.034 | 4.016 | 4.072 | 4.024 | +0.010 |
| 19 (7230-7700) | 4.957 | 6.043 | 6.006 | 5.559 | 5.563 | **+0.480** |
| 20 (7700-8100) | 3.635 | 3.851 | 3.841 | 4.096 | 4.087 | **−0.236** |
| 21 (8100-8400) | 2.957 | 3.683 | 3.655 | 3.687 | 3.661 | +0.022 |
| 22 (8400-9150) | 7.275 | 8.422 | 8.430 | 9.161 | 8.459 | −0.037 |
| Bus Stop (1921-2409) | 5.565 | 6.469 | 6.439 | 6.265 | 6.287 | +0.182 |
| Cup Corner (7182-7619) | 4.237 | 5.351 | 5.311 | 4.851 | 4.852 | +0.499 |

**What each edit does, read against `c21` in the same session:**

- **The pedals, (a) + (b), on `ped`, cost time in 3 and 19 and gain it in 20, 10 and 5.**
  - Section 3:
    - **his brake point is now met**, with the first brake row at 1674 against his 1675;
    - but the car brakes on 150 rows against his 98 and leaves at 240 km/h against his 322 and c21's 289;
    - it is +0.480 s on `ped` against `c21`.
  - The Cup Corner is +0.459 s on `ped`. The Bus Stop is +0.152 s on `ped` against `c21`.
  - Section 20 gains −0.246 s: it leaves at 463 km/h against c21's 400 and his 500.
  - Section 10 gains −0.232 s and section 5 −0.089 s.
  - The pedal arms' lap books 0.15-0.16 s for "no brake where he brakes", against c21's 0.24. Their "part gas in his slides" is 2.18-2.26
    s, against c21's 2.66.
- **Edit (c) alone, on `drv`, costs 0.835 s,** most of it in 22 (+0.702 against `c21`) and 17 (+0.273). Its sliding time per lap is
  57.4 s, against c21's 59.7.
- **`all` is close to the sum.** `ped`'s −0.088 s plus `drv`'s +0.835 s predicts +0.747 s over `c21`; `all` ran +0.326 s. inferred: so
  (c) costs less with the pedals on than alone, but I have not split where.

**Section 1 carries the previous arm's line speed, and the order says so where it matters.**
- Section 1 is rows 9150-9629 at the end of the arm's own lap plus rows 1-200 at its start. Those start rows run from the line speed
  the previous lap's arm left: `all`'s laps 5 and 9 follow `c21`; `ped`'s laps 2 and 6 follow `all`; `drv`'s follow `ped`; and
  `c21`'s follow `drv`.
- The pedal arms are also the ones over his acceleration on the run to the line (38.5).
- So section 1's spread, from 4.949 (`ped`) to 5.088 (`all`), is not read as any arm's own. Section 2's opening carries the same
  speed.

### 38.4 B §10.4's bars

| bar | the rule | read | verdict |
|---|---|---|---|
| **B1** | `all` ≤ 9.5 s over lap A, and better than `c21` | +13.999 s; 0.326 s slower than `c21` | **fails** |
| **B2 (a)** | "part gas in his slides" ≤ 0.8 s on `all`, `ped` | 2.26, 2.18 (c21 2.66; car21 p1 2.43) | **fails** |
| **B2 (b)**, rows | in 3, 4, 22, the Bus Stop: brake rows ≥ half his, first within 30 rows; in 1, 10, 20: first within 30 | `all`: 3 150/98 first 1673/1675; 4 43/36, 2000/2000; 22 124/80, 8415/8410; Bus Stop 96/74, 1921/1921; 1 first 9628 against his 5 (6 rows across the line); 10 4245/4240; 20 8095/8088. `ped` the same within 10 rows | **holds** |
| **B2 (b)**, exit | the Bus Stop's exit ≥ 380 km/h | `all` 320.7, `ped` 319.9 (his 410.9) | **fails** |
| **B2 (c)** | "slides he does not take" ≤ 0.5 s, and sliding ≤ 52 s a lap, on `all`, `drv` | 0.99 and 56.3 s; 1.17 and 57.4 s | **fails** |
| **B2 (d)** | his gear on ≥ 90% of ground rows; m > 1 on some steps | 1.3% on both; counter d = 0 on every pass | **fails: (d) never acted** |
| **B3** | `all` no section slower than car21's p1 by > 0.10 s | over in 3 (+0.491), 17 (+0.341), 19 (+0.498), 21 (+0.105), 22 (+0.197) | **fails** |
| **F** | a tow or put-back on a timed lap of `all` | 0 and 0 | **does not fire** |

- **B3 carries the session's drift.** `c21` itself is over car21's p1 in 17 (+0.353) and 22 (+0.234). Against `c21` in this session,
  `all` is over by more than 0.10 s only in 3 (+0.462) and 19 (+0.480), with the Cup Corner inside 19.
- **B §10.5's unwelcome outcomes, in their own words:**
  1. "`all` is within 1 s of `c21`": **true**. It is 0.326 s slower.
  2. "`ped` is slower than `c21` in 3, 4, 22 or the Bus Stop": **true in 3** (+0.480) **and the Bus Stop** (+0.152). It is not slower
     in 4 (−0.025) or 22 (−0.029).
  3. "Edit (a) has nothing to act on": **not as worded.** (a) acted on about 14,900 of about 33,000 ground steps per pass. It moved
     "part gas in his slides" from 2.66 to 2.18 s.
- **B §10.6's predictions:** B1 holds (30%): no. The Bus Stop exit ≥ 380 (25%): no. (c)'s ≤ 0.5 s (50%): no. F fires (25%): no.

### 38.5 Every frame against his envelope (prove it)

**check(), as the order asks, judges nothing here: every frame of every arm is `unseen`.** The envelope is keyed by gearing, and
car21b matches none of his classes.
- Its signature over the timed laps has one gear, 6th, because it never shifted (38.2). A class needs two gears shared.
- Its 6th gear's rpm per km/h also differs from G13's (lap A's gearing) by more than 2%.
- `check()` does what the envelope's rule says: no gearing of his, no verdict.

**The second reading, so the run is judged at all.** Each frame is checked against G13, his TH gearing, gear-free. The bound is the
loosest of his limits over every gear he has in that 50 km/h band (`anyGearBound`, `checkAnyGear` in `score21b.js`). A frame out of it
is out in whatever gear it ran.

**The ruler: the plan heading, on both drivers.**
- car21b's record carries no body-frame course rate, only the plan heading of its velocity and its positions.
- On TH the plan reading is not his envelope's. Read by plan heading against the committed envelope, his own lap A is out on course or
  lateral g on 1,266 of 5,902 frames, 594 of them in section 2. Read by the body-frame rate, it is out on 0. The plan rate there is
  1.78× the body-frame rate, and 2.89× in section 10 (`hisplan_out.out`): TH is banked or steep there.
- So course and lateral g are judged against an envelope built from his replays the same way, by the plan heading: `envelope-run.js`
  with `PLAN=1`, tables in scratch (`p-d706\envelope\out-plan\`, cells sha256 909138743d2cd9dc). Its acceleration, braking and slide
  limits are the same as the committed envelope's; the slide table's sha256 is the same, a3525fbca36302df.
- **On that ruler, his own lap A is out on 26 of 5,902 frames (0.44%)**, all course or lateral g, 17 in section 2 and 9 in section 10
  (`hisplan_out-plan.out`).

**Clean timed laps, frames at his replays' 0.015 s:**

| arm | frames | accel out | brake out | slide out | course or latg out | unread | unseen |
|---|---|---|---|---|---|---|---|
| `all` | 13,671 | **402 (2.94%)** | 285 (2.08%) | 59 (0.43%) | 0 | 1,525 (11.2%) | 93 |
| `ped` | 13,616 | **328 (2.41%)** | 304 (2.23%) | 70 (0.51%) | 0 | 1,732 (12.7%) | 103 |
| `drv` | 13,739 | 0 | 118 (0.86%) | 14 (0.10%) | 0 | 1,751 (12.7%) | 268 |
| `c21` | 13,627 | 0 | 105 (0.77%) | 53 (0.39%) | 0 | 1,663 (12.2%) | 186 |

- **accel: the unfair frames.**
  - They occur only on the pedal arms, on full gas (median gas 1.00), at 450-700 km/h, between rows 8047 and 9612 (sections 20-22 and
    1, the run to the line), with no wheel in the air.
  - There car21b gains speed faster than his car does in any gear at that speed. His own limit falls with speed: at 600 km/h it is
    0.54 of the 250 band's (envelope §4). car21b's drive is 5,000 N × gas, held in 6th.
  - inferred: this is what edit (d)'s factor m would have shaped, and it never acted.
  - inferred: `c21` and `drv` do not cross the limit there because they are on part gas there (§37's "part gas on grip").
  - **This is the frame set the envelope cap must stop. It is the fairness finding of the run.**
- **brake: out, but not in car21b's favour.**
  - The frames are at 200-500 km/h with median brake 0.13 on the pedal arms and 0.01 on `drv` and `c21`.
  - The car loses speed faster than his hardest braking at that speed while barely on the brake: it sheds speed in its own slides (§37's
    "sliding where he slides, both on full gas", 3.7-4.2 s a lap).
  - That is outside what his car does, and it makes car21b slower, not faster. Most of it is in sections 1, 3, 10, 17, 19, 21 and 22;
    on `drv` and `c21`, mostly in 17 and 22 (`score21b.out`, by section).
- **slide: 0.1-0.5% of frames**, mostly in section 22, gain speed at a slip angle faster than he did at that speed and angle.
- **Course and lateral g: none**, on any arm, on the ruler his own lap A passes at 0.44%.
- **unread** frames have no kinematics. They lie within 0.3 s of a wheel off the ground (load ≤ 0.001 and full droop), or a jump falls in
  their ±0.1 s window. **unseen** frames are those where his data is thin at that band (or that slip band).

**Proof.**
- `score21b.test.js`: 9 of 9 pass, on made-up passes, lines and cells: the lap's arm, the falsifier, the gear-free bound, the check and
  the resampling.
- `score21b.mutants.js`: 15 of 15 mutants killed, after a baseline that must be green with the same test count.
  - The first run had one survivor (the braking bound taken as the softer limit). It was killed by a new test with two known braking
    limits.
- The envelope module itself is unchanged from 360049392. 33 tests and 47 mutants are not re-counted here.
- **The runner changed since 360049392:**
  - `PLAN=1`, the plan-heading build;
  - a corrected comment on the clock. It said the frame count runs 0.3% slow; that was refuted at 360049392 §6.
  - Its new copy is in that evidence folder.

### 38.6 What car21c needs, from this run (for B)

1. **Edit (d) did not engage.** Its counter is 0 and the gear is 6th on every frame, on `all` and `drv` both. Until it engages, the
   envelope cannot class car21b's gearing, and `check()` judges nothing.
2. **The envelope cap, where it binds now:**
   - acceleration above G13's gear-free bound at 450-700 km/h on full gas, on the run to the line (rows 8047-9612);
   - that is 2.4-2.9% of the pedal arms' frames.
   - inferred: the cap costs little time on this run, since `ped`'s gain in section 20 (−0.246 s) is exit speed at 463 km/h, under his
     500. But I have not split how much of that gain is over-limit acceleration.
3. **His braking point is met, but the car arrives slower than he does.** In section 3 it brakes on 150 rows against his 98 and leaves
   about 80 km/h under him, which is B's unwelcome outcome 2. inferred: braking to his rows from a lower entry speed overshoots. A brake
   matched to the car's own entry speed, not to his rows, is the next thing to try.

### 38.7 Evidence (in `p-d706-scorecard-P_2026-12-07_evidence/`)

**Scripts:**

| file | sha256 | what it is |
|---|---|---|
| `score21b.js` | 7e5a49626502b96c | the final copy |
| `score21b.test.js` | a155f2729e8493cc | |
| `score21b.mutants.js` | 89099e471d9336f3 | |
| `sec37b.js` | 4e1d33eba7a63153 | |
| `combine.js` | ea75d48db3886790 | |
| `gearprobe.js` | 88c103d9f089c2d6 | |
| `hisplan.js` | 9bec71dc7965d575 | reads his replay in scratch, prints counts only |

`score21b.js` no longer prints car21b's 6th-gear
ratio to G13's, which would give away his gearing; it says "within 2%" or "differs by more than 2%".

**Outputs:**

| file | sha256 |
|---|---|
| `score21b.out` | cbceb5d585f63ef8 |
| `sec_all.out` | 827914a9a09e2945 |
| `sec_ped.out` | 3bf1e39eb11ff996 |
| `sec_drv.out` | c6679e5761d1fbe4 |
| `sec_c21.out` | 7925dd72a6f02c9c |
| `combine.out` | d89d02680b5564ad |
| `gearprobe.out` | ae4e2ca32b10d0f2 |
| `passend.out` | d343ab0f98a44d8f |
| `hisplan_out.out` | aad047972e727bef |
| `hisplan_out-plan.out` | 32666d571bb84cc4 |

**Run lines:**
- `node score21b.js <rec> <t180_arms.txt> <csp log> <armsplit.js> <envelope dir> <envelope out-plan dir>`;
- `LAPS=5,9 node sec37b.js ref_rows.tsv <rec>` (and 2,6; 3,7; 4,8);
- `node combine.js`; `node gearprobe.js <rec> <out-plan>`;
- `node hisplan.js <analyze.js> <TH profile> <lap A replay> <out | out-plan>`.

None of these prints a position, a name or a value of his car.

SOURCES: the chair's 01:46:24Z; B `p-d706-car21-B` §10.3-§10.7, §10.9; O `p-d706-readcar0-O` §64, §68-§69; P envelope 360049392; E's
record and CSP log above
NEXT: librarian reads §38 of the P D706 scorecard when this ring lands; B builds car21c after

## 39. car21c's run, ended by him: where the car slides and he does not, by section, ranked (the chair's 11:09:00Z; TIER check it; no AC)

stopped at: building the car21c per-arm scorer (score21c.js and sec37c.js, in scratch only, not run on car21c). No merge, commit,
push or AC run was open. This order replaced that work; those scripts stay in scratch and are not filed.

**His word, as the order gives it:** "too much angle in corners it shouldnt". He ended the run. Only `ped` and `c21` lapped.

**The source:**
- E's car21c record (`e-d706\p1\car21c\rec`, 56 files, digest list sha256 c1524e5b78b8ba50) and its CSP log (sha256 b0807cf0b035e874).
- His lap A is `ref_rows.tsv` (sha256 92f364c0ce82849d, scratch).
- E has not filed the run; this is read offline from the record.

**What the run did** (the CSP log, car 1):
- The start logged "gearing from the rule" and "V3 reads his peak angle and fall-off per axle". So O §71's first two clauses hold.
- `v3g` ended in a tow at row 11, `v3` in a tow at row 1105, and `gear` in a put-back by the game at row 492. None of them finished a lap.
- `ped` then ran from the put-back near the line: mode 1 from row 31 at 60 km/h (60.014 s) to the line (163.400 s), 103.386 s.
- `c21` ran a full flying lap, lap 2: 163.400-265.386 s, **101.985 s**.
- The second `v3g` was held at row 521 ("no tow", its road 47 m above the car), and he ended the run.
- The non-V3 arms' `(car21c)` lines carry no V3 count.
- The V3 arms' fragments are not laps and are not read here.

### 39.1 The measure

Per TH row, his lap A's slip angle |β| (velocity against heading) is set against the car's frames on that row: mode 1, on the ground.
- A row of his **without a slide** is one where his |β| is under 10° and he is on the ground. 3,507 of his 9,629 rows qualify.
- On those rows the car **slides** when its |β| ≥ 15° (§37's slide line).
- **How much** is given three ways:
  - the car's seconds sliding there, per lap;
  - the excess, deg·s: the integral of (car |β| − his |β|) over those frames;
  - its worst row: the car's median |β| on it, against his.
- A second reading counts his rows under 15° instead of 10° (4,243 rows). Its extra rows are mostly where he holds 10-15°, so it
  mixes "more angle than his" with "a slide where he has none". It is in the outputs, and section 39.4 says where it differs.
- Rows 5325-5504 are not in mode 1 on either lap (mode 4), so section 14's tail and section 15's head are read on fewer rows.

### 39.2 The ranking: the car's slide where he has none, by section (mean of `ped` and `c21`)

| rank | section | car sliding there, s (ped / c21) | excess deg·s (ped / c21) | mean |β| there, car / his | its worst rows: car / his |β| at the worst; the rows | km/h while sliding |
|---|---|---|---|---|---|---|
| 1 | **13** (4980-5200) | **0.60** (0.60 / 0.59) | 15.4 (15.7 / 15.1) | 15.8° / **1.2°** | 42.7° / 1.7° at 5101; rows 5100-5122, 5142-5167 | 293-295 |
| 2 | **22** (8400-9150) | **0.54** (0.43 / 0.66) | 11.8 (5.5 / 18.2) | 9.1° / 3.6° | c21 60.8° / 7.5° at 8526; rows 9117-9145 (both), 8524-8551 (c21), 8691-8697 and 8880-8885 | 356-374 |
| 3 | **21** (8100-8400) | **0.50** (0.50 / 0.51) | 13.8 (13.7 / 13.8) | 14.8° / 3.0° | 54.3° / 9.9° at 8334; rows 8334-8379 in three runs | 293-294 |
| 4 | **17** (6250-6800) | **0.46** (0.46 / 0.46) | 6.0 | 8.3° / 4.1° | 28.6° / 9.6° at 6738; rows 6433-6445, 6738-6750, 6250-6256 | 259-262 |
| 5 | **9** (3700-4050) | **0.32** (0.32 / 0.31) | 4.1 | 14.6° / 6.2° | 24.3° / 9.8° at 3916; rows 3916-3931 (the Chicane's exit), 4036-4049 | 343-344 |
| 6 | 1 (9150-200) | 0.31 (0 / **0.61**) | 5.9 (0 / 11.8) | 3.9° / 1.0° | c21 25.6° / 0.1° at row 46; rows 21-69, 109-134 | 446 |
| 7 | 2 (200-1650) | 0.23 | 1.4 | 12.0° / 7.8° | 15.7° / 9.1° at 560; rows 550-570 | 330-332 |
| 8 | **19** (7230-7700), the Cup Exit | 0.22 | 5.3 | **26.4° / 5.0°** | 42.2° / 9.6° at 7639; rows 7639-7654 | 266-268 |
| 9 | 5 (2200-2700) | 0.20 | 2.8 | 12.4° / 5.6° | 28.4° / 9.9° at 2668; rows 2409-2418 (the Bus Stop's exit), 2668-2675 | 345-349 |
| 10 | 6 (2700-3100) | 0.20 | 2.0 | 8.8° / 4.9° | 21.0° / 10.0° at 3061; rows 2711-2722, 3061-3067 | 355 |

- Sections 16, 18, 10, 4, 12, 11, 8 and 3 have 0.04-0.14 s each.
- Sections 7, 14, 15 and 20 have none (≤ 0.01 s).
- The lap's total is **3.86 s on `ped` and 4.66 s on `c21`**. On those rows the mean |β| is 6.4° on `ped` and 7.2° on `c21`, against his 3.1°.
  The sections sum to the lap exactly on both (`check:` lines).

**By his corners** (the same reading):
- **Cup Exit (7628-7816):** 0.22-0.23 s, mean 12.7-13.8° against his 4.8°, worst 42° at row 7639.
- **Bus Stop (1921-2409):** 0.13 s, worst 22-28° at row 1997.
- **Chicane (3446-3924):** 0.16 s, worst 24° at row 3916.
- **Cup Corner (7182-7619):** none.

**So the corners where the car takes angle he does not are, in order:**
1. section 13 (rows 5100-5167), where he is almost straight (1.2°) and the car reaches 43°;
2. section 22's exit run (9117-9145) and, on `c21`, rows 8524-8551 (61°);
3. section 21 (8334-8379), up to 54°;
4. section 17 (6433-6445, 6738-6750);
5. the Chicane's exit into section 9 (3916-3931, 4036-4049);
6. the Cup Exit (7639-7654), the largest angle per frame of any, 26° on average against his 5°.

These are all at 260-375 km/h.

### 39.3 It is car21's own, not car21c's, and section 1 is carried

- **The same sections, the same size, in two runs.** `ped` and `c21` here differ by ≤ 0.02 s in every section except 1, 4, 10 and
  22. On car21b's two `c21` laps (4 and 8) the same reading gives:
  - section 13: 0.59 and 0.60 s;
  - section 22: 0.63 and 0.65;
  - section 21: 0.49 and 0.50;
  - section 17: 0.48 and 0.47;
  - section 9: 0.32 and 0.32 (`angle_21b_c21_lap{4,8}_his10.out`).
  So the angle comes from car21's steering and grip law, which `ped` and `c21` share. The pedals ((a) and (b)) do not move it.
  inferred: V3 (car21c's change to the tyre) was meant to act on exactly this, and none of its arms finished a lap.
- **Section 1 slides when the lap before crossed the line at ~695 km/h.**
  - Rows 21-142 slide on every lap in car21b and car21c whose previous lap was a pedal arm's: car21b laps 2, 3, 6 and 7 (0.47-0.65
    s), and car21c's `c21` (0.61 s).
  - Those previous laps crossed at 694.4-698.9 km/h. Every lap entered at ~503 km/h has 0.00 s there: car21b's laps 4, 5, 8 and 9.
  - That is nine laps without an exception (`line_speeds.out`, `angle_21b_lap*_his10.out`). He is at 549 km/h at row 46, slowing.
  - `ped`'s own section 1 began from 60 km/h and has none.
  - inferred: section 1's slide is the car shedding ~150 km/h it carried over the line from the previous arm's run (§38.5's
    over-limit acceleration). It is not this arm's own.

### 39.4 Where the 15° reading differs

On his rows under 15°, sections 7 (0.83 s), 5 (0.69), 6 (0.66) and 2 (0.64) rise into the top six, and 16 (0.59) comes eighth.
- There he is at 10-15° himself; the car's mean there is 10.8-17.7° against his 5.6-11.7°.
- That is more angle than his where he is already near the line, not a slide where he has none.
- Sections 13, 21, 22, 17 and 9 stay in the top ten in both readings (`rank.out`).

### 39.5 Checks (TIER check it)

- The sections' times and excesses sum to the lap's own on every window read: 12 windows, `check:` lines.
- `ped` and `c21` agree within 0.02 s in 18 of 22 sections. car21b's two `c21` laps reproduce the top five within 0.04 s.
- No unit test was written for `angle21c.js`. It is a read: what it prints can be seen against two independent laps and the
  sums.
- The windows come from the log's own lines:
  - `ped`'s pass-end line is at the log's 174.453 s, and the lap 1 event at 163.400 s; `c21`'s is at 276.438 s, and lap 2's at 265.386 s.
  - So the log runs 11.05 s ahead of the record both times.
  - The put-back at the log's 54.888 s is the record's 43.84 s, after which the car is in modes 5 and 6 until mode 1 starts at 60.014 s.

### 39.6 Evidence (in `p-d706-scorecard-P_2026-12-07_evidence/`)

| file | sha256 |
|---|---|
| `angle21c.js` | d4ad7f3d433a56fc |
| `angle_ped_his10.out` | 37c6f970ffb76c1e |
| `angle_c21_his10.out` | e957c82675354e7f |
| `angle_ped.out` (his rows under 15°) | f825638091e66665 |
| `angle_c21.out` (his rows under 15°) | ea73a2101c165747 |
| `angle_21b_c21_lap4_his10.out` | 608144fcaaeaf922 |
| `angle_21b_c21_lap8_his10.out` | 823f2fcc59e709dc |
| `angle_21b_lap2_his10.out` | 0f09e005b93553b8 |
| `angle_21b_lap3_his10.out` | d614b1e65d1d8828 |
| `angle_21b_lap5_his10.out` | 3f51057b51b8d041 |
| `angle_21b_lap6_his10.out` | e43c11ea8d4cc423 |
| `angle_21b_lap7_his10.out` | 97926dcfd30360e1 |
| `angle_21b_lap9_his10.out` | 9f737f97a75f2fac |
| `rank.out` | d9e0b4a26a466d20 |
| `line_speeds.out` | 5c9a58a83a624e58 |
| `21b_laps.txt` (car21b's lap events: lap, end s, ms) | f0658403adf9ff9e |

- Run line: `HIS=10 node angle21c.js ref_rows.tsv <rec> <label> <t0> <t1>`. car21c: `ped 60.014 163.400` and `c21 163.400 265.386`.
  car21b: each lap from its own end less its time.
- The outputs print rows, seconds, degrees and km/h; no position.

SOURCES: the chair's 11:09:00Z (librarian/2026-12-06.md "05:0x"); E's car21c record and CSP log above; car21b's record (§38); B
`p-d706-car21-B` §11.3; O `p-d706-readcar0-O` §71
NEXT: librarian reads §39 of the P D706 scorecard when this ring lands

## 40. car21d's run, ended by him: the jump approach, rows 4900-5650, d-all pass 5 and d-noV3 pass 2 against c21 pass 4 (the chair's 12:13:32Z; TIER check it; no AC)

stopped at: writing a pass-by-pass reader for the car21d per-arm score of 11:54:57Z, in scratch, never filed; no merge, commit, push or
AC run was open. This order replaced that score. The crest-load addition of 11:59:12Z is not in hand: its reader (`give21d.js`,
scratch) is built and checked on car21c, but it has not been read on car21d, so it waits.
- On car21c the reader reproduces O's probe21d line-load figures at rows 230-269: 0.70, 0.60, 1.02, 0.72, against O's 0.69, 0.60, 1.02, 0.71.
- It also reproduces C's measured-load figures for c21 exactly: given / ceiling 0.95, 1.03, 0.81, 0.85 (C §10.8's `[o230b]`).

**His word, as the order gives it:** "saw it crash on jump. it isnt doing it right". He ended the run.

**The source:**
- E's car21d record (`e-d706\p1\car21d\rec`, 188 files). Its digest is sha256 ee4733d08ec75e7a, taken over the `sha256sum rec_*.tsv` listing.
- Its CSP log (sha256 44ca468abf9c3149).
- Read offline. The lip is row 5324 and the landing row is 5503 (the car's own log).

### 40.0 Answer

**d-all (pass 5) never reached the take-off.** At rows 4852-4893 it spun at 351-357 km/h: |β| went from 21° to 88° in 0.3 s. It left the ground at rows 4931-4940 at 336 km/h, 5-7 m off the line, with the steer going to full lock. It rolled through ±180° in the air and came down off the road. The game put it back at row 5040.
- c21 crossed the same rows 40-45 km/h slower: 307 km/h at rows 4875-4899 against d-all's 348. It slid there too, 47.6° against d-all's 83°.
- c21 then took off straight from the crest at row 4967 (300 km/h, |β| 10°, offset 0.13 m) and landed at row 5103.

**d-noV3 (pass 2) went over the lip at 260 km/h against c21's 435.** It was in first gear for the whole pass with full gas, held at 203 km/h on the approach and reaching 252 km/h at the lip. It asked for second on 35% of its ground frames and never got it.
- Its flight lasted 2.41 s, against c21's 1.42 s.
- In the air it pitched nose-down to 33° and rolled to 35°. c21 pitched 14° nose-down and rolled 17° the other way.
- It touched at row 5501 at pitch −54° and roll −112°. Its speed fell from 276 to 125 km/h.
- It then rolled over to row 5599, with no 25-row bin there that had all four wheels down. The steer was at full lock under the ground law (mode 1), and it was towed.

**Which edit differs at each departure:**

d-all: the masks there are the same as on the rows before, so no edit switches on at the departure itself.
- The masks were 56 (gear stepped down d, V3, the gate) and 57 (with edit a).
- Edit b and the target cap (64) were never set anywhere in rows 4600-5650.
- Edit a's rows begin at row 4862, the row the spin begins, and end at row 4921. Over them the gas rises from 0.03 to 0.52.
- What differs from c21 is the speed. The target is the same, 349 km/h at rows 4875-4899, and was not capped. d-all drove at it; c21 ran 42 km/h under it.
- The gate arm (pass 7, gate only) crossed the same rows at 309 km/h, c21's speed, with |β| 61°, and took off straight at row 4968 (299 km/h, |β| 4°, offset 0.14 m). So the gate alone does not throw the car at the crest.
- **Not separated by this run:** whether V3, edit a or the gear gives d-all its extra 40 km/h. Both d-noV3 passes that crossed these rows were in first gear at 203 km/h, so V3's half has no pair here.

d-noV3: the gear (edit d) differs. Its passes from the box never leave first (40.3). The gate was on (mask 40/41), but at the lip its |β| was under 2°. In the flight (mode 4) every arm reads mask 0.

**The first crest (rows 4930-4970) has no air control on any arm.** The car stays in mode 1, its ground law, while airborne. d-all there steered to full lock (1.02-1.07) and braked up to 0.75 in the air. c21 and the gate arm take off straight there and survive it. Only the lip at row 5324 is flown in mode 4.

### 40.1 The passes (the record's arm index and the log's pass-end lines; passes21d.js)

Every pass ended on a tow, a put-back or a line crossing. After a put-back the next arm started from the pit box. No arm drove a flying timed lap, so the per-arm lap score is not readable from this run.

| # | arm | from-to s | start | how it ended | engaged gear, ground frames | requested (as gear) |
|---|---|---|---|---|---|---|
| 1 | d-all | 0.0-174.4 | from the pit, 60 km/h at row 31 | the line, lap 1 162.786 s | 1st 100% | 1st 48%, 2nd 51% |
| 2 | d-noV3 | 174.4-269.9 | rolling, 261 km/h at row 4 | stuck (no ground) at row 5599, towed | 1st 100% | 1st 65%, 2nd 35% |
| 3 | gate | 269.9-272.7 | at row 5601 after the tow | put back by the game | - | - |
| 4 | c21 | 272.8-393.1 | from the pit | the line (lap 2 event, 218.740 s, spans passes 2-4) | 6th 100% | 5th |
| 5 | d-all | 393.2-443.8 | rolling, 472 km/h at row 7 | off the road at row 5032, put back | 2nd 12%, 3rd 33%, 4th 35%, 5th 20% | the same within 2 points |
| 6 | d-noV3 | 443.8-559.7 | from the pit | stuck (no ground) at row 5723, put back | 1st 100% | 1st 71%, 2nd 29% |
| 7 | gate | 559.7-658.0 | from the pit | stuck (no ground), towed; the log names row 5218 | 6th 100% | - |
| 8 | c21 | 658.0-661.9 | after the tow | put back by the game | - | - |
| 9 | d-all | 662.0-836.2 | from the pit | the line (lap 3 event, 443.058 s, spans passes 5-9) | 1st 100% | 1st 52%, 2nd 47% |
| 10 | d-noV3 | 836.2-932.1 | rolling, 261 km/h at row 3 | stuck (slow) at row 5514, towed | 1st 100% | 1st 68%, 2nd 32% |

- Every arm that departed did so between rows 5032 and 5723: d-all (5), d-noV3 (2, 6, 10) and the gate (7).
- The gate pass 7 spun at rows 5150-5199, down to 48 km/h. It then went over the lip at 267 km/h and landed at row 5502. It left the road later: its last 3 s are airborne at full lock, and the record's row there jumps from 6717 to 5227. Where it left is not read here.

### 40.2 The approach, per 25 rows (km/h · gear · |β| median · offset (206) median, m · fewest wheels with travel)

| rows | c21 p4 | d-all p5 | d-noV3 p2 | gate p7 |
|---|---|---|---|---|
| 4700-4724 | 398 · 6 · 25° · −0.49 · 4 | 462 · 4 · 38° · −0.31 · 4 | 228 · 1 · 42° · −0.47 · 4 | |
| 4775-4799 | 408 · 6 · 12° · −0.34 · 4 | 409 · 4 · 16° · −0.32 · 4 | 221 · 1 · 18° · 0.00 · 4 | |
| 4825-4849 | 364 · 6 · 15° · 0.18 · 4 | 366 · 3 · 13° · −0.03 · 4 | 216 · 1 · 12° · 0.19 · 4 | 365 · 6 · 13° · 0.14 · 4 |
| 4850-4874 | 344 · 6 · 26° · 0.46 · 4 | 354 · 3 · 36° · 0.06 · 4 | 204 · 1 · 32° · 0.40 · 4 | 344 · 6 · 30° · 0.59 · 4 |
| 4875-4899 | 307 · 6 · 48° · 0.55 · 4 | **348 · 3 · 83°** · 0.46 · 4 | 203 · 1 · 45° · −0.26 · 4 | 309 · 6 · 61° · 0.74 · 4 |
| 4900-4924 | 281 · 6 · 47° · 0.30 · 4 | 342 · 3 · 44° · **3.19** · 3 | 203 · 1 · 30° · −0.32 · 4 | 307 · 6 · 31° · −0.22 · 4 |
| 4925-4949 | 296 · 6 · 25° · −0.19 · 4 | 336 · 3 · 16° · **6.58 · 0** | 203 · 1 · 23° · −0.07 · 4 | 319 · 6 · 21° · −0.16 · 4 |
| 4950-4974 | 301 · 6 · 10° · −0.13 · 4 | 333 · 3 · 75° · 14.47 · 0 | 203 · 1 · 3° · −0.29 · 4 | 306 · 6 · 4° · −0.14 · 4 |
| 5025-5049 | 202 · 6 · 46° · 0.30 · 4 | off the road (mode 7) | 203 · 1 · 72° · −0.77 · 4 | |
| 5200-5224 | 372 · 6 · 3° · 0.02 · 4 | | 232 · 1 · 2° · −0.05 · 4 | |
| 5300-5324 | 432 · 6 · 0.2° · 0.09 · 4 | | 252 · 1 · 0.6° · 0.08 · 0 | |
| 5475-5499, in the air | 452; pitch −13.8°, roll 17.0° | | 276; pitch −32.7°, roll −35.1° | |
| 5500-5524 | 455 · 6 · 2° · −1.35 · 0 | | 123 · 1 · 37° · −3.60 · 0 | |
| 5550-5574 | 477 · 6 · 8° · −1.35 · 4 | | 123 · 1 · 37° · 15.92 · 0 | |

The targets (204) on these rows are the same profile on every arm: 349-351 km/h at rows 4875-4924, 453 at the lip.

### 40.3 Speed, gear, take-off and landing

| | c21 p4 | d-all p5 | d-noV3 p2 |
|---|---|---|---|
| crest take-off (record) | row 4967, 300 km/h; landed row 5103 after 2.06 s, on the road | row 4897, 341 km/h (0.21 s); again at row 4933, 336 km/h, with no landing on the road | row 4970, 203 km/h; landed row 5101 after 2.31 s, on the road |
| the lip, row 5324 (log) | jack held 1.09 s, released at 435 km/h; flight 1.42 s, ended at row 5501 | not reached | jack held 1.07 s, released at 260 km/h; flight 2.41 s, ended at row 5501 |
| after landing | recovery ended at row 5652 | | recovery ended at row 5544; stuck (no ground) at row 5599 |
| gear on the approach | 6th | 4th, down to 3rd at row 4841 (gas 0.01), down to 2nd at row 4986 (in the air) | 1st; asks for 2nd on rows 4600-4849 and 5125-5324 |
| "gear … with gas" lines | none | one (5th at row 1661) | rows 1216, 3146, 4073, 4395, 5160, 5506 |

**d-all, every 0.1 s from 437.85 s** (jump21d-dall-takeoff.out):
- Row 4841: the downshift to 3rd at 362 km/h. Gas 0.01, brake 0.10, |β| 13.5°.
- Rows 4852-4883: |β| 21 → 37 → 64 → 88° with the gas at 0.01-0.16. Mask 57 from row 4862.
- Rows 4893-4931: |β| falls 87 → 23° as the steer goes 0.27 → 0.92, but the offset grows 1.04 → 4.98 m.
- Rows 4931-4940: the last wheels leave the ground at 336 km/h. In the air the steer is 1.02-1.07 and the brake goes 0.10 → 0.75.
- By row 4978 the roll is −77°; by 4997 it is 166°.

**The engine braking does not show apart from c21's pattern** (the slip ratios sr0-3, by slipr.js, per 10 rows):
- Rows 4800-4849: the front and rear are the same on d-all, −0.014 to 0.008, as on c21.
- Rows 4850-4859: the rear right is ahead of the front right on both cars. d-all reads 0.067 against 0.031; c21 reads 0.021 against 0.005.
- From row 4860, all four of d-all's go to 0.28-4.1 together as the car goes sideways. c21's reach 0.02-0.32.
- A rear-only slip after the downshift would show the rear apart from the front well before the spin, and it does not.

**d-noV3's first gear:**
- Every pass that began in first stays in 1st on 100% of its ground frames, while asking for 2nd on 29-51% of them. That is d-all's passes from the pit (1 and 9), d-noV3's from the pit (6), and d-noV3's rolling on from a first-gear d-all pass (2 and 10).
- The pass that started rolling in 6th from c21's lap (d-all 5) shifts from 2nd to 5th, with the engaged gear matching the request within 2 points.
- So the stepped-down gear (edit d), once in first, does not shift up. The car stays at 203 km/h with full gas.
- §12.3's B-gear clause "the engaged gear is the requested gear on ≥ 90% of ground rows" fails on those passes. Why it does not shift is B's question; it is not read here.

### 40.4 What this does not read
- Lap times per arm: no arm has a flying timed lap (40.1).
- Section angles, the envelope flags and O §73's falsifier: replaced by this order. The crest-load reader waits, checked as above.
- The landing's slope and bank, the aim and air-control lines: they are left out; they carry the track's geometry.

### 40.5 Evidence (in `p-d706-scorecard-P_2026-12-07_evidence/`)

| file | sha256 | what |
|---|---|---|
| `d40_jump21d.js` | dc3291e7cab9d47c | the jump reader: log jump lines, take-off and landing events, per-bin and per-0.1 s tables |
| `d40_passes21d.js` | 2c7d0412d4f08c14 | the passes: arm, start, end cause, gears |
| `d40_slipr.js` | c11149a347fd7e15 | slip ratios per wheel, per 10 rows |
| `d40_jump21d.out` | 50da2f64b8bc55b6 | rows 4900-5650: c21 p4, d-all p5, d-noV3 p2 |
| `d40_jump21d-approach.out` | 3fb4b694ba7d8e57 | rows 4600-4949, the same three |
| `d40_jump21d-dall-takeoff.out` | 585a017fc977ed22 | d-all p5, the last 7.4 s at 0.1 s |
| `d40_jump21d-gate7.out` | c33b1a6134b1294f | the gate arm, pass 7, rows 4825-5249 |
| `d40_passes21d.out` | d60aba9bda37027c | the ten passes |

Run them like this:
- `node passes21d.js <rec dir> <CSP log> <armsplit.js>`
- `[FROM TO BIN LAST STEP] node jump21d.js <rec dir> <CSP log> <armsplit.js> <label:t0-t1> ...`
- `node slipr.js <rec dir> <t0> <t1> <row0> <row1>`

`armsplit.js` is O's, from its log-zero only. The outputs print rows, seconds, km/h, degrees, metres of offset, masks and counts: no position and no value of his car.

SOURCES: the chair's 12:13:32Z (librarian/2026-12-06.md "06:12"); E's car21d record and CSP log above; B `p-d706-car21-B` §12; C
`p-d706-grip-ring-C_2026-12-08c` §10.8 (dd927dd1d); O `p-d706-readcar0-O` §72-§73 (5b0344320)
NEXT: librarian reads §40 of the P D706 scorecard when this ring lands
