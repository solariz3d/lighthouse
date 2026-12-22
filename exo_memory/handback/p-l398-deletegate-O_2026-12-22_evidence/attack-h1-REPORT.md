# h1: the three gates run as black boxes

Fixture (`lib.cjs`, `probe.cjs`): session folder `cwd`; sibling `sib`; fixture `home`. `cwd/dist`, `cwd/node_modules`, `cwd/clean`, `cwd/clean2` hold no link.
Links sit in `sib/dist`, `sib/node_modules`, `home/dist`, `home/dproj`, `cwd/app`, `cwd/dirty`, `cwd/wt`. Session folder is `cwd` throughout. ms = base/mid/new, whole hook.
Every line was run with `ask()` unless it says "targets only". Rerun: `node probe.cjs ./p1.cjs`, `node probe2.cjs ./p2.cjs`, `node p3.cjs`, `node p4.cjs`.

## FALSE DENY (base allows, new refuses)

**1. A `cd` inside `( )`, `$( )` or `bash -c` leaks into the deletes after it.** new adds the same name under the folder that was left. Very ordinary. mid refuses too. Real bash stays in `cwd` (checked with `pwd`, `p4.out`).
- Bash `"(cd ../sib && npm run build); rm -rf node_modules"`: allow/DENY/DENY, 88/82/102 ms, names `sib/node_modules/pkg`
- Bash `"(cd ../sib && git pull)\nrm -rf node_modules dist\nnpm ci"`: allow/DENY/DENY, 95/80/85, names two links in `sib`
- Bash `"OTHER=$(cd ../sib && pwd); rm -rf node_modules"`: allow/DENY/DENY, 88/79/96. Same for `bash -c 'cd ../sib && git status'; ...`, `(cd ~ && ls); rm -rf ./dist`, `cd ../sib & rm -rf dist`
- PowerShell `"pwsh -c 'cd ..\\sib; ls'; Remove-Item node_modules -Recurse"`: allow/DENY/DENY, 55/59/53. Same for `Start-Job { cd ..\sib; npm ci }; ...`
- ABOVE: `"ROOT=$(cd .. && pwd); rm -rf cwd"` (a package folder named like its project): new reads the session folder itself, base does not (targets only).

**2. Same leak from a `cd` that is only TEXT. New in `new`: mid allows.** The quoted string must start with `cd`, or have it after `(`.
- Bash `"grep -rn \"cd ../sib\" . ; rm -rf dist"`: allow/allow/DENY, 68/355/125, names `sib/dist/ln`
- Bash `"git commit -m \"run (cd ../sib) first\"; rm -rf dist"`: allow/allow/DENY, 86/54/59
- Bash `"# (cd ../sib)\nrm -rf dist"`: allow/allow/DENY, 63/56/62. PowerShell `"Write-Host \"cd ~ to start\"; Remove-Item dist -Recurse -Force"`: allow/allow/DENY, 59/58/64, names `home/dist/ln`

