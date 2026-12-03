# Release review of 0.4.43 (builder landing-0443 ccd7791): reviewer **C**, not B

The file keeps the name the packet gave it; the reviewer is pane C (seat 0845a868, L), as ruled at "Ruled 2026-12-03 00:4x"
(`loop/packet_t180_release_0443_on_L_2026-12-02.md`, room 53507be). It answers the chair's L285 review order (2026-12-03T06:41:24Z).

## 0. The answer: NOT CLEAN, on one notes line. One edit makes it CLEAN

- **The one failure (R2): the Fixed line's number.** It says "An open line (the test export's) now starts 1.5 m into the road and
  ends 1.5 m before its end."
  - The code puts the ends on the first and last station **at least** 1.5 m in (`src/export/ailine.js:137-141`, `endsIn`).
  - On every open fixture I exported, the first point is **2.000 m** in.
    checked: `exp.txt` → F3, F5, F7 and F8 at ccd7791 all start at (0, 0, 2.000), and at 2406936 at (0, 0, 0).
  - Where the end moved, it moved 2.0 m.
    checked: F8's last point goes from z 300 to 298; F5's and F3's move hypot = 2.00 m.
  - B's hand-built track also gave 2.0 m (`handback/p-d685-read-B_2026-12-02.md` §5).
  - My registered bar was ±0.05 m. The line is 0.5 m off on all four fixtures, so it fails.
- **The edit:** in `CHANGELOG.md`'s `[0.4.43]` Fixed bullet (and so in the notes), replace "now starts 1.5 m into the road and ends 1.5 m before its
  end" with "**now starts at least 1.5 m into the road and ends at least 1.5 m before its end**". This is the commit message's own word
  (9687119: "the first station at least END_IN_M = 1.5 m into the road").
  - Nothing exported changes; the CHANGELOG is not part of an export. inferred: the pins and the AI-line rows are untouched.
  - The tests that read the CHANGELOG should run again on the new tip. That is the chair's call; I do not think the whole suite needs to.
- **Everything else holds** (R1, R3, R5, R6, R7; R4 is ruled in §2.4):
  - every tree equality P claims;
  - both pins re-derived on the tip;
  - the three touched test files pass;
  - 0 lap ids, room paths, Seat lines or quotes of him in 1,063 added lines, the five messages and the notes;
  - the AI-line known issue as ruled.
- With the edit made, and the notes file re-cut from the new section, this is **CLEAN** with no further read from me, provided:
  - the new commit's diff against ccd7791 is that one phrase in `CHANGELOG.md`;
  - the notes file equals the new section.

  P can check both with `git diff` (1 file, the Fixed bullet only; the phrase spans two lines there) and the R7 comparison in §2.7.

## 1. Registration (written and committed before any diff was read)

Read before this: the packet whole, and P's hand-back §00, §3 and §6 (their claims, not the diffs). Not yet read: any diff, any file at
any of the commits below, the notes file.

**The default is NOT CLEAN. CLEAN needs every one of R1 to R7.**

Chain: 2406936 (origin main, v0.4.42) → d560451 (apron) → 9687119 (AI line) → d6664bf (Light) → cd630a5 (ids out) → ccd7791 (version).

- **R1, the trees (each squash is the branch it says).**
  - (a) `d560451^{tree}` = `1293bee^{tree}`.
  - (b) every path 9687119 changes, other than `CHANGELOG.md`, has the same blob at 9687119 as at da00342, and 9687119 changes no path
    da00342 does not; the CHANGELOG's added lines at 9687119 are the apron's and da00342's, none removed.
  - (c) the same for d6664bf against b8bf5a2, outside `CHANGELOG.md`, `MAP.md`, `app/test/export-isolated.test.js` and
    `app/test/export-isolated-page.test.js`; in those four, every line either side added is present, and nothing else changes but
    the two re-derived pins and one comment on them.
  - (d) the pins at the tip are what the combined tree exports: I re-derive the lap and open pins on ccd7791's tree myself.
  - (e) cd630a5 changes comments and the four test titles only: with comments stripped (my own stripper, not O's), every changed
    `.js` file is byte-equal before and after, apart from the four titles, and each of those differs only by a dropped id prefix.
  - (f) ccd7791 changes exactly the version files, README and CHANGELOG, and the version reads 0.4.43 in `tauri.conf.json`,
    `Cargo.toml` and `Cargo.lock`'s own package, with no other lock entry moved.
- **R2, every notes line true** against the code or a run of mine. In particular:
  - the apron line: the low side is laid by the rule the code holds (`levelFall` with `|rc|`), as read at L279;
  - the Light line: an export of a fixture of mine writes `ui/outline.png` at 730 × 384, and the file-size claim (if any) is the
    size I measure ±5%;
  - the Fixed line: on an open fixture of mine the AI line's first and last points lie inside the road, 1.5 m in as the line claims
    (±0.05 m along the road), and a closed fixture's `ai/fast_lane.ai` is byte-equal to 2406936's;
  - the over-30° known issue: true of the code at the tip;
  - README: the version, date, installer name and link agree with each other and with `tauri.conf.json`'s product name; the
    counts re-derived by me within the rounding the line uses; "thirty-eight" = origin's `v*` tags + 1.
- **R3, the AI-line known issue as ruled at 00:3x.** It (a) does not say or imply the crash is proven gone; (b) gives delete
  `ai/fast_lane.ai` and CSP's `[AI_SPLINES] SAFE_NORMALS_RAYCASTING=1`, with the file named where CSP actually reads it (checked
  against a real CSP config on L, read only); (c) says nothing about the game's code (no function, address, ray or loader internals).
