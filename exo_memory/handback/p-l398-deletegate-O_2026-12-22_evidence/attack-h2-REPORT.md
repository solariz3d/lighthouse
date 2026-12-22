# h2: delete-gate `new`, attacked from its code

All run with `node p1.cjs` (output p1.txt) and `node p3.cjs` (p3.txt) in this folder; every row there has base/mid/new, ms, links, targets.
Session folder = `<fx>/cwd/proj` (`build` and `node_modules` there are clean). Junctions: `cwd/build/j`, `proj/wt/j`, `proj/sub/node_modules/j`, `proj/a b/j`,
`proj/routes/other/j`, `proj/R/j`, `home/build/j`, `home/Application Data`, `tmp/j` (TMP and TEMP = `<fx>/tmp`). Small commands took 38-585 ms, with no pattern by gate.
"parse" = read with `targets()` only: the target is outside the fixture, so the deny itself was not run.

## 1. FALSE DENY (base allows, new refuses), worst first
**A. A hidden `cd` moves every later delete** (lines 147-149: one `dir` for the whole second reading; a subshell, block, -c string or text never gives it back). Very ordinary.
- Bash `"(cd sub && npm run build) && rm -rf node_modules"`: base allow, mid DENY, new DENY, names `proj/sub/node_modules/j`. The shell deletes `proj/node_modules`.
- Bash `"ROOT=$(cd .. && pwd); rm -rf build"`, `"(cd .. && npm run build); rm -rf build"`; PowerShell `"& { Set-Location ..; npm test }; Remove-Item -Recurse build"`: same answers, read as `../build` (ABOVE).
- Bash `"bash -c \"cd sub && npm test\"; rm -rf node_modules"`: same answers.
- Bash `"(cd; ls); rm -rf build"`: mid and new DENY, names `home/build/j`: `closed` is false because `;` split the segment first.
- Bash `"cd sub && npm test && cd - && rm -rf node_modules"`: mid and new DENY, reads `sub/node_modules` (cdTo keeps `dir` on `-`).
- NEW ONLY (mid allows), plain text read as a cd: `"echo \"cd .. first\"; rm -rf build"` -> `../build`; `"echo \"cd ~ to start\"; rm -rf build"` and `"grep -nE \"cd|pushd\" run.sh; rm -rf build"` -> `home/build`; `"grep -n \"cd \\|pushd\" run.sh; rm -rf build"` -> `C:\build` (parse).

**B. `$tmp` / `$temp` in a trap or cleanup function is read as the whole Windows temp folder** (expandEnv ignores case, so `tmp` finds `TMP`). NEW ONLY; the standard mktemp idiom.
- Bash `"tmp=$(mktemp -d); trap 'rm -rf \"$tmp\"' EXIT; cp x \"$tmp\""`: base allow, mid allow, new DENY, names `tmp/j`.
- Bash `"tmp=$(mktemp -d)\ncleanup() { rm -rf \"$tmp\"; }\ntrap cleanup EXIT"`: the same. (Plain `rm -rf "$tmp"` is refused by base too.) On a real machine this walks the real Temp.

