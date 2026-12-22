VERDICT: GREEN
READ FIRST opened: 1 (in the packet). 2, 3, 4 and 5 only at the hand-back, after the build. That is late, and it is my miss.
BRIEF: held. What it could not know: Part 1's stop fired, and two wider versions of Part 2 were taken back (both below).

Seat O (builder, Fable 5.2), L401 deletegate, 2026-12-22. GREEN is about what is on the branch, and **the branch is much smaller than the
packet asked.** Part 1's nested reading is NOT on it: I stopped it by the packet's own stop rule, and nested deletes are a named gap. Of
Part 2, only the add-only part is on it: the push gate sees more pushes and reads every push it saw before exactly as it did.

## On the branch `o-l401-deletegate` (base 6f6b5edc9)

| Commit | What |
|---|---|
| 1d00bcd9a | my own read, before the leads (`exo_memory/loop/read_l401_deletegate_2026-12-22.md`) |
| d68802f4b, 22bbb60e9, 2d3cb0f63 | delete gate: three faults of the flat reading; its header names nested deletes as a gap |
| 2b1db9221 | `consonance/tools/delete-gate.mutants.js` |
| 5e1cf2fea | push gate, add-only, with `consonance/tools/push-gate.mutants.js` |

checked: `git diff --numstat 6f6b5edc9 -- consonance/hooks/` → delete-gate.js 15 added 4 removed; delete-gate.test.js 35 added; push-gate.js 33 added 6 removed; push-gate.test.js 43 added.
checked: the same diff's `+` lines, `grep -cE "D7[0-9]{2}|L[34][0-9]{2}|exo_memory|handback"` → 0.

## Part 1: stopped, and why

I built my L398 design: the installed reader untouched, a scan that finds nested texts, each handed back to the installed reader. Before
the code was finished a fresh critic (the other model, no reasoning from me) ran 75 rows against it (`critic-REPORT.md`, evidence folder).

- **35 harmless commands newly refused**, 34 checked in a real shell with the delete swapped for a printer, from about a dozen separate
  causes. checked: its set re-asked of my later copy → of the 38 rows it had as allowed, then refused, 36 still were.
- **3 refusals LOST**, one cause: a nested target with a bad wildcard class threw inside `decide`, the gate fails open, and the flat
  refusal in the same command went with it. "Cannot lose a catch, by construction" was true of the target list, false of the decision.
- 14 to 16 s on a line with six `cd /tmp/...` and 64 brackets, against 0.25 s installed.

About half the causes are the installed reader's own weaknesses, which any added reading newly exposes (a variable the command sets read
from the environment, a lone `&`, a cd in a branch that never ran). The rest were the scan's. I had already added five special cases
before the critic read it. That is the list of exceptions the stop rule names. I stopped about 50 minutes in. No third design.

**What this says about the gap:** two attempts failed the same way. A bolt-on reading must agree with a flat reader that does not know
quotes, and each disagreement is a special case. Closing it needs a real parser per shell, or the check moved to where the delete runs.

## Part 2: two versions taken back, the add-only part kept

- **Version 1** read `git` at any word, every ref, `--all` / `--tags`, dropped redirections, and let `--help` through. Round 1 (74 rows,
  12 real pushes in made-up repositories, `reader-REPORT.md`): weaker than the installed gate in 6 ways (`git push origin wip & df -h` went
  out unscanned), 6 kinds of harmless command newly refused (a commit message quoting `git push`), 1 fail-closed case lost. All true.
- **Version 2** kept three things: redirections dropped, the command word after a keyword or `timeout`, git's two-word options. Round 2
  (76 rows, 17 real pushes, `reader2-REPORT.md`): the 13 earlier commands all give the installed answer; **4 new ways weaker, every one in
  the redirection change.** One is a plain bug of mine (`git push >& log origin wip`). The others are deeper: the installed gate takes a
  redirection for the remote and scans the WHOLE history, and that misread also catches what two old holes let through (only the first
  ref is scanned; `remote.pushDefault` is ignored). Reading the line right scans less.
- **On the branch:** the last two of those three. Neither read found a weakening in them, and a row that holds on both gates pins it: a
  push that was read before is read exactly as it was, known misreads included. I used my read rounds; I did not patch again.

