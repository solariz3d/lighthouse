# Handoff, D to L, 2026-12-08 (written 12:1x D by the librarian at his "comprehensive audit into our work for the laptop handoff for tonight")

**CLOSED 12:3x D, read §7 first: everything in §2 is now on origin or in the release, checked.**

**Budget first.** His 06:26: "we are 20% away from using up our whole week usage till friday afternoon". L runs on the same
subscription, so the hold carries over: one ladder step per night at most, no stacked builds, no extra read rounds.

## 1. Where the AI line is (T-180, TH)
- State and the ladder: `loop/handoff_t180_ai_car21_2026-12-08-D.md` (read it first; it carries every finding with its sha).
- Base: plain car21 (arm c21) laps TH (~101-102 s) and lands the jump. His lap A 88.534 s; his ideal 87.861 s (P envelope 360049392).
- car21b, c, d each stacked 3-4 changes and each crashed somewhere new (P §38 4f01c16d6, §40 9e2e25c18; C §10 0f22a9708, §10.8 dd927dd1d;
  B §11.9 88018ca41, §12.10 9bc4e0d7f).
- **Next step, ladder 1: gears only**, on c21. B's fix (a)+(b) in `t180_c21d.lua` D.stepDown (B §12.10, "The fix"); red row G3 at
  driver b-d706-car21d e429d5e6f; G1 amended by name. Arms: gear vs c21. Bar: laps TH clean, engine rpm follows the engaged gear.
  This is also his "barely reving" (05:08).

## 2. What D must push and release before L can work (checked 12:1x D by du, ls, git ls-remote, gh)
**His 12:13 catch:** "make sure all relevant info is double checked, especially a release to carry the relevant bigger files and replays.
I know you didnt do that". He was right: the first version of this table named three small files and no replays, no cars, no records.

### Git (origin branches)
| what | where | state at 12:1x |
|---|---|---|
| lighthouse main | Desktop checkout | 13 commits local; origin has 9e2e25c18 not here. Chair pulls, then pushes |
| O's arm split, tow + lap cut | t180-ai-driver `o-d706-armpass` a1bed40 | NOT on origin. O pushes |
| E's run harness | t180-ai-driver `e-d706-car0` | local ce8e3a1, origin 38e10a59a. E pushes |
| B's car21 drivers | b-d706-car21, 21b, 21c, 21d e429d5e6f, 21s, 21t | on origin |