**C. A search or a continued line is read as a delete of the DRIVE ROOT** (a word that is only `\`, or starts with `\`, resolves to `C:\`). Parse; base has no target; mid = new.
- Bash `"grep -n \"rm -rf \\|Remove-Item\" run.sh"` -> `C:\`; `"grep -rn \"rm -rf \\.\" hooks"` -> `C:\`; `"grep -n \"rm -rf \\*\" run.sh"` -> `C:\*`. Ordinary here. The by-design rule covers a pattern that spells a delete; this names no such target.
- Bash `"bash -c \"rm -rf \\\n  build\""`, `"(rm -rf \\\n  build \\\n  dist)"` -> `C:\`. Ordinary. (Base does this only for an unhidden `rm -rf \`.)
- Inferred: a refusal naming links on C:, after up to the 6 s walk.

**D. `"${VAR:?}"/*`, the guarded form shellcheck recommends, reads as the session folder.** NEW ONLY.
- Bash `"cleanup() { rm -rf \"${OUT:?}\"/*; }; cleanup"`: base allow, mid allow, new DENY, names all 6 links under `proj`: the `?` counts as a wildcard and expandTarget climbs. (By the code, base does it for the unhidden form; not run.)

**E. A delete on another machine is checked against this one.** base allow, mid DENY, new DENY. Ordinary; maybe a design choice, but the brief's by-design line does not cover it.
- Bash `"ssh box 'rm -rf ~/build'"` (names `home/build/j`), `"ssh box \"rm -rf ~/*\""` (names `home/Application Data`), `"docker exec web sh -c \"rm -rf node_modules build wt\""`; PowerShell `"wsl -- bash -c \"rm -rf ~/build\""`.

**F. An escaped `&` or `` `$ `` cuts the word, leaving the folder ABOVE** (line 120: `&` and a lone backtick close even when escaped). base allow, mid DENY, new DENY.
- PowerShell ``"Remove-Item -Recurse -Force .\\routes\\`$id"`` -> also `routes` (Remix-style route folders: plausible); ``"Remove-Item -Recurse ~\\`$old"`` -> also HOME.
- Bash `"rm -rf R\\&D"` -> also `R`; `"rm -rf ~/\\&old"` -> also HOME. Uncommon.
- NEW ONLY: PowerShell ``"cd routes\\`$id; Remove-Item -Recurse *"`` -> `routes/*`.

**G. Two `\"` pieces in one PowerShell list pair as escaped quotes** (lines 106-108). PowerShell `"Remove-Item -Recurse .\\\"clean dir\", .\\\"clean wt\""`: base allow, mid DENY (session folder), new DENY on `proj/wt`, a sibling never written. Uncommon.

## 2. LOOSENED / slow
**H. The second reading is quadratic or worse, and the watchdog cannot stop it** (the parse is synchronous, so the timer never fires). Bash `echo '["abcdef", "abcdef", ...]' > f.json; rm -rf wt`:
10 KB: base 55 ms, new 469 ms. 30 KB: 58 ms, 2.7 s. 60 KB: base DENY 91 ms, **new no answer when the probe killed it at 20 s**. 90 KB without spaces: base 65 ms, new 19 s.
In-process, `p2.cjs` ran out of heap (4 GB, exit 134) on the 10,000-string array with spaces. That a host timeout or crash means "allow" is inferred. An inline JSON line of 10-30 KB is occasional; 60 KB is rare. mid not timed.
**I. A throw in the second reading loses base's refusal.** Bash `"rm -rf wt; bash -c \"rm -rf 'logs[1'*\""`: base DENY, mid DENY, new allow. expandTarget does not escape `[`, so RegExp throws and `decide` fails open. Contrived; the unescaped `[` is old, the new route to it is not.

## 3. HOLE (base, mid and new all allow, unless said)
- `"bash -c \"rm -rf ${TMP}/j\""`, `"(rm -rf ${HOME}/build)"`: the `{` branch keeps the closing `"` or `)` in the word (`j"`, `build)`). Very ordinary; `$TMP` and `$HOME` without braces are caught.
- `"& { Remove-Item -Recurse ${env:TEMP}\\x }"`: expandEnv has no `${env:NAME}` form. `$env:TEMP` is caught.
- `"bash -c 'rm -rf '\\''a b'\\'''"` (and `'\\''wt'\\''`): bash's standard quote-in-quote; read as `'a b'` with the quotes kept. Ordinary.
- `"(cd a && ls); (rm -rf wt)"`, `"pushd a; ls; popd; & { Remove-Item -Recurse wt }"`: A's fault the other way, reads `a/wt`. Ordinary.
- `"(rm -rf $(cat list) wt)"`: words after `$( )` are dropped. `"& { Remove-Item (Resolve-Path wt) -Recurse }"`: so is the flag. ``"pwsh -c \"Remove-Item -Recurse `$env:TEMP\\x\""``: no target. `"bash -c $'ls\\nrm -rf wt'"`: `\n` is not a separator.
- Parse: `"bash -c \"rm -rf \\$HOME/build\""` reads `C:\C:\...\home\build`, which does not exist. Ordinary when bash is called from bash.

## 4. Tried, found nothing
- 27 ordinary deletes with no new wrong folder: quoted pieces after `~/` (incl. `"Q & A"`), brace list, `\( \)`, `it\'s`, `2>&1`, `&>`, quoted cd, `cd "$(dirname "$0")"`, awk, commit text, alias, find -exec, `? { }`, doubled quotes, `$'..'`, trailing `\"`, URL `&`, JSON, comment, `@{ }`, `$(date)`. Three of these add a stray sibling name (`2>`, `dont`, `it\s`).
- 15 hidden deletes that new catches: `& "Remove-Item"`, `\"`, `` `" ``, `""`, `''`, a `-Path` list, lone `&`, backticks, `$( )`, `git -C`, `(git worktree remove)`, `iex`, and `$TMP` / `$HOME` / `$env:TEMP` in a string.
- By reading: the first reading is unchanged and comes first, so base's targets are all kept; only H and I lose one.

## 5. Not checked
- The denies marked parse (C, one of A). Whether the Bash and PowerShell tools accept a 60 KB line. The host's behaviour on a hook timeout or crash. No shell was run: what each shell would delete is from its quoting rules.
- `docker ... rm -rf /tmp/*` was read as `C:\tmp\*` in the probe; I did not chase the path conversion. Extra cygpath calls in the second reading were not timed.
