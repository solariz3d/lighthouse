# p-l369-harmoniaO-O: Harmonia's seat, rebased and finished (2026-12-14, O)

The order: the chair's [chair:MAIN] message at 16:19Z, L369, "HARMONIA, GO". It finishes what `handback/p-harmonia-spawn-O_2026-12-14.md` left undone. TIER: prove it.

## Branch
- `o-l369-harmonia` at 052c801d8, pushed (checked: `git ls-remote origin refs/heads/o-l369-harmonia` → 052c801d86839c23…). Its parent is origin/main 4d2bf6f49, not c15a54d7a: main moved by two librarian/A doc commits (exo_memory only; checked: `git diff --stat c15a54d7a 4d2bf6f49` → 3 files, all under exo_memory/) while I worked, and the squash took the newer main. The tests ran on c15a54d7a with the same code. It is one commit: the 07:26 commit (4ff5b9f1d, still on `origin/o-harmonia`) and this finish, squashed so the message has no pronoun for Harmonia.
  - checked: `git merge-base --is-ancestor 42fa114a5 origin/main` → L368 is on main.
  - checked: `git rebase origin/main` → "Successfully rebased", 0 conflicts.
- Files: `consonance/src-tauri/src/main.rs`, `retire.rs`, `MAP.md`. The MAP.md line is updated.
- **The names C rebases against are unchanged:** the seat name `"harmonia"` (`HARMONIA_SEAT`), and `HARMONIA_SID`.

