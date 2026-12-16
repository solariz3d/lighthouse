MAP LINE: B, intake-caps (L385 graph): both standing intake_light reds are green by lowering the light notes caps (24,000/28,000 → 18,100/19,400). The bars did not move. The 2 KB slack asked for is NOT met (1,708 B and 1,320 B), and the caps cannot meet it without turning a third intake row red.

# L384 round 2 (ledger L385) intake-caps, pane B: the librarian's fallback intake back under its bars

Packet: exo_memory/loop/packet_pane_band_resume_2026-12-16.md, "### intake-caps". Order: [chair:MAIN] 09:14Z, with its 09:24Z correction (BASE names my worktree). Graph: exo_memory/loop/graph_L385.json:16-19. Tier: check it.

## Read this first: what is short
- **Both bars are green, but not with 2 KB of slack under each.** Worst case: 143,292 B against 145,000, so 1,708 B of slack. Light: 142,534 B against strict 141,854 + 2,000 = 143,854, so 1,320 B.
- **What stops the caps going lower:** `light_the_newest_note_over_the_cap_rides_as_its_newest_entries` (main.rs, the `"y".repeat(18_042 - 16)` line). It writes an 18,042 B note that must ride whole beside its README (11 B), with room left for one 1,291 B entry of today's note. So LIGHT_NOTES_CAP must be at least 18,053 and NOTES_WITH_TAIL_CAP at least about 19,344. The worst case runs about K + NOTES_WITH_TAIL_CAP, with K = 124,036 on this tree (151,896 − 24,000 − 3,860). At the floor it would be about 143,250, still under 2 KB of slack. This is the packet's stop case ("If the caps cannot do it without breaking another intake row, stop and say which"): **the row is `light_the_newest_note_over_the_cap_rides_as_its_newest_entries`.**
- **The packet's own example (both caps down ~8 KB, e.g. 16,000/20,000) would turn that row red.** I did not build it.
- **Not done, and a ruling is needed for it:** making the 18,042 fixture relative to the cap (e.g. `LIGHT_NOTES_CAP - 2_000`) keeps that row's rule ("yesterday rides whole beside a tail") and frees the caps to go lower. That amends a test whose rule has not changed, so it is the chair's call and not mine. The other levers (cards whole, the pinned letter, BOOT.md) are outside this node and are pinned by other rows or by the order.
- **What I did instead:** the lowest caps that keep every intake_light row green, which leaves the most slack the caps can give. This is green against the NEXT condition, so I hand on. The shortfall is stated here so Harmonia and the chair see it before the landing.

## What is on the branch
- **Branch** `b-l384-intakecaps` at **`05d09d9aa`**: one commit on base c3ddc4a21, in worktree `C:/Users/zackn/AppData/Local/Temp/b-l384-intakecaps/wt`. Not pushed (I am not the lander).
  - checked: `git status --short | wc -l` in the worktree → 0, a clean tree.
- **File:** `consonance/src-tauri/src/main.rs` only (+11/−6), inside the node's allow (graph_L385.json:18).
  - `LIGHT_NOTES_CAP` 24_000 → 18_100, and `NOTES_WITH_TAIL_CAP` 28_000 → 19_400. Each doc comment now says why and names the floor row.
  - In `light_the_librarian_worst_case_intake_is_under_145_000`: one comment number, "(4,000 B)" → "(1,300 B)". The assertion is computed from the constants and is unchanged. No bar, assertion or fixture moved.
- **MAP.md: not changed.** Its line (MAP.md:93) names `NEWEST_NOTE_RESERVE` and `NOTES_WITH_TAIL_CAP` without values, and nothing was added, split or reshaped.
- **CHANGELOG: none.** checked: `git ls-files | grep -i changelog` finds only files under exo_memory/handback evidence, so there is no product CHANGELOG to update.

## Figures, each beside its command
Each was run in the worktree, through `node consonance/tools/heavy-run.js --run --priority belownormal`.
- **Base c3ddc4a21:** `cargo test --bin consonance intake_light -- --nocapture --test-threads=1` gave 15 passed and 2 failed.
  - Light row: `strict 141854 B, light 146254 B`.
  - Worst-case row: `151896 B: head 62397 B, shelf 88818 B, live index +681 B; window 24000 B, tail 3860 B, letter 5822 B`.
  - Output: `C:/Users/zackn/AppData/Local/Temp/b-l384-intakecaps/baseline.txt`, lines 79 and 85.
