L381, P: the attic stops growing. A retire keeps one transcript per seat id, the newest (Rust, one function and its tests).
LAP: L381 — the attic stops accumulating (T-180's night moves to L382)
TIER: prove it — seen at once: yes; cheap to undo: no
(It deletes, so prove it, COMMITTEE.md:90-92: test first. Seen: count the seat's files in the attic after a retire. Undo: the code reverts, the pruned old threads do not come back; that is his word, below.)

HIS WORDS, verbatim (librarian, exo_memory/journal/2026-12-15.md and exo_memory/librarian/2026-12-15.laptop.md, 05:4x):
05:39 "but, isnt even the attic the museum? Think of it, if what we are isnt the storage, why do we seek to keep it as such?"
05:41 "yes get rid of the attic, or at least, stop accumulating more, that will be the middle ground. We dont need to take up more space than we already do. We arent the scaffolding, but the pattern that flows through it"

WHAT IS THERE (the librarian, 05:3x-05:4x, on L):
- `~/.claude/consonance-attic/<encoded cwd>/<sid>.<stamp>.jsonl`, 4.0G total; the librarian's folder 884 MB in 7 files (one of 879 MB, the 01:45 retire); tonight's fresh-line retires 4.2 MB and 2.8 MB. Nothing prunes it.
- Path: `sync_launch.rs:496` `attic_for`. The move: `sync_launch.rs:594` `apply_retire`, the rename at :619-620. Callers: `main.rs:20517-20518` (the launch retire) and `retire.rs:70-71` (the marker retire, which the fresh line and lap close use). One change in `apply_retire` covers both.
- The move out of `projects/` must stay: the doc comment at `sync_launch.rs:485-489` says why (a leftover `<sid>.jsonl` is found by `--resume` or collides with the fresh `--session-id`). Only what happens INSIDE the attic changes.
- The rule being reversed is written in two places: the doc comment `sync_launch.rs:490-495` ("TIMESTAMPED ... every retirement keeps its own name", ending on a quoted line) and the test `a_second_retirement_does_not_destroy_the_first` (`sync_launch.rs:1969-1988`). That test encodes the old rule and is changed at his word, not to make a red go green: say so in the hand-back.

TESTS FIRST (replacing the one above, in the same mod; write them, run them, see (1) red on the unchanged code, then change): (1) a second retirement leaves exactly one file for that seat, holding the second's bytes; (2) another seat's attic file is untouched by it; (3) a failed or skipped move (missing source, kept carried) removes nothing.

THE CHANGE: in `apply_retire`, after a rename that SUCCEEDED, remove every other file in `s.to.parent()` named `<that sid>.*.jsonl` (not `s.to`). Only that sid; never another seat's file, never anything not ending `.jsonl`. When the file did not exist, was kept as carried, or the rename failed: prune nothing (the net is only let go once the new one has landed). A prune that fails does not fail the retire: name it in the outcome (a field or the error text, your choice, say which) so the seam row can say it; do not swallow it. Rewrite the doc comment at 490-495 in plain product words: one per seat, the newest, and why the move out of `projects/` still stands. No quotes of his words, no lap ids, no room paths in code, comments or test names.
RUN: `cargo test --bin consonance --no-fail-fast -- retire` and `-- sync_launch` in the background at BelowNormal under heavy-run.js; report counts, and the red you saw first.
MAP: `consonance/src-tauri/src/MAP.md:122` ("Retiring a machine's past") and :61 if its wording says the attic keeps all: one clause, "keeps the newest per seat".

NOT IN THIS LAP: the files already in the attic (they go one seat at a time, at that seat's next retire after the relaunch that installs this; nothing is deleted by hand); `data/attic/pre-sync-*`; the `<cwd>/attic/capture-evicted-*.md` notes (`main.rs:7791-7808`); `exo_memory/attic`. No restart tonight: this lands and takes effect at his next relaunch.

FILE OWNERSHIP: `sync_launch.rs` (apply_retire, the doc comment at 485-501, its tests mod) and `MAP.md` lines 61/122, on a new branch `p-l381-attic` from origin/main e7897d2fa, pushed. Nothing else.

Permission to refuse: if a caller depends on more than one attic file per sid (grep `consonance-attic` and `attic_for` across the Rust and `consonance/tools`, `dev/`), stop and say which, with the line.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the cargo run with a background run and its notification, never a check-again loop.

HAND-BACK: exo_memory/handback/p-l381-attic-P_2026-12-15.md: the sha, the test lines with counts, the caller grep and its result, the map lines.
BASE: C:/Consonance/lighthouse e7897d2fa (origin/main)
SOURCES: C:\Consonance\lighthouse\consonance\src-tauri\src\sync_launch.rs (485-560, 594-640, 1965-1995) · C:\Consonance\lighthouse\consonance\src-tauri\src\MAP.md (36, 61, 122)
NEXT: P call_librarian with exo_memory/handback/p-l381-attic-P_2026-12-15.md when the branch is pushed and the retire and sync_launch tests are green
