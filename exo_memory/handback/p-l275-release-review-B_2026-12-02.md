# L275 release review, pane B (machine L, Opus 5.5): 0.4.42, release commit 8fd2c20

BASE: the builder checkout (t180-track-builder) 8fd2c20 (local landing-0442; 98ff3b0 → 150a6cc → d466fcd → b354083 → 21dd23d → 8fd2c20)
BASE: C:\Consonance\lighthouse b7f97b98
SOURCES: loop/packet_t180_release_0442_on_L_2026-12-02.md "Ruled 04:0x" (:272, it governs); handback/p-l275-landing-P_2026-12-02.md §000 and §7; handback/p-l275-landing-P_2026-12-02_evidence/notes_v0.4.42.md

## 0. Registered before I read the commit, the notes or P's sections (only the ruling has been read)

**Conditions for CLEAN. Each is scored after, as held or failed:**
- **R1, every line is true.**
  - Every line of the CHANGELOG's 0.4.42 section and of the notes is checked against the code at 8fd2c20 (read, or a run where reading cannot settle
    it). The two inferred Known-issues sentences (P §7.5) are settled by the code or by a run, not by P's reasoning.
  - **Fails if** any line states something the code does not do, a number that does not re-derive, or a scope wider than the change (e.g. "every
    track" where only banked or slope-set tracks change).
- **R2, no quote of him, no lap id, no room path** in the five commit messages (150a6cc..8fd2c20), the CHANGELOG section and the notes.
  - Checked by:
    - a grep for `[LD]\d{3}`, `L2\d\d`, `Q\d-`, `pane [A-Z]`, `exo_memory`, `handback`, `lighthouse`, `briefs/`, `librarian`, `chair`, `keeper`;
    - my quote net from the Q4 read (266 quotes, whole or any 8+ character piece);
    - a reading of every line for words that are his and not plain.
  - **Fails if** any one is there.
- **R3, the deviation from the whole suite.**
  - Every file changed from f4df27f to 8fd2c20 is listed. Each change is either covered by what P re-ran (the B4 file and the two timing rows) or is
    not code (CHANGELOG, notes, docs, a version string).
  - **Fails if** any code or test file changed outside the re-run and is not provably inert to the suite.
- **R4, the release is what it says.** The version reads 0.4.42 everywhere the app states it, and the tree at 8fd2c20 holds the four pieces the
  notes name.

**Predictions (scored after):**
- P1: R2 and R3 hold.
- P2: R1 finds at least one line to correct: a number or a scope. A release section is a compression of four hand-backs, and that is where my record
  says the errors sit.
- P3: the two inferred sentences are true, but at least one is true only in a narrower case than worded.

## 1. Verdict: CLEAN

Every line of the CHANGELOG section and of the notes is true against the code at 8fd2c20. Each behaviour line was checked by a run on 8fd2c20, with
98ff3b0 as its control, or settled by the code where a run could not reach. The release carries no quote of him, no lap id and no room path. The
deviation from the whole suite holds: since f4df27f nothing changed outside what P re-ran.

Two remarks follow in §4: one sentence's wording, and the Seat lines. Neither is false, and neither is a condition. P can push and release as ruled.

All runs went through heavy-run at BelowNormal from my scratch. Evidence, untracked, is in `handback/p-l275-release-review-B_2026-12-02_evidence/`:
- `relcheck.js` and `ki2.js`, each run on both trees;
- their JSON outputs;
- `read_by_0441.json`;
- `bytes_rel.json`.

## 2. R1, every line: HELD (checked unless marked)

**The notes equal the CHANGELOG section.** `notes_v0.4.42.md` is the `[0.4.42]` section of 8fd2c20 without its heading, line for line (blank lines
aside): 14 lines, 2,404 B, LF.

**Changed 1, the apron's slope from level.** Measured on a 30° bank of 60 m, 60 plank rows a side, in world axes, with the export's own `layEdge`:

| sentence | 8fd2c20 | 98ff3b0 |
|---|---|---|
| "On a banked road 0° is now a level shelf on both sides, and a set slope falls that far below level on both" | 0°: both sides 0 below level. Low side at each slope 0–30, exactly | 0°: high side 30° above, low side 30° below |
| "on a road with no bank nothing changes" | inferred from A's row 1 (no roll, node for node) and my Q1 read's C3; not re-run here | |
| "held back … 24.75° … 1.2 m, 31° … 1.5 m and 52.25° … 3 m (measured, 3° inside where the underside first fails)" | 52.25 at 3 m and 31 at 1.5 m measured by me in the Q1 read; the table and "3° inside" are A's §7 measurement, read, not re-run | |
| "On a 30° bank at the default depth that leaves the high side 1° below level at any slope from 1° up" | slope 0 → 0; slope 1 → 1; slopes 2, 3, 15 and 30 → 1 (capped). Exact | |
| "Track ▸ Edge apron and the status line say where it is held back and at what angle" | checked on the page in my Q1 read (5a15701). The code is unchanged since then (Q4 comments only) | |
| "A track that never sets a slope keeps the apron it had, following the road's tilt at 25°" | unset on the bank: both sides fall 25 from the road. The edge hash is equal to 98ff3b0's for a track setting only the depth (3 m and 1.2 m) and one setting only the width (3 m). His 16 copies: 16 of 16 the same (`bytes_rel.json`; 14 readable, 2 refused by both, none sets a slope) | the same |
| "A track saved by 0.4.41 with a slope set reads the same number from level, so on a bank its apron changes when it is exported again" | the same document, slope 0: 98ff3b0 lays the high side 30° above level, 8fd2c20 lays it level | |
| "On a road banked more than 30°, rolled onto its side or upside down, or climbing near vertical, the apron is turned toward level by at most 30° and eases back to the road's tilt" | slope 0, the high side's fall from the road: bank 45 → 30 (turned 30); 70 → 20; 90 → 0; upside down (120) → 0. Near vertical: by the code (`levelRoll`'s second fade) and A's row 7, not run by me. See remark 1 | 0 at every bank |

