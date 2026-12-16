# p-l322-profiles, pane C, 2026-12-10: a backup claims its own name; profiles refuse a network folder first

stopped at: nothing. L321 C was handed back (builder c-l321-profiles 9e47a5aab, lighthouse ca085a40b), and I was idle: no merge, commit, push or AC run was open.

**Order.** [chair:MAIN] L322, ledger D711, sent 2026-12-10T08:29:17Z. Two fixes from P's L321 landing (`handback/p-l321-landing-P_2026-12-10.md`, Leftovers).
**Tier.** Prove it.
**Builder.** Branch `c-l322-profiles` from p-l315-land `3899c9192`. Commit git `97d9dbd83`, pushed.
- checked: `git ls-remote origin refs/heads/c-l322-profiles` → 97d9dbd83d36…

**Falsifier (registered before the landing).** This is wrong if either of these happens:
- any hub backup (a Settings save, or a profile save or load) leaves fewer `.bak-t180h-` copies than writes that needed one;
- a profile list, save or load with a Documents or CM folder on `\\host\share` or `\\?\UNC\` does anything but return "refused: … is not on a local drive" without a network lookup.

## 1. Backups named to the second

**P's inferred case does not happen, and was refuted by a test before any fix.** `settings::backup_path` already moved to `_2`, `_3`… when the name was taken:
- checked: `git show 3899c9192:src-tauri/src/settings.rs`, lines 132-139.
- The new test `two_overwrites_of_one_profile_in_one_second_keep_the_original_in_a_backup` was GREEN on the unchanged code: original "HIS OWN" in `…bak-t180h-<stamp>`, the first save's bytes in `…_2`.
- Settings' own `write_backs_up_first_then_writes_and_a_second_write_keeps_both_backups` already held the same thing for Settings.

**What was really open: a race.** The name was chosen with `exists()`, and then `fs::write` wrote it, which replaces a file. Two backups of one file with one stamp, made at the same moment, could both choose one name.
- Red test: `backups_of_one_file_taken_at_once_with_one_stamp_each_keep_their_own_bytes`, 12 threads behind a barrier, 10 rounds.
- checked: on the old logic → "round N: 1 of 12 copies kept, 11 calls failed" in every round (one round 12 failed).

**The fix covers every caller.**
- checked: `git grep -n backup_path` on 3899c9192 → `settings.rs:134` (the definition), `settings.rs:161` (`settings::write`), `profiles.rs:291` (`back_up`). There are no others, JS included.
- The new `settings::back_up(file, bytes, stamp)` is the one writer for both:
  - it claims each name with `OpenOptions::create_new`, moving to `_2`, `_3`… on AlreadyExists, up to 10,000;
  - it writes and syncs, then reads the copy back and compares it;
  - any other error is "could not back up …; nothing written".
- `backup_path` was removed: its two callers now call `back_up`. checked: `git grep -n backup_path` on 97d9dbd83 → none.
- The error texts the callers gave are unchanged.

## 2. A network folder refused before canonicalising

In profiles a path from the caller cannot be a share: `spot` already refuses any file name that is not plain relative components. A share can only arrive through `Places`: Documents (controls) or CM's Presets folder (video, audio and assists). So the refusal sits in `dir()`, which list, save, load and spot all call before any file-system call:
- checked: `profiles.rs`. `save` runs `dir` after the stamp and the name, and before export. `load` calls `spot`, whose first look-up is `dir`. `list` starts with `dir`.
- `crate::world::not_remote(&d)?` is called there, the same function E's replays call.

Red test `a_network_share_folder_is_refused_before_it_is_looked_up` (Windows), covering `\\example.invalid\share` and `\\?\UNC\example.invalid\share`, all four kinds, and load, list and save.
- checked: on the old code, every load gave "refused: … cannot be read: The network path was not found. (os error 53)". That is a network lookup.
- On the old code every list returned Ok after looking the folder up.
- On the old code, save gave "… is not there" errors after lookups.
- After the fix, all 24 calls return "refused: … is not on a local drive".

**Leftover, not mine this lap.** Settings' own `settings_read` and `settings_write` (`settings.rs` `path_of`) still look up a Documents folder on a share. My ownership in settings.rs was `backup_path` only. Same class as this fix; noted for the chair.

## 3. Checks

```
checked: cargo test --lib -- profiles:: settings:: (after the tests, before the fix) → 2 FAILED, the two red rows above; the other new rows green
checked: cargo test --lib (after the fix) → 205 passed; 0 failed; 6 ignored
checked: node C:\consonance-scratch\c-l322\plant322.js → applied 2 / caught 2 / NOT APPLIED 0; restored true
         create_new → create+truncate: caught by 4 rows (the race, a name already taken, the same second, settings' second write)
         not_remote taken out of dir(): caught by the network row
checked: node --test app/test/home-settings.test.js app/test/home-settings-page.test.js app/test/home-profiles.test.js → 21/21
checked: keyscan680.js on 3899c9192..97d9dbd83 → {"terms":9,"lines":125,"hits":{},"control":3}
```

Fixtures only: the temp folder and `C:\consonance-scratch\c-l321\fixtures`. No folder of his was read or written, and no AC or CM was run.

**Every command checked the heavy-run lock first.** The L321 mistake (a run inside E's timing lock) did not repeat. No timing lock was up during these runs.

## 4. Corrections

- **Not a correction of mine, P's claim tested.** P's "two overwrites in one second lose the original" is refuted by a test that was green before the fix. The order's red-first test for it could not go red, and I say so rather than bend the test. The red that was there is the race in §1.
- **Mine.** Nothing went wrong this lap that I know of.

## 5. Merge points

- `settings.rs`: `backup_path` was replaced by `back_up`. Any branch that calls `backup_path` will stop compiling. checked: none on `3899c9192`.
- `MAP.md`: the settings.rs and profiles.rs lines.
- `CHANGELOG.md`: one Fixed entry at the top of [Unreleased]'s Fixed.
