# Who reads the road checker's limits (worktree `C:/consonance-scratch/a-l406-limits`, HEAD 29eb311e)

`read` = I opened that line. `inferred` = my conclusion or arithmetic, not run in the builder. No test was run and no code was changed.
Paths are relative to the worktree. "index.js" alone means `src/validate/index.js`.

**Not in this checkout (read: directory listing, `git ls-files`):** `docs/`, `FINDINGS.md`, `ARCHITECTURE.md`, `docs/INTERFACES.md`,
`docs/research/04...`. `limits.js` cites them on nearly every line, so none of those citations can be checked from here.

**On your list, but not readers of `MACH6` (read, by grep):** `src/core/piece.js`, `src/geom/path.js`, `src/geom/profile.js`, `src/validate/passclear.js`.
`src/core/sharp.js` and `src/validate/bounds.js` reach the limits only by calling `validate()`.

---

## 1. Each field of `MACH6`

The checker's car is `const car = { ...MACH6, ...(opts.car || {}) }` (index.js:273, and :652 in `revalidate`).

| Field | Read at | What it computes | Finding |
|---|---|---|---|
| `downforce.nPerMps`, `.massKg` | index.js:330 (`dfPerMps`), then :359-361, :373 | see section 2 | `leaves-surface` RED (open track, :381); lap proof fails with `leaves-surface` (closed, :585); `holds-above` INFO (:362); `no-speed-holds` RED (:363) |
| | `src/core/finish.js:160`, :164 | `roadHold`: lowest hold on new road | no finding: Finish skips the route, or refuses `FINISH_LEAVES_ROAD` / `FINISH_NEAR` |
| | `src/core/level.js:93` (`DF`), used :94, :182, :200 | crest margin, and load on a levelled tail | no finding: refuses `FLOOR_TOO_SHORT`, `LEVEL_LIFTS_OFF`, `LEVEL_TAIL_SHORT`; also sets the default tail length |
| `downforceRay.aheadM` | `src/validate/raygap.js:216`, called from index.js:446 | farthest probe past a road edge | `downforce-ray-gap` RED |
| | `src/export/pitlane.js:142` | the same search over road + pit lane + infill | `downforce-ray-gap` RED at export |
| | `src/core/document.js:153`, :476 | sweep at which a tube's slot is as narrow as the ray's reach | document refusal `BAD_TUBE` |
| | index.js:149, attached at :533 | note on a word jump, `downforceStep` | none, a note |
| `downforceRay.upM`, `.lengthM` | raygap.js:186 | where the ray starts and how long it is | `downforce-ray-gap` RED |
| `downforceRay.fullWithinM`, `.noneAtM` | **nowhere** (only limits.js:42 and its comment :40) | nothing | none |
| `vmaxKmh` | index.js:183 | speed of an OPEN track under `fullSpeed` | every load finding on an open track |
| | index.js:194, :204 | cap of the ghost lap | every load finding on a closed track |
| | index.js:361 | an away-curving inverted road counts as held only if its lower speed is within reach | `holds-above` INFO or `no-speed-holds` RED |
| | finish.js:160 (`vTop`), level.js:41 (`V_OPEN`), and message text at level.js:152, :214, :221 | road-hold tests | refusals, as above |
| `designSpeedKmh` | finish.js:204 (`V_DESIGN`), used :181, :215 | side load of a finish; the balance bank `bankOf` | none: it decides **the bank that Finish and "Bank the lap" lay** |
| | `src/core/adapter.js:554` | default for `toSegments`; in the lines I read it is only part of the cache key (:629) | none |
| | `src/core/document.js:653` | converts an OLD saved jump to a free flight | none: **decides where the landing sits** |
| | `src/doc/vocab.js:149`, used by `src/doc/resolve.js:103` | default speed for a word jump's landing ramp | feeds `landing-misses-zone` AMBER |
| | `src/markers/layout.js:118`; `app/markers/index.js:36` | hotlap run-up | marker amber `hotlap-short` |
| | `tools/piecewise.cjs:410` | jump check on a fitted track | tool output |
| `accel` | index.js:191, :202 through `accelAt` (limits.js:88) | ghost-lap thrust | every load finding on a closed track; `stall` in the lap proof |
| | layout.js:70, :76 | hotlap run-up and arrival speed | `hotlap-short`; shown at `app/core/spawnsui.js:96` |
| `jumpG` | index.js:532 to jumps.js:42 | flight at both falls (word jumps only; a core free jump returns at index.js:525) | `landing-misses-zone` AMBER; lap `warn` |
| | jumps.js:77 `landingRamp`, used by document.js:653 and resolve.js:104 | ramp length | none |
| `reach` | index.js:532 to jumps.js:63 to limits.js:99 | deepest reachable drop | lap `warn` `landing-unreachable` (index.js:590), an export warning |
| `suspensionStopG` | index.js:383 | `fN_g >= 25` | `on-the-stops` INFO |
| | `app/validate-ui/colour.js:42`, `graph.js:30`, `labels.js:31` | road colour, graph line, words | display |
| `chassisG` | index.js:385 | `fN_g` from 40 to `provenG` | `load-on-the-chassis` AMBER |
| | level.js:200 | most load allowed on a levelled tail | `LEVEL_*` refusals |
| | labels.js:33 | words | display |
| `wallSwerve` | index.js:388-390 | sideways g on a wall, `fN_g` under `holdG` | `wall-swerve` AMBER |
| | labels.js:34 | words | display |
| `provenG` | index.js:382, :385 | `fN_g > 90` | `load-above-proven` AMBER |
| | `src/doc/connector.js:161` | ranks loop closers | none |
| | colour.js:41, graph.js:26 and :30, labels.js:28 | colour, graph, words | display |
| `sustainedG`, `sustainedS` | index.js:96, :99, :103 | a run of load over 55 g for over 0.5 s | `load-sustained` AMBER |
| | through that amber: `src/export/fromwords.js:303` (`rangesOfAmber`) | **where the export lays the second road surface under the road** | exported geometry |
| | labels.js:29 | words | display |

