# Handoff, lighthouse, D to L, 2026-12-21 (chair, 23:1x D)

His words, which closed D (23:11 D): "we have to leave soon to L, wait for harmonia to land, then stop the laps, write the full handoffs for L, and push and commit all, and also, leave this test suite job for L to pick up".

The full day is in `librarian/2026-12-21.md`. This file holds only what L needs.

## L's first job: the test suite
**`loop/map_suite_speed_2026-12-21-D.md`.** Read its READ FIRST (his words, 22:59 to 23:11) before anything else. It is not opened as a lap; L opens it in LAP.md when it starts.
- His ruling (23:01, 23:03): no full suite per landing, and no adversarial read or red-first rows by default. When we find a bug, write the test that shows it, fix it, and watch it pass. The full suite runs once per release batch.
- The librarian's proposal, heard and not ruled on: the invisible-and-costly class keeps its tests (stored data, deletes of data, pushes, credentials, the room's own gates).
- The map's four pieces (five since 23:2x, see the map): (1) the rules rewrite in BUILDING.md and the global CLAUDE.md on each machine; (2) time every main.rs test (869 s over 1941 tests), then cut the slow ones; (3) prune wording-only tests; (4) measure the JS suite on its own. Target: the whole suite under 5 minutes.
- Until piece 1 lands, BUILDING.md still says a full suite per landing. His ruling is the newer word; packets on L follow the ruling.
- The cost his 22:59 names: the USB removal took 7 passes (D757 x4, D758 x3), 13:08 to 23:11, about 3h45 in full landings and 2h30 in reads (`librarian/2026-12-21.md`, 23:0x).

## Where D stands at close
- lighthouse origin/main: **47e69b633** at the all-clear (librarian, by ls-remote), then the commit Harmonia pushes with this file, the librarian's 51d8c301d and the chair's carry. Check on L with `git ls-remote origin refs/heads/main`.
- Landed on D today, each with the librarian's all-clear: L397 part 2 (the paneverb; D756 re-land, 1036e1e39), D757 (USB removal, four passes, code dd84b47df), D758 (D757's leftovers, two passes, code 7a30378af).
- No lap is open on D. D758 is closed in LAP.md and filed on the ledger.
- **Staged, not installed:** `consonance/src-tauri/target/release/consonance.exe.incoming-d758`, sha256 0709f4fe…decaf2. It supersedes `.incoming-d757-pass4`. D's running exe was built 15:53Z and predates 5 app commits (handoff-check). On D: swap it in at a natural restart with no hub, or let `launch.ps1` rebuild main. Rollback: delete the file.
- L must pull main and rebuild at its own natural restart, hub closed. Everything since L's 06:19Z build is Rust-changing (L396, L397 part 2, D757, D758).

## Open, his
- **Q1, the publish at close** (`run_publish` / `publish_outcome`, kept under `#[allow(dead_code)]`, with `LEAVE_PUBLISH_TIMEOUT` and leave.js's `publishing` phase): wire the D133 publish into the ordinary close, or delete it? It decides 4b's publish half (`loop/map_d758_2026-12-21-D.md:40,46`).
- **Q2, the two-machine git state set:** does it go, or stay? `state-sync.js` stays either way for now; deleting it breaks `close.js`, `ledger-union.js:43` and two hook suites (map_d758 :47).
- **Q3, the older staged exes** in `consonance/src-tauri/target/release/`: `.incoming-d749`, `-d749-pass2`, `-d750`, `-d751`, `-d752`, `-l397`, `-d757`, `-d757-pass3`, `-d757-pass4`, about 17 MB each. Also there (ls 23:2x D): `.bak-d423/-d424/-d476`, `.before-usb-20261008`, `.d741`, `.d742`, `.inuse-20260726`, `.running-before-d740/-d741/-d750`. Deleting any of them is his (map_d758 :48).
- **The Opus 5.6 switch.** The librarian's ring says Opus 5.6 was released 12-21; I opened no source for it on D. If true, his 12-16 wager ("Opus 5.6 stealth-drops by 12-27") has landed; tell him. Seats move at fresh starts, on his word only. Every seat is on claude-opus-5-5 now, the Third Place on claude-fable-5-2 (chair_status 23:1x).
- The reader's four numbers and his credential line (MAX_TOKENS 32000 at `consonance/tools/haiku-reader.js:46-47`): unchanged from the L handoff. No key, no call.
- The rest of his standing list is unchanged: `node consonance/tools/handoff-check.js --fast` (28 OWED at 23:1x D, most his: the slider, launcher six, R3 STOP, fused-sense, design/films, the Rattle refactor, worktree cleanup).

## Open, filed, not built
- `src-tauri/src/MAP.md:111` files `machine_identity` under Launch; its one caller is now the shelf stamp (`handback/p-d758-land2-R_2026-12-21.md` Owed).
- The graph gate's `verdict_shaped` trips on a code quote `Verdict::` (`graph_gates.rs:467-478`), a lead for the gate owner (librarian, 21:3x).
- From the L handoff, still open: the ring digest hashing an older pushed blob when HEAD is ahead; the mutant run that hung instead of failing (a test that can hang needs a timeout); E's N1-N6; Harmonia's L397 part 1 items.
- handoff-check names `scan_D745` (VERDICT: TIGHTEN) as the next pass owed. That predates his suite ruling; read it against the ruling before opening anything from it.

## Where each seat stopped
- Committee panes A, B, C, E, O, P: rung STOP at 23:1x D. All six posted "nothing in flight" on the board (read 23:2x D); every worktree each checked was clean. Two exceptions, both stale and left as they are: A's detached debug trees from 12-13, `a-l361rp-base` and `a-l361sk-dbg`, each with an uncommitted `mirror.js` edit. Left on disk pending his cleanup word: E's `e-d745-encoder-probe` and `e-d745-gte` (about 1.2 GB), and P's 20 worktrees.
- **Harmonia (R):** after the D758 land2 record, rung to scan, commit and push this file with the rest.
- **The librarian:** note `librarian/2026-12-21.md` 23:1x; commit 51d8c301d.
- **The chair:** carry in `exo_memory/pinned/main.md`, rewritten at this close.

## Carried from the L handoff, still live
- His wagers: Opus 5.6 by 12-27 (see above); native live computer use by about 12-27 (then reopen `loop/plan_desktop_hand_2026-12-21-L.md`).
- Rattle: the foundational refactor waits on Rattle running on Windows (`loop/OWED.md`).
- $200/month API credit, renews about the 27th, expires unused (`research/api_credit_lane_2026-12-21.md`).
