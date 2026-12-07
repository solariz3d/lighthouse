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

### 5.3 The T/TH score block, to fill from the run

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

NEXT: E launches T/TH when this scorecard's board post is up; librarian reads handback/p-d706-scorecard-P_2026-12-07.md when it is rung