Not car dynamics, listed for completeness: `seamP90Deg` index.js:398 (`seam-past-envelope` AMBER); `stackedM` :684 (`stacked-within-2m` INFO);
`overheadM` :473 (`low-overhead` AMBER); `nearEdgeM` :221 (`near-touch` INFO); `steepDeg` :345 (`steep-without-raycast` RED, only without CSP).

**Consequences of changing a field (inferred from the lines above):**
- `designSpeedKmh` or `jumpG` moves the landing of any old-format jump when its save is opened.
- `downforceRay.aheadM` can make a saved tube refuse to open, because `parse` runs `checkDoc`, which throws `BAD_TUBE`.
- `designSpeedKmh` changes the bank that Finish lays on new closers.

---

## 2. The downforce in full

### The code (read)

index.js:330
```js
const dfPerMps = car.downforce ? car.downforce.nPerMps / car.downforce.massKg : 0;
```
index.js:373
```js
line.fHold_g = line.fN_g + dfPerMps * v / G;
```
index.js:359-361 (`kn` curvature toward the car, `gy` = G * n.y, negative when the road faces down)
```js
if (kn > 1e-12) vHold = (-dfPerMps + Math.sqrt(dfPerMps * dfPerMps - 4 * kn * gy)) / (2 * kn);
else if (kn >= -1e-12) vHold = dfPerMps > 0 ? -gy / dfPerMps : null;
else { const disc = dfPerMps * dfPerMps + 4 * kn * -gy; if (disc >= 0) { const v1 = (dfPerMps - Math.sqrt(disc)) / (2 * -kn); if (v1 <= kmh(car.vmaxKmh)) vHold = v1; } }
```
finish.js:164 `h = ((K·U) * v * v + G * U[1]) / G + (df * v) / G` (dot product abbreviated)
level.js:93 `DF = (MACH6.downforce.nPerMps / MACH6.downforce.massKg) * V_OPEN`, in m/s², a constant fixed when the module loads.

Suction is always counted as full (limits.js:46-47). There is no drift term and no stall term anywhere.

### Every check that uses it

