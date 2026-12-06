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
