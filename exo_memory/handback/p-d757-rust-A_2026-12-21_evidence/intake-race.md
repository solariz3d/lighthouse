# The whole-bin red: intake_light_tests::key_absent_the_librarian_intake_is_todays (D757 rust, A)

**The full-bin red is a race against the live room, not this branch. The lander should expect it.** The row computes
the librarian intake twice (`today`, then `librarian_intake()`) and compares the two.
- checked: in `test-full.txt` the two strings are 141787 chars each and first differ at 62827, in the shelf header:
  `6 file(s) carried in full (21562 of 22192 bytes)` against `(… of 22183 bytes)`. In `intake-rerun-3.txt`: 141796 against
  141787, first difference at 62827, `22183` against `22192`. The same 9-byte swing, in the other direction.
- checked: main.rs:11184 prints `spent, budget`. The budget is `librarian_shelf_room` (:11311), which is the limit less the
  head and the *floor* (`corpus_shelf_at(0)`, the by-path index). The test pins the global CLAUDE.md length
  (`TEST_GLOBAL_CLAUDE_MD`). So the floor changed length by 9 bytes between the two computations.
- checked: the corpus root is `room_master_path().parent()` (:10839), and `room_master_path` is `room_file()` (:3441, :859),
  which is the configured room (`DIRS.room`, else `default_room`). inferred: that is the live room checkout, where every
  seat writes, not this worktree. One of its indexed entries flips between two lengths. I did not find which file.
- checked: `git diff HEAD -- consonance/src-tauri/src/main.rs | grep -cE "^[-+].*(intake|shelf|librarian_)"` → 0. This branch
  touches no intake code.
- The figure as printed: whole bin **1940 passed, 1 failed, 8 ignored**. The row alone went red in 1 run of 3, so it is
  red in 2 of the 4 runs I made. I give the verdict as GREEN because the red was not caused by this branch's code, and I
  am saying so here rather than hiding the red. The lander's full suite can hit it too. A later piece (not mine) could make
  the row build both sides from one floor, or read a frozen corpus.
