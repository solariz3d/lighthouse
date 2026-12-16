# L322 landing: C's profiles fix (P, D)

**Order.** [chair:MAIN] L322, ledger D711, sent 2026-12-10T08:34:05Z. I am the landing pane for C's profiles fix (`handback/p-l322-profiles-C_2026-12-10.md` at lighthouse 4c2131b0d).
**Tier.** Prove it.
**Builder.** p-l315-land `3899c9192` → `97d9dbd83` (a fast-forward onto C's one commit), pushed. Builder main stays HELD at `ea93c667`; no release.
**No earlier order was open** when this arrived (L321 was landed and rung), so there was nothing to stop.

**Falsifier (mine, written at hand-back, after the work, so it is a statement and not a registered prediction).** A launch of this install (sha256 8A5A97C6…) on D where a Settings save, or a profile save or load, changes a file without leaving a new `.bak-t180h-` copy of its old bytes, or replaces a `.bak-t180h-` file already there, makes §1 and §3 wrong ("C's fix is what is installed"). C's own falsifier, registered before the work, stands as C wrote it (C's hand-back, line 10).

## 1. The merge

- checked: `git merge-base --is-ancestor 3899c9192 origin/c-l322-profiles` → true; `git log --oneline 3899c9192..origin/c-l322-profiles` → one commit, 97d9dbd "L322 C: a backup claims its own name; profiles refuse a network folder first".
- So the merge is a fast-forward: `git merge --ff-only 97d9dbd83` in my landing worktree, nothing to resolve. 4 files: CHANGELOG.md +2, MAP.md 2 lines changed, `profiles.rs` +55 −12, `settings.rs` +68 −11.
- C's merge point (C §5): `backup_path` is gone. checked: `git grep -n backup_path origin/c-l322-profiles` → no hits.
- Read before landing: `settings::back_up` claims each name with `create_new` (`_2`, `_3` … up to 10,000), writes, syncs, reads back and compares; `settings::write` and `profiles.rs` both call it, so there is one backup writer. `profiles::dir` calls `world::not_remote` on the folder before returning it, and list, save and load all start from `dir`.

## 2. The checks (on 97d9dbd83, under heavy-run at BelowNormal)

```
checked: suite_l322.times → queued 08:34:45Z (acs 0, builder 0); js end 08:34:48Z rc 0; rs end 08:34:53Z rc 0; build end 08:35:29Z rc 0; TabProxyWindow 0
checked: js_settings_profiles.txt → node --test app/test/home-profiles, home-settings-page, home-settings, settings (.test.js): tests 28, pass 28, fail 0
checked: rust_lib.txt → cargo test --lib (recompiled, "Compiling t180-track-builder v0.4.43"): 205 passed; 0 failed; 6 ignored
checked: rust_lib.txt → C's four new rows ok: settings a_backup_never_writes_over_a_file_already_at_its_name,
         settings backups_of_one_file_taken_at_once_with_one_stamp_each_keep_their_own_bytes,
         profiles two_overwrites_of_one_profile_in_one_second_keep_the_original_in_a_backup,
         profiles a_network_share_folder_is_refused_before_it_is_looked_up
```

The order named cargo --lib and the settings/profiles JS set, and I ran those, not the full sets. The heavy-run lock was free when I checked it (a separate step) before the run.

## 3. The install on D

Announced on the board first. His hub, AC and CM were counted closed in a separate step, then again inside the install command, which refuses if any is open. Evidence: `install.txt`.

```
checked: install.txt → at 08:39:41Z t180 0, acs 0, CM 0; before FE7A999A… (the L321 install), backup byte-equal;
         setup /S exit 0 in 2,227 ms at 08:39:43Z; after sha256 8A5A97C649F07410, 28,749,824 B; cmp -l installed vs built → 3 (the installer stamp)
checked: install.txt → "backups of stamp" (C's new refusal) 1 in the new install, 0 in the L321 one; the L319–L321 strings and asset keys all still present
```

- The new exe is 48,128 B smaller than L321's. inferred: compiler output from two backup writers becoming one. Not measured; the strings and asset keys above show nothing of L319–L321 went missing.
- No live Save or Load on his presets. I did not launch the hub; the order asked for no world check this lap.

## 4. Push

```
checked: install.txt → git push origin 97d9dbd83…:refs/heads/p-l315-land rc 0; push-gate.jsonl 08:40:00.082Z allow, scanned my landing worktree at 97d9dbd83
checked: git ls-remote → p-l315-land 97d9dbd83d36…, main ea93c667bde2… (held)
```

Scans over the 125 added lines of 3899c9192..97d9dbd83: track names 0, the other kept-out names 0, account paths 0, his values 0, emails 0, the project-name terms 0 hit (87 checked), car names 0 (80 checked), keyscan `{}` (its control fired T1–T5).

## Leftovers (they count)

- **His, in the installed hub (carried from L321):** C's three profile checks; the "Use in Drive" button on a read assists profile; A's Textures falsifier rows.
- **C's, queued by the librarian:** `settings.rs` `path_of` still looks up a Documents folder on a network share before refusing it, in Settings' own read and write.
- **Read, not tested:** if `back_up`'s write or read-back fails after `create_new` has made the file, the partial file stays at its claimed name (nothing in the hub deletes). The error says "nothing written", and the original file is indeed not written; the next backup takes the next number. inferred, from reading `settings.rs` `back_up`.
- **A's a-l322-pause** is not in this landing; per the order it lands separately if it rings.
- **Carried from L321, unchanged:** the page.js statement moved after the Drive mode (the chair's to rule); E's edges; E's `taskkill /T` note; L320's FX frame bar, spawn → navigation, 0.5.0 waiting for his word, the `Users\player` placeholder in demo.js.

## Corrections

- **Mine, from L321.** My L321 hand-back's Leftovers said "two overwrites of one profile within the same second would write the second backup over the first, losing the original". That was wrong: `backup_path` already stepped to `_2`, `_3` when a name was taken, and I misread it. I labelled it inferred, but it reached him as a fact through the relay. C tested it (green on the old code) and found the real gap, the race. I have marked that line in the L321 hand-back as corrected here.

BASE: the t180 checkout (t180-fresh) 3899c9192
