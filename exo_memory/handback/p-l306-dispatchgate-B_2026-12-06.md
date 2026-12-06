# L306 (B): the dispatch gate, the lap rule

Pane B wrote this on machine L, 2026-12-06.
- The order is L306 (B), TIER prove it (a gate), and it carries the same-lap addition of 10:33Z: C's §4 holes 1 and 2.
- BASE is 62072c003. Nothing is installed.
- **Branch:** `b-l306-dispatchgate`, head **81a5297a1**: one commit on 62072c003, touching only `consonance/hooks/dispatch-gate.js`, `dispatch-gate.test.js` and `consonance/src-tauri/src/MAP.md`.
- **Worktree:** `C:\consonance-scratch\b-l306\wt`.
- **Scratch:** `<scratch>` = `C:\consonance-scratch\b-l306\`. It holds `red.out`, `green3.out`, `seam.out`, `touched.out`, `mutants.js` and `mutants.out`.

stopped at: nothing. L303 was done and rung before this order arrived. When the same-lap addition arrived I was patching my own mutant harness in `<scratch>`: no git step and no AC run.

## 1. What the gate does now (`dispatch-gate.js`)

Only `chair_inject` is read; it is the verb that puts an order into a pane. `call_chair` goes to the chair, so it is not an order, and the lap rule does not read it.

| the order | what the gate does |
|---|---|
| names the open lap (`LAP: <id>` in its first 15 lines, read by C's `lapLine`) | passes; nothing extra is said |
| names another lap while one is open | **DENIED** with `permissionDecision: 'deny'`. The reason names the order's lap, the open lap, its chunk and when it opened, and what to do: send it as a piece of the open lap, or land or drop that lap first. A second lap at once is his to ask for. |
| has no LAP line | **warns** on `systemMessage` and is sent |
| is a STOP, HOLD or `[interrupt]` naming another lap | **warns** and is sent; never denied |
| arrives with no lap open | **warns**: "no lap is open"; nothing is denied |
| arrives when the reader is in the room but throws while reading | sent; the warning says its lap was not checked |
| arrives when the reader cannot be loaded | sent, with one line: `LAP gate off: cannot load lap-open.js (<path>)` |

- **Where in the code:**
  - `STOP_HEAD` :230
  - `isStopOrder` :234
  - `lapDecision` (the pure rule) :247
  - `lapCheck` :272
  - `LAP_FIELDS` :291
  - main's call :333
  - the deny row :336
  - the warning on a cited order :349, and after the question on an uncited one :360
- **Deny, not ask.** Bypass mode drops "ask", as the file's KNOWN LIMIT says and tier-gate does too.
- **The citation question is unchanged.** When the lap check denies, the order stops there. Otherwise the lap warning rides after the question, separated by a blank line, and never inside it.
- **The ledger row** in `<data>/dispatch-gate.jsonl` gains `lap` and `lap_rule` (`ok|warn|deny|unread|off`). A denied order is recorded with outcome `denied`.
  - `LAP_FIELDS` is set once in main and added by `record`, so the existing record lines that the contract mutants anchor on are byte-unchanged.
  - inferred: `dispatch-gate-report.js` counts only `allowed` and `asked` as gated, so denied rows enter no cited-rate.
- **What a stop is.** `isStopOrder` reads a stop the way the app's `interrupt_marker` reads one:
  - an optional lap id, an optional "same lap", then `STOP` or `HOLD`, whole and in capitals;
  - or `[interrupt]` anywhere in the text;
  - a LAP line or blank line placed above the STOP does not hide it.

**My choices, for the chair to overrule:**
- **A stop is never denied, whatever lap it names.** A gate that holds back a stop costs more than the second lap it would prevent.
  - The cost: a chair can get any order past the deny by starting it with STOP. That is visible in the text and in the row (`lap_rule: warn`).
- **No lap open warns rather than denies.** This matches A's packet rule, which refuses only "while one is open". Opening a lap is the ledger's and the packet gate's job.
  - The cost: with no lap open, orders naming laps only warn. The registered falsifier, two laps in orders inside one hour, could then fire without a refusal.
- **The warning goes on `systemMessage`,** the channel the gate's existing question uses.
  - checked: the deny reason goes on `permissionDecisionReason` (row "DENIED on the deny channel").
  - inferred, not checked: whether the chair's model sees `systemMessage`, or only the person does.

## 2. The two holes, closed (the same-lap addition)

1. **The load path.** `lapCheck` loads `path.join(repo, 'consonance', 'tools', 'lap-open.js')`, where `repo` is the gate's own `REPO` (`repoRoot()`). It does not load the reader from beside the hook.
   - If the reader is missing, throws while loading, or lacks `openLap`/`lapLine`, the rule is `off`. Every order is sent, and each carries exactly `LAP gate off: cannot load lap-open.js (<full path>)`. A cited order carries that line and nothing else.
   - Rows:
     - `a reader that cannot be loaded turns the rule off, and every order says so in one line` (:941), covering a missing file and a file that throws at load;
     - `the installed copy, alone in a folder, reads the reader from the repo it resolves` (:994).
2. **The checkout.** `openLap(repo)` is passed `REPO`, never the cwd.
   - Row `the rule reads the room the gate resolves, not the cwd it runs in` (:958): the hook is run with its cwd in a second fixture whose open lap differs. The room's lap passes, and the cwd's lap is denied.
   - The seam row (below) repeats this with C's real reader and two fixture LAP.md files.

## 3. Tests, red first

Command: `node --test consonance/hooks/dispatch-gate.test.js`, in the worktree.

- **checked: base,** before any change: 32 pass / 0 fail.
- **checked: red,** on stubs that answered wrong (`red.out`): 49 tests, 33 pass / 16 fail.
  - 15 of the 17 new rows were red. The two green ones (the pass row, and the `call_chair` row) pass against a stub that never denies.
  - The 16th red was the existing leak-proof test. It runs a copy of the whole suite, which included my red rows.
- **checked: green** after both holes (`green3.out`): 51 tests, **50 pass / 0 fail / 1 skipped**.
  - The skip is the seam row `with the room's own reader, on fixture ledgers, the three rows hold` (:971). It runs only when `consonance/tools/lap-open.js` is in the tree, so it runs once C's branch lands. Its skip reason is printed.
