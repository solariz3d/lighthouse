# What makes a T-180 track a real one: the layouts on disk, the room's research, and the score a design is held to (L365 stage 7b-0, 2026-12-14)

His 01:15: "research all the tracks we have on disk made by real people first, and then couple it with all the real research behind what makes a t-180 track a real one ... i could just make it if the track you make is buns".

Sections, each by the pane that wrote it:
- **§brief** (A): one page a designer can start from.
- **§layouts** (A): the T-180 layouts on L against the corpus's 16. With the mesh reads of every T-180 layout on L, each one's make-up, and the real layouts held to tests 1–6.
- **§research** (A): what the room's research files say a track must be, with the file and line.
- **§score** (A): the corpus table, the rule, and the script.
- **§web** (B): the web pass.

Tracks and authors are named by label only. The labels are the corpus's own ("track A" to "track L", "T-180 Bowl Track"), plus three new ones defined in §layouts.

How the claims are marked: `checked:` has its command or file and line beside it. `inferred:` is a claim nobody ran. In §research the lines were found by three reading agents and 20 of them were re-opened at source by A; all 20 matched (checked: `sed -n <line>p` on each file, 2026-12-14). The rest carry the agents' line numbers and are inferred to that extent.

---

## §brief: what to build, in one page (A)

Every number here is repeated with its source in §research or §score.

**1. Length.** The 16 real layouts fall in four groups: about 2.0–2.5 km (four short layouts), 7.4–9.2 km (four), 19–24 km (five), and 31–43 km (three). A lap at the pooled median speed of 460 km/h takes about 1 minute at 8 km and about 2.7 minutes at 21 km. A design under 2.0 km or over 43.3 km is outside the real layouts.

**2. The road is a bowl, not a flat ribbon.** About half of every class is a bowl (a flatter floor curving up the outside), about a quarter a half-pipe, about a fifth flat. Width is 33 m at the median (28–46 m). Flat road under 8° is only 5–20 % of the drivable area on most real layouts.

**3. It is banked everywhere, and more as it tightens.** The centre's bank at the median: straight 11°, sweep 20°, turn 28°, tight 31°. The steepest point across a section is 43–82° at the median.

**4. Corners open and close in steps.** The pattern is sweep, turn, tight, turn, sweep. A straight leads into a tight corner 3 times in 100; into a sweep 78 times in 100. A whole corner that reaches "tight" is about 212 m long and turns about 88° (its range is 64–618 m and 32–256°).

**5. Radii.** Tight is about 102 m (51–163), turn about 296 m (218–448), sweep about 800 m (585–1,205), on the centreline. The line a car drives is wider: on one long layout the centreline's median turn radius read 454 m and the replays drove about 300 m.

**6. Straights are short.** A run of straight is 48 m at the median and 224 m at the 90th percentile. Nothing in the real layouts repeats at a fixed distance: no rhythm peak was found between 16 m and 512 m.

**7. It never stops rising and falling.** Vertical curvature on T-180 layouts is about ten times a normal circuit's. A word climbs or drops about 6–9 m at the 10th and 90th percentiles; on the two long layouts measured for it, 21–31 % of the lap is climbing and 19–24 % dropping.

**8. Jumps are rare and big.** 19 jumps in 255 km. The gap is 125 m at the median (81–206 m) and the drop 14 m (2–28 m). Every one of the 19 is followed by a straight: the landing ramp. Take-off ramps measured 3–7 % up; take-off angles from −7° to +11°. In the air the car falls at 3.2–6.3 g, not 1 g, so a jump check has to hold at both ends of that range.

**9. Wall-rides and inversions come in runs, on some layouts only.** A wall-ride is road banked past 60°, an inversion past 110°. 10 of the 16 layouts have a wall-ride word and 9 an inversion word; four layouts hold most of them. A wall-ride run is 48 m at the median (up to 214 m at the 90th percentile). Wall-rides lead into more wall-ride (55 %) or an inversion (14 %); an inversion leads into inversion (70 %) or back to a wall-ride (30 %), never straight to level road.

**10. Loads.** The cars run at 285 / 460 / 645 km/h (10th / 50th / 90th percentile of the measured laps). At 460 km/h a 102 m corner is 16 g and a 51 m corner 33 g. The suspension runs out at about 20–25 g; the floor of the car meets the road at about 47 g; 90 g is the highest load a car is known to have survived, on the finest mesh of the set. The editor's own lines are 25, 40 and 55 g held for 0.5 s, and 90 g.

