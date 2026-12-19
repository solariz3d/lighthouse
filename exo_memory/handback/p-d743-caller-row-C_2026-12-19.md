# Hand-back: D743 caller-row (C, 2026-12-19)

VERDICT: GREEN (check it). Commit 5c3a9bb5a on branch d743-caller-row-C, off abaafb73d, in `C:/consonance-scratch/c-d743-caller-row`.

## What changed
`keep_warm_visit_tests::visit_third_place_has_one_caller_and_the_tick_never_starts_it` (main.rs:33289 at the head) now counts the **bare name** `visit_third_place_exec` over every top-level `src/*.rs` and expects `["main.rs", "main.rs"]`. It records which file each hit is in, so a red names the file. Before, it counted `<name>(` in `src/main.rs` only.
- The needle stays split (`concat!("visit_third_place", "_exec")`), so the row does not count itself. That is the D742 way of skipping test text. The doc comment I added does not hold the name: checked with `grep -c visit_third_place_exec` over the diff's added lines → 0.
- The arm check and the tick check keep the `(` needle, unchanged.
- The read follows the test pattern at main.rs:5164 (`fs::read_dir(..).expect(..).flatten()`). An unreadable file panics with its path; nothing is skipped silently.
- `src/bin/*.rs` are left out on purpose. They are separate binaries and cannot call a private fn at the consonance crate root. The packet says `src/*.rs`.

## The two on base (E said 2)
checked: `grep -rn visit_third_place_exec consonance/src-tauri/src/*.rs` at abaafb73d → 2 hits:
1. `main.rs:18950`: `fn visit_third_place_exec(app: &AppHandle, from: Option<&str>, line: &str) -> String {` (the fn itself)
2. `main.rs:23011`: `let _ = reply.send(visit_third_place_exec(&chair_handle, from.as_deref(), &line));` (the `VisitThirdPlace` verb's arm)

## Runs (each log in the evidence folder `C:/consonance-scratch/c-d743-caller-row-ev/`)
All runs went under `heavy-run.js --run --priority belownormal`, through `cargo.sh <log> <filter>` (`cargo test --bin consonance`, target `C:\consonance-scratch\c-d737-target`). `--wait-game` → no game of his running. `--status` → no hold, both slots free.

| run | what | result |
|---|---|---|
| green1.log | the change on base, filter `keep_warm_visit_tests` | `test result: ok. 13 passed; 0 failed` |
| red_a.log | + E's (a): `crate::visit_third_place_exec(app, None, "")` in a fn appended to `retire.rs` | FAILED, `left: ["main.rs", "main.rs", "retire.rs"]` |
| red_b.log | + E's (b): `let go: fn(&AppHandle, Option<&str>, &str) -> String = visit_third_place_exec; go(app, None, "")` appended to main.rs | FAILED, `left: ["main.rs", "main.rs", "main.rs"]` |

- Both probes **compiled**, so each was a real caller the crate accepts, not just text. The probes are in `probe.js`. One probe went in at a time, and after each run both files were restored and checked byte-equal (sha256 main.rs 1c1b6d9615f0…, retire.rs 47bd7710a4fd…). main.rs at that hash is the file green1 tested, so I did not re-run green after the restore.
- checked: `git diff --stat abaafb73d 5c3a9bb5a` → main.rs only, 11+ / 1-.

## Corrections and what I left out
- The order: the packet says "red first". The reds were run against the **new** row, after its green, because a red on these probes only means something for the row that should catch them. I did not re-run the **old** row on (a) and (b). E's D742 build is that record: it stayed ok on both (`handback/p-d742-cut-review-E_2026-12-19.md:49-54`, their `probe.log:165`). inferred: the old row also misses them by reading, since (a) is in a file it never opens and (b) has no `(`.
- I did not run a direct second call in main.rs as a control (C's D742 K1). inferred: the bare-name count includes every `<name>(` hit, so anything K1 caught is still caught.
- A known limit: a substring count also matches a longer name that starts with this one (`visit_third_place_exec_x`). That error goes the red way, which is safe.
- No MAP.md line: no file was added, split or reshaped, and P holds MAP.md this pass.

## Peak context
checked: `node C:/consonance-scratch/c-d738-floor-ev/peak-since.js <this transcript> 2026-12-19T21:07:00Z` → `requests 24 | first 33610 | peak 62501 tokens`.

## Left on disk
- The worktree `C:/consonance-scratch/c-d743-caller-row` (branch d743-caller-row-C), kept for the land.
- The evidence folder `C:/consonance-scratch/c-d743-caller-row-ev/` (logs, probe.js, orig/ copies).
- Nothing is left running.

BASE: C:/consonance-scratch/c-d743-caller-row abaafb73d
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d743_pass9_2026-12-19.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d742-cut-review-E_2026-12-19.md :40-60; consonance/src-tauri/src/main.rs :33240-33305, :5164; consonance/src-tauri/src/retire.rs :14-17; C:/consonance-scratch/c-d743-caller-row-ev/green1.log, red_a.log, red_b.log
NEXT: Harmonia land D743 when recall-control, caller-row, stream-dot-review and core are handed on