- **checked: the seam with C's real reader:** C's `lap-open.js` at 98e2aaae5 was copied into the worktree for one run and removed after (`git status` shows only my files). The lap rows gave **19 pass / 0 fail / 0 skipped**, the seam row included (`seam.out`).
  - That run read fixture LAP.md files written at C's own `LAP_PATH` export.
  - It confirmed that an id-only `LAP: L900` line names the open lap.
- **checked: the other test files that read the gate:** `ledger-union.test.js` and `dream-gate.test.js` gave 46 pass / 0 fail (`touched.out`).
- The two rows from the same-lap addition were not run red against the earlier code. Their red is the mutants below: M20, M22 and M23 for the off line; M24 and M25 for the cwd.
- **The 19 lap rows** (:783-:994): 7 `lap row:` rows on the pure rule, 1 `a stop order` row, and 11 `lap hook:` rows that run the hook as the harness does. The seam row is one of the 11, so 18 run without the reader in the tree, which matches the control count. The hook rows use a fixture repo whose reader is a stub reading a fixture open lap; the room's own ledger is never read.

**Amended by name, with the reason in a comment.** The rule changed: every chair order now carries one lap line. The sandbox repo has no reader, so there that line is "LAP gate off".
- `CONTRACT 1 — the question text is byte-identical across modes…` (:312). The question is held exactly as before, plus exactly that trailing line.
- `CONTRACT 6 — [interrupt] is exempt in BOTH modes, unchanged` (:418). An interrupt is still never questioned and never stopped. Its output is now exactly the lap line, where it used to be empty.
- In `MUTATION — the six contract clauses are load-bearing` (:670), two probes:
  - probe 2b (:706) reads for the question itself, where it used to accept any non-empty string;
  - probe 6 (:746) reads for `UNCITED DISPATCH`, where it used to treat any output as a question.