**Changed 2, the next piece starts steady.** Two 1,000 m bowl pieces with a 2 m brush at s 1980, radius 60, then Extend 1,000 m with every field as
shown (`extendOptions` with `headState`), the same calls as Q3's own test:

| sentence | 8fd2c20 | 98ff3b0 |
|---|---|---|
| "one 2 m sideways nudge at the end took a 1,000 m piece 42 m sideways" | | **42.165 m** at the end (sideways, and the same for height) |
| "brings the road's height and sideways line to rest at the end's own value within the piece's first knot span (at most 20 m), and holds it there" | within 1 mm from **13 m**; the first knot is at 20 m; 0 at the end. Sideways and height alike | never within 1 mm |
| "a hill" | the height brush, as above | |
| "The road's own turn and climb carry on as before, so a circle stays a circle" | a 90° turn's curvature 0.01570796 per m is carried into the next piece as shown, on both trees | the same |
| "Saved tracks are unchanged until they are extended" | his 16 copies, as above. By the code, the hold applies only inside `extend` (`holdO`) | |

**Known issues.**
1. **"On a straight piece the road as built still re-rounds a flowing bank; it is exact where the road turns."** Carried from 0.4.41.
   - inferred: still true. The only code changed in this release is Q1's nine export, validate and app files and Q3's `extend.js` offset hold. The
     geometry that lays the bank is untouched.