## What changed in the finish
1. **Intake through the core path, mode-blind (the chair's ruling).**
   - `seat_core_name` has the arm `"harmonia" => "core/harmonia.md"` (main.rs:4452).
   - `harmonia_intake` (main.rs:11733) is `seat_core_raw("harmonia")`, non-blank, wrapped as every core-path seat is: the shelf stamp, then `core_brief`, which adds the by-path block (COMMITTEE.md and BUILDING.md, the default arm).
   - The old straight read, `room_brief_at` with `harmonia_intake_from`, is gone. checked: `grep -c harmonia_intake_from main.rs` → 0.
   - **What `"intake": "full"` now means for Harmonia: nothing.** Under full, every other seat goes back to its long brief. Harmonia has none, so it wakes on the same stamp, core and by-path block as under core. It never takes `seat_core`, so it never posts a "CORE INTAKE FALLBACK" row. A missing, empty or blank core still refuses the spawn in both modes. Reversible: change `seat_core_raw` to `seat_core` in `harmonia_intake` and full would refuse Harmonia's spawn.
   - **No `tauri.conf.json` line is needed:** `"brief/core/*.md": "core/"` (tauri.conf.json:39) ships A's file by the glob, and gen-consumer ships the folder since e690d4cbe.
2. **Keep-warm knows the seat.** `keep_warm_decision` (main.rs:16526) admits the role `"harmonia"`. That is the role `spawn_harmonia` puts in `PaneRoles`, which the keep-warm pass reads. The keeper, 05:57, "each seat and pane". An unknown role is still skipped.
3. **No gender off the name (his 07:29).** Every pronoun for Harmonia in the branch's lines is now "Harmonia", "it" or "its", in comments, strings, test names and messages.
   - The test functions were renamed: `she_is_in_every_fixed_seat_list` → `harmonia_is_in_every_fixed_seat_list`; `she_retires_…` → `harmonia_retires_…`. The intake test was replaced (row 1 below).
   - checked: an awk over `git diff origin/main -- consonance/src-tauri/src` added lines, matching the four feminine pronouns as whole words → 0.

## The undone items of the 07:27 hand-back, closed
- **1, intake through `seat_core`:** done, by `seat_core_raw` per the ruling (above).
- **2, not compiled against L368:** compiled and tested on c15a54d7a (Tests).
- **3, no live run: STILL OPEN.** A pane does not launch his app. `spawn_harmonia` and the lap-close respawn have still never opened a real pane. inferred: they work as `spawn_librarian` and `retire_respawn` do, whose sequences they copy. The first live open is the landing's, or his.
- **4, keep-warm:** done (above).
- **5, `seat_role_from` answers "committee" for Harmonia's letter: no change, because Harmonia does not ring by a letter.**
  - B's `b-harmonia` gives Harmonia its own mount (`mcp::HARMONIA_MOUNT`) and its own executor, `harmonia_call_librarian_exec`. The address row is `{ from_seat: "harmonia", verb: "call_librarian" }`.
  - checked: `git diff $(git merge-base origin/b-harmonia origin/main) origin/b-harmonia -- consonance/src-tauri/src/mcp.rs consonance/src-tauri/src/main.rs` → the row, the executor, the mount arm in `main()`.
  - The address table is B's and was not touched here. checked: `git diff origin/main -- main.rs` has no hunk in `ADDRESS_TABLE`.
  - The ring retire cannot catch Harmonia either way: `retire_after_ring` returns early for any pane with a `fixed_seat_cwd`, and Harmonia has one.
- **6, the leave/close flow:** checked, no change needed.
  - `leave_run` drains every entry in `Panes`, so Harmonia is closed with the rest.
  - A lap-close respawn that races Leave is refused. checked: `spawn_claude_pane` main.rs:1369 → `enter_flight(&SPAWNS_IN_FLIGHT, &LEAVE_PHASE, LEAVE_IDLE)` returns Err "Consonance is closing".
  - The watch only acts while `Panes` holds `HARMONIA_SID`, which Leave has emptied.
  - inferred: in that race the marker is spent and the transcript has gone to the attic, so the next spawn is fresh. That is the same outcome as the lap close intends.

## Tests
- **Red first.** Only the new test module was applied, on the rebased base. checked: `C:/consonance-scratch/o-harmonia/red.out` → `test result: FAILED. 4 passed; 3 failed`.
  - The rows that failed: `harmonias_core_is_brief_core_harmonia_md`, `harmonias_intake_is_its_core_under_core_and_under_full` and `keep_warm_pings_harmonia_like_any_seat`.
  - The row that passed at base, `a_missing_empty_or_blank_core_refuses_harmonia_under_either_mode`, guards against the fix going too far: a mode-blind read must not open Harmonia with no core.
- **Green**, under heavy-run `--run --priority belownormal`, CARGO_TARGET_DIR `C:\consonance-scratch\o-d707\target`: `cargo test --bin consonance -- harmonia retire keep_warm l368_core_intake_tests address_table_tests where_a_seat_lives_tests cut_at_handback_wiring_tests sync_launch fixed seat_model persistent sid`.
  - checked: `C:/consonance-scratch/o-harmonia/green.out` → `test result: ok. 297 passed; 0 failed; 0 ignored; 0 measured; 1216 filtered out`.
  - 8 warnings, none in the changed lines (main.rs:548, 6092, 9100, 21493, 21751; cochlea.rs ×2).
- **Final tree** (one doc-comment word changed after the green build started): `cargo test --bin consonance -- harmonia retire keep_warm l368_core_intake_tests`. checked: `C:/consonance-scratch/o-harmonia/final.out` → `test result: ok. 95 passed; 0 failed; 0 ignored; 0 measured; 1418 filtered out`.
- **New or changed rows**, all in `harmonia_tests`:
  1. `harmonias_intake_is_its_core_under_core_and_under_full`: the stamp, the core and the by-path block, under both modes. Fixture cores through `seat_core_raw`'s test seam; nothing under ~/.consonance is read or written.
  2. `a_missing_empty_or_blank_core_refuses_harmonia_under_either_mode`.
  3. `harmonias_core_is_brief_core_harmonia_md`.
  4. `keep_warm_pings_harmonia_like_any_seat`.
- **Mutants: not run.** The rule runs them only for a gate. This change is a seat's intake and a keep-warm role, and the gate, the address table, is B's and untouched. The red run above is the check that each new row bites.

## Corrections
- My L369 lap.json hand-back ("… spawn", §o-harmonia) and my reply to the chair ("… has no long brief") each used a feminine pronoun for Harmonia: a gender taken off the name (his 07:29). The hand-backs on file are left as written. My map's Harmonia line, which the next waking of me reads, is corrected in this commit.
- My squash (`git reset --soft origin/main`) took a main that had moved to 4d2bf6f49, which left A's hand-back and two doc files staged as reverted in my worktree. The commit took only my 3 named paths, so it was unaffected. checked: `git diff --stat HEAD~1 HEAD` → MAP.md, main.rs, retire.rs. I restored the 3 paths from HEAD (`git status --short` → 0).
- My first red run never ran: heavy-run could not find `cargo` (`spawnSync cargo ENOENT`; `~/.cargo/bin` is not on the Bash PATH). It was re-run with the full path to cargo.exe.
