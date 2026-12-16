# p-l361-pulse — C — 2026-12-12

Order: [chair:MAIN] L361 same lap, one installer fix in lighthouse (librarian 20:57Z): make install.ps1's register name the pulse hook per machine, so `-Check` is clean on D and L and neither machine gets a second pulse. Tier: prove it. Red first.

stopped at: nothing. The L361 switch rows were already handed back (fbfbc9088); this order added new work in the same lap.

## 1. What changed

Branch `c-l361-pulse`, commit `e781a2562` (from 91ad535c5), pushed. Read back: `git ls-remote origin refs/heads/c-l361-pulse` → e781a2562…

- `dev/shell/install.ps1`
  - `$register` rows may carry `On` / `NotOn` (machine tags). The field is documented with the register's other fields.
  - The Python pulse is `NotOn = @('D')`. A new row registers the Node pulse, `hooks\userprompt-submit.js`, Runner node, `On = @('D')`. Each row names the other in `Conflicts`.
  - The filter runs once, right after `$hereTag` is read (CONSONANCE_MACHINE, then `~/.consonance.json` machine_tag, then the computer name; this is the rule HoldOn already uses). It keeps the full list as `$registerAll` and leaves `$register` holding this machine's rows. Registration, `-Only` and `-Check` therefore all see the same set.
  - When `-Only` names a row that belongs to another machine, it now says so instead of passing silently. (On D, `-Only userprompt_pulse.py` syncs the file and prints that it is not registered here.)
  - Doc lines: the `-Only` usage example at :15, the userprompt-submit.js manifest `Wiring` note (now citing its own row at :303) and a "PER MACHINE SINCE L361" paragraph in the closing pulse block.
- `dev/shell/install-pulse-machine.test.js` (new, 5 rows). Every row runs the installer with USERPROFILE and HOME set to a scratch folder, the machine pinned, and Python taken from a fixture folder.

## 2. Red first, then green

checked: `node --test dev/shell/install-pulse-machine.test.js` on the base installer (91ad535c5) → pass 2 / fail 3.
- row 1 red: D wired the `.py`.
- row 4 red: with D's real wiring seeded (the Node pulse live), `-Check` reported `UserPromptSubmit …\hooks\userprompt-submit.js   installed and running; no $register entry`. This is the launch warning.
- row 5 red: on D with the `.py` already live, nothing refused the Node pulse.
- rows 2 and 3 were green: they are the controls for L and an unnamed machine, which keep the old behaviour.

checked: the same file after the fix → pass 5 / fail 0.

Correction to myself: my first row 4 ran D's install under the base register and then `-Check`ed it. It passed on the base, because the base register wires the `.py` on D, so it never reproduced D's state. I rewrote it to seed the Node pulse as D's settings.json has it, and that version is red on the base.

## 3. The order's tests

checked: one run under the heavy-run lock (`heavy-run.js --run`, five files) → exit 0.
- install-failclosed: 8 of 8, node:test
- install-manifest: 5 of 5, node:test; E3 still passes with the Wiring cite moved
- install-only: "49 passed, 0 failed", its own harness
- dream-gate: "dream-gate: 93 passed, 0 failed", its own harness
- install-pulse-machine: 5 of 5

After the last doc edit, I re-ran the pulse file (5/5) and install-manifest (5/5), and PowerShell's parser on install.ps1 gave 0 errors.

No mutation run: an installer is not a gate under COMMITTEE's rule. The red-first run on the base already shows the rows catch the old register.

## 4. His live -Check on D (read only)

`-Check` exits at install.ps1 :983, and every write before :795 is behind `if ($Check)` or `elseif ($Check)`. I also measured it:

checked: sha256 of `~/.claude/settings.json` and of the `~/.claude/shell` listing (paths plus mtimes), before and after → 0c791ce4f816 / d3f414e8907c both times. Nothing was written.
checked: the fixed installer's `-Check` on D → exit 0, `0 DECLARED, NOT REGISTERED`, `0 REGISTERED, NOT DECLARED`.
checked: the base installer's (91ad535c5) `-Check` on D, from a detached worktree that was removed afterwards → exit 1, `1 DECLARED, NOT REGISTERED`, `1 REGISTERED, NOT DECLARED`. The second one is `userprompt-submit.js … no $register entry`.

inferred: L's `-Check` is unchanged. The rows L sees are the same as before (the `.py` with its Conflicts guard). Row 2, row 4's L half and install-only's 49 pinned this with CONSONANCE_MACHINE set to L or TEST-NEUTRAL. L itself was not run.

## 5. Second pulse: why neither machine can get one

- On each machine `$register` holds one pulse row, so a bare run adds at most one pulse.
- If the other pulse is already live, that row's `Conflicts` refuses the add (row 5: on D with the `.py` live, the result is `REFUSED UserPromptSubmit userprompt-submit.js`, and the `.py` stays the only pulse).
- `-Check` names the stray in that case: the live `.py` on D shows as "no $register entry".
- The script still never unregisters anything.

## 6. Left as it was

- I did not touch ~/.claude. I did not run the installer against it apart from the read-only `-Check`.
- No CHANGELOG: the lighthouse keeps its record in hand-backs and the journal.
- No code map covers dev/shell (`git ls-files | grep MAP.md` → consonance/src-tauri/src/MAP.md only).