**11. The mesh matters as much as the shape.** Road rows about 2 m apart, seams between rows under about 1° at the median, finer where the road curves hard. Roll no faster than 0.93°/m (the editor's amber line; red is 1.21°/m). The soft-contact block the builder already writes is required.

**12. The lap's make-up, on the 11 real layouts read on L.** Straight is 12–34 % of the lap by length. Tight corner, wall-ride and inversion together are 29–67 %. Straights longer than 224 m take at most 18 % of the lap. The lap spans 41 m of height at the least (a 2 km layout) and 85–99 m on the three layouts of 7.9–9.2 km. The table is in §layouts and the test in §score (test 6).

**13. What nobody knows.** No file gives a minimum speed for a wall-ride or an inversion, a landing-angle rule, or a load at which the car is sure to break. §research says so line by line.

---

## §layouts: the T-180 layouts on L against the corpus (A)

**The corpus** is `src/doc/corpus.json` in the builder (schema t180b.corpus/1): 16 layouts, 255,190 m, 4,045 words.
- checked: `node -e "const c=require('./src/doc/corpus.json'); …"` on builder d713d85d5 → 16 layouts; lengths below; `sharedWordsSkipped` names nine layouts.
- It was read on D, from the learning library there (`handback/p-d182-corpus-E_2026-09-27.md:4`).

| label | read length m | words counted | group |
|---|---|---|---|
| track A | 43,316 | 695 | 31–43 km |
| track B | 34,353 | 514 | 31–43 km |
| track C | 30,963 | 590 | 31–43 km |
| track D (long) | 23,791 | 375 | 19–24 km |
| track E | 20,968 | 338 | 19–24 km |
| track F | 20,681 | 354 | 19–24 km |
| track G | 20,298 | 394 | 19–24 km |
| track D (medium) | 19,227 | 74 (the rest is track D long's road) | 19–24 km |
| track H | 9,166 | 205 | 7.4–9.2 km |
| track I | 8,327 | 147 | 7.4–9.2 km |
| track K | 7,852 | 162 | 7.4–9.2 km |
| track D (short) | 7,415 | 92 | 7.4–9.2 km |
| track L | 2,459 | 39 | 2.0–2.5 km |
| track I (short) | 2,308 | 4 (the rest is track I's road) | 2.0–2.5 km |
| T-180 Bowl Track | 2,058 | 30 | 2.0–2.5 km |
| track J | 2,008 | 32 | 2.0–2.5 km |

**On L.** AC's `content/tracks` holds 36 folders. By each folder's own `ui_track.json`, 15 are tagged for the T-180: 12 made by real people and 3 exported by this builder. The packet's "4 of 36" counted only folder names that contain "t180".
- checked: a node listing of every folder's `ui_track.json` name, length, width, author and tags (2026-12-14, read only) → 15 tagged; 21 are the game's own circuits.

| what is on L | layouts | in the corpus? |
|---|---|---|
| tracks A, B, C, E, F, G, J, K | one each | yes |
| track H | 2 on L (the normal one and one more) | the normal one; the other is the same road (the builder's findings §7f) |
| track I | 2 (full and short) | yes, both |
| **track M** (new label: about 10 km by its own card) | 1 | **no.** Its read did not close on D: it stopped at the walk limit or lost the road, and it was left out rather than counted from a wrong walk (findings §7f) |
| **track N** (new label: two layouts, long and medium, by a fourth author) | 2 | **no.** It was outside the learning library's rule of three authors (findings §7c). An older read on D gave 54.0 km and 8 jumps for the long layout and 16.9 km and 2 jumps for the medium |
| **builder exports** (new label: three tracks written by this builder, 3.8 km, 10.1 km and 13.2 km by their cards) | 3 | no. They are not real people's tracks in the corpus's sense; whether the 13.2 km one is his own design is not checked |

**Not on L, so not readable from here (D only):** track D (three layouts), track L and "T-180 Bowl Track". The findings also name, on D and outside the corpus: other tracks by track D's author, copies of track I by one of its two authors alone, and one track with no author. None of those can be read from L.

**Read on L, 2026-12-14**, each folder read only, with the corpus's own reader, each read in its own heavy-run slot.
- checked: `node readall.cjs` → `readall.out`; `node scoreall.cjs` → `scoreall.out`, both in `C:\consonance-scratch\a-l365\trk\`.
- **The 11 corpus layouts on L all close.** Ten read back at the corpus's own length to the metre. Track G reads 19,240 m and 312 words here against 20,298 m and 394 in the corpus; the builder's findings record both readings and say the width argument behind the longer one was not written down (§7f). Track G's rows below are from the 19,240 m read.
- **Track M does not close on L either:** the walk stops at its length limit after 11,845 m and 237 words. It is not scored.
- **Track N closes:** the medium layout at 16,850 m (271 words, 2 jumps), the long one at 53,791 m (882 words, 8 jumps). The long one is longer than any corpus layout.
- **The 13.2 km builder export** closes at 12,574 m.

**Each layout's make-up.** Shares are of the lap by length. "Tight or steeper" is tight corner, wall-ride and inversion together. "Long straights" is the share of the lap lying in straight runs over 224 m, the corpus's 90th percentile for a straight run. The vertical curvature is the RMS of the change of the road's pitch per metre, taken as the builder's findings §7g took it.

| layout | lap m | straight % | sweep % | turn % | tight % | wall-ride + inversion % | tight or steeper % | long straights % | longest straight m | height range m | m of height per km | vertical curvature 1/m | jumps: gap, drop m |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| track J | 2,008 | 12.0 | 10.6 | 10.4 | 67.1 | 0 | 67.1 | 0 | 60 | 41 | 20.6 | 0.00060 | none |
| track I (short) | 2,308 | 34.4 | 12.7 | 11.3 | 41.6 | 0 | 41.6 | 17.8 | 404 | 48 | 20.6 | 0.00114 | none |
| track K | 7,852 | 23.8 | 8.9 | 13.2 | 52.0 | 2.1 | 54.1 | 9.8 | 420 | 99 | 12.6 | 0.00263 | 141, 14 |
| track I | 8,327 | 16.4 | 14.9 | 31.0 | 37.7 | 0 | 37.7 | 0 | 224 | 99 | 11.9 | 0.00093 | none |
| track H | 9,166 | 17.9 | 11.1 | 13.8 | 55.9 | 1.2 | 57.1 | 3.6 | 320 | 85 | 9.3 | 0.00221 | 173, 23 |
| track G | 19,240 | 29.6 | 21.2 | 20.2 | 8.0 | 21.1 | 29.1 | 11.1 | 632 | 707 | 36.7 | 0.00208 | none |
| track F | 20,681 | 25.2 | 14.0 | 25.3 | 35.4 | 0 | 35.4 | 14.1 | 720 | 152 | 7.3 | 0.00101 | 121, 20; 81, 14 |
| track E | 20,968 | 25.1 | 17.5 | 21.8 | 27.2 | 8.4 | 35.6 | 8.3 | 319 | 410 | 19.5 | 0.00170 | 133, 14 |
| track C | 30,963 | 27.7 | 15.5 | 27.9 | 28.3 | 0.5 | 28.8 | 7.5 | 416 | 165 | 5.3 | 0.00197 | seven: gaps 109–225, drops 11–56 |
| track B | 34,353 | 15.2 | 12.4 | 23.5 | 28.4 | 20.5 | 48.9 | 5.1 | 456 | 1,180 | 34.3 | 0.00175 | none |
| track A | 43,316 | 16.2 | 16.5 | 36.4 | 29.3 | 1.6 | 30.9 | 9.1 | 928 | 703 | 16.2 | 0.00132 | 29, 2; 81, 14; 133, 14 |
| *not in the corpus:* | | | | | | | | | | | | | |
| track N (medium) | 16,850 | 38.6 | 15.3 | 19.1 | 7.1 | 19.8 | 26.9 | 26.2 | 888 | 579 | 34.4 | 0.00140 | 205, 26; 201, 32 |
| track N (long) | 53,791 | 37.8 | 16.5 | 14.1 | 8.6 | 23.0 | 31.6 | 21.0 | 1,044 | 712 | 13.2 | 0.00174 | eight: gaps 121–233, drops −4 to 38 |
| builder export, 13.2 km | 12,574 | 23.6 | 8.4 | 11.5 | 15.9 | 40.6 | 56.5 | 12.5 | 944 | 947 | 75.3 | 0.00121 | none |

**The real layouts against tests 1–6** (§score). The 11 corpus layouts on L:

| layout | test 1: class medians outside the band | test 2: jumps | test 3: joins never seen | test 4: length | test 6 |
|---|---|---|---|---|---|
| track J | 0 of 27 | none | 0 | inside | inside |
| track I (short) | 0 of 27 | none | 0 | inside | inside |
| track K | 1: inversion width 28 m (3 words) | inside | 0 | inside | inside |
| track I | 0 of 27 | none | 0 | inside | inside |
| track H | 4: width 23–24 m on straight, sweep and turn; inversion width 27.5 m (3 words) | inside | 0 | inside | inside |
| track G | 1: inversion width 28.3 m | none | 0 | inside | inside |
| track F | 0 of 27 | inside | 0 | inside | inside |
| track E | 0 of 41 | inside | 0 | inside | inside |
| track C | 0 of 27 | inside; 2 of 7 outside the 10th–90th (two 225 m gaps, with drops of 47 and 56 m) | 0 | inside | inside |
| track B | 0 of 41 | none | 0 | inside | inside |
| track A | 0 of 41 | inside; 1 of 3 outside the 10th–90th (a 29 m gap) | 0 | inside | inside |

- **Test 1: 8 of 11 pass outright. The three that do not miss only on width:** one layout's whole road is narrow (23–24 m against the band's 28–29 m low end), and two have three or so inversion words a metre under the band.
- **Test 2 as first written failed 2 of the 6 real layouts that have jumps.** It asked every jump inside the 10th–90th band, and a tenth of real jumps are over it and a tenth under by that band's meaning. It is revised in §score to the real jumps' own range.
- **Test 3: no real layout has a join the corpus never saw.** It could not be otherwise for layouts the corpus was counted from.
- **Test 5** (single words outside the band): per class of 7 words or more, 0–48 % of a real layout's words are outside on radius, 0–43 % on bank, and 0–94 % on width (the narrow layout). So it is a figure to print, not a pass mark.
- **Test 6: all 11 are inside, because the range is their own.** Held against the other ten's range, 4 of the 11 are inside on every figure (tracks E, F, H, I). Each of the other 7 sets one end of a range or more: the shortest layout (track J, 2 km) sets the low end of straight, turn, height and vertical curvature and the high end of tight. So each end of the range rests on one layout.
- **Track N, the real people's track outside the learning library, is outside test 6 on straight (38.6 and 37.8 %) and on long straights (26.2 and 21.0 %).** The range is the learning library's, not every real track's. That is his rule of three authors, kept.
- **Not in these ranges:** track D's three layouts, track L and "T-180 Bowl Track", which are on D only.

The reader is not in the builder's tree today. It is in the builder's history from before the rewrite: `git show backup/pre-rewrite-main-L:tools/read_track.cjs` (with `tools/kn5.cjs` and `tools/corpus.cjs` beside it), in the checkout on L. Those three files carry track and author names, so they stay out of this repo; copies are in scratch at `C:\consonance-scratch\a-l365\trk\tools\`.
- checked: `git log backup/pre-rewrite-main-L -1 -- tools/read_track.cjs` → 8868531 (2026-09-28); `git merge-base --is-ancestor 8868531 origin/main` → not an ancestor.

---

## §research: what the room's files say a T-180 track must be (A)

File names are short here; the full paths are at the end of the section.

### The car, and what it asks of the road

- **Speed.** Pooled over seven layouts' laps: 285 / 460 / 645 / 764 km/h at the 10th / 50th / 90th / 99th percentile, 967 at the most (findings §3d :474). The builder's design speed is the median, 460, and its cap the 99th, 764 (:476-485). On the four layouts with their own figure the median runs from 417 to 576 km/h (:467-473).
- **Downforce is what holds it on banks and walls.** It is linear in speed, 200 N per m/s on the installed car (150 on the newer source), and acts along the car's own down axis, so it follows the car onto a wall (car :117, :83-84). At 360 km/h it is about 2.4 times the car's weight (:126-127, inferred there).
- **It needs road close under it.** The installed car looks for a surface with a 1.0 m ray from 0.4 m above and 1.0 m ahead of its centre: full downforce with the road within 0.5 m, none at 0.9 m, none at all if the ray hits nothing (car :75-77). The newer source uses a 2.0 m ray (:79-82). A gap, a hole or a lip the car flies over switches the downforce off.
- **Jacks.** Four, 1.2 m long. One acts only if road is within its reach under the car (car :93-100).
- **It drifts.** Each wheel steers ±180°; the car corners at 30–60° of drift with a 3.43 m wheelbase, so it sweeps a wider path than its 1.8 m track (car :63-66, :149-150, inferred there). No file says how much width it needs.
- **Mass and springs.** 850 kg; 0.5 m of coilover range at 80,000 N/m (car :106, :122-123). The suspension runs out at about 20 g (findings §4 :44-46); a later simulation put the stop at 24–26 g (soft :62).
- **Grip.** The road surface's own figure on T-180 tracks runs 0.75 to 1.1, and the game's default road is 1.0 (grip :16-17, :44-46). The builder writes 100 % unless a piece says otherwise (:66-75).
- **Not stated anywhere:** a minimum speed for a wall-ride or an inversion, a bank angle or loop radius limit, a width the car needs, jump height or airtime, a landing rule (car :148, :219, :226).

### Loads: what the real layouts put the car through

- Typical load per layout is 3.1 to 9.4 g; the top 1 % is 13 to 57 g (findings §6 :122-135, §3b).
- Curves driven above 150 km/h are 33–50 m radius at the tightest and 179–273 m typically, on the driven line (findings §3 :39).
- The car rides past vertical, at road tilts of 100–133° (findings §3 :40).
- **About 20 g** the suspension runs out: "a change in how the car sits, not a failure" (findings §5 :102-104).
- **About 47 g** the car's floor box meets the road (through :318; the editor shows this line as 40 g).
- **Up to about 90 g is proven**, on a soft-contact surface with the finest mesh of the set (1.6 m triangles, 0.2° median seams). "The real red line is unknown" (findings §5 :105-108).
- Side load from the corpus's own radii, v²/(R·g), worked by A (checked: node arithmetic, 2026-12-14):

| centreline radius | at 285 km/h | at 460 km/h | at 645 km/h | at 764 km/h |
|---|---|---|---|---|
| tight, 51 m (p10) | 12.6 g | 32.8 g | 64.4 g | 90.4 g |
| tight, 102 m (p50) | 6.3 g | 16.4 g | 32.2 g | 45.2 g |
| tight, 163 m (p90) | 3.9 g | 10.2 g | 20.0 g | 28.1 g |
| turn, 296 m (p50) | 2.2 g | 5.6 g | 11.0 g | 15.5 g |
| sweep, 800 m (p50) | 0.8 g | 2.1 g | 4.1 g | 5.7 g |

  - So a tight corner is where the load is. A 51 m corner is only inside the proven 90 g below about 760 km/h, and inside 25 g below about 400 km/h.
  - A bank balances its corner when tan(bank) = v²/(g·R) (maths :27). At these loads the balancing bank is 80° and more, far over the 31° the real tight corners carry at their centre. The real layouts rely on the bowl's rising outside wall, grip and downforce, not on a balanced centre.

### Shape: what the real layouts are made of

- **Cross-section.** Bowl 50–88 % of profiles on most layouts; half-pipe second, up to 26 %; a plain constant bank is rare and found on three layouts (findings §1 :14-17). Per class the split is about 52 % bowl, 23–28 % pipe, 21–25 % flat (§7f :552-559).
- **Bank.** The road centre sits at 16–50°; the steepest point across a section is 43–82° at the median and 86–90° in the top tenth (findings §1 :18).
- **The side profile** (tilt from the centre's normal at ¼, ½, ¾ and the edge, median): a tight corner's inside rises 3.4 / 10.3 / 15.8 / 13.8°, its outside 2.4 / 9.4 / 15.3 / 15.4°; a straight's low side 2.1 / 7.1 / 14.9 / 6.1° (findings §7f :564-570). The reader stops at a fold sharper than 35° in a metre, so these stop short of the lip; the steep part of a wall shows only in the bank (:577-579).
- **Width**, measured flat across the road, median per layout: 22, 24, 29, 29, 30, 30, 31, 32, 33, 34, 38, 39, 45 m; the one that did not close reads 21 m (width :12-25). In the builder a closed tube's width is its circumference, so a 31 m tube is 9.9 m across (:30-31).
- **Corners step in and out:** sweep, turn, tight, turn, sweep, "never straight into tight" (findings §7 :180-181; vocabulary :16).
- **What sets T-180 layouts apart from normal circuits** is the vertical and the bank, not the plan: their vertical curvature is about 1.7×10⁻³ 1/m against 1.2×10⁻⁴ and 3.9×10⁻⁵ for two circuits, and each T-180 layout's nearest neighbour by spectrum is another T-180 layout, 13 of 13 (findings §7g :667-695). No rhythm peak inside 16–512 m (:690-692).
- **Transitions.** A curvature that changes in a straight line with distance gives constant sideways jerk; ones that start and end with no change in the rate (Bloss, sinusoidal) remove the jerk step and are the better shape in software (maths :30-32, :148). The human limits of railways do not apply: "use the shapes, not the limits" (:36). No file gives a jerk or roll-rate number for the T-180 beyond the editor's lines below (:162).
- **Like water.** At 20–90 g the wall a body settles on is 87–89°, so ride height is set by how the floor turns into the wall, not by a gentle bank (water :33-34). The lip must sit above where the fastest car settles, with a margin (:28, untested there). Speed predictions can be 14 % low, as one real ice track's were (:21).

### Jumps

- 19 in the corpus: gap 125 m (81–206), drop 14 m (2–28). One layout has 7, one 4, one 3, one 2, three have 1 (findings §7f :561).
- Every jump is followed by a straight (19 of 19): the landing ramp (:636-640).
- One measured jump: 133–137 m gap, take-off ramp 3–7 % up, landing about 5 m above take-off, flown at 555 km/h at 7° up for 0.87 s (findings §8 :224-229).
- Six jumps on another layout: flown at 535–639 km/h, take-off angles −7.0° to +11.0° (§7d :326-334).
- **The fall is not 1 g.** Measured 3.2–6.3 g: 3.7–4.4 g around 535–560 km/h, 4.7–6.3 g around 600–640 km/h (§7d :336-337). Fitted: +1.9 g per 100 km/h and +0.39 g per degree nose-down (§7e :377). A jump check must hold at both ends, "which argues for long landing ramps" (:341-342).
- The reader's ceiling for a reachable landing is `dist·tan10° + ½·6.5 g·(dist / 375 km/h)²` (§7d :313-314). It is a ceiling for finding landings, far above the drops the layouts build; it is not a design target.
- A path that meets the road 18° or more off the surface at 970 km/h travels 0.25 m in one physics step and goes through; over 38° it passes with no contact (through :54, a rule that was not validated). The one recorded landing that went through has no angle recorded (:100, :282).

### The mesh and the contact: what a track must not have

- **Real meshes:** longest triangle edge 1.6–5.5 m at the median, typically 2–3 m; seam angle between neighbouring road triangles 0.2–1.1° at the median and 1.1–5.9° at the 90th percentile (findings §2 :24-25). Seam angle is about triangle size ÷ curve radius, so mesh finer as curves tighten (:26-27).
- **The builder's export** rows are 2–2.1 m apart, measured (through :321).
- **The editor's lines today:** seam 5.9° (amber only); roll rate red 1.2144°/m and amber 0.9338°/m over a 20 m chord; load 25 / 40 / 55 g for 0.5 s, and 90 g (through :181-183).
- **Proposed, untested:** a seam is amber when the car closes on it by more than 0.05 m in one step and red over 0.10 m: 3.5° and 7.1° at 970 km/h, 5.7° and 11.4° at 600 (through :187). A concave road under 40 g or more is flagged under 80 m radius for the floor box and under 71 m for the body (:188).
- **The soft-contact block is required.** All 11 real T-180 tracks carry the same block on their road meshes (findings §4c :80-82). The builder writes `SOFT_ERP=0.8`, `SOFT_CFM=0.00005`, `BOUNCE=0.1`, `FRICTION=0.05`, `MAX_DEPTH=4` (through :194). The stiffer setting held cars at 64.6–64.9 g with the box clear, and 71 g for 6.3 s (:13).
- **The road is a sheet with no thickness**, and nothing underneath stops a car once it is through (through :9, :25).
- **Edges.** A wheel 0.1–0.86 m past an open edge dropped 0.2–0.8 m and hung under the road with no load (through :34).
- **A standing step** of 0.40–0.44 m threw the car up 3–6 m (through :109).
- **How often it breaks:** 6 road breaks in 1,786 km of measured driving, about one per 300 km, offline (break :11-14).
- **What did NOT separate a break from a hold, so must not be used alone as a warning:** bank angle, distance from the edge, speed, load, depth under the road, or inverted road (break :160-163, :201-204). All 14 passes on road rolled past 90° held (:163).
- **Leads only, not rules:** a change of curvature, bank or cross-section over a few metres while loaded 50 g or more (break :208-211); and the moment a corkscrew passes through vertical while the car drifts sideways (:215-217). In one recorded event the road rolled from inverted to upright in about half a second and the car lost 54 km/h in 0.09 s (:176-187).
- **The simulations did not reproduce the record** (soft :9-11), and the editor was not changed on their account (:209).

### Closing the lap

- The lap closes when the tangent sums to zero round the loop, the net heading and pitch are whole turns, and the roll closes with the frame's own twist (maths :97-99). A frame carried round a closed curve does not generally come back to itself; the difference has to be absorbed by roll (:84).
- The builder's frame carries heading as a state, so a loop-the-loop and a corkscrew pass its tests (maths :169-171).

### Where the files disagree, or are silent

- **Width range.** The vocabulary plan says 10–50 m (:11); the width table has one layout reaching 90 m at its 90th percentile and one as low as 18 m (width :24-25).
- **Top speed.** The car's own card says "over 700 km/h" (car :108); the measured laps reach 967 (findings :474).
- **Where the floor meets the road:** 40 g in the editor, about 47 g measured (through :26, :318).
- **The sink-rate line between holds and breaks** was registered and failed: 19 of 43 new passes on the wrong side (break :79). It is "a lean, on three breaks, not a separator" (:338-345).
- **Silent:** jump take-off and landing angles as rules; crest and dip limits; a roll-rate limit for the car itself; wall-ride entry speed; lip height; a spacing rule for features.

**The files** (all under `exo_memory/` unless said):
- maths: `research/t180_track_mathematics_2026-09-28.md`
- water: `research/t180_be_like_water_2026-09-28.md`
- width: `loop/plan_t180_width_presets_2026-10-04.md`
- grip: `loop/grip_research_2026-10-06.md`
- vocabulary: `loop/plan_t180_vocabulary_2026-09-27.md`
- car: `research/t180_car_how_it_works_2026-11-27.md`
- through: `research/t180_why_a_car_goes_through_a_road_2026-11-27.md`
- break: `research/t180_what_separates_a_break_2026-11-27.md`
- soft: `research/t180_soft_contact_simulation_2026-11-27.md`
- findings: the builder's `docs/FINDINGS.md` as of its commit 8868531 (in the builder's history from before the rewrite: `git show 8868531:docs/FINDINGS.md`). It names tracks and authors, so it is cited, not copied.

---

## §score: the table, the rule, and the script (A)

### What a "word" is

The corpus is counted in the reader's words, so a design is scored in the same unit.
- The reader walks the road's centre and takes a station every 4 m.
- Each station gets a name from four parts (checked: `tools/read_track.cjs:186-190` at the history commit above):
  - **turn**, by the centreline's radius: straight over 1,500 m; sweep over 500 m; turn over 180 m; tight at 180 m and under;
  - **roll**, by the centre's tilt from level: wall-ride over 60°; inversion over 110°. A wall-ride or inversion word is counted in that class, whatever its turn;
  - **shape**, by the tilt at the two edges: flat if both are under 12°; pipe if both are over 25°; bowl otherwise;
  - **slope**: up over +6 % grade, down under −6 %.
- A word is a run of stations with the same name. Runs under 12 m are merged into their neighbour.
- So a word is short: 28–48 m at the median. One builder piece is several words.

### The table: 10th / 50th / 90th percentile per word class

checked: `node -e` over `src/doc/corpus.json` on builder d713d85d5, 2026-12-14.

| class | words | length m | radius m | heading ° | width m | bank ° | climb ° | climb m |
|---|---|---|---|---|---|---|---|---|
| straight | 668 | 16 / 40 / 168 | – | 0.1 / 0.4 / 1.6 | 28 / 33 / 46 | 2.6 / 11.3 / 37.0 | −11.1 / 0 / 9.7 | −6.6 / 0 / 9.2 |
| sweep | 934 | 12 / 28 / 76 | 585 / 800 / 1,205 | 0.8 / 1.9 / 5.9 | 29 / 33 / 46 | 5.1 / 20.3 / 42.4 | −12.5 / 0 / 10.1 | −6.2 / 0 / 5.7 |
| turn | 1,032 | 16 / 36 / 116 | 218 / 296 / 448 | 2.4 / 6.5 / 21.7 | 29 / 33 / 48 | 10.6 / 27.5 / 43.9 | −9.0 / 0.1 / 8.5 | −6.8 / 0.1 / 6.5 |
| tight | 909 | 20 / 48 / 128 | 50.8 / 102 / 163 | 7.9 / 30.2 / 91.0 | 24 / 31 / 66.5 | 15.7 / 30.6 / 42.4 | −6.8 / 0 / 7.4 | −6.7 / 0.1 / 8.0 |
| wall-ride | 334 | 12 / 36 / 107 | 166 / 646 / 2,778 | 0.5 / 3.0 / 19.3 | 29 / 36 / 42 | 63.0 / 79.8 / 102 | −36.4 / −0.4 / 37.5 | −34.1 / −0.1 / 27.5 |
| inversion | 149 | 12 / 32 / 92 | 292 / 820 / 2,970 | 0.4 / 2.1 / 13.2 | 29 / 37 / 50.2 | 116 / 139 / 168 | −28.5 / 0.1 / 30.6 | −30.8 / 0 / 25.9 |
| jump | 19 | gap 81 / 125 / 206 | | | | | | drop 2 / 14 / 27.8 |

**Runs** (words of one class and one turn direction in a row):

| class | runs | length m | heading ° |
|---|---|---|---|
| straight | 534 | 16 / 48 / 224 | 0.1 / 0.6 / 2.1 |
| sweep | 880 | 12 / 28 / 84 | 0.8 / 2.0 / 6.3 |
| turn | 903 | 16 / 36 / 132 | 2.5 / 6.8 / 25.8 |
| tight | 527 | 24 / 91 / 212 | 9.0 / 52.8 / 181 |
| wall-ride | 187 | 16 / 48 / 214 | 0.3 / 2.3 / 43.7 |
| inversion | 93 | 12 / 44 / 162 | 0.3 / 1.6 / 23.0 |

**Whole corners** (curved words turning one way, named by the tightest class reached):

| reaches | corners | words | length m | heading ° | climb m |
|---|---|---|---|---|---|
| sweep only | 257 | 1 / 1 / 1 | 12 / 24 / 78 | 0.6 / 1.2 / 4.3 | −12.5 / −0.1 / 9.7 |
| turn | 116 | 1 / 3 / 6.5 | 24 / 100 / 482 | 2.6 / 12.4 / 61.7 | −32.6 / −0.8 / 40.9 |
| tight | 383 | 2 / 5 / 10 | 64 / 212 / 618 | 32.4 / 88.3 / 256 | −21.8 / 0.1 / 22.6 |

**What follows what** (share of the runs that follow a run of each class):

| after a… | comes |
|---|---|
| straight | sweep 78 %, turn 13 %, jump 3 %, tight 3 %, wall-ride 2 % |
| sweep | straight 49 %, turn 44 %, sweep 4 %, wall-ride 2 %, tight 1 % |
| turn | tight 46 %, sweep 43 %, straight 5 %, turn 3 %, wall-ride 3 % |
| tight | turn 76 %, tight 15 % (the other way), sweep 5 %, straight 3 %, wall-ride 1 % |
| wall-ride | wall-ride 55 %, inversion 14 %, sweep 11 %, turn 11 %, straight 7 %, tight 2 % |
| inversion | inversion 70 %, wall-ride 30 % |
| jump | straight 100 % |

### The rule a design is held to

A design passes when all five hold. Anything that does not hold is named in the design's hand-back, one line each, with the reason.

1. **Every class median inside the band.** For each word class the design uses (three words or more), and each of length, radius, heading, width, bank, climb angle and climb height, the design's median lies inside the corpus's 10th–90th percentile for that class.
2. **Every jump inside the real jumps' range.** Each jump's gap is 29–225 m and its drop 2–56 m (the 15 jumps on the corpus layouts read on L), and a straight follows it. A jump outside the corpus's 10th–90th (gap 81–206 m, drop 2–27.8 m) is allowed but named. *Revised 2026-12-14: as first written, with the 10th–90th as the limit, it failed 2 of the 6 real layouts that have jumps.*
3. **No join the real layouts never make.** Every run-to-run change in the design appears in the table above. A join that appears there under 5 % (a straight into a tight corner, for one) is allowed but listed.
4. **Length among the real layouts'.** The lap is between 2,008 m and 43,316 m, and the hand-back says which of the four groups it sits in.
5. **Single words outside the band are counted, not forbidden.** By the meaning of a 10th–90th band, about one real word in five sits outside it on any one quantity. The hand-back gives the design's share outside per class for radius, width and bank. A share well over a fifth is named.
6. **The lap's make-up inside the real layouts' range** *(added 2026-12-14 at the chair's addendum 4: tests 1–5 passed a ring that was 43.6 % straight, 5.2 % tight and 14 m high, because a long straight splits into normal words and test 1 sees only each class's median word)*. Each figure lies inside the range of the 11 corpus layouts read on L:

   | figure | the real layouts' range | the three layouts of 7.9–9.2 km |
   |---|---|---|
   | straight, % of the lap by length | 12.0–34.4 | 16.4–23.8 |
   | sweep, % | 8.9–21.2 | 8.9–14.9 |
   | turn, % | 10.4–36.4 | 13.2–31.0 |
   | tight, % | 8.0–67.1 | 37.7–55.9 |
   | tight, wall-ride and inversion together, % | 28.8–67.1 | 37.7–57.1 |
   | straight runs over 224 m, % of the lap | 0–17.8 | 0–9.8 |
   | the longest straight run, m | 60–928 | 224–420 |
   | height range of the lap, m | 41–1,180 | 85–99 |
   | height per km of lap, m | 5.3–36.7 | 9.3–12.6 |
   | vertical curvature, RMS, 1/m | 0.00060–0.00263 | 0.00093–0.00263 |

   - The first column is the test. The second is where a design of that length should aim; a design outside its own group's range names it.
   - The tight share's low end, 8 %, is one layout that builds wall-rides where others build tight corners. "Tight, wall-ride and inversion together" is the figure that holds for all of them: never under 28.8 %.
   - The real layouts' own rows are in §layouts.

Why the median and not every word: a rule that every word sits inside the band would fail every real layout, since a fifth of their own words are outside it on each quantity. What the real layouts score by this rule is in §layouts: 8 of 11 pass test 1 outright and the other three miss only on width.

The rule says the design is made of the same pieces as the real ones. It does not say the track is good. That is his drive.

### The script

`research/t180_real_track_research_2026-12-14_evidence/score.cjs`. Run on every layout on L on 2026-12-14 (§layouts). `real_layouts.jsonl` beside it holds the 11 real layouts' own output lines (labels and numbers only); test 6 and the jump range are taken from it.

```
# 1. read the exported track with the corpus's reader (length and width from the track's own card)
READ_PROFILE=1 node tools/read_track.cjs <track folder> <length m> <width m> > reads/<name>.read.json
# 2. score it
node score.cjs reads <name> <builder>/src/doc/corpus.json "<label>" real_layouts.jsonl
```
- It needs `tools/read_track.cjs`, `tools/kn5.cjs` and `tools/corpus.cjs` beside it, from the builder's history (see §layouts). It measures each word with the corpus tool's own code, on the one layout.
- It prints one line of JSON: whether the read closed, the length, the count of class medians checked and the list of those outside (`outside`, `outsideList`: test 1, and the jumps against the 10th–90th), any join the corpus never saw (`unseenTransitions`: test 3), the share of words outside the band per class (`fivePct`: test 5), and the make-up (`six`).
- With `real_layouts.jsonl` as the last argument it adds `test6`: each figure with the real range and `ok`, the list of figures outside (`test6.outside`), and any jump outside the real jumps' range (`test6.jumpsOutsideReal`: test 2).
- A design has to be exported to a track folder before it can be read. A design that is still a document can be checked by hand against the table with the class rules under "What a word is".

---

## §web: the web pass (B)

**What the T-180 community says makes a good track, against the corpus.** The short answer: very little is written down where a fetch can reach it. What is written agrees with the corpus on every point it can be held against. Three things the community names cannot be held against it: banking set against the car's speed, held corners for boosting, and fitting the track's scale to the car's speed.

### What was searched, and what could be read

- **16 web searches**, for the car mod, its tracks, Reddit, Discord, YouTube, the press, and the film's tracks.
- **Pages read whole (10):**
  - the car mod's wiki, 3 pages;
  - its repository README and release notes;
  - its issue tracker, through `gh api`: 7 issues, of which only issue 4 is about tracks. A keyword filter matched 3, but issues 2 and 3 are a boost dial and a steering rewrite, which match only on "corner";
  - 2 track pages and a search page on a mod mirror;
  - one press article.
- **Pages that loaded with no text (5):** five YouTube videos came back as page chrome only. Their descriptions and comments were not read.
- **Pages refused (9):**
  - every overtake.gg page tried (HTTP 403): the track's download page, its history, two forum threads (one on loops, one on local gravity), and a ride-style test track's download page;
  - gtplanet (403);
  - assettocorsamods.io (403, 2 pages);
  - the Patreon post for track W3 (403).

  Three more overtake.gg URLs were skipped once the site refused. The site refuses automated fetches, so a retry would fail the same way.
- **Reddit:** 2 searches found no T-180 thread.
- **Discord:** the project's server is invite-only and was not joined. The track page W1 says its banking iterations were "previously only available on the project's Discord server". Most of the community's talk about tracks is likely there.
- **The word "buns":** no page read uses it. No page read lists what makes a track bad either. The nearest are the complaints in S1 and S6.
- **The car's manual** (v0.12.0, "includes beginner and advanced driving tips ... and setup tips") ships inside the car's zip, so it was not downloaded. It may hold track advice; it was not read.

### Labels

Tracks and authors are named by label only.

- **W1:** the car mod author's first track, "a loose recreation of" the film's hometown circuit.
- **W2:** the same author's second, longer track (v0.2.1, scenery unfinished).
- **W3:** a third party's track of the same film circuit, on Patreon. Unread.
- **W4:** a work-in-progress track shown on YouTube. Unread.
- **W5:** a T-180 layout of a famous real circuit, an overtake.gg thread. Unread.
- **the author:** the car mod's author. **the article:** a press piece on jank.cool, 2026-02-04.

Whether W1 and W2 are among the corpus's 16 (or A's track M or N) is not checked. A holds the cards on L, and a join by author in scratch would settle it.

### What the sources say, each against the corpus

Corpus figures are from `src/doc/corpus.json` at builder d713d85d5.
- checked: `git diff d713d85d5 -- src/doc/corpus.json` in the b-l365 worktree printed nothing (identical).
- checked: `node -e` over `classes`, `runs`, `corners` and `transitions` → the figures below.

**S1. A track has to be built to the car's scale. Small tracks fail at T-180 speed.**
- The author's issue tracker, issue 4 (2026-07-15): "Many have complained that the T-180s as implemented in v0.12 are far too quick and therefore far too difficult to drive at the top end of the skill curve. Additionally, the high speed is causing issues with smaller-scale tracks, such as "loop clipping" (tire spring inversion)."
- The release notes, v0.7.0: "Raised collision hull bottom to help prevent bottoming out in loops."
- The release notes, v0.10.0: "Decreased collider height for compatibility with custom physics tracks."
- inferred: W1's own v0.7.1 notes reduced "clipping through loops" and jump-landing clipping through custom physics settings in `surfaces.ini`. This was seen only in a search engine's summary; the page itself refused.
- **Corpus: agrees.** The real layouts are big in every class:
  - width p10 / p50 / p90 is 24-29 / 31-37 / 42-66.5 m, depending on the class;
  - the tight class's radius has p10 50.8 m and p50 101.6 m;
  - the inversion class's radius has p10 291.6 m and p50 819.7 m.
- Caveat, inferred: the corpus radius is each word's own radius, measured along the road. It is not the vertical radius of a loop. No corpus figure is a loop's vertical radius, so "how small is too small" has no corpus number.
- The room's research reaches the same place by arithmetic: "Loops are worst because of where the load puts the car. A flat 3.0 m box on a concave road has its ends below the surface by ℓ²/(2R)" (`research/t180_why_a_car_goes_through_a_road_2026-11-27.md:157`).

**S2. Loops and jumps are features, not the substance. One loop and one jump made a track "challenging but fair".**
- W1's page: "It features one loop and one jump, and is generally regarded to be a challenging but fair layout."
- The release notes:
  - v0.9.0: "significant changes to aero to improve stability during jumps";
  - v0.11.0: "glide path angle adjustments on tracks with jumps".

  Players set the car up for each track's jumps.
- **Corpus: agrees.** Jumps are rare and all have one shape:
  - 19 jumps across 7 of 16 layouts (track A 3, C 7, D long 4, E 1, F 2, H 1, K 1);
  - every jump lands onto a straight (`transitions.jump`: straight 19 of 19);
  - every jump drops: climb p90 −2 m, p50 −14 m;
  - gap p10 / p50 / p90 is 81 / 125 / 205.8 m.

  Inversions appear in 9 of 16 layouts (149 words). So the real layouts add loops and jumps the way W1 does, a few per lap, not as the lap itself.

**S3. Banking is tuned to the car, and corners are built over-banked and under-banked on purpose.**
- W1's page: "I have carefully hand-tuned the banking to match the performance characteristics of the T-180s over several iterations".
- W2's page: "focusing on trickier elements like overbanked and underbanked corners, wide helixes, loops".
- The wiki: active aero is "for control mid-jump or for extra downforce on less banked corners".
- **Corpus: agrees that banking is everywhere, and is silent on over- and under-banking.**
  - Bank p50 is 11.35° on straights, 20.3° on sweeps, 27.5° on turns and 30.6° on tights.
  - Bank p90 is 37-44° in every class but wall-ride and inversion.
  - The corpus holds no speed, so it cannot say whether a corner is banked over or under its speed.
  - This is the one lever the community names as the craft ("hand-tuned ... over several iterations") that the score in §score cannot see.

**S4. Long held corners are where the car is meant to boost.**
- Issue 4: the plan is "to encourage boosting while cornering for extended periods (Spiral and Cup corners at [W1's film circuit], for example)". The bracket is mine: the issue names the circuit.
- W2's page names "wide helixes".
- **Corpus: agrees, with one possible disagreement.**
  - Tight corners turn p10 / p50 / p90 32.4 / 88.3 / 255.5° in total, over 64 / 212 / 618 m (`corners.tight`). Long held corners are real.
  - inferred: a helix of a full turn or more would sit above the tight corners' p90 of 255.5°. Either W2's helixes are outside the corpus's range, or the corpus counts them as wall-ride or inversion runs. This is not checked. A design with a helix should say which.

**S5. The community knows two kinds of track: tight and technical, or long and fast.**
- The release notes, v0.11.0, on Corner Control: "It is most effective on medium-speed tracks like [W1] as it can allow you to take sharp hairpins and other sudden corner entries at a higher velocity."
- W2's page: "It isn't as tight and twisty as [W1]", built "to work on a longer, higher-speed circuit".
- **Corpus: agrees.**
  - A's §layouts puts the 16 in four length groups (2.0-2.5, 7.4-9.2, 19-24 and 31-43 km).
  - The corpus holds hairpins: tight radius p10 is 50.8 m, and tight corners reach a 255.5° total turn at p90.

**S6. Hard is expected. Falling through the world is not.**
- The article: "It turns out it's really difficult to drive a car at over 400km/h in a simulation game". The writer's first laps: "drive slowly around the first corner, crash off the track at the second, and fall through the ground."
- **Corpus: silent.** The corpus records no speed and no failures.
- The room's through-road research names the failure. The article's fall-through is the plainest public description of what would make a track "buns": a newcomer's first lap ends under the road.

**S7. What a released T-180 track carries.**
- W1's page:
  - "It has 35 pit boxes and timing works";
  - "it is not currently possible to record an AI line on a track with inversions ... as the AI candidate file fails to save on game exit".
- W2's page:
  - its AI line crashes the game unless the Custom Shaders Patch option "Use safer approach for AI spline preparation" is on;
  - its licence is CC BY-NC-ND 4.0.
- The article: the Custom Shaders Patch "proved essential to get the track to actually run".
- **Corpus: silent.** It reads roads, not pits, timing or AI lines. These belong to the export, not the score.

**S8. Wall rides: the web is silent, so the corpus is the only evidence.**
- No page read speaks of wall rides as such.
- The corpus has 334 wall-ride words in 10 of 16 layouts, bank p50 79.8°.
- The real layouts reach inversions through wall rides:
  - after a wall-ride run comes an inversion 14.4 % of the time;
  - after a tight, 0.19 %;
  - after a straight, sweep or turn, 0 % (`transitions`).
- An inversion run is followed only by another inversion (69.9 %) or a wall ride (30.1 %).

### Where the web and the corpus disagree

| # | web | corpus | verdict |
|---|---|---|---|
| S4 | "wide helixes" (W2) | tight corners p90 total turn 255.5° | possible disagreement, inferred; a helix of 360° or more is above p90 unless the corpus files it under wall-ride or inversion |
| S3 | over- and under-banking is the craft | no speed, so bank against speed is unscored | the corpus is silent, not contradicted |
| S1 | small scale fails at speed | radius is along the road, so there is no loop-size figure | the corpus is silent on the one figure the complaint is about |

No source read contradicts a corpus percentile.

### Falsifier

This section is wrong if the pages it could not read (the overtake.gg threads and reviews, the project Discord, the car's manual) put something other than fair difficulty at speed first. That could be loop count, jump count or lap length. It is also wrong if they name a failure that is not one of loop clipping, falling through, or a track too small for the car.

### Sources

Each source is cited by URL. The car mod's GitHub URLs carry its author's handle, which the room's privacy rule keeps out of commits, so they are written with `<author>`. URLs whose slugs carry an author's track title are given by label ("see scratch"). The full URLs are in scratch at `C:\consonance-scratch\b-l365-bench\web_sources.txt`.

Read:
- https://github-wiki-see.page/m/<author>/Assetto-T-180/wiki/What-is-a-T%E2%80%90180%3F (the wiki; S3, S2)
- https://github-wiki-see.page/m/<author>/Assetto-T-180/wiki/System-Overview (the jacks, the turbojet)
- https://github.com/<author>/Assetto-T-180 (README)
- https://github.com/<author>/Assetto-T-180/releases (v0.7.0, v0.9.0, v0.10.0, v0.11.0, v0.12.0; S1, S2, S5)
- https://github.com/<author>/Assetto-T-180/issues/4 (read by `gh api repos/<author>/Assetto-T-180/issues?state=all` → 7 issues; issue 4 has 0 comments; discussions are disabled, HTTP 410; S1, S4)
- W1, mod mirror page, see scratch ( 2026-02-18; S1, S2, S3, S7)
- W2, mod mirror page, see scratch ( 2026-04-25; S3, S4, S5, S7)
- https://www.jank.cool/modders-have-turned-one-of-racings-most-hardcore-sims-into-a-speed-racer-game/ (the article; S6, S7)

Loaded with no text: https://www.youtube.com/watch?v=Dp6ZYhYF6lw, https://www.youtube.com/watch?v=Y0wc3r1n7hw (W4), https://www.youtube.com/watch?v=euudfYyNsaA, https://www.youtube.com/watch?v=Frn-l4KTNHc, https://www.youtube.com/watch?v=ctkm1Y8OQGc

Refused (403):
- W1, its overtake.gg download page and that page's history, see scratch
- https://www.overtake.gg/threads/upside-down-track.146345/
- https://www.overtake.gg/threads/is-it-possible-to-create-a-track-with-local-gravity.265928/
- the ride-style test track's overtake.gg download page. Its slug trips the room's name grep, so the URL is in the scratch file
- https://www.gtplanet.net/forum/threads/assetto-corsa-pc-mods-general-discussion.307899/page-2045
- W1, its assettocorsamods.io page, see scratch
- W3's Patreon post. Its URL is withheld here because its slug carries a track name on the room's never-write list; it is in the scratch file.

Not fetched once the site refused:
- W1, its overtake.gg thread, see scratch
- W5, its overtake.gg thread, see scratch
- https://www.overtake.gg/downloads/assetto-t-180.75150/

inferred, from a search summary only: one overtake.gg review of W1, five stars, "Very Good track", 2026-03-14.
