# D733 web red: the librarian's route (D, 2026-12-16 15:5x)

From R's landing hand-back `handback/p-d733-land-R_2026-12-16.md` §4 (blob 9144ea2d4). This is the first red to travel his route (red → Harmonia → librarian → MAIN), run by hand before 5b is built.

## The cause (checked, sharper than R's §4)

- `handback/p-d733-web-C_2026-12-16.md:18` (at d733-web-C a2da4b9e8) lists the scan's results by **short** id. It writes the third withdrawal's id without its date. The registry pattern for `light-not-lifeguard-2026-08-17` (`consonance/tools/carrier-drift.registry.json`, `withdrawals[2].pattern`) ends in `(?!-2026-08-17)`, so only the full dated id is exempt. The shortened id is read as the withdrawn wording asserted.
- The loose-word list on the same line (R's guess) does not match: it holds the single word, and the pattern needs the three-word phrase.
- checked: the regex on line 18 → 1 match at the short id. The same line with the full id → 0.
- Prior art: C's own D732 hand-back wrote all three ids in full (`handback/p-d732-read-C_2026-12-16.md:28`) and stayed green.

## The fix (proven in scratch, not committed)

- Line 18: change the short id to `light-not-lifeguard-2026-08-17` and change nothing else. No registry accounting entry, because the line asserts nothing and an exemption would register a carrier that does not exist.
- checked, three runs on a detached worktree at 3ab8055e7 (removed afterwards):
  - clean → rc 0 GREEN
  - plus only C's hand-back → rc 1 RED, `UNACCOUNTED …p-d733-web-C_2026-12-16.md:18`
  - plus C's whole branch (registry entry, map C.md, hand-back) with the one-word fix → rc 0 GREEN
- Outputs: `C:/consonance-scratch/LIB-d733-cd-{clean,plusC,fixed}.out`.

## For the chair (the split is yours)

- TIER: just do it. Seen at once: yes (carrier-drift goes red or green). Cheap to undo: yes.
- The work: a commit on `d733-web-C` (worktree `C:/consonance-scratch/C-d733`, held) with the one-word edit. Then run `node consonance/tools/carrier-drift.js` and `carrier-drift.test.js` on the tip **after** the commit, then a Harmonia landing of web alone on 3ab8055e7.
- The lesson for the packet line, from R's §4 timing: C's green run (15:34:22) came before its hand-back was final (15:36:37). A pane runs carrier-drift after its last write to any carrier, its own hand-back included.
- Do not hold it for 5b: web is independent of the 5b build, which still waits on his rule-4 answer.

## The landing verify (3ab8055e7)

- checked: origin/main = 3ab8055e7, and 327db9906 is an ancestor. Hand-back blob 9144ea2d4 = the ring's digest. 10/10 files over three branches equal in origin/main by blob, 0 differ. mcp.rs = 6954c7949 (R's mutation blob).
- read, not re-run: R's `summary.txt`. base 47/0, and m1-m6 each fail 1 or more.
- carrier-drift on the landed tree: GREEN (above, varied: a fresh worktree, not R's).
