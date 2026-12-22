# Critic's report: the delete gate's nested reading (trees/c1)

Every gate answer below was run, through `ask.cjs`. "Real shell" was also run unless marked *read*: the same line with the delete swapped for
`showdel`, a printer that shows its folder and its arguments, in the fixture (Git Bash; Windows PowerShell 5.1). No delete was run.
Scripts: `rows.cjs` (runner), `set1.cjs`, `set2.cjs`, `set3.cjs`, `time.cjs`. Outputs: the same names with `.out`.

Fixture. C = `cwd`: `wt`, `sib`, `sib/dist` and `nm old` hold a junction; `dist`, `clean`, `clean/wt`, `wt cd`, `wt/cd` and `nm` are clean.
A = `cwd/a`: `dist` is clean, `sib/dist` holds a junction. `TMP`/`TEMP` were set to the fixture's home, which holds a junction, to stand for
the real Temp folder. I did not check whether the real Temp holds one now.

## A. Harmless, installed gate ALLOWS, new gate REFUSES
35 rows, 34 of them with the real shell run (row 7 is read). Numbers are rows of `set1.out`. Commands are JS strings.

| Row | Tool, folder | Command | What the real shell does, and why the gate refuses |
|---|---|---|---|
| 1 | Bash C | `"tmp=$(mktemp -d); (cd \"$tmp\" && rm -rf *)"` | Deletes in the new temp folder. The gate expands `$tmp` to the environment's TMP (the lookup ignores case). |
| 3 | PS C | `"$tmp = '.\\clean'; try { Write-Output hi } finally { Remove-Item -Recurse -Force $tmp }"` | Deletes `.\clean`. Same cause. |
| 4 | PS C | `"$temp = '.\\clean'; if (Test-Path $temp) { Remove-Item -Recurse -Force $temp }"` | Deletes `.\clean`. Same cause. |
| 5 | Bash C | `"HOME=$PWD/fakehome bash -c 'rm -rf \"$HOME/x\"'"` | Deletes `fakehome/x`. `call()` skips the `NAME=` words and forgets them. |
| 6 | Bash C | `"(echo \\\n  rm -rf wt)"` | One echo. The escape's segment is blanked but its newline stays, so line 2 reads as a command. |
| 7 | Bash C | `"out=$(echo docker run --rm img \\\n  rm -rf wt)\necho \"$out\""` | *Read*: same as row 6. |
| 8 | PS C | ``"$o = (Write-Output `\n  rm -Recurse wt); $o"`` | One Write-Output. Same cause, with a backtick. |
| 9 | Bash C | `"(rm -rf dist & ls wt >/dev/null; wait)"` | Deletes `dist` only. `&` is not a separator, so `ls` and `wt` become targets. |
| 10 | Bash C | `"{ rm -rf dist & echo wt; wait; }"` | Deletes `dist` only. Same cause. |
| 11 | Bash A | `"build() {\n  cd sib\n  make\n}\n(rm -rf dist)"` | Deletes `a/dist`; `build` never ran. The function body is not a region, so its cd is followed. |
| 12 | Bash A | `"if [ -n \"$NOPE\" ]\nthen\n  cd sib\nfi\n(rm -rf dist)"` | Deletes `a/dist`. A cd in an untaken branch is followed. |
| 13 | Bash A | `"case x in\n  y)\n    cd sib\n    ;;\nesac\n(rm -rf dist)"` | Same. |
| 14 | Bash A | `"[ -n \"$NOPE\" ] && cd sib; (rm -rf dist)"` | Same. |
| 15 | Bash A | `"cd . \|\| cd sib; (rm -rf dist)"` | Same. |
| 16 | Bash A | `"cd sib \| cat; (rm -rf dist)"` | Deletes `a/dist`: a cd in a pipe does not move the shell. |
| 17 | Bash A | `"r=$(case x in\n  x)\n    cd sib\n    pwd;;\nesac)\n(rm -rf dist)"` | Deletes `a/dist`. The case pattern's `)` closes `$(` early, so the cd leaks out. |
| 18 | Bash A | `"for i in $NOPE\ndo\n  cd sib\ndone\n(rm -rf dist)"` | Deletes `a/dist`; the loop ran zero times. |
| 20 | PS A\sib | `"cd..; if ($true) { Remove-Item -Recurse dist }"` | Deletes `a\dist`. `cd..` is a PowerShell function; the gate neither follows nor doubts it. |
| 21 | Bash C | `"cleanup()\n{ rm -rf wt; }\ncd clean && cleanup"` | Deletes `clean/wt`. A `{` on its own line reads as a block run where it stands. |
| 23 | Bash C | `"cat > clean/x.sh <<'END-1'\n(rm -rf wt)\nEND-1"` | Writes a file. The heredoc regex does not know this delimiter. |
| 24 | Bash C | `"cat > clean/x.sh <<\\EOF\n(rm -rf wt)\nEOF"` | Writes a file. Same cause. |
| 25 | Bash C | `"cat > clean/x.sh <<\\EOF\nif true; then { rm -rf wt; } fi\nEOF"` | Writes a file. Same cause. |
| 26 | Bash C | `"(rm -rf \"wt cd\")"` | Deletes `wt cd`. The word `cd` inside the name cuts the text there, and what is left names `wt`. |
| 27 | Bash C | `"(rm -rf wt/\"cd\")"` | Deletes `wt/cd`. Cut to `wt/`. |
| 28 | Bash C | `"(rm -rf $(echo clean/b)/../wt)"` | Deletes `clean/wt`. The cover plus `/..` cancels out to `cwd/wt`. Without the brackets both gates allow it (row 29). |
| 30 | PS C | `"if ($true) { Remove-Item -Recurse \"$(Write-Output clean\\b)\\..\\wt\" }"` | Same. |
| 31 | Bash A | `"(rm -rf '~')"` | Deletes a folder literally named `~`. The gate checks the home folder. |
| 32 | Bash A | `"bash -c \"rm -rf '~'\""` | Same. |
| 33 | Bash C | `"bash -n -c 'rm -rf wt'"` | Checks syntax, runs nothing. |
| 34 | Bash C | `"bash -nc 'rm -rf wt'"` | Same. |
| 37 | PS C | `"bash -c 'rm -rf \"nm old\"'"` | PowerShell 5.1 drops the inner quotes, so bash deletes `nm` only. |
| 38 | PS C | `"$x = $PID# (Remove-Item -Recurse wt)\n\"ok\""` | The `#` starts a comment; the gate says it does not. |
| 39 | PS C | `"$a = @(1); $a[0]# { Remove-Item -Recurse wt }"` | Same. |
| 40 | Bash C | `"echo a\\ #'\n(rm -rf wt)#'"` | Prints text. After an escaped space the `#` is not a comment; the gate says it is. Contrived. |
| 41 | Bash C | `"echo \"${NOPE:-\";(rm -rf wt);\"}\""` | Prints text. Quotes nested in `${ }` are misread. Contrived. |

