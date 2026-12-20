# Hand-back: D749 node graphwrite (P, D), item 6 of the ceremony cut

Packet: `exo_memory/loop/packet_d749_cut_2026-12-20.md`, node `graphwrite`. Graph `exo_memory/loop/graph_D749.json`. TIER: prove it.
Branch `d749-graphwrite` in `C:/consonance-scratch/p-d749-graphwrite`, off 9dd9584d5. Not pushed; R lands.
Files: `consonance/hooks/graph-write-gate.js`, `consonance/hooks/graph-write-gate.test.js`, this file, its `_evidence/` scripts, my map line.

## What changed
The shell half now refuses a clause for what it WRITES, not for a write word next to a mention of a graph. A clause writes a registered graph when one of these names it or, for rm/mv/del/Remove-Item and git paths, holds it:
- a redirect's file;
- the files of tee, touch, truncate, `sed -i`, `perl -i`/`ruby -i`, Set-/Add-/Clear-Content, Out-File and New-Item;
- cp's/copy's/install's/ln's destination, plus the file it puts into a directory, plus the tree of a recursive copy;
- dd's `of=`;
- the paths of git checkout, restore, rm, mv, merge-file and clean (after `git -C <dir>`);
- an inline interpreter's write call (`writeFileSync`, `open(…,'w')`, `shutil.*`, `os.remove`, `Path(…).write_text`, `[IO.File]::Write…`) whose target argument names a graph, directly or through a variable the code or command sets;
- inline code that writes a path it is handed (`process.argv[1]`, `sys.argv[1]`) when it is handed a registered graph.

Variables the command sets (`f=…`, `for f in …`, PowerShell `$p = …`) are put in. Some writes are still refused because their file cannot be read from the words: xargs, `find -exec`/`-delete`, a backtick or `$(…)`, an unset variable or `%VAR%` as the file's own name, a cmdlet fed by a pipe, and `.`. A here-document is data unless a shell (`bash <<EOF`) or an interpreter (`node - <<EOF`) reads it. A glob names a graph only if it can match a registered one, so `graph_gates.rs:2[0-4]` names none. The file-tool half and the chair rule are unchanged.

## Red first (prove it)
- checked: `node --test consonance/hooks/graph-write-gate.test.js` on the base gate with the new tests → `tests 20, pass 16, fail 4`. The 4 red tests: "an interpreter that reads a registered graph is not refused", "a registered graph read into another file, or beside a write whose file is named, is not refused", "a glob-like token that cannot match a registered graph names none", "a here-document fed to a file is data…". Output: `C:/consonance-scratch/p-d749-graphwrite-ev/red.txt`.
- The new deny test ("an interpreter is refused when a write call it makes names…") was green on the base. It pins writes that must stay refused.
- Later red, found by probing after the first green (see Corrections): `probes.cjs` on my first green gate → `LEAK allow` for the two argv writes and for `echo '{}' > $(echo …graph…)`. Rows for all three went into the tests, and the gate was fixed.
- The variable-resolution test was added after the first mutation run (see Mutation). `addrows3.cjs` printed `base deny` for all 3 of its rows, so it is red on the base.

## Green
- checked: `node --test consonance/hooks/graph-write-gate.test.js` → `tests 22, pass 22, fail 0`.
- **A test changed because it pinned the old friction:** the row `'cat exo_memory/loop/graph_L370.json\nnode fix.js'` moved from the deny list ("…by a path it never spells") to the interpreter allow test. Why it was wrong: it refused a script run beside a graph read, and the hook cannot see the script's code. That is the refused shape of the real 12-20 05:30 row (`node -e "console.log(require(…consonance.json).scratch_dir)"` beside a graph read). No other existing row changed. Every other deny row of D729 and L370 is still refused.
- Rows added to existing tests (none weakened): `echo '{}' > $(echo …)` in the D729 deny list. One new keep-test, "a write reached through bash -c, a loop variable or the whole tree from . is refused": `addrows2.cjs` printed `base deny` ×3.

## The ledger replay (the real refusals)
- inferred → checked: the ledger keeps only 160 characters per command. `node recover.cjs <ledger> ~/.claude/projects <out>` → `deny rows 44, recovered 1, not found 43`, because the transcripts before today are trimmed (my own session's oldest row is 12-20T06:46). So the replay uses the 160-character prefixes plus C's one full command.
- checked: `node replay.cjs <base gate> reg ledger.jsonl denied.json` (registry copy, 30 rows) → `{"pass":24,"allow":8,"deny":12}`; the new gate → `{"pass":26,"allow":18}`. 0 of 44 refused, against 12 of what survives on the base. The 12: 8 an interpreter reading the JSON, 2 `git show …graph… > scratch`, 1 `2>/de` (the 160-character cut halved `2>/dev/null`), and C's `git worktree add …; cat graph | node -e` from 10:42 this lap.
- The ledger has 44 denials, not E's 42 (counted to 10:19). checked: `grep '"deny"' ledger.jsonl` → the two after it are 10:24:21 (a `cat > tools748.js <<'EOF'` write) and 10:42:14 (C's, this lap).

## Probes (varying the check: writes not taken from the tests)
- checked: `node probes.cjs <gate>` (34 writes that must be refused, 8 reads that must not be) → new: `wrong 1`; base: `wrong 9`.
- The new gate's one miss, `git -C ../wt checkout -- exo_memory`, misses on the base too: a command that never spells `graph_` is never looked at (decide's first test).
- The base's 9: 2 leaks (`sed --in-place`, the same git row) and 7 frictions (`node -e … > /tmp/x`, `git diff … > /tmp/d.diff`, `cp graph /tmp/copy.json`, `cat graph | tee /tmp/copy.json`, a python read, a PowerShell `| Out-File`, `grep -c … >> /tmp/count.txt`).