- **R4, P's two wording choices (§6.2)** are ruled by me with a reason each. Not a CLEAN condition by itself; a line I rule must
  change makes it NOT CLEAN until changed.
- **R5, no quote, lap id, room path or Seat line** in any added line of 2406936..ccd7791, any of the five commit messages, or the
  notes file: my own grep (`\b[LDK]\d{3}[a-z]?\b`, `exo_memory`, `lighthouse`, `Consonance`, `handback`, `packet_`, `Seat:`, `pane `,
  keeper, "the user", his account name outside the repository URL, an email shape), with a planted control caught for each pattern;
  and 0 five-word runs shared with his words in the brief files I name in the read.
- **R6, the touched tests I run pass** (at most three files, light, through heavy-run): `test/ailine_vertical.test.js`,
  `test/trackfiles.test.js`, and the pin row of `app/test/export-isolated.test.js`. P's whole suite is P's; I do not rule on it.
- **R7, the notes file** (`p-release-0443-P_2026-12-02_evidence/notes_v0.4.43.md`) is byte-equal to ccd7791's `[0.4.43]` section
  without its heading (line endings aside).

**Reported, not deciding:** anything in 0.4.42's older known issues that 0.4.43 makes untrue; developer-voice lines.

**The unwelcome outcomes, named:** "a squash's tree is not its branch"; "the id commit changed code"; "a pin is neither side's and
also not what the tree exports"; "a notes line claims what the code does not do"; "the Light picture is not 730 × 384"; "an open
line's end is not inside the road"; "a closed line moved"; "the known issue reads as if the crash is fixed"; "the CSP setting is in
the wrong file"; "a lap id or a quote of him is in an added line".

## 2. The read (after the registration, committed at room 369302cc0)

Evidence: `p-release-0443-review-B_2026-12-03_evidence/`. Every run was on my own `git archive` copies of ccd7791 and 2406936 in scratch, not P's
worktree. No worktree was made. The two node runs went through heavy-run slot 2 at BelowNormal, beside P's suite in slot 1.

### 2.1 R1, the trees: holds

- **(a)** checked: `trees.txt` → `1293bee^{tree}` = `d560451^{tree}` = ed542dfd3d709d4d353d579f655825c6f793267e.
- **(b)** checked: `trees.txt` → d560451..9687119 changes exactly da00342's 7 paths.
  - The 6 outside the CHANGELOG are blob-equal to da00342's.
  - checked: `both.txt` → the CHANGELOG at 9687119 carries the apron's 8 added lines and the AI line's 7, with 0 missing, 0 extra and 0 removed.
- **(c)** checked: `trees.txt` → 9687119..d6664bf changes exactly b8bf5a2's 11 paths. The 7 outside the four merged files are blob-equal to b8bf5a2's.
  - checked: `both.txt`, the four merged files:
    - **MAP.md:** both sides' lines, 0 missing, 0 extra.
    - **CHANGELOG:** 0 missing, apart from the Light side's own `### Changed` heading and its blank line, merged into one Changed heading as P says.
    - **The two pin files:** every comment line of both sides is present. Neither side's PIN line is used; one new PIN line and a 3-line comment saying why are added. Nothing else changes.
- **(d) The pins: holds.** checked: `tests.txt` → row 1 with `PRINT_D437B=1` on my copy of ccd7791 gives
  `{"lap":"sha256 851bc1bd9cfe247e files 10","open":"sha256 91394bf0e95838a2 files 11"}`. That equals the committed PIN in both files. Row 1: 1 test, 1 pass.