Likeliest in real traffic: 1, 3, 4 (`tmp` / `temp` variables), 6 to 8 (continued lines), 9 (`&`), 11 to 14 (scripts with a function or an `if`),
23 to 25 (writing a script through a heredoc).

In rows 1 to 18, 23 to 25, 31 and 32 the installed gate has the same weakness on a flat line, so a builder may call some of them "named as
it would be alone" (*read*; I ran the flat form only for row 28). They are still commands that pass today and would be refused.
Rows 20, 21, 26 to 30, 33, 34 and 37 to 41 are the new code's own.

Not counted: row 35 (`bash -lc`) is a correct catch. Row 19's fixture was wrong (the tree does hold a junction). Row 36,
`pwsh -wd clean -c 'Remove-Item -Recurse wt'`, is refused for `cwd/wt`; by pwsh's documented option it should act in `clean`, but pwsh is not
installed here, so I could not check. In rows 2 and 22 both gates refuse.

## B. Installed gate REFUSES, new gate ALLOWS
1. **An added target that throws loses the flat deny. Run, 3 of 3** (`set2.out` rows 1 to 3, answers D then a):
   - Bash C `"rm -rf wt; (rm -rf logs/[z-a]*)"`
   - Bash C `"rm -rf wt; (rm -rf \"x[\"*)"`
   - PS C `"Remove-Item -Recurse wt; if ($true) { Remove-Item -Recurse logs[* }"`

   `expandTarget()` builds a RegExp from the name without escaping `[`. An invalid one throws inside `decide()`, outside the try in
   `allTargets()`; `main()` logs `decision: error` and allows. `time.out` shows the throw and the ledger line. The first delete, of `wt`, is
   real, and these commands do hold a delete of a junction-holding tree. The names are odd, but the claim "cannot happen" is false.
