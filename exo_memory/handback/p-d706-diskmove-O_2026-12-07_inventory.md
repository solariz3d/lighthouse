# The per-run before/ copies deleted on 2026-12-07: what each run was (pane O, D706)

This is the record his 04:49 word asked for ("we learn from it, mark that down somehow, and get rid of the rest";
librarian/2026-12-06.md "04:49"). The chair's order of 10:53:07Z deletes every run's before/ copy and keeps ONE,
`e-d706\p1\car19\before`.

**What a before/ copy is.** E's AC-run harness takes it before every run: a copy of his own Documents AC folder and the AC cache,
plus their hash lists. After the run it restores his files from that copy and compares them. A run whose last restore read SAME for
both Documents and AC left his files as they were before it, so its copy teaches nothing.

**What stays, and is what the room learns from:**
- every run's `rec/`, `after/` and `removed/`;
- the CSP and AC logs, the `.out` files and the track hashes beside each run;
- the hand-backs.

**How each row was made** (scripts in `C:\consonance-scratch\o-d706\diskmove\`, read only):
- `inventory.js` gives the date (the folder's time), the size, the file count, any link inside (0 in every row), and whether a `rec/` is
  inside (none in any row).
- `same.js` finds the run's own `.out` (`<dNNN->run.out` or `<run>-restore<N>.out`, newest first). It takes the last "Documents: … ->"
  and "AC: … ->" lines, which are the post-run restore's compare.
- `mkinv.js` builds this table.

**Left, by name (not deleted):**
- `e-d693\p4\run1\before`: its restore read AC NOT THE SAME.
- `e-d690\bak`: not a per-run copy; it holds his pre-run originals (E's p-d691-p2 hand-back, "Every file my D690 runs changed").
- `e-d706\p1\car19c\before`: 2 files, not a copy.
- `e-d706\p1\car19\before`: the one kept.
- Never in scope, and not touched:
  - the p-d681, p-d681-land and p-d681-read handback evidence `before` folders (2 each);
  - the same p-l241 evidence folder in the a-d698, b-d693, c-d693, e-d681 and e-d698 worktrees.

| # | where | run | date (local) | GB | files | restore (its .out) | action |
|---|---|---|---|---|---|---|---|
| 1 | C: e-d693/p4/air-dry-f9db3315/before | air-dry-f9db3315 | 2026-12-03 20:10 | 3.94 | 2240 | d693-air-dry-f9db3315.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42740 files; equal 42740, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 2 | C: e-d693/p4/air-dry/before | air-dry | 2026-12-03 20:33 | 3.94 | 2240 | d693-air-dry.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42740 files; equal 42740, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 3 | C: e-d693/p4/air/before | air | 2026-12-03 21:07 | 3.94 | 2240 | d693-air.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42740 files; equal 42740, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 4 | C: e-d693/p4/ls4ctl/before | ls4ctl | 2026-12-03 15:46 | 3.94 | 2240 | d693-ls4ctl.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42740 files; equal 42740, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 5 | C: e-d693/p4/run1/before | run1 | 2026-12-03 13:40 | 3.94 | 2042 | d693-run1-restore.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42738 files; equal 42731, differ 1, time only 6, missing 0, added 0 -> NOT THE SAME | LEAVE: its restore read AC NOT THE SAME (1 file differs, 6 differ in time only) |
| 6 | C: e-d693/p4/run2/before | run2 | 2026-12-03 14:28 | 3.94 | 2240 | d693-run2.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42740 files; equal 42740, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 7 | C: e-d693/p4/run3/before | run3 | 2026-12-03 14:49 | 3.94 | 2240 | d693-run3.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42740 files; equal 42740, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 8 | C: e-d693/p4/safety/before | safety | 2026-12-03 17:12 | 3.94 | 2240 | d693-safety.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42740 files; equal 42740, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 9 | C: e-d693/p4/sweep-2b/before | sweep-2b | 2026-12-03 15:01 | 3.94 | 2240 | d693-sweep-2b.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42740 files; equal 42740, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 10 | C: e-d693/p4/sweep-oval/before | sweep-oval | 2026-12-03 15:12 | 3.94 | 2240 | d693-sweep-oval.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42740 files; equal 42740, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 11 | C: e-d693/runs/d693-dry1/before | d693-dry1 | 2026-12-03 13:18 | 3.48 | 1568 | d693-dry1.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 1 files; equal 1, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 12 | C: e-d693/runs/d693-dry1b/before | d693-dry1b | 2026-12-03 13:35 | 3.48 | 1568 | d693-dry1b.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 1 files; equal 1, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 13 | C: e-d693/runs/d693-dry2b/before | d693-dry2b | 2026-12-03 13:36 | 3.48 | 1568 | d693-dry2b.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 1 files; equal 1, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 14 | C: e-d693/runs/d693-dry3b/before | d693-dry3b | 2026-12-03 13:37 | 3.48 | 1568 | d693-dry3b.out: Documents: 1566 files; equal 1566, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 1 files; equal 1, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 15 | C: e-d697/p1/arm1/before | arm1 | 2026-12-05 15:45 | 4.10 | 2320 | arm1-restore2.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 16 | C: e-d697/p1/arm1b/before | arm1b | 2026-12-05 15:59 | 4.10 | 2320 | d697-arm1b.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 17 | C: e-d697/p1/arm1c/before | arm1c | 2026-12-05 16:07 | 4.10 | 2320 | d697-arm1c.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 18 | C: e-d697/p1/arm2/before | arm2 | 2026-12-05 16:13 | 4.10 | 2320 | d697-arm2.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 19 | C: e-d697/p1/arm3/before | arm3 | 2026-12-05 16:34 | 4.10 | 2320 | d697-arm3.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 20 | C: e-d697/p1/arm4/before | arm4 | 2026-12-05 17:35 | 4.10 | 2320 | d697-arm4.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 21 | C: e-d697/p1/arm5-refused-place/before | arm5-refused-place | 2026-12-05 17:48 | 4.10 | 2320 | d697-arm5-refused-place.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 22 | C: e-d697/p1/arm5/before | arm5 | 2026-12-05 17:53 | 4.10 | 2320 | d697-arm5.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 23 | C: e-d697/p1/arm6/before | arm6 | 2026-12-05 18:28 | 4.10 | 2320 | d697-arm6.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 24 | C: e-d697/p1/arm7/before | arm7 | 2026-12-05 19:20 | 4.10 | 2320 | d697-arm7.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 25 | C: e-d697/p1/arm7b/before | arm7b | 2026-12-05 19:32 | 4.10 | 2320 | d697-arm7b.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 26 | C: e-d697/p1/arm7c/before | arm7c | 2026-12-05 19:42 | 4.10 | 2320 | d697-arm7c.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 27 | C: e-d697/p1/arm7d/before | arm7d | 2026-12-05 20:14 | 4.10 | 2320 | d697-arm7d.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 28 | C: e-d697/p1/arm8/before | arm8 | 2026-12-05 18:41 | 4.10 | 2320 | d697-arm8.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 29 | C: e-d697/p1/h12/before | h12 | 2026-12-05 19:37 | 4.10 | 2320 | d697-h12.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 30 | C: e-d697/p1/h1p/before | h1p | 2026-12-05 19:47 | 4.10 | 2320 | d697-h1p.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 31 | C: e-d697/p1/h3/before | h3 | 2026-12-05 19:59 | 4.10 | 2320 | d697-h3.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 32 | C: e-d697/p1/h3b/before | h3b | 2026-12-05 20:07 | 4.10 | 2320 | d697-h3b.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 33 | C: e-d697/p1/h3c/before | h3c | 2026-12-05 20:18 | 4.10 | 2320 | d697-h3c.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 34 | C: e-d697/p1/h3d/before | h3d | 2026-12-05 20:32 | 4.10 | 2320 | d697-h3d.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 35 | C: e-d699/p1/h3e/before | h3e | 2026-12-06 11:13 | 4.10 | 2320 | d699-h3e.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 36 | C: e-d699/p1/h4l/before | h4l | 2026-12-06 11:23 | 4.10 | 2320 | d699-h4l.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 37 | C: e-d699/p1/h5l/before | h5l | 2026-12-06 12:48 | 4.10 | 2320 | d699-h5l.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 38 | C: e-d699/p1/wprobe/before | wprobe | 2026-12-06 11:36 | 4.10 | 2320 | d699-wprobe.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 39 | C: e-d699/p1/wprobe2/before | wprobe2 | 2026-12-06 11:41 | 4.10 | 2320 | d699-wprobe2.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 40 | C: e-d699/p1/wprobe3/before | wprobe3 | 2026-12-06 11:50 | 4.10 | 2320 | d699-wprobe3.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 41 | C: e-d699/p1/wprobe4/before | wprobe4 | 2026-12-06 12:00 | 4.10 | 2320 | d699-wprobe4.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 42 | C: e-d700/p1/bprobe/before | bprobe | 2026-12-06 15:53 | 4.10 | 2320 | d700-bprobe.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 43 | C: e-d700/p1/lag/before | lag | 2026-12-06 15:58 | 4.10 | 2320 | d700-lag.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 44 | C: e-d700/p1/ol1/before | ol1 | 2026-12-06 17:53 | 4.10 | 2320 | d701-ol1.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 45 | C: e-d700/p1/ol2/before | ol2 | 2026-12-06 18:44 | 4.10 | 2320 | d701-ol2.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 46 | C: e-d700/p1/ol3/before | ol3 | 2026-12-06 18:58 | 4.10 | 2320 | d701-ol3.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 47 | C: e-d700/p1/rprobe-void1-aside/rprobe/before | rprobe | 2026-12-06 21:30 | 4.10 | 2320 | d703-rprobe.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 48 | C: e-d700/p1/rprobe/before | rprobe | 2026-12-06 21:40 | 4.10 | 2320 | d703-rprobe.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 49 | C: e-d700/p1/slip/before | slip | 2026-12-06 16:13 | 4.10 | 2320 | d700-slip.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 50 | C: e-d700/p1/v5k/before | v5k | 2026-12-06 16:46 | 4.10 | 2320 | d701-v5k.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 51 | C: e-d700/p1/v5o/before | v5o | 2026-12-06 19:04 | 4.10 | 2320 | d701-v5o.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 52 | C: e-d700/p1/v5ob/before | v5ob | 2026-12-06 19:13 | 4.10 | 2320 | d701-v5ob.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 53 | C: e-d700/p1/v5p/before | v5p | 2026-12-06 20:10 | 4.10 | 2320 | d701-v5p.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 54 | C: e-d700/p1/v5s/before | v5s | 2026-12-06 21:14 | 4.10 | 2320 | d701-v5s.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 55 | C: e-d700/p1/v5t/before | v5t | 2026-12-06 21:50 | 4.10 | 2320 | d701-v5t.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 56 | C: e-d700/p1/v5u/before | v5u | 2026-12-06 22:55 | 4.10 | 2320 | d701-v5u.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 57 | C: e-d700/p1/v5v/before | v5v | 2026-12-06 22:31 | 4.10 | 2320 | d701-v5v.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 58 | C: e-d700/p1/v5w/before | v5w | 2026-12-06 22:37 | 4.10 | 2320 | d701-v5w.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 59 | C: e-d700/p1/v5w2/before | v5w2 | 2026-12-06 22:50 | 4.10 | 2320 | d701-v5w2.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 60 | C: e-d700/p1/v5x/before | v5x | 2026-12-07 00:00 | 4.10 | 2320 | d701-v5x.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 61 | C: e-d700/p1/v5x2/before | v5x2 | 2026-12-07 00:32 | 4.10 | 2320 | d701-v5x2.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 62 | C: e-d700/p1/v5x2b/before | v5x2b | 2026-12-07 00:47 | 4.10 | 2320 | d701-v5x2b.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 63 | C: e-d706/p1/car19c/before | car19c | 2026-12-07 04:47 | 0.01 | 2 | d706-car19c.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | LEAVE: 2 files, not a copy (E's new harness); the one kept copy is car19's |
| 64 | C: e-d690/bak | e-d690 | 2026-12-02 14:10 | 0.52 | 1466 | none found | LEAVE: not a per-run copy; it holds his pre-run originals, some never put back (E's p-d691-p2 hand-back) |
| 65 | Z:/consonance-archive/e-d706/p1/tth/before | tth | 2026-12-07 02:15 | 4.10 | 2320 | d706-tth.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 66 | Z:/consonance-archive/e-d706/p1/tls4/before | tls4 | 2026-12-07 02:37 | 4.10 | 2320 | d706-tls4.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 67 | Z:/consonance-archive/e-d706/p1/car18/before | car18 | 2026-12-07 03:15 | 4.10 | 2320 | d706-car18.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |
| 68 | Z:/consonance-archive/e-d706/p1/car18b/before | car18b | 2026-12-07 04:04 | 4.10 | 2320 | d706-car18b.out: Documents: 1645 files; equal 1645, differ 0, time only 0, missing 0, added 0 -> SAME; AC: 42741 files; equal 42741, differ 0, time only 0, missing 0, added 0 -> SAME | DELETE |

DELETE 65 copies, 262488676743 bytes (262.49 GB); LEAVE 3.
