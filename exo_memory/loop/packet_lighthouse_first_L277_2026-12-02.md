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

## Ruled 05:2x, after O's build (`handback/p-l277-headlap-O_2026-12-02.md`, git-blob c04660fd, read §0-§3)

- **The 24-hour floor goes in.** As built, the rule passed over live laps 100 times on the real ledger (median 7 min, 88 while
  the panes held the lap), and during each skip the pulse went quiet. A floor of 24 h kept 99 of the 100 and still catches
  L262 (5 days). Quiet over a live lap is a stall of its own kind, so the floor is the right trade.
  - O adds it on `l277-headlap-o`: a lap is skipped only when a later lap was filed after its last row AND that last
    row is more than 24 h old.
  - Red first: a row with a live lap filed-over within 24 h must stay head. It fails on 12c3571 and passes on the new commit.
  - Re-run the replay and name the count. Re-run the four files.
- **B reads after that**, on the new tip, varying the check as ordered: its own ledger shapes, a lap re-opened after a
  filing, and the edge at exactly 24 h. B goes back to L278's three rows when O rings.