| Check | Where | Speed used, and its source |
|---|---|---|
| Open track leaves the road (centreline, core roads) | index.js:381 | each station's `sp.v[i]`: the word's own speed, else `opts.designSpeed`, else `vmaxKmh` under `fullSpeed` (:183-186). In the app: 970 everywhere |
| Closed track leaves the road (centreline) | index.js:585 | each station's ghost-lap speed (:192-210): three laps of full thrust and gravity, capped at vmax, no braking. If every road segment has its own speed, those are used |
| Road facing the ground | index.js:354-365 | none: solves for the holding speed. `vmaxKmh` matters only for the away-curving branch |
| Finish and near-closed bends | finish.js:158-168, applied :667, :721 | ghost lap; `vTop` only if there is no speed |
| To floor, Level end | level.js:94, :136, :151, :200-201 | always `V_OPEN` = vmax |
| Sharp corner | sharp.js:111, through `validate` | open probe at vmax; any red refuses |
| Close picks a way | `app/core/closejob.js:97-101`, :137-141 | ghost lap; a way whose lap does not prove is passed over |
| Overlap check verdict | `app/core/overlapjob.js:47-48` | ghost lap when closed, vmax when open |
| Even's sentence | `app/core/evenwords.js:30`, :57 | reads `fHold_g`; vmax open, ghost lap closed |
| Export | fromwords.js:243, :252-257 | a failed lap becomes RED `lap-proof` and **blocks the export** |

**It is not used by** `fN_g`: `load-above-proven`, `load-sustained`, `load-on-the-chassis`, `on-the-stops`, `wall-swerve` (index.js:371-372 and :382-390).

**One mismatch (read).** level.js:200 adds `DF` to the load it compares with `chassisG`. The checker's own 40 g test (index.js:385) does not.

### 150 instead of 200, mass kept at 850 (node arithmetic from the formulas above)

| | 200 | 150 |
|---|---|---|
| Downforce at 100 m/s | 2.40 g | 1.80 g |
| at 460 km/h | 3.07 g | 2.30 g |
| at 970 km/h | 6.46 g | 4.85 g |
| Straight upside-down road holds above | 150 km/h | 200 km/h |
| Top of an R 20 m loop holds above | 42.7 km/h | 44.5 km/h |
| Tightest level crest held at 970 | R 992 m | R 1,266 m |
| Tightest inverted road curving away that any speed holds | R 709 m | R 1,260 m |

- **More often:** `leaves-surface` (open), `lap-proof` (closed export), `no-speed-holds`; refusals `FINISH_LEAVES_ROAD`, `FINISH_NEAR`, `FLOOR_TOO_SHORT`, `LEVEL_LIFTS_OFF`, and `SHARP_TOO_TIGHT` on off-camber corners. (inferred)
- **`holds-above`:** higher speeds shown. A few places leave this list because they become `no-speed-holds`. (inferred)
- **Less often:** no red or amber. Only level.js's upper test loosens, by 1.6 g, because it counts the downforce. (inferred)
- **Unchanged:** every load amber, `wall-swerve`, `downforce-ray-gap`.

The new car's mass is not in your brief. If it is not 850, every figure in the 150 column moves.
The stall when pressed low acts where load is high, while these checks bite where load is near zero, so I expect it to matter little here. (inferred)

---

## 3. Old figures held as literals outside limits.js

### Shown to the user

| Where | Text or figure |
|---|---|
| `README.md:124` | "the car's top speed, 970 km/h" |
| `README.md:198` | "the checker judges every track against the Mach 6" |
| index.js:132 (tooltip) | "the car's downforce is one ray to the road, 1 m ahead of it, so a gap under it takes all the downforce" |
| `src/export/pitlane.js:143` | same claim, without the 1 m |
| `labels.js:18` | "the car loses all its downforce over it" |
| index.js:127 (tooltip) | "about 25 g (an earlier reading gave about 20 g)" |
| index.js:128 (tooltip) | 47 g, 6.2-9.2 g, 40 g, 63 g, 62 g |
| index.js:129 (tooltip) | 85°, 819 km/h, 3.16 g, -1.67 g, "the bar is 3 g sideways", 1 g |
| index.js:125 (tooltip) | "56-62 g held for about 2 s" |
| `labels.js:33`, `:34` | "63 g for about 7 s", "62 g"; "3.2 g, which recovered" |
| `src/export/fromwords.js:308` | "over 55 g for more than 0.5 s" |
| `CHANGELOG.md:1112` | "200 N for every metre per second", "about 6.5 g at 970 km/h", "97 km/h", "tighter than about 700 m" (history; a new entry is probably right, not an edit) |

