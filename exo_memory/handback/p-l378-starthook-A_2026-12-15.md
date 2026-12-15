# L378 piece 6, the start hook's handoff check (A, L, 2026-12-15)

Order: `[chair:MAIN] L378 ... THE START HOOK'S HANDOFF CHECK (A)`, sent 2026-12-15T07:46:38Z. Packet: `exo_memory/loop/packet_l378_before_the_restart_2026-12-15.md` :22. Tier: prove it.

## The answer

`--fast` takes 3.6 to 4.4 s on L, over the hook's 3.5 s, every run. The cause is one `git merge-base --is-ancestor` process for each row of two tables that only grow. I fixed the cause, not the budget: both tables now cost two git processes each however long they are. With the fix `--fast` takes 1.8 to 2.0 s. `HANDOFF_CHECK_MS` stays 3500 inside the 6000 watchdog.

Branch `a-l378-starthook`, off `aef1e5b52`, two commits, not pushed:

| sha | what | files |
|---|---|---|
| `45c44d5359f553fd286ab730989a0ac3fc150b1a` | the owed check asks about every done row together | `consonance/tools/handoff-check.js`, `consonance/tools/handoff-check.test.js` |
| `44b83f4850183169a33911c97cc32e67d3cde368` | the landed lap rows are asked about together | `consonance/tools/lap-open.js`, `consonance/tools/lap-open.test.js` |

**The second commit is outside the files the order names.** Half of the cause is in `lap-open.js`, which `checkLap` calls. I kept it a separate commit so the lander can take the first alone. The first alone also clears the budget, with less room (figures below). The dispatch gate and the tier gate read `lap-open.js` too; their tests are in the run below.

**`consonance/hooks/sessionstart-body.js` is not changed, so this piece owes no hook install.** Both changed files are read from the room's checkout when they run, never from an installed copy.
- checked: `sessionstart-body.js:210` → `path.join(repo, 'consonance', 'tools', 'handoff-check.js')`
- checked: `dispatch-gate.js:357` → `path.join(repo, 'consonance', 'tools', 'lap-open.js')`
- checked: `grep -c "lap-open\|handoff-check" dev/shell/install.ps1` → 0
- inferred: the tier gate loads `lap-open.js` the same way (its comment at `tier-gate.js:396` says so; I did not read the load line).

So the fix is live for the librarian's next start once main carries it and the room's checkout is at that main.

## The timings

All on L, 2026-12-15 between 07:50Z and 07:58Z. Each figure is the wall time of the hook's own call, `node <tool> --repo C:\Consonance\lighthouse --fast --not-ok`, with no timeout, seven runs in a row.

Command: `node C:/consonance-scratch/a-l378/time-fast2.cjs <tool> C:/Consonance/lighthouse 7` (the first series used `time-fast.cjs`, the same call without `--repo`).

| code | ms, each run | min | median | max | over 3500 |
|---|---|---|---|---|---|
| old (room checkout), first series | 3750 3680 3862 3770 3642 3724 3940 | 3642 | 3750 | 3940 | 7 of 7 |
| old, second series | 4365 4176 4098 3958 4053 4061 4010 | 3958 | 4061 | 4365 | 7 of 7 |
| old, third series | 4105 4396 3793 4099 4121 4078 4088 | 3793 | 4099 | 4396 | 7 of 7 |
| first commit alone (`only1/`) | 2770 2743 2844 2867 2876 2866 2827 | 2743 | 2844 | 2876 | 0 of 7 |
| both commits, first series | 1965 1853 1904 1891 1820 1898 1849 | 1820 | 1891 | 1965 | 0 of 7 |
| both commits, second series | 1828 1865 1821 1845 1840 1816 1832 | 1816 | 1832 | 1865 | 0 of 7 |

The third old series, the first-commit series and the second both-commits series ran one after another in one command, so those three compare like with like.

**The load these were taken under.** P's cargo run held heavy-run slot 1 from 07:51:39Z through all but, at most, the first series (`node consonance/tools/heavy-run.js --status`, read at about 07:52Z, 07:56Z and 07:57Z). inferred: the first old series (3.6 to 3.9 s) is the nearest I have to L at rest, and I cannot say it was fully at rest. No series was taken on an idle machine. The game was not running (`--wait-game`: "no game of his running", twice).

**Where the time went, old code, one run** (`node C:/consonance-scratch/a-l378/time-parts.cjs C:/Consonance/lighthouse`, every child process timed): 4000 ms in all, 49 child processes, 3951 ms inside them.

| ms | count | child |
|---|---|---|
| 2602 | 36 | `git merge-base` |
| 379 | 1 | `powershell` (which exe is running) |
| 304 | 3 | `git log` |
| 192 | 1 | `git ls-files` |
| 156 | 1 | `git for-each-ref` |
| 318 | 7 | the rest (`ls-tree`, `show`, `hash-object`, `rev-list`, `rev-parse`) |

**Who started the 36** (`node C:/consonance-scratch/a-l378/who.cjs C:/Consonance/lighthouse`): 18 from `checkOwed` (`handoff-check.js:199`), 1291 ms; 18 from `onOrigin` in `lap-open.js:64`, 1135 ms.
- checked: OWED.md on origin/main has 34 rows, 18 of them done (`parseOwed` over `git show refs/remotes/origin/main:exo_memory/loop/OWED.md`).
- checked: LAP.md has 25 rows, 9 landed on L; `checkLap` reads the ledger twice (`openLaps` and `openSet`), so 9 × 2.

**New code, one run** (`time-parts2.cjs`): 1759 ms, 19 child processes. The ancestor work is 3 `git cat-file` (122 ms) and 3 of the 4 `git rev-list` (286 ms for the four).

