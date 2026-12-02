# Packet L277 (on L; five panes, disjoint): the first Lighthouse lap after 0.4.42

Decided by the librarian as captain (his 03:52 word), from the approved list in `loop/handoff_lighthouse_2026-12-02-L.md`
("Approved for after 0.4.42", his 01:40 "do it all after"). This lap builds one small tool fix and one small instrument.
It reads and plans the rest. **No setting on this machine changes in this lap:** a machine change goes to him first.
Every pane:
- writes one hand-back at `exo_memory/handback/p-l277-<role>-<letter>_2026-12-02.md`, with the answer first;
- commits by path, and rings the librarian with `call_librarian`;
- runs only the tests its own files touch (memory packet-names-the-tier). There is no whole suite in this lap.

## O, build: the pulse's head lap (`loop/stall_trace_pulse_head_lap_L262_2026-12-02.md`)

- In `consonance/tools/chain-status.js`: a lap is not taken as head when another lap has been FILED after its last row.
  Tonight one unfiled lap (L262), and under it 24 more, captured every later hand-back as its own round.
- **Red first:** a row in `chain-status.test.js` built from a ledger like tonight's (an old lap left `dispatched`, a newer
  lap `filed`). It must fail on the current code and pass on the fix.
- Run `node --test consonance/tools/chain-status.test.js` and name its counts. Also run the other test files that require
  chain-status.js (`git grep -l chain-status -- consonance`).
- On a branch in a worktree. Commit, and do not merge.

## B, read: O's fix, non-author

- When O rings: vary O's check, don't repeat it (memory verify-by-varying).
  - Build your own ledger shape, including a lap re-opened after a filing.
  - Read whether a live lap can ever be skipped by mistake.
- Return CLEAN or NOT CLEAN.

## E, build: the journal-gap instrument (the librarian's own five, item 1)

- A new `consonance/tools/journal-gap.js`. For a date, it counts his room-side lines in `exo_memory/briefs/*.md` (lines
  that begin `- <date or HH:MM> (L|D):`; read the brief format first) and checks whether `exo_memory/journal/<date>.md`
  exists. It prints one line: the date, the lines, and whether there is a journal.
  - It does not judge which lines are "room side". It reports what a reader must look at.
- Tests: a day with lines and a journal, a day with lines and no journal, a day with neither, and a malformed line.
- Its falsifier, as registered in `journal/2026-12-02.md`: "if a month passes with room-side lines in the briefs and no
  journal entry for those nights, the trigger did not take". The tool makes that countable. Say in the hand-back how.

## A, read and plan: item 1, the native switches

- Read the current official Claude Code docs, fetched, not from memory:
  - `crossSessionInbound` (accept, hold, refuse);
  - native worktrees and `worktree.baseRef`;
  - what a cross-session message does to a session that has an open dialog or permission prompt.
- Against the room (`research/room_vs_native_match_2026-12-02.md`, its Watch out 4):
  - which room pieces each switch would replace or touch;
  - the exact settings edit (file, key, value);
  - the risk, and how to test it on one seat first;
  - the rollback.
- A plan only. Change no setting.

## C, read and plan: item 4, hooks, and the drift on L

- Inventory what is registered against what is installed:
  - every hook in `consonance/hooks/` against `~/.claude/settings.json` on L;
  - which are installed but unregistered, and which are registered but marked excluded (the inventory found four
    installer hooks missing and jev-flags registered).
  - Read, don't run.
- Then plan item 4, "a changed or unregistered hook waits for approval": where the check would live and what it compares.
- A plan only. Change no setting.

P rests (it landed 0.4.42).
