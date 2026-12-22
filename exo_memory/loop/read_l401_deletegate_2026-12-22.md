# Read, L401 deletegate (O): my own look, before the leads

Written 2026-12-22 from the two hooks at the base 6f6b5edc9, with the packet and my own L398 hand-back open and nothing else: no leads file,
no lap map, no librarian notes.

checked: `git hash-object` of the base's files and of the copies under `~/.claude/shell/hooks/` → delete-gate.js a8fbc91b both,
push-gate.js 228ddd2b both. The base is what is installed.

## What is there

**delete-gate.js**
- `segments` (:75-89) strips heredoc bodies, splits on `&& || ; |` and newlines without looking at quotes, and reads words. A first word of
  cd / pushd / Set-Location / sl / chdir moves the folder for what follows.
- `deleteTargets` (:91-123) counts a segment only when its FIRST word is git, rm or a Remove-Item alias. So none of these is seen:
  `(rm -rf wt)` (first word `(rm`), `{ rm -rf wt; }`, `$(rm -rf wt)`, backticks, `bash -c "rm -rf wt"`, `pwsh -Command "..."`,
  `if (Test-Path x) { Remove-Item -Recurse x }` (first word `if`), and also `then rm -rf wt`, `do rm -rf $d`, `x & rm -rf wt`.
- `main` (:225) reads the tool name and `decide` (:229) never gets it: the reader does not know which shell wrote the line.
- It fails open on every error of its own.

**push-gate.js**
- The same helpers, copied; its split alone is quote-aware (`splitOutsideQuotes` :107, falling back to the blind split on an open quote).
- `pushTargets` (:141-156) wants the first word, after `NAME=value` words, to be `git` or `git.exe`. Not seen: a path to git as the first
  word, `(git push)`, `{ git push; }`, `bash -c "git push"`, `then git push`, `do git push`, `& git push` in PowerShell, `x & git push`.
- A global option written as two words (`--git-dir d`, `--work-tree d`, `--namespace n`): its value is taken for the subcommand, and the
  push is not seen.
- Seen but read short: only the first refspec (`git push origin a b` leaves b unread); `--all`, `--tags`, `--mirror` scan HEAD alone.
- Harmless and refused: `git push --help` or `-h` outside a repository. Others would come from the ledger and the session logs, not from
  reading the code.

## What I would do

**Part 1.** The design in my L398 hand-back, same shape. The installed functions stay byte for byte. `main` passes the shell on. One new
function, `nested(text, shell)`, returns the texts that shell would itself run: the inside of `( )`, `$( )`, `{ }`, Bash backticks, and
the `-c` / `-Command` string when the command word is a local shell. Each goes to the installed `deleteTargets`, in the folder the
installed `segments` holds at that point (asked of `segments` itself with a marker segment, so there is no second cd rule), again for what
is nested inside it, under a depth cap and a count cap. Installed targets first; nothing is ever removed from them.

Four things the sketch did not say and this read shows it needs:
1. Heredoc bodies hidden from the scanner, with the installed `stripHeredocs` as the check on the hiding. The everyday commit form is
   `"$(cat <<'EOF' ... EOF)"`, and its body holds apostrophes and brackets.
2. The `-c` string unquoted by the OUTER shell's rules before the inner read (`\"` in Bash, a backtick or a doubled quote in PowerShell).
3. The folder at a nested text must not take a cd from inside an EARLIER subshell or `-c` string; that cd ended there.
4. A Bash `(` counts only where a command can start (not `x=(...)`, not `f()`); a PowerShell `(` not straight after a name (`.Method(`).

**Part 2.** `nested` required from delete-gate.js for the bracket and `-c` forms. In `pushTargets` itself: a path to git as the first
word, the two-word global options, every refspec and `--all` / `--tags` / `--mirror`, a leading `then` / `do` / `else`, the PowerShell
call operator, and `&` as a separator. Each one only with a row seen red first; any I cannot show is dropped and named.

## What could break

- `nested` is a quote reader. A stretch it takes for code that is really text makes a target out of nothing: a new refusal. The dangerous
  direction is a quote or a comment ended too early, so a comment starts only after white space, and any form it does not model
  (`$'...'`, an open quote or bracket) returns nothing and the installed answer stands.
- A block that is written and never run (`f() { rm -rf x; }` never called, a PowerShell script block sent to another machine) is read as
  run here.
- `{ }` in PowerShell is the largest new surface: most PowerShell lines hold a script block.
- A wrongly paired bracket (a Bash `case` pattern's lone `)`) cuts a nested text short. That is a miss, not a refusal, but it must be shown.
- delete-gate.js as a library of push-gate.js: its dream-gate exit runs at load, and a push gate that cannot load it must keep today's
  answer.
- Speed: one more installed read per nested text, and a cd to an MSYS path starts cygpath on each read.
- A push gate that sees more pushes refuses more where it cannot scan (it fails closed). That is its rule, and it will show in real lines.
- Property (a) is only as good as the lines it is measured on. The session logs are this room's habits, not every shell form.
