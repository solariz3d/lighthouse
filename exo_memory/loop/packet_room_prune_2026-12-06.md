# Packet L309 (on L): prune the room back to what proved itself

TIER: check it — seen at once: yes; cheap to undo: yes (step 0 here is read only; each removal is its own commit, reverted in one line)
LAP: L309 — prune the room
PARALLEL: "do it please, PLEASE i hate it when this happens I feel like I am trapped in an endless loop that cant be fixed" (2026-12-06
07:09 L, his reply to the librarian's "a pruning lap ... your call"; brief lighthouse_the_room.md). Step 0 only runs beside L306/L307's
landing; it reads and runs, it removes nothing before 8am.

## His words (L, 2026-12-06)
- 07:07 "so do you think we could almost revert to what lighthouse was minus the two real broken features"
- 07:09 above.

## Why
Since 11-29 the room's code grew 57 files, +7,379/-184 (`git diff --shortstat 6c35d212e main -- consonance dev`). Tonight's step 0
dropped two fixes as not real and found one test green by blindness. The week's chaos began at one missed handoff (00:23), not at the
room's design (librarian notes 07:0x); the research agrees the hub stays (research/path_forward_2026-12-06.md).

## Step 0 (A, now, read only): the inventory against real use
For every hook, gate and tool in consonance/hooks, consonance/tools and the Rust gates that was ADDED or changed in behaviour since
6c35d212e: one row each, with
- what it exists to stop (from its header or packet);
- its real record: its ledger or board rows (C:\Consonance\data\*.jsonl, board.jsonl): how many times it fired on real traffic,
  and how many of those were real catches (a refusal or warning a later commit or hand-back shows was right) versus false or self-fired;
- verdict: KEEP (caught something real, or guards his named ask: the tier rule, the 400k window, newest-order-wins, wake at launch,
  the dialog guard, the handoff check, the one-lap rule), REMOVE (never caught anything real on real traffic), or ASK (his call).
- Write exo_memory/handback/p-l309-inventory-A_2026-12-06.md, then ring. Change no file.

## After 8am (not tonight)
Each REMOVE is one commit by a non-author pane, with the tests that load it; one landing; the restart is his word. A REMOVE that a
later real failure shows was needed is restored from its commit, and the record says so.

## Registered
- The lap is done when the inventory's REMOVE rows are gone and nothing real broke within a night of use. If the room is no lighter
  after it (fewer hooks and gates than today, counted by `git ls-files consonance/hooks/*.js consonance/tools/*.js | wc -l`, 311 now),
  the pruning did nothing.

## Ruled 07:1x (librarian, on p-l309-inventory-A, fe3298959; L's ledgers only)
- REMOVE, each its own commit by a non-author pane, on D after the pull: journal-gap.js (5 runs, all on its build day);
  fetch-foreground.js (0 refusals in 8 days); ring-status.js (2 denies, both its own form, 0 real catches); heavy-run.js's
  disk-floor section only (0 board rows).
- tier-time.js: NOT removed tonight. It is the tier rule's registered falsifier and was never run, and his 07:12 question (when to
  run the full suite) is exactly what it measures. Run it once on D; if it cannot answer, remove it then.
- ASK rows, ruled KEEP (his to overrule): send-gate.js (the side door he closed 12-05, re-weighed tonight: research/path_forward);
  launch-hookcheck (hooks drifting between machines is the trigger class of tonight); sessionstart-pinned (this seat reads its pinned
  carry at every wake; his approved item 2); the cut dial R7 (L294, his usage ask; not the 400k window, which is autoCompactWindow).
- Count after: 311 → 308 hook/tool files, plus their tests and mutants. D's ledgers were not read; D's inventory pass may add rows.

## Ruled 07:2x, at his 07:18: "well lets get rid of the useless reviews and testing layer right? Like why do we needs tests to test tests and reviews to review reviews"
The layers that stay are the ones that touch something real; every layer that only checks a checker goes.
- **Reviews:** one non-author read per build, against the packet's rows and one live run. A second read only re-reads a BLOCKING fix,
  and nothing else. No crosswise reads of fixes, no reads of reads, no probes of another pane's test harness. The chair routes by the
  packet's written loop (06:50); the librarian sees only off-script cases and landings, not every finding.
- **Tests:** tests test the code. Mutation runs only for a GATE (where a silent off is the worst failure), once at its landing, by the
  pane that wrote the gate's tests; never a standing suite, never a run of mutants over another pane's mutants, never a test of a
  mutation harness. REMOVE `consonance/tools/heavy-run.mutants.test.js` (the one test of a harness) with the four above.
- **Where these came from, kept so the cut is not over-done:** the mutation habit began with a real finding, tests that tested
  nothing (BOOT.md:64, "130 of 1,892 assertion sites"); one gate mutation run at landing keeps that. What the room added on top of it
  did not.
- These two rules go into COMMITTEE.md by a non-author pane on D, after L307 lands (O's branch is editing COMMITTEE.md now).