`labels.js:48` says "nothing curves it toward the car: no speed holds the car on it". Since the downforce was counted, a straight inverted road IS held, so the words are already loose. (inferred)

### Used in a calculation

| Where | Figure |
|---|---|
| `raygap.js:48` | `PROBES = [0.1, 0.25, 0.5]`, the probes short of `aheadM`; the 0.5 is not `fullWithinM` |
| `scripts/platform_test.js:314` | `6.5 * G`, `375`, `10°`: a copy of `reach`. Its falls are `JUMP.gLow`/`gHigh`, not `MACH6.jumpG` |
| `passclear.js:39` | `CAR_MARGIN_M = 3.1`, from the Mach 6's box (2.42 m) and camera (3 m) |
| index.js:38, :51 | `TUBE_MIN_W = 9.74` (camera), `STACK_CAR_W_M = 2.0` (collider box) |
| `layout.js:46` | `T180` 2.67 x 6.67 m. This disagrees with the 2.0 m box at index.js:43 |
| `src/doc/connector.js:38` | `speedKmh: 300`, a choice, not a car figure |

I found no `200` or `850` standing for the car's downforce or mass in `src/`, `app/` or `tools/` code outside limits.js.

### Comments only (stale if the figure changes)

- index.js:147-148 (2.4 g at 100 m/s); raygap.js:4-7 and :18 (0.4, 1.0, 0.5, 0.9); level.js:17 (970), :165 and :197 (40 g).
- sharp.js:16, turnby.js:22 (970); finish.js:197 (460); vocab.js:19, :22, :143-147; layout.js:8; catch.js:19.
- `app/validate-ui`: panel.js:5, index.js:5 (970) and :129 (460), colour.js:10-12, graph.js:12, jumparcs.js:2. index.js:9 still says "20 g", already wrong.
- `app/markers/index.js:6`; `src/core/README.md:62` (970, 40 g) and :163 (1 m ray, 348.7° at 31 m).

---

## 4. Tests that hold an old figure

### Will fail at 150 N per m/s

| Test | Why |
|---|---|
| `test/validate_fullspeed.test.js:59`, "a crest the downforce holds is not red: R 3000 m at 970 km/h pulls -1.47 g, and 6.46 g of downforce keeps the car on it" | line 62 pins `6.46 ± 0.01`; it becomes 4.85 (read + arithmetic). The crest itself still holds |
| `test/core_finish.test.js:148`, row 13 | line 161 expects the car to leave first at s 1190-1220. My centreline model gives 1,204 m at 200 (the test says about 1,206) and **about 900 m at 150** (inferred) |

### Pass, but the title or comment goes stale (they compute from `MACH6`)

- validate_fullspeed.test.js:48-51 (6.46 g; "+1.3 at 460, -4.9 at 970" becomes +0.52 and -6.49), :76 (42.7 km/h), :85 title "above g·m / 200 = 150 km/h", :89 "41.7 m/s".
- `test/validate.test.js:45-47`: "11.85 m/s at R 20" becomes 12.35.
- `test/core_sharp.test.js:146`: "308.5 m". My formula gives 308.5 at 200 and 394.4 at 150. The number is not asserted.
- validate_fullspeed.test.js:92 (inverted, R 200 m) stays red.

### At risk: a fixture sits near the hold limit (inferred, needs a run)