- checked: after the amendment, the contract mutants are **applied 7 / caught 7 / NOT APPLIED 0**, and the classifier mutants are applied 4 / caught 4 / NOT APPLIED 0.
  - Before the amendment, probe 2b let contract-2 survive. That is how the interaction was found.

## 4. Mutants

- `node mutants.js` (`<scratch>`) holds the heavy-run lock. It runs the lap rows on the unmutated file first, as a control: 18 pass / 0 fail.
- **checked: applied 25 / caught 25 / NOT APPLIED 0 / did not run 0.** `dispatch-gate.js` was restored byte-equal (`mutants.out`).
- The mutants:
  - M1 another lap only warned
  - M2 raw id compare
  - M3 case-sensitive ids
  - M4 a stop not exempt
  - M5 no open lap
  - M6 no LAP line denied
  - M7 `[interrupt]` not a stop
  - M8 a LAP line hides the STOP
  - M9 STOP not whole
  - M10 stop in any case
  - M11 `call_chair` read
  - M12 deny sent as ask
  - M13 a failing reader denies
  - M14 reader beside the hook
  - M15 and M16 the warning dropped (cited, uncited)
  - M17 deny recorded as asked
  - M18 no lap on the row
  - M19 the deny not naming the open lap
  - M20 an unloadable reader not off
  - M21 the warning before the question
  - M22 the gate silently absent
  - M23 the off line without its path
  - M24 the ledger read from the cwd
  - M25 the reader loaded from the cwd
- E: the list is yours to start from, in `<scratch>/mutants.js`. It mutates the file in place and restores it each time. A shape like `tier-gate.mutants.js` would copy instead.

## 5. Corrections

- **To my own commit body (81a5297a1):** it says "15 of 16 new rows red on stubs". There were 17 new rows and 15 were red, as in §3. The commit stands, and this is the correction.
- **My first mutant run reported "SURVIVED" for all 21.** The harness was at fault, not the gate: its failed-row regex did not allow for the colour codes before `(`. My inline patch to fix it then mangled its backslashes. I rewrote it whole, with a control run that must be clean before any mutant counts.
- **My first off row compared `undefined` with `false`** and went red on healthy code. It now uses `!!`.
- **The first draft listed `LAP: L900\nSTOP` as not a stop.** That contradicted a row that expected a STOP below a LAP line to count. I ruled that a LAP line above a STOP does not hide it, and the row now says so.

## 6. Limits and what is owed

- **Landing order matters.** P lands C first (C's NEXT). If this branch were live without `lap-open.js` in the room, every order would carry "LAP gate off", visible but noisy.
  - inferred: once landed, the hook loads and runs `lap-open.js` from the room's checkout, the same trust as any room code. Installing it is P's job: `install.ps1 -Only dispatch-gate.js`, then `-Check`.
- **`openLap` reads the room's working tree.** C's LIMITS apply: a lap opened and not yet pushed already counts, and origin/main is as of the last fetch.
- **The lap line is read from the order text only,** before the app adds its `[chair:MAIN] ` head. C's `lapLine` accepts an optional tag before the line, so it would not matter either way.
- **No plain run on a real order from tonight.** That is O's second read.
- **No lap id, date or room path** is in the code or the test titles. The fixtures use `L900`/`L901`. checked: a grep of the 359 added lines for the privacy list plus `exo_memory|lighthouse|2026` → 0 hits.
- **The code map:** `consonance/src-tauri/src/MAP.md` has a new `dispatch-gate.js` entry after tier-gate's, in the same commit. My map line is in `exo_memory/map/B.md`.
