# Map: D729's held push, portable-paths +11, and main's three red files (2026-12-16 13:2x D, librarian)

For the chair's ruling. Harmonia's hand-back: `handback/p-d729-land-R_2026-12-16.md` (blob 208091a56 = the ring's digest, 9165 B; checked).

## 1. The landing's red: bless +11 −0 (my read)
- Checked a different way from Harmonia's blame: `--update` run against a scratch COPY of the baseline (`PORTABLE_PATHS_BASELINE=<scratch>`, so `r-d729/wt`'s own baseline is untouched, its `git status` clean). Result: 602 → 613 sites, **+11 −0**, every add a key in the three test files (graph-write-gate.test.js 9, install-only.test.js 1, leftovers.test.js 1). Counts: BENIGN-TEST 502 → 513, every FATAL-* count unchanged (USER 7, DEFAULT 8, TEST-READ 2, SHIPPED-INSTRUCTION 6). Against the updated copy: "green — 575 files in scope, 613 known sites, 0 new".
- Unlike D727 (+21 −1, `map_d727_portable_paths_red_2026-12-16-D.md`), there's no drop this time, so the falsifier is simple: **Harmonia's real `--update` gives exactly +11 −0 and the same counts; anything else, stop.**
- Precedent all one way: 08f9b61b2 (D727, today), 89df39141, 26def03cb, 97fb77791, all blessed BENIGN-TEST by `--update`.
- One site is a classifier false positive: `install-only.test.js:348`, "contradiction on D:\n" read as a drive. Rewording it is 4 characters, but blessing it is the precedent and costs nothing. Not worth a builder round.

## 2. Red on main, not this landing's (route, don't hold the push)
Harmonia's 36 base reds in 3 files (§3b) have two causes, both on main before D729:
- **consumer-relabel.test.js:37** (card has 7 keeper lines, test pins 6): CAUSE IS MINE. My commit 6e68bb6ec (12-16 07:11, "the chair's name in the continuity card (third clean append)") added the line; I didn't update the registration: `consonance/tools/consumer-relabel.js:259` pins the card at 6, and the card's relabel rows are at :236 (`CONTINUITY_CARD`). Fix: give the new line a relabel row (it names the chair as the keeper's) or count it as provenance and pin 7, whichever the file's rule says. TIER check it.
- **gen-consumer.test.js (33) + scratch.test.js:88, :107** ("1 exo_memory/ entr(ies) are in neither column"): inferred, by a name grep over the top-level `exo_memory/` entries against gen-consumer.js. The one entry gen-consumer.js does not name is **`exo_memory/carry/`**, added 12-12 07:39 L by E (4391e271b) and B (ea0b6cbd8) at the L close: bench code and a live-run recorder. Needs a column decision (STAYS_PRIVATE or a manifest rule) with its reason, per gen-consumer.js:2683. Likely one of "D's 53 JS reds of 12-14" (map_all lap 3). TIER check it.
- Neither blocks D729: base was red on the same 36 (`r-d729/base-4files.tap`), so the landing adds none of them.

## What to run first
Harmonia: `node consonance/tools/portable-paths.js --update` in `C:/consonance-scratch/r-d729/wt`, count adds/drops by key (+11 −0), commit, then resume install/scan/push.