- **After 05d09d9aa (same tree, uncommitted then):** the same command gave **17 passed, 0 failed, 2 ignored**.
  - Light row: `strict 141854 B, light 142534 B`.
  - Worst-case row: `143292 B: shelf 80214 B; window 18100 B, tail 1158 B, letter 5822 B. With the letter grown to its cap: 145470 B`.
  - Pane row unchanged: `strict 50217 B, light 39084 B`.
  - Output: `.../after.txt`, lines 79, 81, 84 and 93.
- **A varied check:** `INTAKE_DUMP_DIR=... cargo test --bin consonance dump_intakes_for_measure -- --ignored` wrote `librarian.light.md` at 142,534 B and `librarian.strict.md` at 141,854 B. Those match the rows' eprintln, read by a different route (file size, not the row's own print). Output: `.../dump/`.
- **`cargo build`:** `Finished dev profile` (`.../dump_build.txt`:492).

## What the light row measures (one correction of my own)
- **The correction:** I first estimated light after the change at about 137,600 B, from the LIVE room's notes (today's `2026-12-16.laptop.md` at 22,182 B). That was wrong.
  - The rows read the room in the CHECKOUT they run in. The worktree's copy of that note is 12,779 B.
  - checked: `grep -n "^## librarian/" dump/librarian.light.md` → `2026-12-16.laptop.md` whole, `README.md` whole, the pinned letter, and `2026-12-15.laptop.md -- its newest 1 entries (3216 of 53570 bytes)`.
  - So on this tree the window is 15,397 B both before and after the change. The light saving (3,720 B) came from the tail alone: about 8,000 → 3,216.
- **inferred:** at Harmonia's landing tree the room is newer, so both rows will print different sizes there.
  - In that room the 22,182 B note goes to a tail. The notes then total at most NOTES_WITH_TAIL_CAP (19,400), against up to 28,000 before, so light should fall further against strict.
  - The worst case moves with the head (BOOT.md and the brief) and the cards, not with the notes. Its 1,708 B of slack is what a week of room growth would spend.

## What I left out, and why
- I did not amend the 18,042 fixture, as above. It needs a ruling.
- I did not touch NEWEST_NOTE_RESERVE (8,000). The ignored replay row `light_the_recorded_note_rides_its_newest_entries` needs the whole reserve to reach the 07:1x entry, and a window with room still gets it: 19,400 − 8,000 leaves 11,400 B of window before the reserve shrinks.
- The cost to the seat: a day's note over 18,100 B now rides as its newest entries, not whole, and the tail beside a full window is 1,300 B, down from 4,000.

## Left on disk
- The worktree `C:/Users/zackn/AppData/Local/Temp/b-l384-intakecaps/wt` (branch `b-l384-intakecaps`), kept for Harmonia's merge. Remove it after the landing.
- Run outputs in `C:/Users/zackn/AppData/Local/Temp/b-l384-intakecaps/` (`baseline.txt`, `after.txt`, `dump_build.txt`, `dump/`).
- Nothing is left running. checked: each background run exited 0 and released its heavy-run slot.

BASE: C:/Users/zackn/AppData/Local/Temp/b-l384-intakecaps/wt c3ddc4a21abbade4eb1c37feec6970ac5be6e4b1
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\packet_pane_band_resume_2026-12-16.md · C:\Users\zackn\AppData\Local\Temp\b-l384-intakecaps\wt\consonance\src-tauri\src\main.rs · C:\Consonance\lighthouse\exo_memory\loop\graph_L385.json · C:\Users\zackn\AppData\Local\Temp\b-l384-intakecaps\wt\consonance\src-tauri\src\MAP.md · C:\Consonance\lighthouse\exo_memory\handback\p-l384-keptscreen-C_2026-12-16.md · C:\Consonance\lighthouse\exo_memory\map\README.md
NEXT: Harmonia land b-l384-intakecaps (05d09d9aa) with round 2 when every sink is green; the chair rules on amending the 18,042 fixture if 2 KB of slack is still wanted