**For the chair, a choice I did not make:** `git push 2>&1 | tail` (7 real lines) still scans the whole history and can be refused for
an old commit or the 6 s limit. The fix is written and read twice (`push-second-version.*.txt`), and it costs the accidental cover above
unless the two old holes are closed with it. Until then: name the remote, `git push origin 2>&1 | tail`.

## The faults I tried

| # | Fault | From | Failing test first | Fixed |
|---|---|---|---|---|
| 1 | Nested deletes not seen (subshell, block, `bash -c`) | packet, leads 2 | yes: 2 rows red on the claim; 7 more red only because the function was absent | **no: stopped** |
| 2 | `-Path a, b` leaves an empty item, read as the whole folder the command runs in | leads 15 | yes | yes |
| 3 | `Remove-Item -r` / `-re` not counted as recursive. checked: `(Get-Command Remove-Item).ResolveParameter('r').Name` → Recurse (5.1) | leads 2 | yes | yes |
| 4 | A target with a bad wildcard class throws, and the WHOLE command passes unchecked (`rm -rf worktree "x["*`) | the critic | yes | yes |
| 5 | A push after a keyword, a bracket or `timeout` not seen (`timeout 60 git push`, `do git push`, `if ($?) { git push }`) | leads 1, my read | yes | yes |
| 6 | A two-word option of git hides the push (`--git-dir d`) | my read | yes | yes |
| 7 | `git push 2>&1 \| tail` read as a push to a remote named `2>&1` | leads 14 | yes | **no: taken back after round 2** |
| 8 | Only the first ref scanned; `--all`, `--tags` scan HEAD alone (a key on a second branch passes) | my read | yes | **no: taken back after round 1** |
| 9 | `git push --help` refused outside a repository | my read | yes | **no: taken back** (the fix hid real pushes) |
| 10 | `(git push)`, `(cd repo && git push)`, a path to git | leads 1 | yes | **no: taken back** (stripping brackets changed real names) |
| 11 | A push inside `bash -c "..."` or `$( )` | leads 1 | not written | no: needs the nested reading |

## Figures, each beside its command

- `node --test consonance/hooks/delete-gate.test.js` → tests 24, pass 24, fail 0, 4,028 ms. `node --test consonance/hooks/push-gate.test.js` → tests 27, pass 27, fail 0, 20,612 ms. Once, at the end.
- Red first, on the installed hooks: the three delete rows → tests 24, pass 21, fail 3. The push rows → tests 27, pass 24, fail 2,
  skipped 1; the third new row is green on both, on purpose.
- `node consonance/tools/delete-gate.mutants.js` → 6 applied, 6 caught. `push-gate.mutants.js`, under heavy-run → 11 applied, 11 caught.
- **Real lines** (`extract.cjs` over the session logs on L → 3,416 files, 16,428 distinct Bash and PowerShell commands, sent 20,620 times).
  Parse only: no tree walked, no git run.
  - Delete gate, `node real-flat.cjs` → 498 lines pass the prefilter; **498 read exactly as installed.**
  - Push gate, `node real-push.cjs` → 393 lines name git and push; **390 read exactly as installed, 3 newly seen, 0 no longer seen, 0
    read differently.** The 3 are real pushes that went out unscanned: `timeout 100 git push ...` twice, `do git push origin main --force`.
- The push gate's own ledger on L (885 rows): 862 allow, 3 deny, 8 not-a-repo, 12 refused as "git log failed". inferred: fault 7 is
  behind some of the 12. The commands are gone from the trimmed logs, so it is not shown.
- E's three sets on the branch's delete gate: set 1, 0 loosened; set 2, 1 closed (`-r`), 18 holes on both, 0 false refusals; set 3, 1
  false-both, the installed gate's own. On the dropped nested attempt they were clean too: E's sets did not see what the critic saw.

## What the kept push change costs (round 2's B, all run)

- A wrapped push whose folder the gate cannot follow is now refused as "not a git repo" where it went out unscanned
  (`if cd work; then git push; fi`, `Push-Location work; if ($?) { git push }`). That is the gate's rule; the answer is `git -C <repo> push`.
- `git --git-dir d push` is seen and scanned in the line's folder, as the one-word form already was.
- A line of prose starting with a keyword and `git push`, in a heredoc whose delimiter the stripper does not know, is read as a push.
  0 of 16,428 real lines.