- `test/core_finish.test.js` rows 5, 10, 11, 12, 14, 17: Finish must still find a road that holds. Row 12 also wants the roll last and under 2,000 m.
- `app/test/overlap-lap.test.js:23`: the first lift-off must stay between s 1400 and 1600.
- `app/test/sculpt-even-banked.test.js` P1-P3, `sculpt-even-sentence.test.js` E1-E2: need stations where the old road holds and the new one does not.
- `app/test/core-leveltail.test.js` rows 3 and 4: fixed tails of 200, 250 and 300 m must still hold. My rough estimate says they do.
- `test/core_close_best.test.js`, `core_close_banks_lap.test.js`, `core_finish_bank.test.js`, `core_finish_joints.test.js`, `core_close_joint.test.js`, `app/test/core-bank-lap-pins.test.js`: which route is chosen depends on the hold. Several rows are skipped without private tracks.
- `test/core_level.test.js`, `core_level_end.test.js`: lengths are found, not pinned, so they should pass.

### Pin another car figure

| Test | Figure |
|---|---|
| `test/validate.test.js:217`, "MACH6 defaults are the FINDINGS numbers" | 25, 90, [3.2, 6.3], 10, 6.5, 375, 5.9, 2, 50, 970, 460, and the whole `accel` table. **It does not include `downforce` or `downforceRay`** |
| `test/validate.test.js:196` | 970 cap |
| `test/validate_speed.test.js:79`, `:87`, `:96` | 970; 24.71; the table's points |
| `test/validate_speed.test.js:30`, `:38` | 25 g, 90 g |
| `test/validate_chassis.test.js:53`, `:74`, `:100`, `:126` | 25; 40; {60, 3, 1}; the words |
| `test/validate_sustained.test.js:42`, `:76` | 0.5 s; 55 g and 0.5 s |
| `test/validate_jumps.test.js:79` | 10°, 6.5 g, 375: 23.876 m and 189.926 m |
| `test/validate_load_mutation.test.js:19`, `:23` | need the exact source text `suspensionStopG: 25,` and `chassisG: 40,` |
| `app/test/validate-ui.test.js:28-34` | 25, 90 |
| `app/test/validate-ui-panel.test.js:134` | 970 |
| `test/doc-jump.test.js:77`, `test/markers_track.test.js:119` | 460 |
| `test/core_close_banks_lap.test.js:149` | 460 as a literal |
| `test/core_level_end.test.js:180` | 970 as a literal, 40 g |

### Pin the ray

- `test/validate_raygap.test.js:29`, `:35`, `:40`, `:44` ("0.4 m up, 1 m long: 0.6 m down"), `:73`, `:147`.
- `test/core_xsec_math.test.js:72`: 1.0 m gives 283.566°, 319.241°, 332.053°, 348.732°, 354.096°.
- `test/core_xsec.test.js:56-57` (355° refused at 31 m); `app/test/core-xsec.test.js:91` (348.732 in a stub).
- `test/validate_xsec.test.js:187`. These use `MACH6.downforceRay` and pin no number: `validate_raygap_lean`, `export_apron`, `export_pitinfill`.

### Test files covering `src/validate`

`test/`: validate, validate_bank_cup_edge, validate_bounds, validate_chassis, validate_fullspeed, validate_head, validate_heap, validate_incremental,
validate_jumps, validate_lines_between, validate_load_mutation, validate_raygap, validate_raygap_lean, validate_speed, validate_sustained, validate_xsec,
passclear, stacked_not_red, jumpwarn_refusals (all `.test.js`; helper `validate_paths.js`).
`app/test/`: validate-ui, validate-ui-incval, validate-ui-jumpdefault, validate-ui-jumps, validate-ui-panel, validate-ui-worker, core-check-lean, overlap-lap, core-pass-clearance.
Many `core_*`, `doc-*` and `export_*` tests also call `validate`.

---

## 5. Passing a different car

- `MACH6` is the only car object. No document field names a car. (read)
- `validate`, `revalidate` and `linesBetween` accept `opts.car`, merged over `MACH6` (index.js:273, :652).
- `createValidationController(shell, { validate: { car } })` passes it on (panel.js:65, :71), and `live.js:32` hands it to the colours. `handleBounds` accepts `opts.validate` (bounds.js:41).
- **No production code passes a car.** Only tests do: `car: { accel }` in validate.test.js, validate_speed.test.js, validate_incremental.test.js. None passes `car.downforce`.

