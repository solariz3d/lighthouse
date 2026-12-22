BLOCKING: 8

Every answer below was got by running `ask()` (`p1.cjs`, `p3.cjs`; output in `p1.out`, `p3.out`). `trees/fin` is byte-equal to the worktree hook (`cmp`).
Fixture: `home` holds `Application Data` (junction) and `hw/ln`. `c2` = a session folder with NO junction in it. `cwd` = one holding `nm/ln`, `wt/ln`, `wt1/ln` and a clean `nm old`.
`sib/dist/ln` is a junction beside them. D = deny, a = allow. ms are one hook start, single runs, other helpers on the machine. Line numbers are the hook's.

## Blocking
**1. CUT WORD to HOME: a cd argument that begins `\$` is dropped, so the cd reads as bare = home.** Bash, c2.
- `"bash -c \"cd \\$DIR && rm -rf *\""` base a 50 / mid not run (it reads `C:\$DIR\*`) / fin **D 50, names home\Application Data, home\hw\ln**.
- Same D, naming home: `"bash -lc \"cd \\$HOME/clean && rm -rf *\""`; `cd \\\"\\$DIR\\\"` and `cd \\$(mktemp -d)` in the same frame (mid a on both); `"trap \"cd \\$OLD && rm -rf *\" EXIT"`.
- Cause: `keep()` (:135) discards a word matching `^\\(?![A-Za-z0-9\\])`; `cdArg` then returns null; :202 makes that `os.homedir()`. `\$` in a double-quoted -c string is the normal way to write it.
- This is the reported harm again, on the cd kind: base allows, fin tells the seat to remove profile links. A dropped word must not turn a cd into a bare cd (also `cd \(old\)`, parse only, `p2b.out`).