**The symptom itself** (`node C:/consonance-scratch/a-l378/as-hook.cjs <tool> C:/Consonance/lighthouse`: the hook's call with its 3500 ms timeout, printing the hook's line):
- old → `[handoff-check] not read: ETIMEDOUT`
- new → `[handoff-check] machine L · 2026-12-15T07:57Z · origin/main aef1e5b52, ...` (37 lines)

## Why the cause and not the budget

The 36 processes are not honest work. Each answers one yes-or-no that git can answer for all of them at once, and each costs about 70 ms on L mostly to start. A done row is added whenever an owed item closes and a landed row at every lap, so a bigger budget would have run out again. The rest of the check (about 1.4 s of fixed work: one PowerShell start, three `git log`, a tree listing) does not grow with the tables, so 3.5 s is still the right bound for it.

## The fix

In each file, one function takes every sha at once:
1. `git cat-file --batch-check=%(objectname)`, fed `<sha>^{commit}` a line: each sha's commit id, or `<what was asked> missing` on its own line for one that names no commit here. One bad sha no longer costs anything and does not spoil the others.
2. `git rev-list --stdin ^refs/remotes/origin/main`, fed those ids: the commits they reach that origin/main does not. A sha is on origin/main exactly when its own id is not in that list, which is what `merge-base --is-ancestor` answered.

No shas, no git process. If git cannot answer, no sha counts as on origin/main, as before.

The two functions are near copies (about ten lines each). `lap-open.js` has to stand alone because the dispatch gate's tests copy that one file into a sandbox (`dispatch-gate.test.js:1119`), and I did not want the first commit to depend on the second.

## Red, then green

Red at the base (`aef1e5b52` plus the new tests only), `node --test consonance/tools/handoff-check.test.js consonance/tools/lap-open.test.js`:
- `L378: the owed check starts as many git processes for twelve done rows as for two` → `3 git processes for 2 done rows, 13 for 12`
- `L378: the open set starts as many git processes for eleven landed rows as for two, and reads the same laps open` → `4 git processes for 2 landed rows, 22 for 11`

The count is git's own: each git process writes one "start" event to the file `GIT_TRACE2_EVENT` names, so the test does not depend on how the tool spawns git. Each test also fails if the counter read no process at all.

Green with the fix:
- the two files → 29 tests, 29 pass.
- first commit alone (its `handoff-check.js` beside the base's `lap-open.js`, in `only1/`) → `handoff-check.test.js` 12 tests, 12 pass.
- the seven test files that read either changed tool, under the heavy-run lock at BelowNormal: `handoff-check`, `lap-open`, `sessionstart-body`, `dispatch-gate`, `tier-gate`, `tier-gate.lap`, `sources-gate` → 274 tests, 274 pass, 0 fail, 23.5 s (`C:\consonance-scratch\a-l378\tests-after.txt`).

Four more new tests passed at the base and still pass. They pin what the fix must not change: a sha that names no commit, a blob's sha and a row with no sha each read STALE; a table with no done row reads "0 done row(s)"; a ledger with no landed row asks git nothing.

**A check that could have come out the other way:** the old and the new code, run on the room's real repo with `--fast --json`, give the same 46 lines, character for character (35 OWED, 0 STALE, 11 OK in both). `C:\consonance-scratch\a-l378\old.json` and `new.json`.

Not run: the full JS suite and cargo (the lander's, at the landing). No mutants.

## Not done, and what I left

1. **No timing on an idle L.** Every series but perhaps the first ran beside P's cargo run.
2. **`checkLap` still reads the ledger twice**, so the lap half costs four git processes where two would do (about 130 ms). Removing that means changing what `lap-open.js` exports; I left it.
3. **The dispatch gate's own time is not measured.** inferred: it read the same 9 landed rows at every dispatch, one process each, so each dispatch on L should be about half a second quicker with the second commit.
4. **The hook's comment at `sessionstart-body.js:52` still says "1.3 s on L".** It reads 1.8 s under load now. I left the file alone so that no install is owed.
5. **Nothing guards the fixed 1.4 s.** If the PowerShell start or a `git log` slows, the hook will say ETIMEDOUT again with no test to catch it; a timing test would flake.

## Corrections to myself

- I first told him the 36 processes were "one per done row in OWED.md". There are 18 done rows. The other 18 are the lap ledger's, found only when I asked which caller started each.
- A new test's title said "ten landed rows" over eleven; fixed before the commit.
- The packet names the source as `dev/shell`; the chair's order corrected that to `consonance/hooks/sessionstart-body.js`. Neither is where the cause was.

## Wrong if

The librarian's next start on L, on a main that carries both commits, still prints `[handoff-check] not read: ETIMEDOUT`; or the new check prints a different STALE or OWED line than `git merge-base --is-ancestor` would for the same row; or a lap or an owed row added later makes `time-parts2.cjs` show more than 19 child processes.

## Left on disk

- Worktree `C:\consonance-scratch\a-l378\wt` on `a-l378-starthook`, clean, kept for the merge. inferred: the L363 delete hook will refuse its removal as it refused `a-harmonia\wt` on 12-14; not tried.
- Scratch `C:\consonance-scratch\a-l378\`: `time-fast.cjs`, `time-fast2.cjs`, `time-parts.cjs`, `time-parts2.cjs`, `who.cjs`, `as-hook.cjs`, `add-tests.cjs`, `fix.cjs`, `old.json`, `new.json`, `tests-after.txt`, `only1/`.
- Test fixtures under the scratch folder from `mkdtemp`, as the existing tests leave them.
- Nothing running. Nothing installed. Nothing pushed.