### Private release `d706-to-l-2026-12-08` on solariz3d/t180-ai-driver (PRIVATE, checked by gh), every asset in a sha256 MANIFEST
Each asset under 2 GiB (split the replays by track if needed). Lap data and car files go here only, never git.
| asset | source on D | size (du) | why L needs it |
|---|---|---|---|
| replays | `C:\consonance-scratch\o-d690\replays\` (108 .acreplay; lap A 130926-180804 is in it) | 3.1 G | P's envelope and ideal lap, lap A, C's slide reads |
| replay parser | `C:\consonance-scratch\realtyre\` (analyze.js sha256 0aa50e50…, acreplay.js, the rest) | 588 K | every reader of his replays requires it |
| his recorder files | `C:\consonance-scratch\a-d706\his\` | 13 M | his inputs (Fable 8) |
| P's scoring data | `C:\consonance-scratch\p-d706\envelope\` (352 K) and `p-d706\tech\` (ref_rows.tsv; 4.4 M) | ~5 M | envelope check(), lap A rows by section |
| C's grip readers' scratch | `C:\consonance-scratch\c-d706\v3\` | 152 K | read21c, ceil230, brake21c inputs |
| car21 base tree | `C:\consonance-scratch\b-d706\run21\cars\car21` + car21.sha | 181 M | the base every car21 build starts from |
| car21d tree | `C:\consonance-scratch\b-d706\run21d\cars\car21d` + car21d.sha | 182 M | ladder step 1 is built from it (B §12.10's fix) |
| run records | `e-d706\p1\car21`, `car21b`, `car21c`, `car21d` (rec/ 86+235+76+105 M) + each -csp.log and -log.txt | ~0.5 G | the c21 control laps and the failures, for comparison |
| E's staged cars, AS THEY RAN | `C:\consonance-scratch\e-d706\car21-p70` and `e-d706\car21d` (+ each .sha) | 181 M each | the run car is B's tree PLUS E's 0.70 sweep file (mkcar21d.js:2-3); B's tree alone is not what ran |
| E's staging and post-run files | `e-d706\mkcar21*.js`, `mkpostrun21*.js`, `postrun21*.sh`, `passes21d.js`, `p1\d706-car21*.run.ini` and `.cmd` | small | how each run was staged and checked |
| seats' scratch-only tools | P: `p-d706\*.js` (28, incl. score21c/d, give21d, passes21d, sec37c); C: `c-d706\*.js` (15, incl. grip21, r1bscore); O: `o-d706\probe21d.js`, `cmpok.js`, `treediff.js` | small | found by `comm` of scratch .js against every .js on origin's hand-back evidence: none of these is on git |

Left out on purpose: `c-d706\car17r` (1.5 G) and C's other car17/jackfit/ps copies (not on this ladder); the `e-d706\p1` runs
before car21 (15 G in all).

### The double check (the step that was missing)
1. E builds the release with `MANIFEST.sha256` (one line per file: sha256 and path).
2. E then DOWNLOADS every asset back into a fresh folder and runs `sha256sum -c MANIFEST.sha256` there. The hand-back carries the
   count (N of N OK) and each asset's size. An upload alone is not the check.
3. The librarian reads the hand-back and checks the asset list against this table by name.
4. **The third check, that the SET is complete and not only the bytes:** from the downloaded folder only (scratch renamed out of
   reach for the run), E runs P's `sec37b.js` on the car21 record against lap A's rows, and C's `slide21.js` (run21 data, the car21 record, lap A's
   replay, through the realtyre parser). Both must print their committed outputs (P §37: car21 101.003 s; slide21's public output
   sha256 7ec5d4e91dbc951b, C §10.7). A missing file
   shows as a require or open error. No AC.
5. On L, L's librarian downloads, runs `sha256sum -c` again, and checks L's CSP and TH layout against the records' track hash
   (each run's track-before.json) before any run.

Inferred, to check on L: whether L already holds any of these (it held car14-17 and the run 7-11 records on 12-07).

## 3. Room items still owed (loop/OWED.md, open rows)
- D: pull, rebuild and restart (D694, L300 guard, L301 holds); D: the car15-17 line files' sha256 check (L302).
- L: the 13 old origin branches, each ruled before any merge or delete; native door: CC 2.1.337's pipe name
  (`\.\pipe\LOCAL\cc-msg-*`) refused by native_door.rs parse_token_file; tier/lap gate misses `Set-Location; git commit`;
  heavy-run.js stale-lock takeover; leftovers.js 120-min line.
- LAP.md: L309 still reads `parallel` (the prune; D698 landed its removals at 0888bc1a3): close or rule on L. D706 open.
- D: the room stalled ~8 h on an expired login overnight (librarian 12-08 "04:37"): proposed a watch that tells his phone. Not built.

## 4. His decisions waiting (none blocks ladder step 1)
1. Wipe the suction figure and his mass from public git history, or current files only? (asked 05:36; current files count 0, 4e9d530d4)
2. Where his TH setup is saved, if anywhere (B §10.7 found none; the AI picks gearing by rule).
3. Older: the difficulty slider's two choices; the launcher plan's six questions; the Third Place's fused-sense record (OWED).

## 5. Rules that hold
Never OneDrive between D and L; private release or origin branches only. Credential scan before every push. No lap data, car-author
files or his car's figures (mass, suction, lut values) in git. One AC session at a time; no visible windows; never close an acs.exe
a pane did not start. G: is his games drive, read only. One change per build; each must lap clean before the next.

NEXT: chair (D) pushes lighthouse main after the credential scan, O pushes o-d706-armpass, E pushes e-d706-car0 and releases the
scoring data privately, before the laptop opens; L's librarian checks each sha on arrival, then routes ladder step 1 to B.

## 6. Found while auditing (12:1x D): the suction mask hit row numbers too
B's suct.js (§12.8-12.9) replaces the figure as a bare number on any line that names suction. In `librarian/2026-12-06.md:936` it
turned C's falsifier "rows 200-320" into "rows <masked>-320": a row number equal to the figure was masked with it. So the masked lines
may have lost other numbers the same way. Owed, B, just do it: list every `<masked>` its two commits wrote (c59e75bc8 and B's own
mask commit) where the original token was not the figure in a suction context, and restore those by a forward commit (history keeps
the originals). C's falsifier is rows 200-320 (`handback/p-d706-grip-C_2026-12-07.md` §10.5).

## 7. Close state, 12:3x D (the close as a lap, run by hand; the §2 git table above is the 12:1x state)
- lighthouse main 06c44fce7 on origin (0 0 with D). t180-ai-driver: `o-d706-armpass` a1bed405177, `e-d706-car0` ce8e3a1bd989, B's
  car21 drivers (21d e429d5e6f). All checked on origin by `git ls-remote` / `merge-base`.
- Release `d706-to-l-2026-12-08` (PRIVATE): 7 assets, MANIFEST 2150 files; E's download check PARTS 6/6, MANIFEST 2150/2150, and
  from the downloaded copy only sec37b 101.003 s and slide21 7ec5d4e9… matched (`handback/p-d706-runs-E_2026-12-07.md` §86: sizes,
  what was left out and why, relguard for scripts with a hard-coded `C:/consonance-scratch/` path). Every §2 row found by name in the
  MANIFEST by the librarian (`librarian/2026-12-06.md` 12:34).
- Non-author read (O, `handback/p-d706-readcar0-O_2026-12-07.md` §75): no blocker; L can start ladder step 1 from origin and the
  release alone. Note: probe21d.js reads `driver/car21/bench21.lua` from a driver checkout (b-d706-car21d on origin); not on ladder 1's path.
- **On arrival (step 7):** download the release into an empty folder, `sha256sum -c PARTS.sha256` and `MANIFEST.sha256`, unpack under
  `C:\consonance-scratch\`, re-run the two reproductions, and check L's TH against a record's `-track-before.json`, before any work.
- Not in the release: his [T4] practice of 12-08 (`Documents\Assetto Corsa\jump_practice\2026-12-08_122724_[T4].tsv`,
  recording at 12:27) unless he asks for it.