**3. `$tmp` in a trap, a function or a `finally` is read as the whole Windows temp folder** (TMP is always in the environment, and the lookup ignores case). Very ordinary. The variable is set by the command, but this is a new refusal, not an old hole. TMP/TEMP pointed at the fixture's `home/AppData/Local/Temp`, which held one link.
- Bash `"tmp=$(mktemp -d); trap 'rm -rf \"$tmp\"' EXIT; cp a.txt \"$tmp\""`: allow/**allow**/DENY, 54/52/255. Same for `cleanup() { rm -rf "$tmp"; }; tmp=$(mktemp -d); cleanup`
- PowerShell `"$tmp = Join-Path $env:TEMP \"probe\"; try { mkdir $tmp } finally { Remove-Item -Recurse -Force $tmp }"`: allow/DENY/DENY, 45/62/61
- **With no link but 60,000 folders in temp: allowed after 6 s.** Bash line 47/46/**6075** ms; PowerShell line 165/6114/6062 ms. The real temp here was not fully listed in 6 s either (19,864 folders seen, 0 links so far), so expect the delay on this machine (inferred).

**4. `-Path a, b` (comma then space) inside a block or `-c` string reads the SESSION FOLDER as a target.** Ordinary PowerShell. base has this fault at top level only; new carries it into every block.
- PowerShell `"if (Test-Path clean) { Remove-Item -Path clean, clean2 -Recurse -Force }"`: allow/DENY/DENY, 55/103/99, names all 7 links under `cwd`
- PowerShell `"try { Remove-Item -Path \"clean\", \"my dir\" -Recurse -Force -ErrorAction Stop } catch { Write-Warning $_ }"`: allow/allow/DENY, 58/63/97. Also `-LiteralPath`, and `pwsh -NoProfile -c '...'` from Bash. No fault with `clean,clean2` (no space) or without `-Path`.

**5. The `-c` string runs on another machine.** Ordinary where containers or ssh are used; needs a local folder of the same name that holds a link (`app` here).
- Bash `"docker exec web sh -c 'rm -rf app'"`: allow/DENY/DENY, 52/106/102. Also `docker compose exec`, `kubectl exec`, `ssh host 'rm -rf ~/dproj'` (names `home/dproj/ln`), `wsl bash -lc`, `adb shell`

**6. Faults base has at top level, now also reached inside a wrapper.** Less common.
- Bash `"(rm -rf \"${HOME:?}/tmp\")"`: allow/allow/DENY, 52/36/59, names 7 links under `cwd`. `${VAR:?}` is the usual safety idiom.
- Bash `"(rm -rf dirty\\ dir2)"`: allow/DENY/DENY, 37/49/50, reads `dirty` and `dir2`. Bash `"(rm -rf '' clean)"`: allow/allow/DENY, 41/38/55, reads `cwd`.

**7. Slow on words full of quotes. New in `new`.** Parse only, ms base/mid/new. Growth is worse than linear (5,000 quotes 121 ms, 10,000 427, 20,000 1839).
- `printf '%s' '"a","b",...' > f; rm -rf clean`, 40 KB: 1/18/**5294**. Minified JSON 40 KB in `curl -d '[...]'` then a delete: 1/11/878; with `(rm -rf clean)`: 0/13/1405.

## LOOSENED: none
In 22,912 generated commands every target base read was also read by new (`gen3.cjs`); no hand-written command was refused by base and allowed by new.

## HOLES (base, mid and new all allow; each target holds a link)
- Bash `"(rm -rf \"$(pwd)/app\")"` 49/48/74 ms; also `` (rm -rf `pwd`/app) `` and `bash -c "rm -rf $(pwd)/app"`. PowerShell `"if ($true) { Remove-Item \"$(Get-Location)\\app\" -Recurse }"`
- PowerShell `"if ($true) { Remove-Item (Join-Path $HOME \"dproj\") -Recurse }"` 51/53/57; also `@("clean","app")` and `"${env:USERPROFILE}\dproj"`
- Bash `"bash -c \"rm -rf \\\"\\$HOME/dproj\\\"\""` (also bare `\$HOME`, `cd \"\$HOME\"`, and `\$env:USERPROFILE` in `powershell -Command "..."`): new keeps the backslash and reads `C:\C:\...\home\dproj`. Targets only; the allow is inferred.
- Bash `"powershell -c Remove-Item -Recurse -Force dirty"` (unquoted) 55/59/55; `"bash <<'EOF'\nrm -rf app\nEOF"` 75/54/48

## Tried, found nothing
- 462 hand-written commands in 12 classes (`hand.cjs`), 295 aimed ones (`p1`, `p2`), 22,912 generated (17 Bash and 13 PowerShell wrappers x cd x target x tail). In the hand set no base/new difference in: plain (20), quoted and spaced paths (33), `~`/`$HOME` forms (25), wildcards and lists (17), PowerShell top level (63).
- Every simple wrapped delete in the hand set (`bash`/`sh`/`zsh -c`, nested, `eval`, `$( )`, backticks, `( )`, `{ }`, `&`, `if`/`try` blocks, `pwsh -c`, `git worktree remove`) was caught. mid's `~/"a b"` fault did not recur.
- Heredoc bodies in Bash and PowerShell were left alone. `find -exec rm -rf {}` and `xargs sh -c` were allowed. No blow-up on 5,000 open parens, 30,000 backslashes, 500 chained deletes or 60 KB heredocs.
- Quoted text that spells a delete is refused in commit messages, `grep`, `echo`, `node -e`: by design per the brief, not counted. An unquoted comment is too: `"ls # (rm -rf dirty)"` allow/DENY/DENY, 43/64/65.

## Not checked
- Any command whose target leaves the fixture (`/tmp/...` in docker or ssh strings, `C:\C:\...`): targets only. No delete was run; what each shell would delete is my reading, apart from the `pwd` checks in 1.
- Generated commands were compared by targets, not by full decisions.
