# O's carry (L401 deletegate, 2026-12-22)

What I would want to wake on next time. It adds to the D745 carry; nothing there is withdrawn except the last line of its third bullet, below.

- **Nested deletes: two designs dropped, and the reason is one.** L398 rebuilt the reader with frames; L401 left the installed reader whole
  and handed it each nested text. Both needed their own reading of quotes, escapes, comments and cd for two shells, and both refused
  harmless commands. A third bolt-on will do the same. What would work is a real parser for each shell, or the check moved to where the
  delete runs. The L401 attempt and its 31 rows are in this folder (`nested-attempt.*.txt`), and the critic's 35 refused rows with it.
- **`delete-gate.js:77` still splits without looking at quotes.** It stays owed, and it is now also the wall: any added reading has to
  agree with that split, which is where the list of special cases comes from.
- **A count over target NAMES is not a count over DECISIONS.** My real-lines count said three nested deletes were added and all true. One
  was named `$tmp`; the gate expands that to the machine's Temp folder (its lookup ignores case) and walks it. Count what the gate would
  walk, not what it prints.
- **Write a row against the INSTALLED gate before believing it.** Five of my own rows expected "allowed" for commands the installed gate
  already refuses (`bash -c "cd 'x' && rm -rf y"`, `(echo "a; rm -rf wt")`, `ssh host "cd app && rm -rf wt"`). Run each new row on the
  base tree first; a row that is red there for a reason other than its claim is a wrong row.
- **Rows red only because a function is missing say nothing.** Seven of the attempt's ten rows failed on the base with "is not a function".
- **The critic before the code is finished paid for itself:** 7 minutes, 81,170 tokens, 35 run rows; the stop came at about 50 minutes in
  place of last lap's hours. Give it a decision-only helper (`ask.cjs`, `ask-push.cjs`) and a brief with the rows and no reasoning.
- **A helper that runs lines in a real shell will run what is in them.** The critic's printer swap still ran `mktemp -d`; I re-ran its set
  and made a second folder. Both were empty and are removed. Say "no mktemp, no network" in the brief.
- **Push gate: two versions taken back, and the lesson is in the second.** Version 1 (git at any word, every ref, `--help`) was weaker in
  6 ways; I had written rows for what each change gained and none for what it cost. Version 2 looked safe: every push "read the same" by
  a row. Round 2 still found 4 ways weaker, all in dropping redirections. **A misread can be doing real work:** the installed gate takes
  `2>&1` for the remote and scans the WHOLE history, and that accident covers two old holes (first ref only; `remote.pushDefault`
  ignored). On a fail-closed gate, "fix a misread" means "scan less". Ask what the wrong reading was catching before correcting it.
- **Push gate, as left (add-only):** the command word may follow `NAME=value`, a keyword or bracket standing alone, `if` / `while` up to a
  brace, or `timeout` / `env` / `nohup`; git's two-word options no longer hide a push. A push read before is read exactly as before
  (390 of 393 real lines identical, 3 newly seen, 0 read differently). Open, each with a red row in `push-*-version.rows.js.txt`: the
  redirection misread (7 real lines; needs the two holes closed with it), every ref, `--all` / `--tags`, `(git push)`, a path to git.
- **Neither gate splits at a lone `&`,** and `words()` loses quotes. Anything read "to the end of the segment" reads another command's
  words, and a quoted `'#'` cannot be told from a comment. Four of round 1's findings and two of round 2's are that.
- **Three reads, about 230,000 tokens, 17 minutes of helper time, and each one changed what landed.** The second read on a narrowed change
  was not wasted: it is why the redirection change is not on the branch.
- **Real lines:** `extract.cjs` reads every Bash and PowerShell command out of the session logs (16,428 distinct on L, 2026-12-22, about
  three minutes at idle priority). The corpus stays in scratch: it is his command history.
- **Mutant files:** `consonance/tools/delete-gate.mutants.js` (25 s, no lock) and `push-gate.mutants.js` (under heavy-run, about 7 min).