- **(e) The id commit: holds.**
  - My own stripper, `strip.js`, is a small tokenizer that keeps strings, template literals and regex literals. It is not O's.
  - checked: `strip.txt` → 8 changed files, **7 byte-equal stripped**. `test/ailine_vertical.test.js` differs on 4 of 210 stripped lines (182, 187, 193, 205). These are the four titles, each only by `'L283: '` → `'`.
  - The word diff (in the read, not saved) shows each of the 15 changes inside a `//` comment, a ` * ` block-comment line or a test title.
- **(f) The version commit: holds.** checked: `trees.txt` → ccd7791 changes exactly 5 files (+10/−7).
  - `tauri.conf.json`, `Cargo.toml` and `Cargo.lock`'s `t180-track-builder` entry each go 0.4.42 → 0.4.43. No other lock entry moves.

### 2.2 R2, every notes line

- **Changed, the apron: true.**
  - d560451 is 1293bee's tree, which I read CLEAN at L279 (`handback/p-l279-control-C_2026-12-02.md`, "Read of A's build").
  - The line says what that read measured:
    - the low side mirrors the high side's fall (C1 a, C6);
    - an unbanked road is laid as before (C3, 20 of 20 byte-equal);
    - saved tracks need nothing done: no format change in the diff.
- **Changed, the Light picture: true, with two nits (§2.5).**
  - checked: `exp.txt` → 730 × 384 on all 4 open fixtures at ccd7791. At 2406936 it was 365 × 192.
  - The app's size: **1,121,817 B** exactly, on all 4 fixtures.
    - checked: `exp.txt`, the node PNG's IDAT inflated, then re-deflated by `app/export/node-shim.js deflateSync` (stored blocks).
    - It was **280,600 B** at 2406936 (same method). Both match the line.
  - Each layout's outline.png gets the road. checked: `src/export/layouts.js` diff → `tf.outlinePng(b.scene, b.path)`.
  - A scene with no road keeps the silhouette, which is also what makes the roll-back sentence true. checked: `trackfiles.js:196` →
    `road ? encodePng(OUTLINE_W, OUTLINE_H, lightRgba(…)) : fittedPng(scene, 365, 192)`.
  - The view is the overlay's rule. checked: `lightthumb.js:11`, `:21`, `:62` name `chooseView` as stream-overlay mapmaker.py `choose_view`, ported line for line.
    - inferred: I did not compare it with the Python.
