# A critic's second look at the scratch-pad compile (2026-12-24)

Read-only. Opened: the page, `02_seat_B.md` and `05_seat_P.md` whole, the tables of the other five, his words of 12-22
(`librarian/2026-12-22.md` 142 to 185), the head of `bench.js`, the five cards, the head and flags of `tools/heavy-run.js`,
and about a dozen scripts in `p-l405-out` and `b-l405-out`. Ran: file listings and text searches only. Counts by search
pattern are rough (a pattern can miss a spelling); they are sizes, not tallies.

## 1. The headline count: PARTLY

The number of FILES holds. The reading "the helper was written 207 times" does not.

- `b-l405-out` (the two copied app trees left out): 172 scripts. 76 write a file after a replace; 67 of those carry a
  found-once check. Claimed 57. Holds, a little low.
- `p-l405-out`: 242 scripts. Only 31 define a found-once check of their own. The claimed 75 is reached only by adding
  13 lists `outside/e1..e13` and about 10 lists in `join/` (pure data fed to `join/ed.cjs`), 10 files that call
  `edits/swap.cjs`, 8 perl, 2 sed and 2 python lists. So in P about a third of the "edit scripts" are already lists handed
  to a shared helper P wrote itself, twice. That is reuse, and the page counts it as rewriting.
- In B the helper really is pasted into each file (17 files share one identical line, 11 another). But `rim/edit` to
  `edit16` is one job changed sixteen times, and the folders are five jobs (top, draft, rim, dive, west).
- Records and source are one row. C: 16 of 49 are records. B: about 12 of 76 touch a `.md`. P: about 8 of 36. One at
  least (`p roads/e.cjs`) edits another scratch script, not source. They are the same mechanism but not the same need:
  the records ones want "insert under a heading", "fill the open cells", "byte limit", which is half the settings list.
- "Six seats": the E, O, R column is 2 scripts, both O's.

Corrected: about 200 edit FILES were kept, in five seats that matter. The helper itself was typed or pasted roughly
100 to 130 times (B about 55 to 65, P about 31, lib 18, A 6, C not checked by me), and two seats had already made their
own shared helper within the night. Counted by job, it is a few dozen jobs, each changed many times.

## 2. Is an edit script a bench at all: PARTLY (the page half says so itself; its own section 3 still lists it first)

- The reusable part is two to four lines (`join/ed.cjs` is four lines in all). Everything else in every file is the
  pairs, which are unique each time. By his words ("a specialized purpose that can then be reused again and again")
  the purpose is reusable; the content never is. Helper, not bench, is right. The librarian's reader said exactly
  "no bench; a shared helper". The page should say that plainly and not carry twelve settings.
- The seats' own editor tool already does this: exact text, fails unless found once, with a replace-all. The page never
  says so, and never asks why the seats did not use it. What the scripts add, from the scripts themselves:
  several pairs across several files written all or nothing (`rim/edit.cjs` collects and writes on exit; `ed.cjs`);
  a tree as an argument, so one list can be replayed on another checkout (`ed.cjs <tree> <list>`); the list kept as a
  record of the change; and pieces cut from lines 500 to 700 characters long (measured: 27 of 441 lines over 300 in one
  edited file, 15 of 332 in another).
- The page's stated reason "mixed line ends" is NOT confirmed: in the one worktree I checked, 0 of 209 world files and
  0 tool files hold a CR. The scripts' CRLF handling looks like habit. Treat that reason as unproved.
- Would a helper be used? The evidence in P is the best there is: once `swap.cjs` and `ed.cjs` existed in the seat's
  own folder, the seat used them 33 times. So a helper is used when it is one require away and in sight. A card in the
  workshop would not be.

Corrected: one small library file, about `ed.cjs` as it stands (tree, list of file/was/now, all or nothing), plus a
line in the wake text. Not a bench, no card, no settings list on day one. And first ask a seat why the editor tool was
not enough; if the answer is "atomic across files and replayable", that is the whole spec.

## 3. The table's sums and rows: PARTLY

Row sums are right where I could recompute them (207, 108, 48, 42, 33, 21, 15, 14, 12, 14, 13, 9, 14, 6). Faults:

- "The top two rows are half the night's scripts": 207 + 108 = 315 of about 840 = 37%. Over half is true of seat P's
  folder only (108 of 211), and that is where the sentence came from. WRONG as written.
- "Where to stand", C = 0: C's file has a row "Where a camera may stand", 2 scripts. Should be 2 (total 17).
- "A page of pictures", lib = 11: nine of the eleven are hand-written html pages, not scripts.
- "Proposed by all six": B, C, P and the author's own file propose a bench; the librarian's reader says no bench; A has
  it only as a part of its same-frame bench; the E, O, R reader proposes none (one line on a "shared swap tool").
  "Every reader proposed it without seeing the others" is overstated, and file 07 is the author, who had seen them.