**2. FALSE DENY: a PowerShell line ending in `\` swallows the next line's words as targets.** c2.
- `"Remove-Item -Recurse -Force .\\dist\\\nGet-ChildItem ~"` a 50 / a 51 / **D 53, home's junctions**. With `\nSet-Location ..` a 52 / a 48 / **D 54, every junction in the parent**.
- `"...\\dist\\\r\nCopy-Item a.txt ..\\sib"` a / a / **D 53**. `"git worktree remove .\\clean\\\nSet-Location .."` a / a / **D 58**.
- Cause: :182 joins `\`+newline for both tools; in PowerShell `\` continues nothing. Tab completion writes that trailing `\`. New in fin (mid allows).

**3. LOOSENED: `[...]` in a glob is now escaped as literal text (:259).** cwd, and a folder holding `build-1/ln`.
- `"rm -rf wt[12]*"` (Bash) **D 49 / D 49 / a 54**. `"rm -rf build-[0-9]*"` (Bash) **D / D / a**. `"Remove-Item -Recurse -Force .\\build-[0-9]*"` (PowerShell) **D / D / a**. `"rm -rf [bw]*"` **D / D / a**.
- `[0-9]` is a wildcard in both shells, so these reach the junction. The change was made for an invalid class (`logs[1`); it should fall back only when the regex does not compile.

**4. LOOSENED: `assigned()` treats any `NAME=` in the text as the command's own variable.** Bash, c2.
- `"echo \"HOME=$HOME\"; rm -rf \"$HOME/hw\""` **D 48 / D 54 / a 49**. `"echo \"USERPROFILE=$USERPROFILE\" && cd \"$USERPROFILE\" && rm -rf hw"` **D / D / a**.
- `"docker run -e HOME=/root img; rm -rf \"$HOME/hw\""` **D / D / a**. `"HOME=/tmp/h node t.js; rm -rf \"$HOME/hw\""` **D / D / a** (a prefix assignment ends with its own command).
- Cause: :112 accepts `NAME=` after a quote or space anywhere, and it changes the FIRST reading too. Printing a variable before deleting under it is ordinary. "Loses no target that the installed gate catches" is broken.

**5. CUT WORD: a wholly quoted target with a space is cut at the space.** cwd; the target `nm old` is clean, fin names `nm\ln`.
- `"FOO=\"1\" rm -rf \"nm old\""` (Bash) a 42 / a 39 / **D 56**; also `LC_ALL='C' rm -rf 'nm old'`, `sudo -u "bob" rm -rf "nm old"`: a / a / **D**.
- `"# don't keep the copy\nrm -rf 'nm old'"` (Bash) a 50 / a 51 / **D 49**.
- `"Get-ChildItem \"C:\\zz\\\"; Remove-Item -Recurse \"nm old\""` (PowerShell) a 47 / a 53 / **D 137**.
- ``"Remove-Item -Recurse .\\nm` old"`` (PowerShell) a 51 / D 56 / **D 52**: the escaped space ends the word.
- Cause: `own` (:134) is the character before the start even when that quote CLOSED a string; `top` is stale after a comment's apostrophe or a PowerShell path ending `\"`; :145 then refuses to pair the target's quote, and `tail` ends it at the first space.
- If the name begins with a space the cut names the parent or home (parse only, `p2.out`: `FOO="1" rm -rf ~/" lead"` reads home). Think `node_modules old` beside `node_modules`.

**6. FALSE DENY: an apostrophe in a comment leaves a subshell's cd in force.** Bash, c2.
- `"# don't touch sib\n(cd ../sib && npm run build)\nrm -rf dist"` a 54 / D 76 / **D 50 (sib\dist\ln)**. `"# it's stale\nROOT=$(cd ../sib && pwd)\nrm -rf dist"` a / D / **D**.
- `"# don't forget\necho \"cd\"\nrm -rf *"` a 57 / a 55 / **D 57, names HOME's junctions**.
- PowerShell: `"Get-ChildItem \"C:\\zz\\\"; $r = (cd ..\\sib; pwd); Remove-Item -Recurse dist"` a / D / **D**.
- The hook's comment (:92-94) concedes this. Commented multi-line commands are what agents type daily.

**7. FALSE DENY: a pushd in `{ }` or `( )` is followed, its popd is not; a function or job body moves the outer folder.** c2.
- `"if (Test-Path ..\\sib) { pushd ..\\sib; npm run build; popd }; Remove-Item -Recurse -Force dist"` (PowerShell) a 50 / D 55 / **D 55 (sib\dist\ln)**.
- `"build() { pushd ../sib && npm run build; popd; }\nbuild\nrm -rf dist"` (Bash) a / D / **D**. `"Start-Job { cd ..\\sib; npm start }; Remove-Item -Recurse dist"` (PowerShell) a / D / **D**.

**8. FALSE DENY: the remote list (:103) looks only at a segment's first word, and lacks wsl.** Bash.
- `"MSYS_NO_PATHCONV=1 docker exec web sh -c \"rm -rf wt\""` (cwd) a 37 / D 46 / **D 79**: that prefix is the usual way to run docker from Git Bash. Same: `sudo docker exec`, `docker-compose exec`, `adb shell`.
- `"timeout 60 ssh host \"rm -rf ~/*\""` and `"wsl bash -c \"rm -rf ~/*\""` (c2) a / D / **D, naming this machine's home junctions**.

## Not blocking
- **Text that is no delete** (the goal says "delete", so not counted; the seat should decide knowingly). `"grep -rn \"rm -rf ~/\" hooks"` and `"git commit -m \"guard: never (rm -rf ~)\""` (c2) a / D / D, naming home's junctions; `"git commit -m \"rm -rf wt is refused now\""` (cwd) a 38 / D 48 / D 47. The test file says such text is refused "as the installed gate always did" (test :92-95). That holds only after a `;`, `|` or `&&`; at the start of the quote base allows it.
- **CUT to home, rarer**: `"if ($x) { Set-Location -Path:\"clean\"; Remove-Item -Recurse * }"` (PowerShell, c2) a / a / D naming home; also `-LiteralPath:`. Base misreads the unbraced form the same way.
- **LOOSENED, base right by accident**: `"rm -rf \"${HOME:?}\"/hw"` (Bash, cwd) D / D / a. `home/hw` does hold a junction; base denied for the session folder's links. The new `${NAME:?}` row tests only an unset name.
- **HOLES** (base and mid miss them too): `"bash -c \"rm -rf \\$HOME/hw\""` fin a (word dropped, cause 1); `"bash -c 'rm -rf '\\''wt'\\'''"` fin reads `C:\wt`; `'"'"'` form a. `"docker ps # don't wait\n(rm -rf wt)"` a 37 / **D 55** / a 41: the apostrophe keeps the "remote" frame open, so the second reading reads nothing more; mid caught it.
- **Speed**: each `cd /tmp/...` runs cygpath in both readings. Parse alone: one cd base 22-25 ms, fin 49-70; three cds base 71-76, fin 141-152 (5 runs each). Also cost of mid. No seconds-long case reproduced; two slow single starts in `p3.out` (fin 6,772 ms, base 7,881 ms) look like machine load.

## Weak rows
- "RED (E): a quoted cd ... into a clean folder is followed" (test :265): 3 of its 5 commands (`bash -c ... build`, `{ cd "clean2"; rm -rf build; }`, `pwsh -c ... build`) stay allowed on a mutant that follows no hidden cd, because `cwd/build` does not exist. Put a junction in `cwd/build`. The other 2 go red (`p3.out`).
- "RED: a target with [ in it and a wildcard" (test :374) stays green while finding 3 is live: it has no VALID class. The own-variable row (:317) never puts `NAME=` in a string or a prefix, so finding 4 passes it.

## Tried, nothing found
- Earlier sets on fin (TEMP pointed at my folder): attack 16/16 as they should be; e-vary 6/6 D; attack2 4 closed, 15 holes on both (the same 15 the reviewer listed), no false deny; attack3 no false deny new to fin, 2 Push-Location holes on both; `subset.cjs` 0 of 20,000 lost (its commands hold no globs or assignments, so it cannot see 3 or 4).
- Parse sweep, 101,208 commands (8 verbs x 17 wrappers x 7 quotings x 10 prefixes x 13 names, minus skips): a target quoted in its last part never names the folder above, for target, `-Path`, list, `git -C` and cd. 144 flagged, all cd: `\(`/`\{` names (cause 1) and `;` inside an escaped-quote name. Left out: names beginning with a space, and backtick escapes inside Bash backticks.
- Controls right on fin: `xargs -I{}`, `find -exec {}`, `$(dirname "$0")`, `(Join-Path ...)`, `foreach {}`, `2>&1`, `& {}`, `eval`, `$'..'`, trailing `&`, `x=` with backticks (11).

## Not checked
- The real profile (walks refused by `ask()`), so home findings rest on the fixture. The delete-gate test file was read, not run (brief: no test suite). No shell was run to confirm semantics; they are stated from knowledge. `home-prop`, `cwd-prop`, `partial-home` and `realhome` were not run.
