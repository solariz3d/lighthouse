# p-l306-packetgate-A — the packet gate (L306, pane A, on L, Opus 5.5, 2026-12-06)

LAP: L306 — the LAP gate
Order: chair 10:24:55Z ("A — the packet gate", packet `exo_memory/loop/packet_room_lap_gate_2026-12-06.md`), plus the chair's addition at
10:33:16Z (the librarian's ruling on C's §4 items 1-2, `exo_memory/handback/p-l306-reader-C_2026-12-06.md`).
TIER: prove it (gate). BASE: `C:\Consonance\lighthouse` 62072c003. Branch `a-l306-packetgate`, head: see §9.

## 1. Extended, not a sibling: `consonance/hooks/tier-gate.js`

The packet allowed either; I extended tier-gate.js. Why: the LAP rule judges the same object at the same moments (a Write, Edit or MultiEdit of
`exo_memory/loop/packet_*.md`, and a git commit that carries one), so a sibling would have duplicated `isPacket`, `applyEdits`,
`packetsInCommit` and the ledger, and needed its own registration and install row. The rule is its own pure function, `decideLap`, beside
`decide`; the hook runs both per packet and joins the refusals. Ledger rows of the lap rule carry `rule: "lap"` (with `lap` and `open` ids), so
tier rows are unchanged. No change to `install.ps1`: tier-gate.js is already registered; P's `install.ps1 -Only tier-gate.js` carries it.

## 2. The rule as built (`decideLap`, tier-gate.js), and the readings I made

- A packet dated 2026-12-06 or later by its file name needs a `LAP:` line in its first 15 lines, read by C's `lapLine`. The refusal gives the form
  and names the open lap.
