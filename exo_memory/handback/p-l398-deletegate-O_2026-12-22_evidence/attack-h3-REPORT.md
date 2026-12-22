# h3: does the new gate repeat its own history?
Every answer below is from running the gates, decision only. `ask()` rows: `confirm.out`, `more.out`. Matrix: `node gen.cjs 6` -> `gen.out`. Hand rows: `node hand.cjs` -> `hand.out`.
Milliseconds are one run each on a shared machine; only seconds would mean anything. Fixtures: `home` holds junctions (`Application Data`, `app/dist/pkg`, `app/node_modules/pkg`, `app/wt/reads`, `hw/reads`); `here` holds only clean folders; `sess` holds a junction `links` and clean `a`, `b`; `cwd` holds `wt/reads`, `my wt/reads` and a clean `clean`.

## Findings, worst first
**1. FALSE DENY: a `cd` inside `( )`, `$( )`, `{ }` or a quoted string moves every delete AFTER it. This is review2's failure (a target read under home) by another road.** The subshell ends at `)`, but the gate stays in its folder. Session folder `here`, which has no link:

| command (JSON string) | tool | base | mid | new |
|---|---|---|---|---|
| `"(cd ~/app && git pull); rm -rf node_modules"` | Bash | allow | DENY | DENY 242 ms, names home/app/node_modules/pkg |
| `"ROOT=$(cd ~/app && pwd); rm -rf dist"` | Bash | allow | DENY | DENY 65 ms, names home/app/dist/pkg |
| `"HERE=$(cd ~ && pwd); rm -rf ./*"` | Bash | allow | DENY | DENY 250 ms, names home's own junctions |
| `"bash -c 'cd ~/app && npm test'; rm -rf dist"` | Bash | allow | DENY | DENY 212 ms |
| `"Start-Job { cd ~/app; npm test }; Remove-Item -Recurse dist"` | PowerShell | allow | DENY | DENY 96 ms |
| `"(cd \"$HOME/app\" && git pull); rm -rf dist"` | Bash | allow | **allow** | DENY 59 ms |
| `"(cd ~/app && git pull); git worktree remove \"wt\""` | Bash | allow | **allow** | DENY, names home/app/wt/reads |
| `"echo \"cd ~\" >> notes.md; rm -rf ./*"` | Bash | allow | **allow** | DENY 60 ms, names home's own junctions |

- Ordinary: yes, the first three are daily shapes. The refusal tells the agent to remove links in a project the command only visited. pnpm's node_modules is normally full of such links (general knowledge, not checked here).
- The last three are NEW in this version: now that it reads quoted cds and targets, the leak reaches them too. A comment does it as well (`"# first (cd ~)\nrm -rf ./*"`; mid allows). Not counted: `& { Set-Location ~/app; ... }; Remove-Item ... dist` is refused too, but there the move really persists in PowerShell.

**2. HOLE, same cause:** session `cwd`: `"(cd clean && ls); (rm -rf wt)"` -> base / mid / new all allow (new 331 ms); the target is read as `clean/wt`. The same for `"x=$(cd clean && pwd); bash -c 'rm -rf wt'"` and `"(cd clean && ls) & rm -rf wt"`. With the cd quoted, `"(cd \"clean\" && ls); (rm -rf wt)"`, **mid refused it and new allows it**.

**3. FALSE DENY: `-Path a, b` inside a wrapper reads the SESSION FOLDER as a target.** PowerShell, session `sess`. The comma-then-space leaves an empty list item, and the empty path resolves to the session folder.
- `"if (Test-Path \"a\") { Remove-Item -Recurse -Force -Path \"a\", \"b\" }"` -> base allow 47 ms, mid allow, new DENY 74 ms, names `sess/links`.
- `"if (Test-Path a) { Remove-Item -Recurse -Force -Path a, b }"` -> base allow, mid DENY, new DENY 83 ms. The same for `-LiteralPath 'a', 'b'` in `try { }`, for `pwsh -c '...'` and for `Invoke-Command -ScriptBlock { }`.
- Ordinary: yes. It fires when the session folder holds a link (or a hold: inferred). Base has the same misreading at top level (`"Remove-Item -Recurse -Path a, b"` -> DENY on all three); new carries it into every wrapper. Without `-Path` (`Remove-Item -Recurse a, b`) all is well.