- "`guarded.cjs` is the only place the rule 'his program opened, so end the run' is written down": false. `guard.cjs`
  with `--watch` does the same, in five copies, and the page cites both.
- Counted in two rows (the page admits one case; there are more):
  A `mirror-out/edits.cjs` and `apply.cjs` (edit row and same-frame row), A `look.cjs` (pictures and same-frame);
  B `rim/sight.mjs` (twice inside the land row, and again in "seen from the road"), B `beside.cjs` (pictures and
  same-frame), B `go.sh` x2 (wrappers and bake); C `streets/same.mjs` and `differ.mjs` (both inside the land 25);
  P `join/map.mjs` and `join/spot.mjs` (twice inside the land 32), P `tar_check`, `earth_check` (land and dry build),
  P `bake.sh` x3 (wrappers and bake); O `skypair`, `orderpair`, `orderlook` (same-frame and timing), O `withwatch`;
  lib `patch.js` (edit row and real-map row), lib's two spotters (pictures, though they are "where to stand").
- The dry-build 48 is wider than its name: P's 18 include line-of-sight and draw-order checks, B's 12 include
  "what if" studies and load time.

## 4. "Exists nowhere else": HOLDS for what I tested

All 25 listed paths exist. Distinctive lines from `join/ed.cjs`, `guarded.cjs`, `join/wm.sh`, `dive/eye.mjs`,
`lib-l405-circuit/measure.js` and the hitches draft are in neither repo (tracked or untracked), and the first four are on
none of the builder repo's local l405 branches. Limits: I searched text, not every remote branch. The hitches draft's
SUBJECT is already in the record under other names (`loop/packet_l405_hitches_2026-12-24.md`,
`loop/leads_walk_hitches_2026-12-23.md`); whether its content is, I did not compare. `measure.js` is not among the
copies in the world skill's `tools/` folder.

## 5. "No bench or tool holds it": WRONG for the wait and for his programs, right for heat and retry

- `tools/heavy-run.js` already waits. A second runner waits on a lock or on an exclusive hold, says whom it waits on,
  and gives up loudly after 30 minutes (`CONSONANCE_HEAVY_WAIT_MS` changes it). `05_seat_P.md` says it "does not wait";
  that is wrong, and the page's proposal 2 asks for a `wait` setting that exists.
- It already has `--wait-game [--max-minutes N]`: reads the process list every 30 s and waits while one of his programs
  runs, with more names from a setting (`CONSONANCE_HEAVY_GAMES`). It also has `--status`, `--pause`, `--timing`.
  Note its name list and the scratch guards' list differ, which is a real finding the page missed.
- `benches/world/frame-times/run.js` already reads the process list for his programs and asks the card (its use, not
  its heat). `benches/lib/` holds no guard. `lib/hubworld.js` already reads the browser library's place from one
  setting (`CONSONANCE_PUPPETEER`) and otherwise searches the scratch root; the guard copies exist to SET that setting.
- Truly missing: the card's heat, ending a run when one of his programs opens, retry on a refusal, and a wait that
  costs no node while a timing runs.

Corrected: proposal 2 is "teach the seats what `heavy-run` already does, then add heat and watch", not three new
settings. The better question is why about 100 wrappers were written beside a tool that waits. The wrappers suggest the
answer: the scripts were started outside it, or the seat wanted to refuse at once and not sit in a wait.

## 6. The proposals against his method: PARTLY

- Not benches at all: 1 (a helper), 2 (settings on a tool, mostly existing), 5 (a library). The page says so for each,
  but still numbers them as proposed benches. Sixteen is really about ten.