- While a lap is open (C's `openLap(repoRoot)`), a packet for any other lap id is refused, the reason naming both ids and the open lap's chunk.
- A packet whose lap id is the open lap's is a mini-lap packet and passes. With no lap open, any lap id passes.
- The one way past: `PARALLEL: "<his words>" (<YYYY-MM-DD>, <path>)`, straight or curly quotes. Refused when the words are not quoted, the
  quotes are empty, or the date or the path is missing, with the form in the reason.
- Readings that were mine, each a row or a line you can disagree with:
  - **Undated packets are held**, as tier-gate holds them (`dateOf` null ⇒ due). checked: `ls exo_memory/loop/packet_*.md | grep -v -E
    '[0-9]{4}-[0-9]{2}-[0-9]{2}' | wc -l` → 0, so this changes nothing today.
  - **An edit or commit that keeps the lap id the packet already had is not judged again** (prior = the file on disk for Write/Edit, `HEAD:<p>`
    for a commit). Without it, the librarian amending L306's packet after L306 lands and L307 opens would be refused. A changed id, or a new
    file, is judged. Row 41 and row 44.
  - **The PARALLEL line may sit anywhere in the packet**, not only the first 15 lines; the packet did not place it.
  - **Lap ids compare case-insensitively.**
  - **PARALLEL is checked for form only.** The gate does not open the path to check his words are there. That is the same strength as
    tier-gate's `TOUCHES:` override; checking the words against the record would be stronger, and the record is often uncommitted.

## 3. The rows, red first

The packet's packet-gate rows, and the rows I added, by name (`consonance/hooks/tier-gate.test.js`, TAP numbers):

| packet row | test |
|---|---|
| a packet for a second lap while L306 is open is refused, the open lap named | 35 (pure), 42 (hook, Write), 44 (hook, commit) |
| a mini-lap packet for L306 passes | 36, 42 |
| PARALLEL with his quoted words passes; without quotes refused | 37 |
| with L306 landed on origin/main, a packet for L307 passes | 38 (pure), 43 (hook, a real git repo with `refs/remotes/origin/main`; and refused while the landed sha is not on origin/main) |
| (mine) a 12-06+ packet with no LAP line in its first 15 lines is refused | 39 |
| (mine) a packet dated before 12-06 is not held | 40 |
| (mine) an edit keeping its lap id passes after its lap closed | 41, 44 |
| (addition 1) cannot load lap-open.js: fail open with one visible line | 45 |
| (addition 1) the hook as installed, with no tools folder beside it | 46 |
| (addition 2) a pane worktree whose LAP.md differs reads the room's | 47 |

Red first:
- checked: `C:\consonance-scratch\a-l306-red.tap` → tests 45, pass 34, fail 11: rows 35-45 of the first cut red before `decideLap`
  existed. Honestly: rows 36, 38 and 40 (allow-only) were red there only because the function was missing; what keeps them meaningful is the
  deny rows beside them and E's mutants.
- One red after the first implementation: row 42 wanted the refused lap id in the ledger row and the deny row had `lap: null`. I fixed the
  implementation (a refusal now carries the lap id; the falsifier counts lap ids), not the row.
- Addition rows: checked: `C:\consonance-scratch\a-l306-red2-firstcut.tap` (my first cut's loader rebuilt in a temp copy by
  `C:\consonance-scratch\a-l306-firstcut.js`) → 47 tests, 45 pass, **45 and 47 fail**. Row 46 passed against my first cut, because the first
  cut already loaded lap-open.js from the room by path and never from `../tools`. So row 46 was shown red another way. checked:
  `C:\consonance-scratch\a-l306-red2-toolsload.tap` (`a-l306-toolsload.js`: the hook made to load `../tools/lap-open.js`, run from an
  installed-style folder) → 1 test, **fail 1**.

Green:
- checked: `C:\consonance-scratch\a-l306-green-stub.tap` → tests 47, pass 47, fail 0 (the stub reader; this branch has no lap-open.js).
- checked: `C:\consonance-scratch\a-l306-green-real.tap` → tests 47, pass 47, fail 0, with **C's lap-open.js at c-l306-reader 98e2aaae5**
  (sha256 6fd5eebb761fb7fa…) copied into the worktree for the run and removed after; it is not on this branch.
  The test file uses `consonance/tools/lap-open.js` when the tree has it and the stub otherwise, so after P's merge the rows run against C's.
- Neighbours that read tier-gate.js: checked: `C:\consonance-scratch\a-l306-neighbours.tap` (dream-gate.test.js, install-manifest.test.js)
  → tests 6, pass 6, fail 0.

## 4. The addition (10:33Z): C's §4 items 1-2

1. **The load path.** lap-open.js is loaded by path from `repoRoot()`, written as dispatch-gate.js:56-66 has it (env `FERRY_REPO`, else
   `~/.consonance.json` room_path two directories up, else null). It is never loaded from beside the hook. When it cannot load, the hook allows
   (fail open), writes an `allow-error` row with `rule: "lap"`, and prints one visible line as a `systemMessage`:
   `LAP gate off: cannot load lap-open.js (<path>)`. With no room resolved, the path slot says `no room: set FERRY_REPO, or room_path in
   ~/.consonance.json`. If openLap itself throws, the line is `LAP gate off: lap-open.js could not read the open lap (<path>)`. When a tier
   refusal and the off line coincide, both are in the one output. Rows 45, 46.
2. **The checkout.** `openLap` is passed `repoRoot()`, never the pane's cwd. My first cut fell back to the packet's own git toplevel when
   room_path was absent, so it ignored FERRY_REPO and could read a worktree's LAP.md. That fallback is gone. Row 47: a pane worktree whose
   LAP.md says L306 dropped and L307 open; the room says L306 open; a Write of an L307 packet (payload cwd the pane), a commit from the pane, and
   the same by FERRY_REPO alone are all refused, naming L306.

## 5. Mutants

The order said E mutates my rules after I ring; tier-gate.mutants.js names tier-gate.js, so the prove-it tier runs it whole here as a check that
my change broke none of its anchors. See §9 for its result.

The second run found one I had broken: **applied 62 / caught 62 / NOT APPLIED 1**. Mutant 33, "a deny is not written", NOT APPLIED (anchor found
0 times), because I had changed the hook's `if (denials.length) return emitDeny(denials.join('\n\n'));` line to pass the off note. I put that
line back exactly and carried the note in a module value (`OFF_NOTE`) instead; the harness itself is unchanged. checked: the anchor counted in
`git show 62072c003:consonance/hooks/tier-gate.js` → 1, and in the branch → 1. The rows stayed 47/47 (stub and C's reader) after the fix.

My first run of it was stopped part-way (TaskStop) when the 10:33Z addition
arrived, because the harness copies tier-gate.js per mutant and I was about to edit it. Its lock was left behind (pid dead, token mine); I removed
it by token. Its partial output was overwritten by the rerun.

## 6. Tonight's real packets, plain (O's second read will vary this)

checked: `C:\consonance-scratch\a-l306-realpackets.txt` (`a-l306-real.js`, C's reader over the real room, read only) →
- open lap in the room: L306.
- `packet_room_lap_gate_2026-12-06.md`: tier allow; lap allow (L306).
- `packet_room_handoff_check_2026-12-06.md`: tier allow; **lap deny**, no LAP line. It is dated 12-06 by its name, so the gate holds it.
  inferred: it is committed and unchanged, so no commit is refused for it until someone edits it; the first Edit or commit that changes it is
  refused until it carries a LAP line. That is the packet's letter; if the room wants pre-gate 12-06 packets grandfathered, that is a ruling.

## 7. Open, for E, O and P

- **Install order.** The installed hook loads lap-open.js from the room checkout. Until C's branch is on main in `C:\Consonance\lighthouse`,
  an installed new tier-gate.js prints `LAP gate off: cannot load lap-open.js (…)` on every 12-06+ packet write. So land C before installing,
  as C's NEXT already says.
- **Cost grows with the ledger.** inferred: openLap spawns one `git merge-base` per landed row (C's `isOpen`), once per hook run on a 12-06+
  packet. Fine at one row; worth a look at fifty.
- **Not gated here:** a packet written by a shell command (only Write/Edit and the commit are judged; the commit catches it); LAP.md itself
  (who opens a row is not this gate's).
- **PARALLEL is form-only** (§2).

## 8. Corrections

- My first cut's loader had hole 2 (a cwd fallback) and no visible off line. Both closed in §4; the first-cut run is the red evidence for them.
- Row 42 red after the first implementation: the implementation was wrong (a deny row without its lap id), fixed there.
- I broke mutant 33's anchor when wiring the off note (§5); the harness's NOT APPLIED caught it, and the line is restored.
- Heredoc backslash loss hit an edit script once: `\n\n` arrived as newlines, the anchor matched 0 times, nothing was written (the script
  throws before writing); the replacement was redone with Edit.

## 9. Branch, results

- Branch `a-l306-packetgate`, head **716b9e4ec** (`716b9e4ec1d570f3ff14950cc2072408362b58f3`), one commit on 62072c003; not pushed.
  Files: `consonance/hooks/tier-gate.js`, `consonance/hooks/tier-gate.test.js`, `consonance/src-tauri/src/MAP.md` (the tier-gate line). No
  file created, so no map-gate case. The worktree `C:\Consonance\lh-wt-a-l306` is removed; the branch remains.
- Rows: 47/47 with the stub reader, 47/47 with C's reader at 98e2aaae5 (`a-l306-green-stub.tap`, `a-l306-green-real.tap`).
- Neighbours: dream-gate.test.js and install-manifest.test.js, 6/6 (`a-l306-neighbours.tap`).
- Mutants: checked: `C:\consonance-scratch\a-l306-mutants.txt` → **applied 63 / caught 63 / NOT APPLIED 0 (0 survived)**, exit 0. No
  heavy-run lock left after it.
- Scan (`C:\consonance-scratch\a-run3\scan.js`, sha256 0a8c8e5f0c09b77e…): 0 name hits, 0 key shapes on all three files and this hand-back.

## 10. For P's landing

Merge C (c-l306-reader) before this branch. This branch does not need C's file to merge, but tier-gate.test.js uses it when it is present. Then
`install.ps1 -Only tier-gate.js` on L. inferred: no conflict with B's dispatch-gate.js; this branch does not touch it. A conflict in MAP.md is
possible if B or C also edited its hooks lines; not checked.

## 11. The fix round (chair 10:58:24Z; the librarian's 05:0x rulings on O's read §3: F3, F6, F7, openSet)

BASE: `C:\Consonance\lighthouse` bd9a797da, merged into the branch (merge c5ec1cf47; `git diff --stat 62072c003 bd9a797da -- consonance/ dev/`
→ empty, so no code moved under me). `decideLap` keeps its name; its option `open` (one lap) is now `set` (openSet's rows).

**What changed (tier-gate.js):**
- **F3.** A lap id not in the open set is refused, also when the set is empty. The reason says "open its row in LAP.md first", names
  what is open here, and gives the PARALLEL form. A PARALLEL line no longer admits a lap on its own.
- **openSet (F2).** The hook asks C's `openSet(repoDir, machine)`. The machine is `CONSONANCE_MACHINE`, else `machine_tag`, else
  none (room-wide). It was handoff-check.js's rule with the host name last until the 11:08Z addition; see §11a. A lap-open.js with no `openSet` turns the gate off with the visible line, like one that cannot load.
  The ledger's `open` is the set's ids joined, and rows gain `machine`.
- **F6.** PARALLEL's words may sit in any quote pair (`"…"`, `“…”`, `'…'`, `‘…’`, `«…»`) whose closing mark comes right before
  ` (<date>, <path>)`. Greedy, so his 02:52 words holding `"lap"` pass in straight outer quotes. A mismatched pair (`"…”`) is refused, as is a
  quote that closes earlier ("…" and more (…)).
- **F7.** A PARALLEL line inside a ``` or ~~~ fenced block is not read.
- **My reading, for the librarian to rule:** after F3, the PARALLEL line's job is the one LAP.md gives it: a `parallel` row is "written only
  with his words on the packet's PARALLEL: line". So a packet whose row is `parallel` passes only with a well-formed PARALLEL line, and a packet
  for an `open` row needs none. Without this, F6 and F7 would fix a line the gate no longer read.

**Rows, red first, one per change** (`tier-gate.test.js`, 52 tests):
- New:
  - 42 F3;
  - 43 F2/openSet, pure;
  - 44 F6;
  - 45 F7;
  - 52 openSet through the hook: L306 on L and D697 on D, `machine_tag` L or D, plus a reader without openSet showing the off line.
- Amended by name, with a comment in the file, because the rule changed:
  - 37: PARALLEL now gates a `parallel` row; it no longer lets a second lap through alone;
  - 38 and 47: landed with no next row is now refused, and passes once the next row is open;
  - the fixtures gain the machine column, and the stub exports openSet.
- Red: checked: `C:\consonance-scratch\a-l306-fix-red.tap` (the new rows against 716b9e4ec's rule) → tests 52, pass 39, **fail 13**.
  That includes 42 F3, 44 F6, 45 F7 and 52 openSet.
- Honestly, the F2 row 43 passed there, and only by accident: the old rule ignored the `set` option and allowed everything with no lap open.
  Its real red is O's N5, run directly. checked: `C:\consonance-scratch\a-l306-f2red.txt` (`a-l306-f2red.js`) →
  - "716b9e4ec, two rows open, openLap gives the newer (L308): L306 mini lap -> deny";
  - "716b9e4ec, no row open: L309 -> allow (F3 hole)";
  - the branch: allow and deny for the same two cases.
- Green:
  - checked: `C:\consonance-scratch\a-l306-fix-green-stub.tap` → 52/52 (the stub).
  - checked: `C:\consonance-scratch\a-l306-fix-green-real.tap` → 52/52 with **C's uncommitted lap-open.js** from `wt-c-l306` (sha256
    5ab6eb739939d7e6…, copied in for the run and removed). Its `openSet` returns `[{ id, machine, chunk, opened, status }]`, the newest
    open row plus every parallel row, which is the contract the stub keeps.
- Neighbours: checked: `C:\consonance-scratch\a-l306-fix-neighbours.tap` → 6/6.
- Mutants (tier-gate.mutants.js, whole): see §12.

**Correction, same round:** I had noted that C's working copy of `lapLine` read 16 lines (`slice(0, 16)`). C's committed version reads 15.
checked: `git show 101911832:consonance/tools/lap-open.js` line 106 → `slice(0, 15)`. I had read a file still being edited, so the note is
withdrawn.

## 11a. The addition (chair 11:08:28Z; C's §5 hole 1, ruled): the machine, never the host name

- `machineTag()` in tier-gate.js returns `CONSONANCE_MACHINE`, else `~/.consonance.json` `machine_tag`, else **undefined**. openSet then gets
  no machine and reads every row: room-wide, failing closed. The host-name fallback is gone. A host name matches no L or D row, so every lap
  would have read closed and the gate failed open.
- Ledger rows carry `machine: null` when none is set.
- Row 53: with neither set, a packet for L306 (on L) passes, read room-wide, and one for L307 (no row) is still refused. With
  `CONSONANCE_MACHINE=D` over `machine_tag` L, D697 passes and L306 is refused.
- The stub's openSet now keeps C's committed contract: this machine's rows (no machine means every row), the newest open row plus every
  parallel row.
- Red: checked: `C:\consonance-scratch\a-l306-fix2-red-hostname.tap` (`a-l306-hostname.js`: the branch with `return os.hostname()` put back,
  in a temp copy) → row 53 **fail 1**.
- Green:
  - checked: `C:\consonance-scratch\a-l306-fix2-green-stub.tap` → 53/53.
  - checked: `C:\consonance-scratch\a-l306-fix2-green-real.tap` → 53/53 with **C's committed lap-open.js at c-l306-reader 101911832**
    (sha256 9524a77e1cb56c54…, copied in for the run and removed).
- Neighbours: checked: `C:\consonance-scratch\a-l306-fix2-neighbours.tap` → 6/6.
- inferred: on D, `machine_tag` is `"D"` (C §5 says the same, also inferred). If D has none set, the gate reads room-wide there, so an L lap
  open on L would admit L packets written on D. That fails closed for D's own laps, and the ruling accepts it.

## 12. Fix round: branch and results

- Branch `a-l306-packetgate`, head **2f6309322** (`2f6309322ca73b4adaf0540aecddfec9628148c7`) over the merge c5ec1cf47 (bd9a797da) over
  716b9e4ec; not pushed. Files: tier-gate.js, tier-gate.test.js, MAP.md (the tier-gate line). No file created. The worktree is removed.
- Rows: 53/53 with the stub, and 53/53 with C's 101911832 (§11a).
- Mutants: checked: `C:\consonance-scratch\a-l306-fix-mutants.txt` → **applied 63 / caught 63 / NOT APPLIED 0 (0 survived)**, exit 0.
  Mutant 33's anchor still counts 1. The run in flight when the 11:08Z addition arrived was stopped (TaskStop) and its dead lock removed (my
  seat and cmd, pid not alive). The lock present after the final run is B's, live, and I left it.
- Scan: 0 name hits, 0 key shapes on the three files.
- For P: merge C (101911832 or later) before this branch. With C's file present, tier-gate.test.js runs against it. E's mutants re-run on this
  branch; `decideLap` keeps its name, and its option is now `set`.

## 13. B's edges (chair 11:55:05Z; B's read of the fix round, `exo_memory/handback/p-l306-readA-B_2026-12-06.md` §3)

B found none of my ruled claims had fallen; these are the five edges ordered, each red first. B2 (O's F9, PowerShell `Set-Location` not
followed by `packetsInCommit`) is pre-existing and goes to L307, so it is untouched here. `decideLap` keeps its name; it gains an option,
`machine`.

**What changed (tier-gate.js):**
- **B1.** The date exempts a packet only when the file already exists: prior on disk for a Write or Edit, prior at HEAD for a commit. A new
  packet is lap-judged whatever date its name carries. This also covers B's n16, where the first date in the name was taken. The check sits in
  `decideLap` (`!lapDue(name) && prior != null`) and in the hook, which skips the lap rule on the same condition.
- **B3.** When no machine is set, every lap refusal's "what is open here" ends with "(no machine set: CONSONANCE_MACHINE or machine_tag; read
  room-wide)". The hook passes `machine: null` then; a pure call that omits `machine` says nothing.
- **B4.** `PARALLEL_START` no longer takes a `>` before the word, so a `>`-quoted PARALLEL line is not read. That is F4's rule for LAP lines.
  A `-` or `*` bullet still counts.
- **B5.** `**PARALLEL:**`, with the colon inside the bold, is read, as are `**PARALLEL**:` and `PARALLEL:`. `**PARALLEL**` with no colon is
  not.
- **B6.** Fences pair by kind and length: a line closes the open fence only when it is the same mark (``` or ~~~) and at least as long.
  - The order said "by kind". I added "at least as long" because, without it, B's f9 (a ```` fence holding a ``` pair, which B found gave
    CommonMark's answer by accident) would have turned wrong.

**Rows, red first, one per change** (`tier-gate.test.js`, 58 tests):
- New rows:
  - 54 B1, pure and through the hook: a new 12-05 packet for L999 is refused; an existing old packet with no LAP line can be edited; one at
    HEAD can be committed.
  - 55 B3, pure and through the hook.
  - 56 B4.
  - 57 B5.
  - 58 B6: ``` then ~~~; ~~~ then ```; ```` holding ```; and a fence closed by its own kind is read.
- Red: checked: `C:\consonance-scratch\a-l306-b-red.tap` → tests 58, pass 53, **fail 5**: rows 54-58, against 2f6309322's rule.
- Amended by name, each with an AMENDED comment, because B1 changed the rule for their inputs:
  - **row 40**, now "an existing packet dated before 2026-12-06 by its file name is not held to it" (it passes a prior);
  - **the tier rows' hook helper** `runHook`, and two tier rows (29 "the hook denies a Write of a packet without TIER…", 33 "the hook denies a
    git commit that carries a packet without TIER…").
  - Why rows 29 and 33: their fixture packets are new files named 2026-12-02. Under B1 they meet the lap rule, so after B1 the hook read the
    real room's LAP.md for them, and the two went red (seen in the first green attempt). A test must never read the real room.
  - So `runHook` now runs the hook in a fixture room with one open lap (L900, machine L). The two rows' good packets carry its LAP line
    (`lapped`), and row 29 counts only the tier rule's ledger rows. The tier rule those rows test is unchanged.
- Green:
  - checked: `C:\consonance-scratch\a-l306-b-green-stub.tap` → 58/58 (the stub).
  - checked: `C:\consonance-scratch\a-l306-b-green-real.tap` → 58/58 with C's reader at c-l306-reader 101911832 (sha256 9524a77e1cb56c54…,
    copied in and removed).
- Neighbours: checked: `C:\consonance-scratch\a-l306-b-neighbours.tap` → 6/6. Mutant 33's anchor still counts 1.
- Mutants: §14.

**Correction (B's, accepted): my §11a wording about "room-wide".**
- I wrote that with no machine set "openSet gets no machine and reads every row: room-wide", and that a packet for L306 passes, read
  room-wide.
- C's `openSet` with no machine returns the newest open row in the whole table plus every parallel row, not every open row. So on a seat with
  no machine, which lap passes depends on which row is lower in LAP.md.
- My row 53 holds only because its table has one open row. B3's line now says the read was room-wide, so a pane is not sent to the wrong
  lap without being told why.
- The same contract difference is R3 of my read of B (`p-l306-readB-A_2026-12-06.md`): B's stub returns every row there.

## 13a. The addition (chair 11:59:37Z; O's fix-round read §7.4, F10 and F12, ruled)

stopped at: the tier-gate harness was running for B1-B6 when this arrived. I stopped it (TaskStop) because it copies tier-gate.js per mutant;
the lock then held was E's, live, and I left it. B1-B6 were green and uncommitted. This adds to that work, so both ship in one commit.

**F10.**
- While C's reader reports a ledger fault (a row whose status LAP.md does not define, such as `paralel`), every lap id is refused. The reason
  names each fault row and its word: `LAP.md has a fault: row L307 has the status "paralel", a word the ledger does not define (open, parallel,
  landed, dropped). Every lap is refused until the row is fixed …`.
- The check sits in `decideLap` (option `faults`), after the LAP-line check and before the kept-id exemption, so it refuses every lap id.
- C has not rung the export's name yet, so it is **stubbed as `ledgerFaults(repoDir) -> [{ id, status }]`**. When C rings, the name is the
  one line to change.
- The hook requires the export as it requires openSet. A reader without it turns the gate off with the visible "LAP gate off: cannot load
  lap-open.js (…)" line, so a name mismatch is seen, not silent.
- Row 59: pure (L306 and L307 both refused, the reason naming L307 and "paralel"), through the hook (the real open lap L306 refused while
  L307 is `paralel`), clean ledger as before, and a reader without the export showing the off line.
- Red: checked: `C:\consonance-scratch\a-l306-f10-red.tap` → tests 59, pass 58, **fail 1** (row 59).
- Green: checked: `C:\consonance-scratch\a-l306-f10-green-stub.tap` → 59/59.
- **Not yet run against C's reader:** neither 101911832 nor C's working copy exports a fault function, so the rows use the stub.
  - inferred: if C's name is not `ledgerFaults`, the landed gate shows "LAP gate off" on every new packet until it is renamed.

**F12.** The comments at tier-gate.js's LAP RULE header and at `machineTag` now say what the code does.
- With no machine, openSet reads each machine's newest open row plus every parallel row. That is not "fail closed" both ways, because an
  untagged seat admits the other machine's open lap.
- The `decideLap` doc says the same. The MAP line says it too, and names the fault rule.
- checked: `grep -n -i "fail.\{0,8\}closed" consonance/hooks/tier-gate.js` → two lines, both now saying "not 'fail closed' both ways".

**Follow-on, same round: the stub and row 55 (B3).**
- C's working copy changed openSet with no machine to **each machine's newest open row** (its header :9-10 and :23, "B3, ordered 11:55Z").
  The stub now keeps that contract, and gains `ledgerFaults`.
- Under it, row 55's hook half (L306 on L and D697 on D, no machine) would admit L306. So that half now writes a packet for L999 (no row) and
  checks the refusal carries the note.
- Row 55 was new this round and never committed, so this is not an amendment of a landed row.

## 13b. C's probe of E's mutants (chair 12:10:05Z), then the convergence rule (chair 12:11:19Z)

stopped at: when the 12:10Z addition arrived, the harness for B1-B6, F10 and F12 was running. I stopped it. Rows for A1, A5, A6, A7 and "a row
with no id" were written: A7 and no-id red, the others green. The code edit for A7 and no-id was **rejected before it applied** (the tool
call was interrupted), so neither was built. Then the convergence rule narrowed the round to what can let a second lap through, refuse a real
STOP, or leave a gate silently off: **A1, B1, F10, B4**. "Anything you've already written stays. Don't start any new one."

- **Built and kept:**
  - **A1.** The load check already required `lapLine` (since 11:59Z, with `ledgerFaults`). C's probe A1 survived because no row covered a
    reader with openSet but no lapLine.
    - The new row: such a reader gives the visible "LAP gate off" line and no deny.
    - Red: checked: `C:\consonance-scratch\a-l306-a1-red.tap` (`a-l306-a1red.js`: the branch with ` || typeof mod.lapLine !== 'function'`
      removed, in a temp copy) → **fail 1**.
  - **B1, F10, B4** as in §13 and §13a, each red first there.
- **Written before the rule, so they stay** ("anything you've already written stays"):
  - B3's wording, B5, B6 and F12's comments (code and rows, §13 and §13a);
  - the A5 and A6 rows. Both pass against this code, and were never seen red against it; they cover C's probes A5 and A6.
- **Not built, recorded for OWED by the librarian:**
  - **A7**, the second-lap hint naming the `open` row, not `open[0]`;
  - **the row-with-no-id fault**, deny as B does. Today a reader row with no id makes A's rule unread and turns the gate off with the line,
    while B fails closed.
  - Their two rows were removed (written this round, never committed, red against code that was not built).
- **Harness counts (C §7):**
  - checked: the two runs I reported, `a-l306-mutants.txt` and `a-l306-fix-mutants.txt`, each list rows 1 to 63 with "applied 63 / caught 63
    / NOT APPLIED 0", and neither carries a takeover message.
  - The run C saw taken over (pid 23600, 11:59:28Z) was the B1-B6 run I stopped at 11:59:37Z. Its output, `a-l306-b-mutants.txt`, has 0 rows
    and was never reported. `a-l306-f10-mutants.txt` (34 rows, stopped at 12:10Z) is likewise partial and not reported.
  - The final run is whole or it is re-run (§14).

**Correction to §13b, found at 12:2xZ.**
- §13b said the A7 and no-id code edit was "rejected before it applied … neither was built". **That was wrong.** checked: the file's mtime
  is 06:11:13 local, the same second as the edit script. 9c1fcf909's tier-gate.js carries `openRow` (A7, :321) and the `noId` fault
  (:431-433).
- The tool call ran its edit; only the test run that followed was cut off. I read the interruption as "nothing applied" and did not check
  the file.
- The convergence rule was sent at 12:11:19Z (06:11:19 local), six seconds later, so by its own words ("Anything you've already written
  stays") the code stays.
- What that wrong belief cost: 9c1fcf909 carried the code without its two rows (I had removed them), and its commit message said "Not
  built". 7c3274b06 restores both rows and corrects the message. Both rows had gone red against the code before it existed
  (`a-l306-c-red.tap`, rows 63 and 64).
- So A7 and the no-id fault are **built**, labelled **NIT** per the convergence rule. They were written before it, not started after it.

## 14. This round: branch and results

- **F10 on C's final export** (chair 12:20Z): `ledgerFaults(repoDir, machine) -> [{ id, machine, word, row }]` at c-l306-reader 1966d0372.
  - The name already matched my stub. The hook now passes the machine and names each fault's id and `word`; the stub keeps C's contract.
  - checked: `C:\consonance-scratch\a-l306-c2-green-real.tap` → tests 64, pass 64, fail 0 with **C's lap-open.js at 1966d0372** (sha256
    e36a593848b12ca4…, exports openLap, openLaps, openSet, ledgerFaults, lapLine, parseLaps, LAP_PATH). Row 59 (F10) is green, its hook half
    reading a real `paralel` row through C's reader.
  - checked: `C:\consonance-scratch\a-l306-c2-green-stub.tap` → 64/64 with the stub.
- Neighbours: checked: `C:\consonance-scratch\a-l306-c2-neighbours.tap` → 6/6. Mutant 33's anchor counts 1.
- **Branch `a-l306-packetgate`, head 7c3274b06** (`7c3274b064178be870ef34a3a74ceeb9fcba7f2d`), over 9c1fcf909 over 2f6309322; not pushed.
  Files: tier-gate.js, tier-gate.test.js, and in 9c1fcf909 the MAP.md tier-gate line. No file created.
- **The convergence rule's sort:**
  - **built and in scope:** A1, B1, F10, B4;
  - **built before the rule, kept, NIT:** B3's wording, B5, B6, F12's comments, A5, A6, A7, the no-id fault.
  - **FYI, not mine and not built:** B2 = O's F9, going to L307.
- Mutants (tier-gate.mutants.js, whole, on 7c3274b06's files): checked: `C:\consonance-scratch\a-l306-final-mutants.txt` → rows 1 to 63 all
  present, **applied 63 / caught 63 / NOT APPLIED 0 (0 survived)**, exit 0, no takeover line. No lock of mine was left after it. Each earlier
  run stopped part-way (b-, f10-, and the first final-) is partial and not reported.