## Helpers, and how I counted the rounds

Three `swarm-worker` helpers on the other model, each with its own question; none voted. I read Part 1's item 4 as a critic of its own,
and the two read rounds as round 1 on the branch and round 2 on what round 1 changed. If that reading is wrong, I used one read too many.
- The critic of Part 1's design: 81,170 tokens, 427 s. Round 1: 80,284 tokens, 316 s. Round 2: 68,122 tokens, 282 s.
- What is on the branch for the push gate is version 2 minus the part round 2 faulted, with its closing-bracket rule narrowed to pushes
  that were not seen before. That last step was read by no one; its rows and 11 mutants are the check on it.

## The leads file

It changed my plan in three places. Row 14 (redirections) was not in my read and is the most frequent real fault; it is the one I could
not land. Row 15 and row 2's `-r` became faults 2 and 3. Row 1's catch-all I dropped: `git stash push` would be refused.

## My corrections

- **I widened the push gate twice past what I could show safe.** I wrote rows for what each change gained and none for what it cost. On
  a fail-closed gate the first row is "what the installed gate reads, it reads the same". I wrote it after round 1, and round 2 showed it
  was still too narrow: a misread can be doing real work.
- **The real-lines count misled me once.** It compared target names and said the nested reading added three targets, "all true". One was
  `$tmp`, which the gate expands to the Temp folder and walks.
- Five of my own rows were wrong about the installed gate (they expected "allowed" where it already refuses). Found by running them on it.
- I re-ran the critic's set without reading that it runs lines in a real shell. It ran `mktemp -d` again. Both folders were empty and
  are removed, each checked empty first.
- A comment of mine claimed Bash's reading for every bad wildcard class. Round 2 showed three forms where Bash differs; the comment now
  says only what was shown. One absurd name (`[z-a]x[y`) is newly refused by fault 4's fix.

## Not checked

- No real delete, and no push outside a made-up repository. What the harness does when a hook passes its 10 s limit was not tested.
- Speed: no figure taken; the packet asks for none. `pwsh` is not installed: PowerShell rows are 5.1.

## Left on disk, nothing left running

- `C:/consonance-scratch/o-l401-deletegate`: the worktree, for the land.
- `C:/consonance-scratch/o-l401-deletegate-ev`: the corpus of real lines (his command history: it stays in scratch), gate copies under
  `trees/`, the helpers' folders, `out/`. Nothing under `~/.claude/shell/hooks` was written.

## GATES.md lines for Harmonia

- Section 5: "A push is read when `git` is the command word, also after a keyword, a bracket standing alone, or `timeout` / `env` / `nohup`
  (`timeout 60 git push`, `if ($?) { git push }`). Only the first ref is scanned, and `--all` / `--tags` scan HEAD. A redirection where the
  remote goes is taken for the remote and the whole history is scanned: write `git push origin 2>&1 | tail`. Not seen: `(git push)`, a
  push in a string given to another shell, a path to git."
- Section 6: "It reads a command as one flat line. A delete nested in a subshell, a block, `$( )` or a string given to `bash -c` /
  `pwsh -Command` is NOT seen; two attempts to read them refused harmless commands and were dropped. `Remove-Item -r` counts as recursive."

## MAP.md lines for Harmonia

- `consonance/tools/delete-gate.mutants.js`: six mutants of the delete gate's fixes; about 25 s, no lock.
- `consonance/tools/push-gate.mutants.js`: 11 mutants of where the push gate looks for the command word; run it under heavy-run.

## Outside my piece, and open

- OWED: nested deletes (two designs dropped). The push gate scans only a push's first ref. `remote.pushDefault` is ignored by `remoteOf`.
  The redirection misread (fault 7).
- The delete gate expands `$name` from the environment whatever the shell or the case, so `$tmp` can be read as the Temp folder.
- Both gates' watchdogs cannot fire during their synchronous work. No CHANGELOG file exists in the repository; I wrote none.

BASE: C:/consonance-scratch/o-l401-deletegate 6f6b5edc9232520d7138359f9ad65b266b77fdec
NEXT: Harmonia lands o-l401-deletegate when the lap's sinks are green; the chair rules on fault 7 and on whether nested deletes get a parser