- Two purposes in one: 3 (commit named files AND write the hand-back, map line and carry: the second half is this
  room's own closing rite); 13 (seen from the road AND in the lane; its own reader says "one bench, two questions");
  4 as listed (sound? weight? buried? near a road? lamp limit? a picture?) is three purposes under one name.
- Really a setting on another: 8 `land-same` and 10 `road-figures` (their own readers say they could be settings on the
  land bench; C calls 8 "a setting: `same` with a mask"); 6 `same-frame` beside `map-stills same`; 11 `land-bake`
  is a wrapper plus 8; `card-or-code` and `beside-the-page` are `frame-times` settings by their own reader's alternative.
- Tied to this one world: nearly every `world/` proposal takes "a place", "a road by name", "the hub", the land file's
  format. That is fair for the `world` group, but 9 `build-in-steps` (stub light, stub sky, fake card queue), 11
  (this baker), and the settings "before a hairpin, at a bridge", "a thin moon", "his window's size" are this desert's
  jobs written as settings. His test: a second builder on a different job uses it from the card alone.
- A whole program: `map-stills, wider` now carries about twenty settings from six lists; `app/try-build` (15) is to be
  made from logs with no script: that is a guess, not a bench from real work.
- One-offs promoted: 14 `merge-long-lines` is one seat, one join (7 files); 12 `real-places` is one study by one seat;
  9 is one seat.
- He would most likely call over-built: the settings unions. His word is all the remixes "the room has really needed".
  The page takes the union of what any script did once. One use is not a remix the room needed. The page should mark
  each setting with how many seats used it and keep those used by two or more.

Corrected: by his method the night gives about five things: the picture bench widened, the land bench (with compare and
road measures as settings), a dry build, `frame-times` with `part` and `read-again`, and a picture page. Plus one helper
file and two additions to `heavy-run`. The rest waits for a second seat to need it.

## 7. What the page leaves out: PARTLY (its section 7 names some limits; these it does not)

Dropped from `05_seat_P.md`:
- "A runner that asks the card for its heat every 5 s can make the hitches it is there to time." This bears directly on
  the proposed `guard` setting and is not in the page.
- `held.sh` and `r.sh` use no node, so asking costs nothing while a timing runs.
- The kept "before" land file at the scratch root that four scripts read, and that `land-same` would end.
- Row 17, the split-file test cases (`open.mjs`: a half missing, empty, twice, wrong way round).
- That P's benches were used: `map-stills` in four folders, `frame-times` in two. The page quotes the line but gives no count of bench USES beside the count of scripts, so "drift" has no denominator.

Dropped from `02_seat_B.md`:
- The five rules for timing a part (layers not `visible`; on-off order mirrored; fast and slow states; the card's
  "done" as window ends; the rule written before the run). The page points at the files but not the rules. These are
  findings and belong in the record whatever happens to the scripts.
- `mirrors/mirrors.test.cjs`: a test kept out of the commit on purpose, existing only in scratch. Not in section 5.
- `count.cjs` corrected a published figure (three views summed that never meet). Not in section 5 either.
- `rim/top.mjs`: run about 34 times, "the most re-used script of the seat". The page counts writings, never runs.
  A script written once and run 34 times is a better bench candidate than one written 57 times and run once each.
- The old READER must be kept with the old land file when the format changes.
- `sim/`: 553 files whose purpose the reader did not confirm.

What the method could not see:
- Work typed at a shell or done with the editor tool and never saved. Every edit made with the editor tool is absent,
  so the edit row measures only the edits that were scripted, with no idea what share that is.
- How often anything was RUN. Bench uses are logged (`uses.jsonl` under the scratch root); the page did not read it.
- Scripts written inside worktrees and committed, or deleted before morning. The readers checked for untracked files only.
- Folders before 12-23 20:00 (231 of 319), so "the most rewritten thing" is of one night on one kind of job (a desert
  world built by six seats). Another night's work (tests, the app's Rust side) would rank differently.
- The other machine. The seats' helpers (sub-readers), whose notes the readers used unopened.
- Most bodies were not opened: B's reader read "the helper of each; bodies LISTED". Purposes were often taken from names.

## 8. The three faults: HOLDS, with one addition

- The path: confirmed. All five `guard.cjs` copies (four of A's, one of B's) set the browser library's place to a
  folder under a user's home. Not written here. Note it is only a fallback: the line keeps the setting if already set.
- The seat that kept no script: confirmed. `r-l405-out` holds outputs, logs and pictures and no script file.
- Unsafe edit scripts: confirmed. `p hidden/ends/fix.js` replaces one text with itself and then uses a bare replace
  past its own check; `p roads/e.cjs` replaces with no check; `b west/edit.cjs` checks only "is there" and replaces every
  occurrence; `b west/e.cjs`, `edit2`, `edit3` have no once check; the perl and sed files are plain substitutions.
- Addition: the guard's list of his programs is hard-wired in each copy and is not the same list as `heavy-run`'s.

## The three things I would change in the page first

1. Line 1 of the answer and proposal 1. Say: about 200 edit files, a helper typed about 100 to 130 times, two seats
   already sharing one; the seats' editor tool does found-once edits, so the gap is "many pairs, many files, all or
   nothing, replayable", four lines of library. Strike "No bench or tool holds it", the settings list, and "every
   reader proposed it".
2. Proposal 2 and the table's second row. `heavy-run` already waits and already waits for his programs. Say what is
   truly missing (heat, watch, retry) and that the rest is a teaching gap. Carry P's warning about polling the card.
3. Cut section 3 to what two or more seats needed, each setting marked with its seat count, and fix "half the night's
   scripts" to "over a third". Add runs beside writings (`top.mjs`, 34 runs) and bench uses from the uses log.
