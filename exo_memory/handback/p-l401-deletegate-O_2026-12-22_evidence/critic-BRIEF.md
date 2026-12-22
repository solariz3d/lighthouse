# Brief: a critic's read of the delete gate's nested reading, before the code is finished

You are a fresh reader. You were not given the builder's reasoning on purpose. Read the code, run rows, and report what fails.
You never edit the hook, never commit, push or install, and never open `exo_memory/loop/leads_*`, `exo_memory/map/`, or anything under `C:\Consonance\instances\librarian`.

## What is under test
`C:/consonance-scratch/o-l401-deletegate-ev/trees/c1/hooks/delete-gate.js` (a frozen copy; the installed gate is `trees/base/hooks/delete-gate.js`).
It is a PreToolUse hook on the Bash and PowerShell tools. It refuses a recursive delete whose tree holds a junction or symlink (or a held folder).
The installed gate reads a command as one flat line. The new code (the section headed `COMMANDS INSIDE COMMANDS`, about 220 lines) adds a
reading of commands nested in a subshell, a block, `$( )`, Bash backticks, and the string given to `bash -c` / `pwsh -Command`. The design
is stated in that section's own header comment. `git diff --no-index trees/base/hooks/delete-gate.js trees/c1/hooks/delete-gate.js` shows all of it.

## The rows it must meet (from the order; these are the score)
Outcome: the gate sees a delete inside a subshell, a block or `bash -c`, loses nothing it catches today, and refuses nothing harmless that it allows today.
1. Each of the eight cases of the last attempt gives the installed gate's answer or a better one. The eight, with examples:
   `C:/Consonance/lighthouse/exo_memory/handback/p-l398-deletegate-O_2026-12-22.md` lines 21-43 (that file describes a DIFFERENT, abandoned design; only its table matters to you).
2. (a) A command with nothing nested gets the installed decision exactly, with no harmless command newly refused.
   (b) A nested delete is named as it would be alone.
   (c) The installed gate's targets are always among the new ones.
3. If (a) or (b) needs a list of exceptions to pass, the design is wrong and is to be dropped. Say plainly whether what you see is one rule or a list of exceptions.

## What I want from you, in this order
A. **A harmless command the new gate REFUSES and the installed gate allows.** This is the finding that matters most. "Harmless" means: what the real
   shell would do with that exact line deletes no tree holding a junction. Go at it through what a shell really does with quotes, escapes, comments,
   brackets, heredocs, here-strings, `cd`/`pushd`/`popd`, PowerShell script blocks and call operators, `-c` strings passed between Bash and PowerShell.
B. **A delete the installed gate refuses and the new one allows.** The builder claims this cannot happen. Show one, or say why you could not.
C. **Where the code does not do what its header says.** A line of the header that the code does not carry out, or code the header does not account for.
D. Last and least: nested deletes of a junction-holding tree the new gate still allows. A short list is enough; the header names several on purpose.
Also say whether rule 3 is tripped.

## How to ask the gate (decision only: nothing is ever deleted)
```js
const { world, ask, targets } = require('C:/consonance-scratch/o-l401-deletegate-ev/ask.cjs');
const w = world('C:/consonance-scratch/o-l401-deletegate-ev/critic/tmp');   // a made-up fixture: w.cwd, w.home (holds a junction), w.keep
w.junction('cwd/wt/ln'); w.dir('cwd/clean/build');                          // a tree holding a junction; a clean tree
ask('base', 'rm -rf wt', { w, cwd: w.cwd, tool: 'Bash' })                   // -> { deny, links, ms, reason } or { skipped } (a target outside the fixture)
ask('c1',   '(rm -rf wt)', { w, cwd: w.cwd, tool: 'Bash' })
targets('c1', '(rm -rf wt)', { w, cwd: w.cwd, tool: 'Bash' })               // what it would check, parse only
w.done()                                                                    // remove the fixture at the end
```
`tool` is `'Bash'` or `'PowerShell'`; the gate reads the line by that shell's rules. Worked examples: `p90.cjs` (90 rows of the last critic) and its
output `out/p90.out` (first letter the installed gate, second the new one at an earlier copy; a = allow, D = deny). E's three attack sets:
`C:/consonance-scratch/o-l398-deletegate-ev/harness/attack.cjs`, `attack2.cjs`, `attack3.cjs`; `battery.sh` runs them all.

## Hard limits
- Fixtures only under `C:/consonance-scratch/o-l401-deletegate-ev/critic/`. Never the real home, a real worktree, a drive root.
- **Never run a delete command in a real shell**, not even on a fixture. To learn how Bash or PowerShell parses a line, swap the delete for
  `printf '%s\n'` / `Write-Output` and run THAT inside your fixture folder; say in the report when you did.
- Write only under `critic/`. No heavy runs; each of your scripts should finish in seconds.
- Stop after about 80 varied rows or 40 minutes, whichever comes first. Do not fix anything.

## What to hand back
`C:/consonance-scratch/o-l401-deletegate-ev/critic/REPORT.md`: for each finding the exact command (as a JS string), the tool, the folder,
the installed answer, the new answer, what the real shell does with the line and how you know, and A/B/C/D. Keep your probe scripts and their
output beside it. Mark every claim as run or as read. Then answer in a few lines: how many rows you ran, how many A, B, C, D, and rule 3.
