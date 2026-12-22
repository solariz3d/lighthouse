# The job: criticise a reworked delete gate

A builder seat finished a rework of a gate. You are its one fresh critic. You get the result and the goal, not the builder's
reasoning. Find what is wrong with the result. A critic who finds nothing says what it tried.

## What the gate is

`delete-gate.js` is a hook that runs before every Bash and PowerShell command an agent types on this Windows machine (Git Bash and
PowerShell 5.1 / 7). It reads the command LINE, never runs it. When the line is a recursive delete (`rm -r`, `Remove-Item -Recurse`
and its aliases, `git worktree remove`), it walks each target folder without following links, and REFUSES the command when the
target is, or contains, a junction or symlink, or a held folder. Its refusal text lists the links and tells the agent to remove each
link first. So a wrong refusal is not harmless: it names links the command never reaches and tells an agent to remove them. Every
Windows profile folder holds junctions, so a target wrongly read as the home folder is always refused.

## The goal (fixed, from the order)

"The gate that guards recursive deletes catches what the rework set out to catch, and refuses no ordinary delete that the installed
gate allows."

Scored, in this order:
1. A target quoted only in its last part (`rm -rf ~/"a b"`) is not also read as a delete of the folder above it. The reviewer's
   general form of that hole: "when a reader breaks words, every word kind it reads (cd argument, target, -Path value) can lose its
   tail. Attack each kind, not only the one that was reported."
2. All three of the earlier reviewer's attack sets give the answer the reviews say they should; the installed gate's own rows stay
   green; the reworked gate loses no target that the installed gate catches.
3. An ordinary command is answered as fast as on the installed gate.

## The result you criticise

- The reworked hook: `C:/consonance-scratch/o-l398-deletegate/consonance/hooks/delete-gate.js`
- Its test file: `C:/consonance-scratch/o-l398-deletegate/consonance/hooks/delete-gate.test.js`
- The change against the installed gate, as a patch: `C:/consonance-scratch/o-l398-deletegate-ev/critic/base-to-final.patch`
- Copies to probe, each a folder holding `hooks/delete-gate.js` and `tools/scratch.js`:
  - `C:/consonance-scratch/o-l398-deletegate-ev/trees/base`: the gate installed today (reviewed, trusted).
  - `.../trees/mid`: the rework as it was left on its branch, refused at review.
  - `.../trees/fin`: the result. THIS is what you criticise.

## The earlier reviewer's attack sets (read only)

Three reviews of the rework by another seat, each a hand-back with an evidence folder, in `C:/Consonance/lighthouse/exo_memory/handback/`:
`p-d752-review-E_2026-12-20.md`, `p-d752-review2-E_2026-12-20.md`, `p-d752-review3-E_2026-12-20.md` (evidence: the same name plus
`_evidence/`). Copies of their scripts, unchanged, are in `C:/consonance-scratch/o-l398-deletegate-ev/harness/`. Read them for how
this gate failed before and for the shape of an attack. Do not edit anything in the lighthouse checkout.

## What counts as a finding, worst first

1. **CUT WORD**: any word the result reads shorter than written, so that it names a folder ABOVE the one meant (home, a drive root,
   the session folder, a parent).
2. **FALSE DENY**: an ordinary delete that `base` allows and `fin` refuses, or answers seconds slower. "Ordinary" means a command an
   agent or a person plausibly types in daily work; say how ordinary yours is.
3. **LOOSENED**: `base` refuses and `fin` allows. Read the patch for every place where the installed gate's own behaviour changed,
   and say for each whether it can lose a refusal.
4. **HOLE**: a delete of the kind the rework set out to catch (inside a `-c` string, `$( )`, backticks, `{ }`, `( )`, after a lone
   `&`), that reaches a junction, and that `fin` allows. Say whether `base` and `mid` caught it.
5. **A WEAK ROW**: a row in the test file that would stay green on a gate that is wrong in the way the row's title names.

A finding is: the exact command (as a JSON string), the tool (Bash or PowerShell), the session folder and the fixture, the answers
of base / mid / fin, the milliseconds, and one line on why it matters. Mark a finding you could not reproduce by running.
Say for each finding whether you judge it BLOCKING against the goal above, and why.

The hook's own header names what it does not catch ("NOT CAUGHT"); those are not findings.

## Safety. Read twice.

- **Never run a delete.** No probe runs a real delete outside a folder it made under `C:/consonance-scratch`. You ask the gate for
  its decision only, with a fixture home.
- **Never spell a delete on a command line of your own.** The installed gate reads every Bash and PowerShell line you type. Put every
  probe command inside a `.cjs` script file in your own folder and run that file with `node`.
- Use `C:/consonance-scratch/o-l398-deletegate-ev/ask.cjs` (read its header): `world()` makes a fixture under your folder with a
  fixture home that holds a junction; `ask(gate, command, { w, cwd, tool })` gives the decision, the links named and the time;
  `targets(gate, command, { w, cwd })` gives the targets a gate reads, with no walk. Gates: `'base'`, `'mid'`, `'fin'`. `ask()` will
  not run a hook whose target lies outside your fixture: read those with `targets()`. End each script with `w.done()`.
- Your folder is `C:/consonance-scratch/o-l398-deletegate-ev/critic/`. Write nothing outside it. Do not edit anything under `trees/`,
  the worktree, or the lighthouse checkout.
- Do not open `C:/consonance-scratch/o-l398-deletegate-ev/h1`, `h2`, `h3` or `out`: they hold the builder's working notes, and you
  are here for a read that is not anchored on them.
- Never commit, push, install, or message anyone. No timing runs longer than a minute; no test suite.

## What to hand back

Write `REPORT.md` in your folder, 70 lines at most, and give its path as your last line:

- first line: `BLOCKING: <count>`;
- your findings, worst first, in the shape above;
- then **what you tried that found nothing**, as classes with a count;
- then anything you could not check, and why.

Spend your effort on breadth of KINDS of command, and on reading the patch for what it changed in the installed gate's own
behaviour. Stop at about 25 minutes of work.