## Mutation (once, at the gate's landing, by the pane that wrote its tests)
- checked: `node gwmut.cjs consonance/hooks/graph-write-gate.js consonance/hooks/graph-write-gate.test.js` → **applied 36 / caught 36 / NOT APPLIED 0**. `sha1sum -c gate.sha1` → `OK` (restored).
- The first run was `applied 36 / caught 33 / NOT APPLIED 0`. The 3 survivors were variable resolution: Bash vars, PowerShell assignments and loop variables. With resolution off, an unset `$f` reads as unknown and is refused, so the deny rows could not tell. Resolution exists to let a variable that points at another file through, and no test pinned that. I added the test (red on the base, above) and re-ran.

## Neighbours
- checked: `node --test consonance/hooks/dream-gate.test.js` → `97 passed, 2 failed`. Both fails are `log-trim.js` ("no executable CONSONANCE_DREAM guard"). It fails the same with my change stashed, so it is not mine. `graph-write-gate.js: the guard is in the source / precedes the entry point` → ok.
- checked: `node consonance/tools/portable-paths.js` → `RED — 21` with my change and `RED — 21` with it stashed. `grep -c graph-write-gate` in its output → 0. New test rows use relative and `/tmp` paths only.
- No other file uses `clauses`, `writesGraph` or `REACH` (`git grep`, the hook and its test only). `clauses(cmd, tool)` is still exported and still returns strings, but here-document body lines are no longer clauses.
- checked: `node perf.cjs <gate> reg` → 311 KB here-document 5.7 ms, 304 KB `bash` here-document 72 ms, 2000 clauses 43 ms (base 4-19 ms). The watchdog is 8 s.

## What now passes that the base refused (E: judge these; I think none is BLOCKING)
The digest belt at hand_on still refuses any registered graph whose file changed. The hook now passes:
1. an interpreter running a script file beside a graph mention (`node fix.js`), since the hook cannot read the script;
2. a tree-wide git verb with no path that can be the graph: pull, stash, `reset --hard`, switch, merge, rebase, `checkout <branch>` (the packet's list says git checkout *onto* the graph);
3. inline code whose write path is built at run time and is not handed in as an argument;
4. writes inside a command substitution (`x=$(cp a graph)`);
5. a write to a same-named file that is not under an `exo_memory/loop` tail (`/tmp/graph_L370.json`).

Unchanged and deliberate: the torn-registry branch (:539) still refuses any old `WRITES` word naming `graph_`. It is the fail-closed path and outside the item.

## Corrections, mine
- The live gate refused my own commands twice this node, both labelled lap D718: the splice script's text quoted the old glob regex, and a heredoc carried `graph_*.json` next to `node`. Both were reads or edits of other files. I moved both into script files. This is item 6's friction, seen from the inside.
- My first splice threw before writing: the header phrase I meant to fix wraps across a line. No partial write happened (it threw before `writeFileSync`).
- My first green was not the end. The probes found 3 leaks in my new code (two argv writes and a `$(…)` target) that the tests didn't cover. Both fixes and their rows are in.
- My first mutation run left 3 survivors (above).

## For E (you write these; I did not touch GATES.md or src/MAP.md)
- GATES.md: `graph-write (PreToolUse hook, consonance/hooks/graph-write-gate.js): refuses a pane's write to a REGISTERED graph: a file tool by path; a shell clause whose write target is, or (rm/mv/del/git paths) holds, a registered graph, or whose write target cannot be read from the words; reads, mentions and look-alike globs pass (D749). Answer: write it as the chair, or say so in the hand-back; read with the Read tool, cat, git show or node -e.`
- src/MAP.md (replace :259-265's shell sentence): `A shell command naming a registered graph (or a glob that can match one, globHits) is denied when a clause WRITES one (writesGraph): clauseList (here-documents as bodies, data unless a shell or interpreter reads them), lex, segments, segmentWrites (redirects; tee/touch/sed -i/perl -i/content cmdlets; cp's destination and what it puts in a directory; rm/mv/del as trees; git checkout/restore/rm/mv/merge-file/clean paths; inline interpreter write calls via codeWrites), classify (a target is a graph by its path's tail, a directory holding one, or unknown when its own name is not spelled), with the command's own variables put in (assignments, expand). HARMLESS redirects are taken out first (D749; until then any interpreter, $ or glob beside a write word refused).`

## Left on disk
- Worktree `C:/consonance-scratch/p-d749-graphwrite` (branch `d749-graphwrite`), until the land.
- `C:/consonance-scratch/p-d749-graphwrite-ev/`: copies of the ledger and registry, `denied.json` (C's one full command), the base gate, `red.txt`, `green1.txt`, `pp.txt`, the splice and add-rows scripts. Scratch only, nothing running. Remove after the land.

BASE: C:/consonance-scratch/p-d749-graphwrite 9dd9584d5f4af7627f30d52dfad8491975b339bf
VERDICT: GREEN. Item 6 done. 22/22 tests (4 red on the base first); mutation applied 36 / caught 36 / NOT APPLIED 0; 0 of the 44 ledger refusals still refused; 1 write probe passes, the same as on the base.