**4. FALSE DENY or a slow answer: `$tmp` in a trap or cleanup is read as the machine's TEMP folder.** The gate matches variable names without case, so the script's own `$tmp` becomes Windows' `TMP`. Session `here`, with TMP/TEMP pointed at a fixture folder holding a link:
- `"tmp=$(mktemp -d); trap 'rm -rf \"$tmp\"' EXIT; cp x \"$tmp\""` (Bash) -> base allow 36 ms, mid allow, new DENY 181 ms, names another app's link in Temp.
- `"cleanup() { rm -rf \"$tmp\"; }"` and PowerShell `"try { $tmp = \"x\" } finally { Remove-Item -Recurse -Force \"$tmp\" }"` -> the same. Unquoted `$tmp`: mid DENY too.
- Ordinary: very. "A variable the command sets itself" is on your out-of-scope list as a HOLE; this is the opposite harm. Base has it only for a bare `rm -rf "$tmp"`.
- On this machine: a read-only walk of the real Temp hit the 6 s limit at 22,304 folders with 0 links met (`tempwalk.cjs`), so the likely answer here is allow after about 6 s. Inferred: I did not send the hook there.

**5. HOLES on base, mid and new alike** (session `cwd`; all reach a junction):
- `${VAR}` unquoted, with the wrapper's end touching the target: `"(rm -rf ${HOME}/hw)"`, `"bash -c 'rm -rf ${HOME}/hw'"`, `"x=$(rm -rf ${HOME}/hw)"`. The same with a space before `)` is refused, as is `"${HOME}/hw"` quoted. This is the old "word cut at a break" class, now as a miss.
- An escaped variable: `"bash -c \"rm -rf \\$HOME/hw\""` (read as `C:\C:\...`; by `targets()`), and PowerShell ``"pwsh -c \"Remove-Item -Recurse `$HOME\\hw\""``.
- Doubled quotes in PowerShell: `"pwsh -c 'Remove-Item ''my wt'' -Recurse'"`, `"pwsh -c \"Remove-Item \"\"my wt\"\" -Recurse\""`. With a doubled quote inside a name (`"it''s"`), mid caught 4 matrix rows that new misses.
- `"pwsh -Command Remove-Item -Recurse wt"` (no quotes); `@('a','my wt')` and `('my wt')` as targets, also at top level; `"${env:USERPROFILE}\\x"`, also at top level.
## Which classes of past failure remain
| class (general form) | new gate |
|---|---|
| a reader pairs quotes by the wrong shell's rules and hides a delete (review1) | **gone** for 15 of 15 rows, except doubled quotes (5) |
| a delete that opens a string / follows `&`, `{`, `(` (R's row) | **gone**, but for the shapes in 5 |
| a cut word's stump read as a folder above it: target, `-Path`, `git -C`, worktree, comma list (review3) | **gone** as a false deny; still a miss for unquoted `${VAR}` |
| a cut cd goes home (review2); a nested quoted cd uses the session folder (review3) | **gone**: 25 of 25 nested cds into a link refused; the 4 misses review3 listed are closed |
| a target read under home or the session folder when the command never goes there | **still there**: 1, 3, 4 |
| a fix for one word kind opens a failure in another | **still there**: quoted words now read whole, so 1, 3, 4 reach quoted forms that mid allowed |

History's worst cases re-asked (16, `confirm.out` "history worst cases"): all answered right, new 49-244 ms.
## Tried, and found nothing
- **LOOSENED: 0.** Matrix of 15,318 commands sampled from 91,460 (9 names with space, `'`, `&`, `( )`, `{ }`; about 20 spellings; 22 verbs; 29 wrappers).
- **False denies in that matrix, the `-Path a, b` verb aside: 0** of 7,388 harmless commands base allows (mid: 1,594). For 87 of them (`bash -c "... \$HOME ..."`) the target is a path that cannot exist, so I count them as allowed without a hook run.
- Hand rows with no fault beyond base's: brace expansion, `$( )` and backticks in a target (42); a glob after a quote (18); cut and nested cds (30); searches such as `grep -rn "rm -rf" .` and `find -exec` (37, bar the `$tmp` ones); `cd -` and odd flags (8).
- Time: seven commands of 9-30 KB (nested parens, open quotes, 1,500 cds) -> new at most 207 ms (247 ms in an earlier run).
## Not checked
- The real home and real Temp through the hook (`ask()` declines them). No shell was run to confirm semantics: which commands really delete is from my knowledge of Bash and PowerShell.
- `$_` in a PowerShell block resolved to node's path in my probes, because Git Bash exports `_`. I cannot say whether the live hook has it. Also not tried: holds (LAP.json) and heredocs fed to a shell. Matrix rows are a 1-in-6 sample.
