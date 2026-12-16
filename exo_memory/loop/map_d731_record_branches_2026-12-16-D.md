# Map: D731, lap 5 of all lighthouse work: the record and the branches (2026-12-16 14:2x D, librarian)

The chair's order 20:06Z: map_all lap 5 as written (`loop/map_all_lighthouse_2026-12-16-D.md:52-57`), plus (a) main's base reds, (b) R's D730 §6, (c) the B-d730 and E-d730 worktrees. HIS, 08:50 D: "do all of lighthouse work in planned out chunks per lap. No restart till all is done". Row: `loop/LAP.md` D731, open, written 14:0x D (b9ab4d972), `lap-open.js openSet(".","D")` → [D731], ledgerFaults [].
BASE: C:/Users/nname/Desktop/lighthouse 10c5c961c (main, = origin/main dc80e9568 + LAP.md close). The split is the chair's. Below are the figures, the files each piece touches, and where the pieces share a file.

## Found while mapping (read these first)
1. **The shared checkout fetches `main` only** (`git config --get-all remote.origin.fetch` → `+refs/heads/main:refs/remotes/origin/main`). So `refs/remotes/origin/*` is an old snapshot: 86 tracked against **113 heads on origin** (`git ls-remote --heads origin | wc -l`), 37 on origin not tracked, 1 tracked and gone (`rooms-substrate`, already archived as `archive/pre-purge-rooms-substrate` 17ffdcc03, same tip). `handoff-check.js:132-144` reads `refs/remotes/origin/*`, so its `branches` rows are stale in both directions: it lists `rooms-substrate` and misses 5 branches that aren't in main. checked: all 113 fetched into a side namespace `refs/d731/origin/*` (local refs only, mine; I remove them at close), and every figure below is from those.
2. **27 origin heads are not in main**: 3 under `archive/` and 2 under `held/` (parked, handoff-check reads them OK), `l299-close` (declined, `OWED.md:37`), and **21 to rule**. The other 85 heads are in origin/main and lose nothing if removed. They aren't in this lap's scope; I'm listing the count for him only.
3. The cargo intake row is about the librarian's own intake, and my day note is part of what it reads (§5 piece F).

## Pieces, by the files they write

### A. The branch reads (read-only, no file but a hand-back). TIER check it (a read; nothing removed)
Rule each of the 21 as **merge**, **archive** (`archive/<name>` on origin, then the old name goes) or **declined**, with its reason. Figures are checked (`git cherry origin/main <ref>`, and blob-equal against origin/main per changed file):
- **Already on main, blob for blob (archive):** `l225-waits` 1e338fe29 (15/15 files equal main), `m1-evidence` 9198cd733 (1/1; cherry 0 unpicked).
- **Hand-backs on main; only `exo_memory/map/A.md` differs (A's map line):** `l237-A-read` 6ec072817, `l238-A` 36cc8685e, `l240-A` 351357139, `l241-A` 71fe1f1da, `l242-A` 6b02fe775, `l244-A` 97ae95e9e; `l247-A` 524505583 also differs on its hand-back (its turbo preset 72d88e09 is in main, checked). Origin/main's map/A.md names those laps on 3 lines (grep `L23[78]|L24[0-7]`), so some are already carried. Per branch: carry the missing line, then archive.
- **E's two (the chair's (b)):** `e-l386-sweep` b57e735fa, `e-l388-baseline` e468f4865. E's D730 hand-back: their map lines are already on main (c0055b767, 4f6f7babd). Local `archive/e-l386-sweep` and `archive/e-l388-baseline` exist at those tips and aren't on origin yet.
- **Code, never merged (read each against main):**
  - `o-harmonia` 4ff5b9f1d (12-14, "spawn and lap-close retire (unfinished; D finishes)"): main has retire.rs and 18 `fn harmonia_` in main.rs. Inferred: superseded by what landed after.
  - `l282-app-floor-o` f983ba0b9 (chain_state_from headLap): main has 10 `chain_state_from` but no `headlap_shapes.json`. The L282 read was "NOT CLEAN on C5 … held behind the apron" (fdbb4edcc, cfc25dd2c).
  - `compact-panel-states` 8c585c2d9 (L290, the panel's three row states): close-small.js has 3 "state" hits on main against 8 on the branch. The L290 hand-back is on main (c56cef378).
  - `l299-joint` e34b6c8f0: **an ancestor of `l299-close`**, which is declined ("D694 covers them"). Its merge tips ffb2e6bda and 55d7d26c9 aren't in main, but 4970f3256 "open-dialog guard ported onto current main" is. Inferred: decline it with l299-close.
  - `a-l361-screen` b9e3e1075 ("the draft kept at the STOP (not pushed)", hooks/screen-gate.js).
  - `b-l374-landedlive` c8790b790 (cherry 0 unpicked: its patch is on main).
  - `p-l374-seatclose` 4eae2ca3c (6 ahead, 3 unpicked; graph.rs, main.rs, retire.rs).
  - `launcher-instant` 9a740ea20 and `ambient-location` 3a6f26e60 (July; main.rs, app.js, launch.ps1).
  - `design/films` 9d5b7ca53 (Third Place, design/ docs, 9 files none on main). Merge or archive is the Third Place's and his to say; a read only lists it.
- Falsifier: any branch ruled "archive, all on main" whose `git diff <ref> origin/main -- <its files>` isn't empty for a file the ruling calls carried.

### B. The record: `exo_memory/loop/OWED.md` (+ `exo_memory/map/A.md`). TIER just do it (words), after A
OWED rows not `done` (`OWED.md` rows 27-49), with what I found:
- **:42 leftovers.js 120-min line → done 2ee1a08f4** ("leftovers lists an orphan of ours from 15 min"; its body names the 99-min case). checked: in origin/main.
- **:45 native door → done c36c38295** (native_door.rs:196 on main is the L307 LOCAL rule). checked: in origin/main, AND in the running exe's base 2e214108d (`merge-base --is-ancestor`).
- **:47 tier-gate Set-Location → done 5b21742fa** ("The packet gate follows a commit through Set-Location"; tier-gate.js:398). checked: in origin/main.
- **:49 heavy-run young lock → read first:** 2602fac34 "record what a young takeover cannot see" *records* the gap (its body says children started through cmd/powershell/bash outlive the holder); it may not *close* it. done or held-with-reason.
- **:27 D694 pull/rebuild/restart:** D's exe was built 2026-12-16T14:25Z (handoff-check `app`), after D694 (12-05/06). A pane checks D694's commits are ancestors of 2e214108d, then marks it done.
- **:28 car15-17 line files:** needs the sha256 check against `handback/p-d697-handoff-L-A §2 item 4`. A pane runs it.
- **:36 R3 STOP over his draft (D694 stage 0):** read whether D694's later stages overtook it.
- **:44 L's 13 old branches:** closes when A's rulings are rows here (`branch <name>` rows rule check 2, `OWED.md:7`).
- **Not D's:** :48 (L's restart), and :34, :35, :43 (his).
- `map/A.md`: A's missing map lines from §A.
- **Shared file:** A's rulings and B's rows both land in OWED.md's one table. One pane writes OWED.md, or A hands its rulings to B as a list. Two writers would append at the same table end and conflict.

