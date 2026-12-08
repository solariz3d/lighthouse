# Handoff, D to L, 2026-12-08 (written 12:1x D by the librarian at his "comprehensive audit into our work for the laptop handoff for tonight")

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

## 2. What D must push before L can work (checked 12:1x D)
| what | where | state |
|---|---|---|
| lighthouse main | Desktop checkout | 9 commits not on origin (4b8cb928d back to cce3561d5); origin has 1 not here (9e2e25c18) |
| O's arm-split tow + lap cut | t180-ai-driver `o-d706-armpass` a1bed40 | NOT on origin (2 ahead of origin/main in o-d706/wt-arms) |
| E's run harness | t180-ai-driver `e-d706-car0` | local ce8e3a1, origin 38e10a59a: newer local commits not pushed |
| B's car21 family drivers | b-d706-car21, 21b, 21c, 21d (e429d5e6f), 21s, 21t | on origin |
| lap data L needs to score: his lap A rows (P's ref_rows.tsv), P's envelope tables, the car21 base tree list | D scratch only | no release yet; private release only, never git |
Inferred, to check on L: whether L holds the car21 base tree (run21/cars/car21) and the TH profile (release l302-lines-2026-12-06).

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
