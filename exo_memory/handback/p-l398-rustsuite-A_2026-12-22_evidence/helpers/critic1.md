# Critic 1: bb6badbb..18bc15552, consonance/src-tauri

Read only. No cargo, rustc or test binary was run by me. Line numbers are HEAD (18bc15552) unless marked "base".
"Inferred" = read from code or docs, not observed running.

## MUST FIX

### M1. A deleted row was the only guard of a NUL terminator (memory safety, not wording)
- Deleted: `leave_wiring_tests::the_shutdown_block_reason_says_the_app_is_closing_its_seats` (base main.rs ~29678). It pinned the literal `"Consonance is closing its seats.\0"`, terminator included.
- Code: main.rs:21885 encodes that literal and :21887 passes `reason.as_ptr()` as a PCWSTR. The `\0` in the literal is the only terminator.
- Failing case: edit the sentence and drop the `\0`. Windows then reads past the end of the Vec. Before: red. Now: nothing is red.
- Check: `rg '\\0' src/main.rs` finds only line 21885; `git grep 'closing its seats' -- consonance` finds only that line. The surviving row (`the_os_end_of_session_is_handled_on_the_apps_own_visible_window`, 29836) looks for the call `block_shutdown(hwnd)` only.
- The builder's mutation (mut1) removed the CALL. It did not try the terminator, so its "stayed green" does not cover this.
- Fix: restore the row, or replace it with one that asserts the terminator and not the words.

### M2. A test can still hang the run with nothing said, when it does not hold DIRS_SERIAL
The rule is "a test that waits on something gets a limit and fails by name". The watch sees only DIRS_SERIAL holders. These rows wait on a child process with an unbounded `.output()` and take no guard:
- graph.rs:3047 `sh` (every `Ext::new` row runs git init/add/commit). graph.rs has no `dirs_serial` / `DirsGuard::take` at all.
- main.rs:4953 `git` (core-source fixtures) and main.rs:11761 `git` (`two_clones`: clone, commit, push).
- main.rs:33163 `the_hooks_own_answer_on_this_checkout_parses` (node).
- tests/arch_test.rs:~730 (`git ls-files` per link), a separate binary with no watch.
- Failing case (inferred): a machine with global `commit.gpgsign=true` and a GUI pinentry. The fixtures set user.email, user.name and core.autocrlf, not gpgsign, so `git commit` waits for a passphrase for good. The run prints "has been running for over 60 seconds" and never ends. `git config --global --get commit.gpgsign` is unset here, so it does not show on this machine.
- These waits predate the change; the stated rule is still not met.
- Fix: `run_bounded` (mcp.rs) already exists for this, or a watch over all tests.

## SHOULD FIX

### S1. `the_dialog_shows_the_pinned_message` is a wiring row, not a wording row
- Deleted from base main.rs `second_instance_tests`. It read the body of `warn_second_instance` (now 9822).
- Failing case: empty that body, or show another text. The refused second launch then does nothing visible, which the function's own doc comment says must never happen. Before: red (the body no longer contains `second_instance_message()`). Now: green.
- mut1 removed the call in `main` (its log says "function `warn_second_instance` is never used"), so the claim "with the dialog's call removed ... all seven stayed green" is true of that mutant and not of this one. Criterion (a) does not hold for this row.
- I would restore this one. The other five dialog rows are wording.

### S2. After the watch ends the run, a leftover child can keep a piped run open
- main.rs:425 `std::process::exit(124)` runs no Drop on any thread. A lock holder stuck on a child process leaves that child alive.
- native_door.rs:629-630 records the effect: a leftover node server kept cargo's output pipe open through the inherited handle and the run hung until stopped by hand.
- Failing case (inferred): a guarded test hangs on a git or node child under `cargo test 2>&1 | tee log`. The TEST HUNG line prints, the test binary exits, and the pipe never closes. Redirecting to a file, as timed-run.sh does, would not show it.

### S3. The watch can name nobody
- main.rs:429 falls back to "an unnamed thread". mcp.rs:6851 `rooms_taken_back_to_back_...` takes the lock 80 times from two `std::thread::spawn` threads, which have no name.
- Failing case: a stall inside that row prints "`an unnamed thread` has held the tests' directory lock". That is not "fails by name".
- Fix: name the two threads after the test.