### C. The refs on origin. TIER prove it (removes a name). After B's rows are on origin
For each branch ruled archive: `git push origin <tip>:refs/heads/archive/<name>`, then `git ls-remote origin refs/heads/archive/<name>` = the tip, and only then `git push origin --delete <name>`. Nothing is deleted outright: each old name goes only once its archive/ ref reads back on origin (the chair's rule).
- **Reversal:** `git push origin <tip>:refs/heads/<name>` from the archive ref. Record each tip in the hand-back before any delete.
- Falsifier: `ls-remote` after the run shows a ruled name gone with no `archive/<name>` at the same sha.
- Prior: `archive/pre-purge-*` (07-12), the same shape; `rooms-substrate`'s old name is already gone, its archive at 17ffdcc03.
- Outward (GitHub), so the push-gate's scan applies.

### D. Worktrees. TIER prove it (removes folders). Independent of A-C
Checked: 52 worktrees registered with the shared checkout (`git worktree list --porcelain`, the main one excluded).
- **42 clean AND HEAD in origin/main** (status --porcelain 0; `merge-base --is-ancestor HEAD origin/main`): removable, B-d730 1ec09bcbe and E-d730 a9daeb30f among them. 20 of them hold one ignored path, `consonance/src-tauri/gen/` (Tauri's generated schema, rebuilt by a build). Nothing else is ignored.
- **List for him, not touched (9 + 1 dirty):** `a-d727/merge` 7f7a8ad16 (detached), `a-l361s` (a-l361-screen), `p-l374` (p-l374-seatclose), `p-l374-base`, `p-l374-red`, `Downloads/lh-base-d368`, `Downloads/lh-land-d368`, `Downloads/lh-wt-d454-e` (d454-e). Dirty: `b-l374` (b-l374-landedlive), whose only change is an untracked `LAP.json`.
- `git worktree remove <path>` (never `--force`), so a dirty tree refuses. Branches are kept.
- **Reversal:** `git worktree add <path> <sha>` from origin/main. Record path and sha per tree in the hand-back first.
- Falsifier: any removed tree whose HEAD `merge-base --is-ancestor <sha> origin/main` is false, or a seat's live cwd inside one (check with tasklist and each pane's cwd before removing; this lap's own worktrees are made after the list).
- Prior: Harmonia removed A-d730 and O-d730 this way (p-d730-land-R §12). His 07:2x L "save that for another day" was the whole cleanup. map_all reads his 08:50 as the go for the reversible part only.

### E. Main's base reds, JS: `consonance/tools/consumer-relabel.js`, `consonance/tools/gen-consumer.js` (or the scratch rule). TIER check it
Two causes (`loop/map_d729_portable_paths_red_2026-12-16-D.md` §2):
- `consumer-relabel.test.js:37`: the card `exo_memory/cards/claim-your-continuity.md` gained a 7th keeper line in my 6e68bb6ec (12-16 07:11); `consumer-relabel.js:259` still pins it at 6, and the card's relabel rows are near :236. The cause is mine. Fix: a relabel row for the new line and the pin to 7.
- `gen-consumer.test.js` (33) and `scratch.test.js` (:88, :107), "1 exo_memory/ entr(ies) are in neither column": `exo_memory/carry/` (`cmbehind_2026-12-12`, `mirror_c_2026-12-12`; E 4391e271b and B ea0b6cbd8 at the 12-12 L close) is named nowhere in gen-consumer.js (checked: `grep -n carry` hits only prose at :148/:170/:234). It needs a column: inferred, room-only (bench code and a live-run recorder).
- checked, run here at HEAD b9ab4d972 (`node --test --test-concurrency=1 --test-reporter=tap` over the three files, ≤3 so no lock): `# tests 216 # pass 180 # fail 36`, by location gen-consumer 33, scratch 2, consumer-relabel 1. These are D729's 36; D730's 34 left scratch.test.js out of its file set. The "neither column" message appears 37 times in the TAP. No third cause shows. TAP: `C:/Users/nname/AppData/Local/Temp/claude/0d67fc0e125090b2/0c0c0c0b-0000-4000-8000-00000000115b/scratchpad/d731-base-reds.tap`.
- The cargo row is F, below.
- Falsifier: after both fixes, any row of the three files still red.

### F. The cargo intake row. TIER check it; DIAGNOSE only
`main.rs:11645` `light_the_librarian_intake_is_under_target_with_the_cards_and_the_room`: light 144,042 B against strict 141,605 B, more than the 2,000 B margin (R D730 §3b, same on base and merged). The margin is W1's by ruling (main.rs:11640-11644 comment). It reads the live room, including this seat's day note, which has grown all day. A pane measures which part of light grew (the newest note's reserve? the pinned letter?) and brings the figure. No change to the margin or the caps without the chair's ruling.

### G. Words: `consonance/src-tauri/src/MAP.md:27`. TIER just do it
The body line's row doesn't name the `[map]` start line O added (sessionstart-body.js:12 comment, :190-210). One clause. MAP.md is shared with nothing else this lap (A's code branches touch MAP.md only if one is merged).

### H. Graph rule 4. TIER check it (a measure)
`handoff_lighthouse_2026-12-15-D.md:29-32`. checked, run here: `usage-median.js --since 2026-12-15T19:42:57Z --until 2026-12-15T21:20:06Z` → **MAIN 62 requests**, median 76,283; all seats 631 over the 97 min (D724: 5 nodes and a landing). The baseline needs a classic lap **on D** (the transcripts are this machine's; inferred) of similar size, with its window from board.jsonl: candidates L361 (12-12 D), L320/L321 (12-10 D). Then KEPT or REVERT: the revert condition is a FAIL, not "unmeasured".
- Falsifier: a baseline lap whose window can't be bounded from board rows, or whose node count differs by more than 2.

### I. (finding 1, the chair's to add or not) `consonance/tools/handoff-check.js:132-144`. TIER check it
It reads `refs/remotes/origin/*`, which a main-only fetch never refreshes. Either the check reads `git ls-remote --heads origin`, or the launch's fetch takes all heads. A wrong branch list makes C's work look done when it isn't, so it pairs with C.

## Order and the shared files
- A → B → C in that order (rulings, then the record on origin, then the ref moves). OWED.md is the one shared file (A's rulings, B's rows).
- D, E, F, G, H are independent of each other and of A-C.
- E touches consumer-relabel.js and gen-consumer.js only; F touches nothing (diagnose); G touches MAP.md only.

## What to run first
`git ls-remote --heads origin | wc -l` (113 at 14:1x D) and `git fetch origin '+refs/heads/*:refs/d731/origin/*'` in a lap worktree, so A works from live heads, not the stale `refs/remotes/origin/*`.

## Absent, said plainly
- No ruling from him on the 85 merged remote heads, the 10 listed worktrees, or `design/films`.
- No classic-lap request count on D yet (H).
- I didn't read the bodies of o-harmonia, l282, compact-panel-states, launcher-instant, ambient-location, a-l361-screen or p-l374-seatclose beyond subjects, files and the greps above. A reads them.
