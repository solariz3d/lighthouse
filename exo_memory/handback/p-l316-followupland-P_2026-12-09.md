# L316 follow-up landing (P): E's four owed edges on main, installed, 2026-12-09

Order: the chair's L316 follow-up landing (sent 2026-12-09T12:40:31Z). Tier: prove it (a gate, the shared install script, an install, a push).
Seat: pane P, on L. Base: `C:\Consonance\lighthouse` 457323818. Lands: `e-l316-followup` at fde711e36 (E's `p-l316-followup-E_2026-12-09.md`; O's read `p-l316-followupread-O_2026-12-09.md` §0, 0 BLOCKING).
Evidence: `C:\consonance-scratch\p-l316f\`.

## 0. Result

- **Landed and on origin/main; installed; -Check DRIFT 0 from the shared checkout AND from an LF worktree; live rows, 0 errors.**
- Merge **9ff9b9735** (parents 457323818 fde711e36), on landing branch `p-l316f-land` (kept locally; the worktree `C:\build\wt-p-l316f` is removed).
- Main merge **37ea3d3c0** (parents 4af260a92 9ff9b9735). 6 files, +161 −33 (`git diff --stat HEAD^1 HEAD`).
- **How it reached origin, plainly:** the librarian committed f44ad3002 on top of 37ea3d3c0 in the shared checkout 5 s after my merge and pushed both at 13:22:32Z under its own gate row (`decision":"allow"`, scanned lighthouse HEAD). My own `git push origin main` at 13:22:59Z also wrote an allow row (`"t":"2026-12-09T13:22:59.355Z"`, `"decision":"allow"`) and printed `Everything up-to-date`.
  checked: `git merge-base --is-ancestor 37ea3d3c0 origin/main` → yes; `git rev-list --left-right --count origin/main...main` → `0 0`; origin/main f44ad3002.

## 1. The merge

- One conflict: `consonance/GATES.md` :466. Resolved to E's three lines over the librarian's 7103a1852 line, as ordered.
  checked: `git diff fde711e36 -- consonance/GATES.md` at the merge → 0 lines; conflict markers in the file → 0.
- Main had moved ~30 commits past the base by landing time, none touching the six files. checked: `git diff --name-only 457323818 origin/main | grep -E 'GATES|reply-slot|install|sources-gate'` → nothing; `git merge-tree --write-tree main p-l316f-land` → clean before the real merge.
- Name scan on the merge's added lines: checked `git diff 4af260a92 37ea3d3c0 | grep '^+' | grep -ciE '<the five names>'` → 0 of 167 added lines.

## 2. Suite (9ff9b9735, heavy-run at BelowNormal, 12:41:15Z–13:18:35Z, acs 0 at both ends)

- **js-suite:** `212 green · 4 failed · 1 crashed · 0 silent · 1 canary · 0 sang · 0 not-run · 0 class-error (of 218)` (`suite-js.out`, sha256 c557b886…).
- **TAP** (`consonance/tools/*.test.js consonance/hooks/*.test.js`): `tests 3169, pass 3151, fail 12, cancelled 0, skipped 6` (`suite.tap`, sha256 2f373a95…). L316's landing read 3164/3146/12; +5 tests, the same 12 reds:
  - actors.evidence 711, 713; carrier-drift 901, 906, 921; gen-consumer 1585 (D454); portable-paths 2683, 2684; targetless-pull canary 2957–2960.
- **Failed files:** actors.evidence, carrier-drift, portable-paths, chain-indicator (94/1), each red on L316's base too (`p-l316-landing-P_2026-12-09.md` §2).
- **The one change from L316: gen-consumer.test.js CRASHED (`exit timeout/signal`) instead of FAILED.** js-suite's limit is 300 s (`js-suite.js:156`, `TIMEOUT_MS`).
  checked: run alone after the suite, `node --test consonance/tools/gen-consumer.test.js` → 188 s, tests 119, pass 118, fail 1, the one red the old D454 (`gen-consumer.out`). TAP ran it to the same single red.
  inferred: the timeout is load (the L318 seats were working through the run), not the merge; the file does read E's files (22 mentions), and alone it is unchanged.