### S4. The row that forbids unmarked locking reads main.rs only
- main.rs:7682-7689 reads `src/main.rs` and matches `DIRS_SERIAL.lock()` on one line.
- Failing case: `crate::DIRS_SERIAL.lock()` in mcp.rs (a child module, so it can reach the private static), or a call split over two lines, or `try_lock`. All pass the row and are invisible to the watch. No such site exists today.

### S5. The priority row is weaker than before
- priority.rs:357 passes if ANY of ten sweeps returns 0.
- Failing case: a sweep that re-sets an already-set child on every other pass. Old row: red. New row: green.
- `sweep_once` also returns 0 when the process table cannot be read or when every `set_process` fails, so one transient error in ten now satisfies it. The row never checks `failed` after the first sweep.
- The old row did have a real race with a neighbour's cmd or ping. Three zeros in a row within the ten, plus `failed` unchanged, would keep the fix and catch both.

## NOTES
- N1. False alarm by sleep (inferred): `Instant` on Windows counts time asleep. A laptop suspended for over 5 minutes while a test holds the lock ends a healthy run with exit 124. Counting the watch's own 1 s ticks avoids it. A breakpoint held over 5 minutes does the same.
- N2. When the watch fires, libtest prints no `failures:` section, so the captured output of tests that had already failed is lost. Their "FAILED" lines remain.
- N3. The full-record comparison (main.rs:24633) is `#[ignore]`d; the default run compares old and new on fixtures only. The fixtures did go red for both `found_in` mutants (mut1, mut2).
- N4. The four pid-suffixed temp names no longer overwrite each other. The rows at 2750 and 23129/23168 clean up on their last line, so each red run leaves a new file or folder. The seed row uses `Scratch` and is fine.
- N5. `jev_shadow_args`'s value is now unpinned. Its only caller, `start_jev_shadow`, is pinned as never called (31066), so nothing live is exposed.

## TRIED, FOUND NOTHING
1. `found_in` against `contains`. By reading: an occurrence at p has p <= len-n.len() <= len-8, so it is visited; its 8-byte head is the key; short and empty needles use `contains`; duplicates share a bucket. Fuzz of a Node port on bytes: 120,000 texts, 1,560,000 needle checks (1,222,989 present, 337,011 absent), 0 differences. Covered: lengths 0-23, alphabets of 1 to 7 characters including 2-, 3- and 4-byte ones, prefixes, suffixes, near-misses, a duplicate needle per text, texts under 8 bytes. The port is mine; the Rust itself was not run.
2. Port on the worktree's record: 3,031 hand-backs, 4,311,821 bytes of map, 0 differences, 288 unmapped, largest 8-byte bucket 50.
3. `unmapped_handbacks` as a whole: the same directory reads, filters, skips and final sort as base. The stem is always a prefix of the name, so dropping `contains(name)` changes nothing (`.md.md` gives an empty stem, matched by both). Non-UTF-8 names, unreadable map files and missing folders take the same branches.
4. The shipped app: same output, order and error handling. Extra memory is a 64 KB table plus one string per hand-back. The rest of the diff is `#[cfg(test)]`.
5. The watch's drop order: `_held` is declared before `_lock`, and the tuple drops the mark first; `DirsGuard::drop` runs before either field. I found no way for one holder to clear the next one's mark. A test that takes the lock twice on one thread is named.
6. Honest holds: the slowest whole test in the serial run is 5.8 s (after1-serial-times.tsv), so 300 s has wide room.
7. The message: `writeln!` to `io::stderr()` is not captured by libtest, which captures the print macros (inferred). On one test thread, toolchain 1.97.1 should still name the thread after the test (inferred; libtest source is not installed).
8. Test lists, base-run against after1-run: apart from "running for over 60 seconds" lines and counts, the differences I saw were additions. The diff was long and part of it was cut from my view, so this is not a full check.
9. The graph row: the barrier-first order is right, and the 15 ms ring still covers the race. The mcp row: only a message was added.
10. The other deletions: the stick row is covered by the exact body match at 32268-32273; the fresh-line row pinned retired identifiers.
11. Added lines: no lap id in a comment, no room path in a comment, no quoted words of the owner. `D901` and `exo_memory/research/zz_probe.md` appear only in fixture code that was moved or re-wrapped.
12. Nothing outside old evidence folders refers to the deleted tests or the renamed temp files.

Not checked: a run of HEAD (the evidence I read is for the first commit plus a named run for the second); two suites at once; the watch firing for real.
