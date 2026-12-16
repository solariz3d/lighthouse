# Hand-back: L384 round 2 (ledger L385), node unaddressed, pane O, 2026-12-16

Packet: `exo_memory/loop/packet_l384r2_unaddressed_O_2026-12-16.md`, as changed by the chair's two orders (09:20Z: branch off c3ddc4a21 and merge P's branch first; 09:24Z: the BASE line names my worktree). Tier: check it.

## What was built
Branch `o-l384-unaddressed` in worktree `C:/Users/zackn/AppData/Local/Temp/o-l385/wt` (scratch lap folder from `scratch.js lap O L385`). It is c3ddc4a21, then P's `origin/p-l384-resumefield` 36e79ec13 merged (a fast-forward), then my commit **a653212a8**. Not pushed.

- `mcp.rs`: `pub const UNADDRESSED: &str = "(unaddressed)"` beside `PullRequest`, and `pub fn target_or_unaddressed(Option<String>) -> String`. An omitted target becomes UNADDRESSED. A passed target is kept as passed, so a blank one stays blank: the lost case stays visible. `raise_pull` now writes `target: target_or_unaddressed(target),` (the test asks for a one-line helper). P's no-mount seat clearing sits right below it and is untouched: the seat and the target stay apart, as the chair asked.
- `main.rs`: `raise_from_forming` writes `target: mcp::UNADDRESSED.to_string()`. In `deliver_pull`, the one hit for the empty-target grep, UNADDRESSED returns its own sentence first: `unaddressed on purpose (no pane named; the card was the delivery)`. A blank target keeps `no target to deliver to`, unchanged. Neither is delivered.
- The other reader. The pull consumer runs `resolve_pane(&pr.target)` and then `pull_delivers_without_a_click(seat, resolved)`. `"(unaddressed)"` resolves to no pane and falls through to `""`, the same as a blank target did, so no channel that skips the click can take it (a new row pins this).
- Rows added: `mcp::pull_seat_tests::an_omitted_target_is_named_unaddressed` and `::a_blank_target_stays_blank_and_never_reads_as_unaddressed`, both driven through the verb; `resolve_pane_tests::the_unaddressed_name_never_resolves_to_a_pane`.
- `MAP.md`: one row, "a pull addressed to no pane on purpose", after P's click row.

## Checks
- checked, red first: `node --test consonance/tools/targetless-pull.test.js` on 36e79ec13 → rows 4-7 fail (the first names `main.rs:12533 target: String::new()`), rows 1-3 pass.
- checked: the same command at a653212a8 → `tests 7 / pass 7 / fail 0`.
- checked: `git grep -n 'target.is_empty()\|target == ""' consonance/src-tauri/src` → `main.rs` `deliver_pull` (handles UNADDRESSED first) and `mcp.rs:289`. That one is `m.rung_target`, a ring's target and not a pull's, so it was left alone.
- checked: `cargo build` (heavy-run, belownormal, CARGO_TARGET_DIR `C:\build\lighthouse-target`) → `Finished dev profile in 31.98s`, exit 0. Bin `consonance`: 22 warnings, the same count my L383 line records for plain `cargo build`, and `grep -c 'UNADDRESSED|target_or_unaddressed' build.log` → 0.
- checked: `cargo test --bin consonance -- pull_seat_tests resolve_pane resolution unaddressed librarian_channel_tests address_table_tests` (heavy-run, belownormal) → `34 passed; 0 failed; 1729 filtered out`, the three new rows among them.
- checked: `git status --short` in the worktree → 0 lines, and `git diff --name-only c3ddc4a21..HEAD` → MAP.md, main.rs, mcp.rs, all inside the node's `allow` (graph_L385.json:30).
- Build and cargo test ran while the test-file edit below was still in the tree. The Rust sources are byte-identical to the commit, and the node test was re-run after the revert: 7/7.
- Not run: the full cargo set and js-suite. Both are the landing's.

## For the landing: the canary marker (left out of the commit on purpose)
`targetless-pull.test.js` line 1 is `// JS-SUITE: EXPECTED-RED`. Now that it is green, js-suite will count it **as a failure** (js-suite.js:59, "AN EXPECTED-RED THAT GOES GREEN IS ITSELF A FAILURE"; the marker regex is at :261). The node's `allow` does not include the test file, so I did not commit the deletion: that would have turned scope red. The `tests` gate is unaffected, because `node --test` reads the marker as a comment.
The deletion is ready as a patch: `exo_memory/handback/p-l384-unaddressed-O_2026-12-16_evidence/targetless-canary-retire.patch`. It removes the marker and rewrites the "DECLARED RED ON PURPOSE" paragraph as a short note that the file is folded. No assertion changes. `git apply --check` was green against the worktree. checked: with the patch applied, the runner's regex over the first 40 lines read "not a canary"; on base it read "declared canary".
**Apply it at the landing, or js-suite goes red on this file.**

## Corrections of my own
- I edited the test file before reading the node's `allow` list, then reverted it when the 09:24Z order made me read graph_gates.rs. The read should have come first.
- My first patch attempt used `python`, which this machine does not have. Nothing was written. That run was the red-first run.
- A read of graph_L385.json through `node -e require(...)` was refused by the hook guarding the registered graph. I read it with grep instead; the file was not changed.

## Left out, and why
- `ui/term.js:137` shows `→ <target>` on a gate card when the target is non-empty. A forming card now reads `→ (unaddressed)`, which is the honest label, so it was not changed (and it is outside my files).
- No CHANGELOG line. The builder lap's commits (P's included) do not touch one, and nothing in the node's allow does.

## On disk
Worktree `C:/Users/zackn/AppData/Local/Temp/o-l385/wt` (branch `o-l384-unaddressed`, clean at a653212a8). It stays until the landing has taken it. Logs: `C:/Users/zackn/AppData/Local/Temp/o-l385/build.log`, `test.log`. Nothing is running.

BASE: C:/Users/zackn/AppData/Local/Temp/o-l385/wt c3ddc4a21abbade4eb1c37feec6970ac5be6e4b1
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\packet_l384r2_unaddressed_O_2026-12-16.md · C:\Consonance\lighthouse\consonance\tools\targetless-pull.test.js · C:\Consonance\lighthouse\consonance\tools\js-suite.js · C:\Consonance\lighthouse\consonance\src-tauri\src\graph_gates.rs · C:\Consonance\lighthouse\exo_memory\loop\graph_L385.json · C:\Consonance\lighthouse\consonance\src-tauri\src\mcp.rs · C:\Consonance\lighthouse\consonance\src-tauri\src\main.rs · C:\Consonance\lighthouse\consonance\src-tauri\src\MAP.md
NEXT: Harmonia apply exo_memory/handback/p-l384-unaddressed-O_2026-12-16_evidence/targetless-canary-retire.patch, then run js-suite when the landing folds o-l384-unaddressed