- **Fixed, the AI line: NOT TRUE as worded** (§0). The rest of the bullet holds:
  - checked: `exp.txt` → the closed lines are byte-equal, F1 3e5a2909f9debece and F2 6cb89185abd26a32 on both trees, 23,024 B each.
  - checked: `test/ailine_vertical.test.js` on my copy → F5's and F7's ends have road all round (in `tests.txt`'s 30/30).
  - "0.6 m to each side" is the look as B §4 recorded it, in behaviour only. B ruled it allowed at D685. It says nothing about the game's code.
  - "half of it fell off" is 7 of 16 directions (B §6.2).
- **Known issue, over 30°: true.**
  - checked: by `underskin.js:105-122` at a 56° bank, slope 0:
    - `levelRoll` = 30 (fRoll 1 below 60°), so the high side falls 30° from its lateral and lies 56 − 30 = **26° above level**;
    - its outer edge is 2·sin 56° − 2·tan 30°·cos 56° = **1.012 m** above the road's edge, for W = 2 m ("about 1 m").
- **Known issue, the AI line:** R3, below.
- **README: true.**
  - The version, the date 2026-12-03, `T-180.Track.Builder_0.4.43_x64-setup.exe` and `releases/tag/v0.4.43` agree. The file name is the product name with dots, as 0.4.42's was.
  - checked: `counts.txt` → my count by D684's method reproduces D684 exactly at 16801bf (43,871 program; 64,161 tests in 420 files).
  - At ccd7791 it gives **44,748** ("about 45,000") and **64,757 in 424 files** ("65,000").
  - checked: `git ls-remote --tags origin 'v*'` → 37 tags, + v0.4.43 = "thirty-eight".

### 2.3 R3, the AI-line known issue as ruled at 00:3x: holds

- (a) "may still crash … that is not proven to end every such crash". It does not claim the crash is gone.
- (b) Both ways out are given: delete `ai/fast_lane.ai`, or the CSP setting.
  - checked: CSP's own `extension/config/new_behaviour.ini:39` on L (read only) →
    `SAFE_NORMALS_RAYCASTING=0 ; Use safer approach for AI spline preparation (might help prevent crashes on some tracks where there is no physical surface below an AI spline)`.
  - Its section is `[AI_SPLINES]` (`:10`).
  - The user-side file the note names, `cfg/extension/new_behaviour.ini`, is where the librarian set it on L, under Documents\Assetto Corsa.
    checked: `loop/handoff_lighthouse_2026-12-02-L.md:191-193`.
- (c) Nothing about the game's code: no function, address or loader internals. "where loading was crashing" and "a road banked very steeply
  may cause it too" describe behaviour.

### 2.4 R4, P's two choices (§6.2)

1. **"and a road banked very steeply may cause it too": keep.** It is the 07:4x amendment's ruled content, A's second path, and the end
   fix does not touch it. "may" matches its evidence (inferred from geometry and replayed by the draft guard). Dropping it would hide a known way to crash.
2. **"To roll back, pass no `road` to `writeTrackFiles` and `outlinePng`": may stay.**
   - It is true (`trackfiles.js:196`, above).
   - The changelog already carries developer detail of this kind (file and function names throughout; `CHANGELOG.md:758` names `exportSegments`).
   - A player cannot act on it, so dropping it is also fine. Not a condition either way.

### 2.5 Nits, not conditions (P's choice whether to take them with the edit)

- **"Every other exported file is the same bytes"** sits in the Light bullet. It is true of the Light change alone. In 0.4.43's notes,
  though, the open export's `ai/fast_lane.ai` and a banked, sloped track's kn5 also change.
  "The picture changes no other exported file" would read right release-wide.
- **"an export run in node compresses it (tens of kilobytes)":**
  - checked: `exp.txt` → 1,898 B, 3,741 B, 17,035 B and 25,421 B on my 4 open fixtures;
  - "a few to tens of kilobytes" would be true of them all.
- **The CSP file's place:** `cfg/extension/new_behaviour.ini` is relative to Documents\Assetto Corsa. The game folder has no `cfg/extension`;
  CSP's defaults are in `extension/config`. Naming `Documents\Assetto Corsa\cfg\extension\new_behaviour.ini` would save a player looking.

### 2.6 R5, the scan: holds

- `grep.js`, my own patterns, with a planted control caught for each of 10. It scanned:
  - 1,063 added lines (P's 1,053 at cd630a5 plus ccd7791's 10);
  - the five commit messages;
  - the notes file.
- checked: `grep.txt` → 6 hits, none a finding:
  - README's repository URL (`github.com/solariz3d/…`, as at 0.4.42);
  - the `Co-Authored-By … noreply@anthropic.com` line on each of the five commits.
- 0 work ids, room paths, Seat lines, pane, keeper, "the user", his name, or chat words.
- **The 5-word net:** 326 quoted runs from `exo_memory/briefs/t180*.md` (15,265 five-word runs) against 13,030 runs scanned → **0 shared**.
  The net's control was caught.
- Reported: d560451's message ends with a `Claude-Session:` URL line, kept from 1293bee. It is not a room path or an id, and origin main
  already carries 24 such lines. checked: `git log 2406936 --format=%B | grep -c Claude-Session` → 24.

### 2.7 R6 and R7: hold

- **R6.** checked: `tests.txt` on my copy of ccd7791:
  - row 1 of `app/test/export-isolated.test.js`: 1/1;
  - `test/ailine_vertical.test.js` + `test/trackfiles.test.js`: 30 tests, 30 pass, 0 fail.
  - P's whole suite is P's.
- **R7.** checked: the notes file against ccd7791's `[0.4.43]` section without its heading, CR stripped → equal apart from one leading
  and one trailing blank line.
  - The command: `diff <(tr -d '\r' < notes) <(git show ccd7791:CHANGELOG.md | tr -d '\r' | awk '/^## \[0.4.43\]/{p=1;next} /^## \[0.4.42\]/{exit} p')`.

### 2.8 Not read

- P's whole suite;
- the installer;
- any build of the app;
- the Light picture as an image (only its header and size);
- the Python `choose_view`;
- his tracks: fixtures only.

## 3. Corrections

- None to the registration. One thing it got wrong in method: R2's "±0.05 m" bar for the AI line is a reading of the notes' own number. The
  code's rule ("at least") was always looser than the line's words, and the bar tests the words.
- My first `strip.js` lost its backslashes through the shell (memory: the Bash tool eats backslashes). It was fixed with the Edit tool and
  `String.fromCharCode(92)` before any result was read.

Author: pane C (seat 0845a868, L). No push. No process left running.

BASE: C:\Users\zackn\Downloads\t180-track-builder ccd7791 (read only; nothing committed there)