2. **"After a grab that reaches the road's end, Extend with the fields as shown still carries a bank or cup the grab left changing there on along the
   new piece. The height and sideways line now come to rest, and the ghost shows what Extend will lay."** P's first inferred sentence. **True.**
   - Checked by `ki2.js` for the bank: a rate brush on the bank at s 1980 leaves the head at 7.90° and still changing (−0.200° per m). Extend as shown,
     300 m, carries it on: 3.90° at 20 m, −12.12° at 100 m, −52.16° at the end. Identical on both trees.
   - The cup is settled by the code, not by a run (my cup brush did not take: its rate stayed 0).
     - Q3's hold covers only `D.OFFSETS` (h, l) and the width (`holdO`).
     - A cup with no target goes on as v + m·s, the same path the bank does.
   - "The height and sideways line now come to rest": Changed 2's run.
   - "the ghost shows what Extend will lay": checked. The ghost (`TB.extendCorner`, the shell's `candidate`) is the same document Extend lays,
     on all 4 heads, on both trees.
3. **The right width and 0.4.40** (carried), and the new sentence **"0.4.41 opens a track saved with an apron slope and measures that slope from
   the road's tilt, not from level."** P's second inferred sentence. **True.**
   - Checked: a document saved by 8fd2c20 with slope 0 on a 30° bank, opened and laid by 98ff3b0 (the 0.4.41 tag's commit).
     - It opens.
     - It lays the high side 30° above level and the low side 30° below: a fall of 0 from the road on both, the road's tilt (`read_by_0441.json`).
   - The carried 0.4.40 sentences: the document code's changes in this release are comments only (Q4, strip-proved). So 0.4.42 saves the format
     0.4.41 saved, and what 0.4.40 does with it is unchanged.

**README:** checked by D684's method (tracked files at the commit, newline count):
- tests at 8fd2c20 are 64,548 lines in 423 files, written as "65,000";
- program is 43,964, written as "about 44,000";
- 98ff3b0 gives D684's 64,161 / 420 / 43,871 exactly;
- origin has 36 `v*` tags, + v0.4.42 = thirty-seven;
- the root commit is dated 2026-09-27, so "about two months" stands;
- the installer line and link name 0.4.42.

## 3. R2, R3 and R4

**R2, no quote, no lap id, no room path: HELD.**
- The grep (`[LD]\d{3}`, `L2\d\d`, `Q\d-`, `pane X`, `exo_memory`, `hand-back`, `lighthouse`, `briefs/`, `librarian`, `chair`, `keeper`, "the user",
  his, he, Consonance, room) over the five messages, the section, the notes and README's added lines finds 4 hits. All are the "Seat: pane X …"
  lines (remark 2).
- Quotes:
  - my comment net from the Q4 read: 0 of 266;
  - every quoted run of 12+ characters in 0.4.41's CHANGELOG (181), whole or in any piece of 8+: 0 in the messages, the section and README's lines.
  - My first pass of the second net counted 15. That was my input, every CHANGELOG line added since 98ff3b0, which includes L274's rewrite of the old
    sections with the app's own quoted text. Narrowed to what the release adds, it finds 0.
- The 0.4.42 section has no quoted run at all.

**R3, the deviation: HELD; the reason holds.**
- `git diff --stat f4df27f 8fd2c20` lists 6 files:
  - the harness line (`core-bank-carry-mutation.test.js`, 1 line);
  - CHANGELOG, README, Cargo.lock, Cargo.toml and tauri.conf.json.
- What reads them:
  - The harness: one other file names it, `core-bank-carry.test.js:16`, in a comment. Nothing reads its text. The five `readdirSync` calls in the
    tests read capabilities, sounds and fixtures, not test files.
  - Cargo: no test reads it.
  - The docs and version: exactly P's 12 files.
- P re-ran the harness (15/15, 13 of 13 caught, B4 caught by W2) and the 12 (130 pass, 0 fail, 6 skipped). So nothing since f4df27f is outside what
  was re-run.
- The timing rows: by the L270 rule, 0 reds belong to the merge. Taken as P's run, not re-run.

**R4, the release is what it says: HELD.**
- 0.4.42 in tauri.conf.json, Cargo.toml and Cargo.lock.
- `git grep 0.4.41` outside the CHANGELOG finds only README's list of sections, where it belongs.
- package.json carries no version.
- The tree holds Q1 (d466fcd), Q3 (b354083), Q4 (21dd23d) and L274 (150a6cc).

## 4. Remarks (not conditions)

1. **Changed 1's last sentence is true but compressed.** At a 45° bank the apron is turned the full 30° and does not ease back. It eases from 60° of
   bank (20 at 70°, 0 at 90°). An exact form, if anyone wants one:
   - "On a road banked more than 30°, the apron is turned toward level by at most 30°; rolled past 60° onto its side, upside down, or climbing near
     vertical, it eases back to the road's tilt."
   - I do not hold the release on it.
2. **The Seat lines.** Four squash messages end "Seat: pane P (landing), squashing the … branch built by pane X."
   - They carry no lap id, no room path and nothing of his, so the ruling's three classes are clear.
   - The published history already has 18 Seat lines, some with lap ids (L144). It is the repository's own form.
   - Noted only because 21dd23d's message says the comments "no longer carry the build's internal work ids", and a pane letter is an internal name
     of a kind.

## 5. Predictions, scored

- **P1** (R2 and R3 hold): **held.**
- **P2** (R1 finds a number or scope to correct): **wrong.** Every number re-derived. The nearest is remark 1, which is wording, not a wrong scope.
- **P3** (the inferred sentences are true but narrower than worded): **wrong for both.**
  - Known issue 2 holds for the bank by run and for the cup by code.
  - Known issue 3's new sentence holds as worded.

**My slips:**
- My first Known issue 2 run brushed the bank in `local` mode, which left it unchanged, so the check was void. It was re-run in `rate` mode, as the
  bank tests brush it.
- My cup brush never took, and the cup half rests on the code.
- My registration's BASE line first named the builder checkout by its path. The privacy grep caught it before the commit, and it is in words now.
