# L286, pane A: tracks/ in the private AI-driver repo, committed and not pushed (2026-12-03)

The chair's 12:52 dispatch: copy the builder project files of our own test tracks into the private clone's `tracks/`, make one commit by
named paths, and do not push. The order is `exo_memory/loop/handoff_ai_driver_push_L_to_repo_2026-12-03.md`. Seat: pane A, machine L.

## The commit
- `C:\Consonance\t180-ai-driver` **97cd698** (`97cd698e000081c1aa31bf579aac12b68b18939b`), parent `73482bb` (P's `laps/`).
  Not pushed.
- **10 files, 156,324 B** (`git ls-tree -r -l HEAD -- tracks`). The largest is 34,067 B, and no file is over 50 MB.
  - The nine ladder documents (`t180b.core/2`): `ladder_1_oval`, `2a_turns_r61`, `2b_turns_r206`, `2c_turns_r414`, `3_bank60_r400`,
    `3b_bank15_r100`, `4_loop_r100`, `4b_loop_r200`, `5_jump_30m`, each `.core2.json`. Each is byte-equal to its source in
    `C:\consonance-scratch\a-ladder\` (`cmp`).
  - `tracks/README.md`: the sha256 of each file, and the pit-lane settings used at export. The documents carry no lane; the loop
    tracks use p4.
- checked: the committed blobs hash as the README says (`git show HEAD:<file> | sha256sum`, read for ladder_1 and ladder_5). The blobs
  are LF, so a Windows checkout with autocrlf will hash differently.

## Left out
- All exports (`out*\`).
- `ladder_6_replica` (`.core4.json` and `.json`): a replica of another author's jump.
- Everything from `a-ls1\` (L-S1's geometry) and `a-ls4\`.
- Everything from `a-line\`: analysis, not project files, and `jump6` is the replica's.

## Checks before the commit
- checked, by a scanner kept in scratch: 0 hits for the 18 name patterns read from the local key, and 0 key shapes, in the 10 staged
  files. The same scanner on the key file itself flags it with 18 hits, so the control fires. The patterns were never printed.
- checked: nothing outside `tracks/` was in my commit. It was made with `git commit -- <paths>`; P's staged `laps/` and C's `flight/`
  were left as they were.

BASE: C:\Consonance\t180-ai-driver 97cd698 (committed, not pushed)