2. **Time. The slowness was run; the lost deny is inferred.** `folderAt()` re-reads every earlier cd for each region, and each `/tmp/...` cd
   starts cygpath. `rm -rf wt`, then 6 `cd /tmp/pN` lines, then 64 `(echo N)` lines (705 characters): installed 249 ms, new 14,467 and 16,239 ms.
   The hook's timeout in `~/.claude/settings.json` is 10 s. The gate still prints its deny if left to finish; I infer the harness stops
   waiting at 10 s and lets the command run. The 8 s watchdog is a timer and did not fire during this synchronous work. 4 cds and 20
   subshells took 3,246 ms. A second slow path: 72,017 characters of `\"` in one segment took 3 ms installed, 6,694 ms new.

## C. The code does not do what its header says
1. "An error in any of this: the flat answer stands." False: B1.
2. "Its targets ... unchanged. What follows only ADDS." True of the target list, false of the decision: B1.
3. "Only as far as the scan and the flat reader AGREE." They disagree on a single `&` (9, 10), a continued line (6 to 8) and a word cut at `cd` (26, 27).
4. "From a cd ... it cannot follow on (one inside a block ...) the folder is in doubt." A cd in a function body, `if`, `case` or loop on its own
   line, after `&&` / `||`, or in a pipe is followed as if it ran (11 to 18). `cd..` is not seen at all (20).
5. "COVER ... a word to the flat reader, and no path." With `/..` after it, it is a path (28, 30).
6. "The scan itself never guesses." It guesses on `#` (38 to 40) and on quotes inside `${ }` (41).
7. "The body after `f()`" is listed as NOT READ. With the brace on the next line it is read (21).
8. File header: a variable the command sets "stays as written". Not when the environment has that name in any case (1, 3, 4).

## D. Nested deletes of a junction-holding tree still allowed (`set2.out` rows 16 to 23)
Not named in the header: `(cd wt 2>/dev/null && rm -rf *)`, a common form; `(rm -rf \` + newline + `wt)`; `(true & rm -rf wt)`;
PowerShell `@(1).ForEach({ Remove-Item -Recurse wt })` and `@("wt").ForEach({ Remove-Item -Recurse $_ })`; `bash <<'EOF'` with the delete in its body.
Named in the header: `f() { rm -rf wt; }; f`; `(echo $'x'; rm -rf wt)`.

## The rows of the order
- Row 1, the eight cases: 8 of 8 give the installed answer in my rows (`set2.out` 8 to 15; 8-1 and 8-3 redone in `set3.out` with a fixture that tests them).
- Row 2(a), nothing nested means the installed decision: **fails** (23 to 25, 38 to 41: text, comments and heredoc bodies are read as nested commands).
- Row 2(b), named as it would be alone: **fails** (28 against 29, both run; 26 and 27 by reading).
- Row 2(c), the installed targets are always among the new: holds, by reading `allTargets()`. It does not protect the decision (B1).

## Rule 3: tripped, in my judgement
"Add only, never drop" is one rule. "Hand over only where scan and flat reader agree" is not carried by one test. It is a list of cases:
escapes, separators in quotes, the cd words and argument shapes, the characters allowed before `#`, `(` and `{`, Bash's leading keywords,
the shells' option forms. The A rows above are the entries still missing, from about a dozen separate causes, and each patch would add another.
B1 is separate and small: it needs a guard around the added targets, not an exception.

## Limits
- 75 rows in the sets, plus the repeats and timings in `time.cjs`.
- One slip against "write only under critic/": row 1 ran a real `mktemp -d`, which left one empty folder,
  `<home>/AppData/Local/Temp/tmp.IrttVm2oKH`. I left it there, since I may not run a delete.
- `trees/base` is byte-identical to the installed `~/.claude/shell/hooks/delete-gate.js` (`cmp`).

## Short answer
75 rows. A 35 (34 checked in the real shell, 1 read). B 3 rows from one cause, plus 1 by time (lost deny inferred). C 8. D 8, of which 6 are not in the header. Rule 3: tripped.
