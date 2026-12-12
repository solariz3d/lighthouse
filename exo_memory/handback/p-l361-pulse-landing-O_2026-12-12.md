# p-l361-pulse-landing — O — 2026-12-12

Pane O, seat c88002b1 (sibling-36313935), machine D. The order: [chair:MAIN] L361, 21:07:05Z. Land C's pulse register fix
(`c-l361-pulse` e781a2562; `exo_memory/handback/p-l361-pulse-C_2026-12-12.md`) on lighthouse main. TIER: prove it (installer, push).
Two later orders changed it:
- An addendum at 21:07:33Z: carry the falsifier owed on L (below).
- A STOP at 21:42:33Z: the full suite was a wrong raise; per the 12-12 amendment (COMMITTEE.md :111-112) it runs at a release only. So: the two files, the scans, then push.

## 1. The merge

- checked: before the merge, `git status --short -- dev/shell | wc -l` → 0. `git diff --name-only c-l361-pulse...main` named neither of the branch's two files.
  The 70 uncommitted entries in the Desktop checkout were not touched: nothing stashed, reset, checked out or cleaned.
- checked: `git merge --no-ff c-l361-pulse` → **11458b592** (parents 0a246106e, e781a2562), 2 files, +105 −2.

## 2. The two installer test files

- checked: on 11458b592, `node --test dev/shell/install-pulse-machine.test.js consonance/tools/install-manifest.test.js` → tests 10, pass 10, fail 0. Log `C:\consonance-scratch\o-l361-two.log`, sha256 f29e4856…
  - My first foreground call for this was cut by the addendum's Esc before it ran. I re-ran it in the background.
- checked: re-run after the STOP on ece3c7103, which contains the merge; only exo_memory changed after it → tests 10, pass 10, fail 0, exit 0. Log `C:\consonance-scratch\o-l361\two.out`, sha256 23cfc2dc…

## 3. The full suite: started on the chair's raise, stopped on the STOP

- Started at 21:09:15Z under `heavy-run.js --run --priority belownormal` (runner `C:\consonance-scratch\o-l361\suite.sh`; `acs=0` at the start). Stopped at about 21:43Z with no result: js-suite printed nothing before it was cut.
- checked: `heavy-run.js --status` after the stop → slot 1 "a stale lock, dead: c88002b1 pid 12468". `tasklist` for pid 12468 → 0. No orphaned node.exe or bash.exe (every parent alive).
- I removed `C:\Consonance\data\heavy-run.lock` after reading it back as mine: seat c88002b1, pid 12468, cmd "O L361 landing…". checked: `--status` → slot 1 free.
  - Slot 2's lock (P, pid 28740, also dead by then) is not mine and is left for P.

## 4. The scans

On the range origin/main...11458b592 (3 commits: e781a2562, 0a246106e, the merge; 107 added lines):
- non-exo files: only C's two, `dev/shell/install.ps1` and `dev/shell/install-pulse-machine.test.js`;
- the private-project grep → 0; the four-name grep → 0; the same two over the paths → 0;
- keyscan.js → {} on the added lines, {} on the joined form, {} on the paths.

The final range is re-scanned before my own push; see §5.

## 5. The push

- **The merge reached origin before my push.** checked: `git merge-base --is-ancestor 11458b592 origin/main` → true after fetch.
  - checked: `push-gate.jsonl` → seat a2122153, 2026-12-12T21:43:02.338Z, decision allow, dir `C:\Users\nname\Desktop\lighthouse`.
  - That seat pushed the shared Desktop main with my merge in it, after my §4 scans and before my own push.
  - Its credential scan covered the merge: the row's dir is the Desktop checkout, and the merge was on that main.
- My push sends what is left: d29aa76d1 (the librarian's) and this hand-back's commit. Its push-gate row and the pushed sha are in the ring to the librarian.

## 6. The falsifier owed on L (the chair's addendum, from the librarian 21:06Z)

**On L, after it pulls the pushed sha:**
- `install.ps1 -Check` must show no pulse-hook row;
- L must not gain a second pulse.

If either fails, the per-machine register is wrong on L. Nothing was run on L or installed on D; ~/.claude is untouched.

## 7. Leftovers, counted

- checked: `ls -d /c/consonance-scratch/o-*` → 19 entries, 18 folders o-d680 … o-d707 and o-l361, plus `o-l361-two.log`. All mine, all scratch.
- checked: `git -C t180-fresh worktree list` → 3 of mine:
  - `C:\consonance-scratch\o-d680-lane\wt`;
  - `C:\consonance-scratch\o-d707\wt`;
  - `G:\consonance-scratch\o-d680\wt`, pre-existing from D680 and on his games drive; it ought to come off G: when the chair says.
- checked: lighthouse worktrees of mine → 0.
- The local branch `c-l361-pulse` is still there, merged. It is C's to delete.

## 8. Corrections

- The chair's raise to a full suite was withdrawn as wrong (21:42Z). I had started it, and it cost about 34 minutes of slot 1 before the STOP.
- I had also seen the amendment before starting and didn't raise it. That one is mine: the 12-12 amendment was in the instructions I'd just read.
