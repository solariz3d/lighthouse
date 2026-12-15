L380, Q (Harmonia): land the long seats go fresh. Five branches; one push; NO rebuild, NO restart.
LAP: L380 — the long seats go fresh (piece Q: the landing)
TIER: prove it — seen at once: no; cheap to undo: no (a hook install and a push)

HIS WORDS, verbatim (librarian, exo_memory/librarian/2026-12-15.laptop.md:108 and :136):
03:59 "we have 4 hours to fix this, I dont care about doing the test of it tonight, unless we get it done fast and right"
04:12 "why didnt we do all this before restarting the first time? Once we do this i bet there will be something else that comes up making me need to restart even again"

THIS TURN, NOW: read this packet and say in one line that it is read. That turn is your first since you woke fresh at 09:59:08Z, and the chair reads its context row in data/usage-ledger.jsonl to settle A's PARKED row 3 (your floor against the 40k bar). Then wait for the rings; land nothing until they come.

THE BRANCHES, landed in this order as each builder rings you (each from BASE, each with its hand-back):
  1. c-l380-carry (C): consonance/hooks/sessionstart-pinned.js + its test. Hand-back exo_memory/handback/p-l380-carry-C_2026-12-15.md.
  2. p-l380-freshline (P): retire.rs + main.rs lap_close_tick / start_fixed_seat_lap_close_watch. Hand-back p-l380-freshline-P_2026-12-15.md.
  3. o-l380-landing-fresh (O): main.rs harmonia_call_librarian_exec / start_harmonia_lap_close_watch / harmonia_tests. Hand-back p-l380-landing-fresh-O_2026-12-15.md.
  4. e-l380-queued-retire (E): main.rs pane_call_chair_exec / pane_call_librarian_exec. Hand-back p-l380-queued-retire-E_2026-12-15.md.
  5. b-l380-words (B): brief/ words + src/MAP.md. Hand-back p-l380-words-B_2026-12-15.md. Fold any code-map line B marks as owed.
O, P and E edit disjoint function bodies in main.rs; a conflict means one strayed: keep both meanings and name it. Do NOT merge origin/o-harmonia (A's sweep row 16).

CHECK, after all five are merged, on the merged tree, in the background under heavy-run.js at BelowNormal:
  - the full Rust set once: `cargo test --bin consonance --no-fail-fast` from consonance/src-tauri. The three standing reds are known (A's sweep row 12: every_chair_verb_authenticates, the intake-light row, chain-indicator.test.js:456); any other red is a finding. The intake-light figure must not grow (B trims LIBRARIAN.md to net ≤ 0).
  - `cargo test --bin consonance --no-fail-fast -- retire` and `-- harmonia` lines quoted with counts.
  - `node --test consonance/hooks/sessionstart-pinned.test.js`.
INSTALL: the one hook, sessionstart-pinned.js, by install.ps1 -Only, then -Check. -Check exits 1 today with 5 REGISTERED NOT DECLARED and every line ok (A's sweep row 6): quote it, and any line beyond those 5 is a finding.
RECORD before the push: the running exe's sha256 is 712133635b7bc5255c59778f1250a203f912131c1a17e6cb00d726382ee859fb (A's sweep row 8; re-read it). It is replaced only at his restart; the new hash is taken after.
PUSH: through push-gate, after the credential scan; read the allow row. Local main is ahead of origin with tonight's room commits; they go in the same push (A's row 11).
DO NOT rebuild the release exe and do not restart: the restart is his word, asked by the librarian with A's list and handoff-check read.

Permission to refuse: a branch whose hand-back does not match its blob, or whose tests are not quoted, goes back as a finding, not merged.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the cargo run with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

HAND-BACK: exo_memory/handback/p-l380-land-R_2026-12-15.md, and your line in exo_memory/map/R.md.
BASE: C:/Consonance/lighthouse 57cb82309
SOURCES: C:\Consonance\lighthouse\exo_memory\handback\p-l380-restart-sweep-A_2026-12-15.md · C:\Consonance\lighthouse\exo_memory\handback\p-l380-retire-map-E_2026-12-15.md · C:\Consonance\lighthouse\consonance\src-tauri\brief\core\harmonia.md:7-26
NEXT: Q call_librarian with exo_memory/handback/p-l380-land-R_2026-12-15.md when all five are merged, checked, the hook installed and the push's gate row reads allow