**Traps**
1. The merge is shallow. `car: { downforce: { nPerMps: 150 } }` loses `massKg`, the hold becomes NaN, and `NaN < 0` is false, so lift-off reds **vanish silently**. Pass both numbers. (inferred from :330, :373, :381)
2. A `car` with `accel` counts as asking for the ghost lap (index.js:190). An open track then uses it unless `fullSpeed` or `designSpeed` is set.
3. `revalidate` compares the speed model and design speed, not the car (:654). After a car change, run a full `validate`.
4. These ignore `opts.car` and always use `MACH6`: finish.js, level.js, document.js, adapter.js, vocab.js, layout.js called without a car, connector.js:161, export/pitlane.js, the panel's words (`findingGroups` calls `reasonText` with no car, labels.js:91) and the graph (checkjob.js:69).

So today, changing the car means editing `MACH6`.

---

## 6. Saved documents

### Where (read)

- `src-tauri/src/lib.rs:98-116`: `<app data>/tracks/<name>.t180track`; identifier `com.solariz3d.t180-track-builder` (tauri.conf.json:5).
- On this machine: `C:/Users/zackn/AppData/Roaming/com.solariz3d.t180-track-builder/tracks`. It exists and holds 17 `.t180track` files. I listed file names only to count them, and opened none.
- 15 start with `eq-`, the prefix for this builder's tracks (coreshell.js:99). The other 2 are not: old word tracks by that rule, which `D.parse` would refuse. (inferred)
- Form: JSON text, schemas `t180b.core/1` to `/7` (document.js:28, :579-585, :615).
- Beside them: `<name>.t180undo` (lib.rs:44). Earlier versions: `track-backups/<name>.<stamp>.t180track` (lib.rs:213-215). Unsaved work: `autosave.t180auto` (lib.rs:320).
- `T180_TEST_APP_DATA` moves all of this for a test run (lib.rs:89-101).

### Running the checks from node (I have not run these)

**The panel's own check:** `createCheckJob().run({ doc, csp })` in `app/validate-ui/checkjob.js:38`. Tests already use it: `test/even_fixtures.js:85`, `app/test/validate-ui-worker.test.js:33`.
```js
const fs = require('fs'), R = 'C:/consonance-scratch/a-l406-limits/';
const D = require(R + 'src/core/document.js'), { createCheckJob } = require(R + 'app/validate-ui/checkjob.js');
const doc = D.parse(fs.readFileSync(file, 'utf8'));
const out = createCheckJob().run({ doc, csp: true });   // out.error, out.result.{ red, amber, info, lap, jumps }
```
It does not build the mesh, so it skips `downforce-ray-gap` and the mesh self-intersection.

**With the mesh and the ray:** `app/core/overlapjob.js:44`. Used in `app/test/overlap-lap.test.js:24`.
```js
const OJ = require(R + 'app/core/overlapjob.js');
OJ.overlapCheck(OJ.resolveDoc(doc), null, { closed: !!doc.closed });   // { overlaps, others, amber (a count), lap }
```
It omits the pass clearance and returns only a count of ambers, so run both. The mesh step is slow: overlapjob.js:58 records about 8 s on a 13 km track.

**Old car against new, without editing limits.js:** neither call above takes a car, so call `validate` directly. The shape is `lapOf` in core_finish.test.js:119; the `car` part has no precedent.
```js
const AD = require(R + 'src/core/adapter.js'), V = require(R + 'src/validate/index.js');
const { path, segments } = AD.toPath(doc, { step: 2 });
V.validate(path, segments, { csp: true, fullSpeed: true, leanLines: true, car: { downforce: { nPerMps: 150, massKg: 850 } } });
```

**Two differences to expect between these calls (read)**
- `toPath` applies `heartlineLift` (adapter.js:656). The app's own resolve applies only `offsetPath` (checkjob.js:53, overlapjob.js:54). On a closed tube that rolls, the direct call can read a different load.
- The check job's shell has no apron getters (checkjob.js:44), so a track with its own apron width, slope or underside depth is checked for pass clearance at the defaults.

---

## Noticed, not part of the job
- The two differences above look like real faults in the app, not only in a node script: the live checker runs through checkjob.js.
- `fullWithinM` and `noneAtM` are dead fields.
- No test pins `downforce` or `downforceRay` as values; only the 6.46 g row would catch a wrong edit to the downforce.
