# Packet L306 (on L): the LAP gate, so only one lap is open at a time and it is split into mini laps

TIER: prove it (gate) — seen at once: no; cheap to undo: yes
LAP: L306 — the LAP gate

## His words (L, 2026-12-06)
- 02:37 "well wasnt the whole point of consonance, to do one lap at a time, or even split the singular lap into multiple pieces for the panes, vs doing many laps with different pieces themselves"
- 02:52 "a lap to me is a substanstial chunk of a project, not just output going around in a circle. ... Instead, we beed to take one "lap", one substanstial chunk of the project, and create little mini laps out of it breaking down the one chunk for the panes to work through."
- 02:5x "i think thats the fix, thank god", to: "The first lap after that is the check that enforces this. A lap has to name its one chunk, and a second lap can't open while the first is still unlanded."
- 04:23 "finish all lighthouse work?"
- The record: `librarian/2026-12-06.laptop.md` 02:3x-02:5x; `loop/handoff_lighthouse_2026-12-06-L.md` "Rule from tonight".

## Why a gate
Tonight L302, L303, L304 and L305 ran at once, one per pane, and renaming them "one batch" changed nothing (his catch, 02:43). A rule in
memory did not hold (the same night, the handoff miss, three times). So the rule goes where the tier rule went: into the packet gate and the
dispatch gate.

## The ledger: `exo_memory/loop/LAP.md` (seeded by the librarian in this commit)
One table, one row per lap: `| id | chunk | opened | status | sha |`.
- status is the first word: `open`, `landed` or `dropped`. A `landed` row's sha must be an ancestor of origin/main, or the lap is still open.
- **The open lap** is the newest row whose status is `open`, or `landed` with a sha not on origin/main.
- At most one lap is open. A row may open only when no other is.

## Mini laps, one per pane (these run together; they are pieces of L306, not laps)
- **C — the reader** `consonance/tools/lap-open.js`, exported `openLap(repoDir) -> {id, chunk, opened} | null` and
  `lapLine(text) -> {id, chunk} | null` (the `LAP: <id> — <chunk>` line in the first 15 lines). Landed check:
  `git merge-base --is-ancestor <sha> origin/main`. Plus one handoff-check line, `OK|OWED lap  <id> <chunk> open since <date>`.
  Rows: no LAP.md reads null; one open row; a landed row on origin/main is not open; a landed row whose sha is not on origin/main is open;
  two open rows read as the newer one AND a STALE line in handoff-check.
- **A — the packet gate** (extend `consonance/hooks/tier-gate.js`, or a sibling hook if A judges that cleaner, said in the hand-back):
  a packet dated 2026-12-06 or later by its file name needs a `LAP:` line in its first 15 lines; it is refused when its lap id is not the
  open lap's while one is open. The one way past: a `PARALLEL: "<his words>" (date, path)` line, because a second lap at once is his to ask
  for (memory, wait-for-all-outputs). A packet whose lap id is the open lap's is a mini-lap packet and passes. Code against C's exports
  above; test with fixture LAP.md files, never the real one.
- **B — the dispatch gate** (extend `consonance/hooks/dispatch-gate.js`): a `chair_inject` order to a pane carries `LAP: <id>`; an order
  naming a lap other than the open one is DENIED with the reason (deny, not ask: bypass mode overrides ask, as tier-gate says). An order
  with no LAP line is a warning, not a deny, so `[interrupt]` and stop orders still pass. Same fixtures. **This order is also B's first
  native ring since the restart: the librarian watches it and the first cut (OWED row "L: watch B's first native rings").**
- **E — the mutants**: `consonance/hooks/lap-gate.mutants.js` in the shape of `tier-gate.mutants.js`, over A's and B's rules. Each surviving
  mutant is named in the hand-back. E starts from A's and B's branches when they ring, and writes the mutant list first.
- **O — the second read** of A and B (non-author), varying what the author fixed: run each gate plain on a real packet and a real order
  from tonight (`loop/packet_room_handoff_check_2026-12-06.md` has no LAP line and predates the gate by content, not date: say what it does).
- **P — the landing**: merge C, A, B, E; the JS tests that read the changed files (`tier-gate.test.js`, `dispatch-gate.test.js`,
  `handoff-check.test.js`, C's and E's new files); `install.ps1 -Only` for the changed hooks on L, then `-Check`. No Rust, so no rebuild.
  Mark L306 `landed <sha>` in LAP.md and the OWED row done, in the landing commit. D's install goes into the handoff under "D must apply".

## Rows the landing proves (red first, each pane for its own)
- A packet for a second lap while L306 is open is refused, with the open lap named in the reason.
- A mini-lap packet for L306 passes.
- A `PARALLEL:` line with his quoted words passes; the same line without quotes is refused.
- An order naming L307 while L306 is open is denied; an order naming L306 passes; an order with no LAP line warns.
- With L306 landed on origin/main, a packet for L307 passes.

## Registered before the run
- If, within a week of landing, two laps are found open at once on the board (two lap ids in chair orders inside one hour, neither landed)
  and the gate did not refuse either, the gate missed what it was built for; it is rebuilt or dropped and the record says which.
- After this lands, the next laps, one at a time: L307 the four gate and tool defects (OWED rows "gate:" and "tool:"); L308 the 13 old
  branches, ruled one by one in OWED.md.