- **portable-paths:** checked `node consonance/tools/portable-paths.js` at 9ff9b9735 → `RED — 15 machine-specific path(s) not in the baseline` (L316's landing: 27). E's item 3 took the 12 off; the 15 are the other seats', on base. `--update` not run.

## 3. Install (12:41:29.438Z, from the landing worktree's new install.ps1)

```
-Only: 2 of 44 manifest entr(ies), 2 of 33 registration entr(ies). EVERYTHING ELSE IS UNTOUCHED, NOT VERIFIED.
ok       hooks\sources-gate.js
synced   hooks\reply-slot.js
registration: already correct (2 hook(s) verified, 0 excluded by ruling, nothing changed).
rc 0
```
- checked: sha256 of the installed `reply-slot.js` f0c19408… → **8d0028a5…** (E's head, `p-l316-followup-E` §0); `sources-gate.js` 3d5b5aa4… unchanged. Backup `reply-slot.js.bak-20261209-064129`. (`install.out`)

## 4. -Check

From the shared checkout `C:\Consonance\lighthouse` at 37ea3d3c0 (`check-main.txt`, sha256 97432e39…), rc 1:
```
ok 44
HOLD 1
ok       lib\ambient.js
ok       lib\fresh-guard.js
ok       hooks\l3-overseer-worker.js
ok       transcript-watch.js
HOLD     dispatch-gate.js   two-way conflict - NOT overwritten (see the manifest comment)
ok       hooks\sources-gate.js
ok       hooks\reply-slot.js
```
- **DRIFT 0.** The HOLD is dispatch-gate.js, L306's known `HoldOn=@('D')` defect, unchanged. rc 1 is -Check's standing exit for the registration notes it prints (as at L316).
- **But from the shared checkout this does not exercise E's fix:** those four files are CRLF in that checkout AND installed, byte-equal. checked: `cmp` → same for all four (CR counts 253/253, 26/26, 155/155, and `consonance/hooks/transcript-watch.js` 277/277). The old raw compare would have said ok too, as it did at L316.
- **So I also ran -Check from the LF landing worktree, the case that read 4 DRIFT at L316** (`check-wt.txt`): `ok 44, HOLD 1`, DRIFT 0, byte-identical output to the main run (sha256 97432e39…).
  checked: worktree CR 0 vs installed CR 253 / 26 / 155 / 277, `cmp` → differ for all four. Raw-different, read ok: that is `Get-EolBlindHash` working live.

## 5. Live rows from the installed hook

checked: `node C:\consonance-scratch\p-l316f\ledger.js` → since 12:41:29.438Z **31 rows**, `{"pass-matched":18,"skip-not-keeper-ring":10,"pass-notoken":3}`, **kind:"error" 0**, unparsed 0 (`ledger.out`, sha256 e441454f…).
- The first: `2026-12-09T12:42:07.972Z librarian 0c0c0c0b pass-matched wouldBlock=false blocked=false`.
- No would-block row came in the window, and none was ordered: this order asked for one row and no errors. The block paths were shown live at L316 (10:54:09Z, 11:23:05Z), and E's replay (§7) shows "newly blocked 0".

## 6. Leftovers

checked: `node consonance/tools/leftovers.js` at 13:23:22Z (`leftovers.txt`, sha256 a02f9572…) → worktrees 52 linked + main; fake roots 0; orphan browsers 0; long-running 1, head-watch pid 29632 (infrastructure). The L315 hub window for him is still open (not counted there).

## 7. Owed, not in this landing

- O's N1/N2: `.cmd`, `.bat`, `.sh` on the line-ending-blind list. NITs, E's to take or leave.
- portable-paths' other 15; the dispatch-gate HOLD on L.
- E §8 pre-existing: `opensInSegment` uses `includes` (a path inside a longer one matches).

## 8. Corrections

- My first main merge used `git merge -F -`, which git does not read from stdin. It failed with nothing written (main stayed 4af260a92, 0 0); re-run with a message file.
- My first name scan ran on `origin/main...main` after the librarian had already pushed, so it scanned an empty diff. Re-run over 4af260a92..37ea3d3c0 → 0 of 167.
- My background waiter for the first live row grepped `rows [1-9]` against coloured output, so it never matched; stopped (TaskStop), and the rows read directly (§5).

BASE: C:\Consonance\lighthouse 457323818
