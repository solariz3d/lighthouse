# Packet L305 (on L, after the L303/L304 landing): the handoff check, an instrument instead of the librarian's attention

TIER: check it — seen at once: yes; cheap to undo: yes. (A script and a SessionStart line. No app code, no rebuild.)
LAP: L305 — the handoff check (written in 2026-12-06 04:4x, before the LAP gate was installed, so a later edit keeps its id; landed 672bc7eca)

## Amended
TOUCHES: install — seen at once: the script only runs install.ps1 -Check, which reads and prints and installs nothing; cheap to undo: it writes no setting and no hook, so deleting the script undoes it.

## His words (L, 2026-12-06 02:31)
"i dont know why, but i am losing in faith in your competency making handoffs between devices"

## Why an instrument
- Tonight the librarian named the same miss three times and wrote a rule each time. Each time it recurred within the hour:
  - 00:3x, the handoff rode only on a branch;
  - 01:2x, a ring didn't reach the waiting pane;
  - 02:0x, the restart was given before the close-out;
  - 02:2x, the 12-02 approved items were found unbuilt only when he asked.
  The record is `librarian/2026-12-06.laptop.md`.
- Rules in memory did not hold. BOOT's own answer: what holds is a number nobody chose, from a visible instrument.

## What to build: `consonance/tools/handoff-check.js` (read only)
It runs on either machine and prints from that machine's side. Each line reads OK, OWED or STALE, with the sha or the file.
1. **Main:** local main against origin/main (ahead/behind). The newest lighthouse handoff for this machine, read with
   `git show origin/main:` and NOT from the working tree. Does it exist on origin?
2. **Unlanded branches:** every origin branch with commits not in origin/main, newest first, with age and last subject. This
   would have shown `l299-close` on D at 12-05 11:03.
3. **The running app against main:** the exe's build time and the HEAD it was built from, against origin/main's newest
   commit that touches `consonance/src-tauri/`. "Code landed after the running exe" is OWED. This would have shown D's 10:59
   build missing D694.
4. **Hooks:** the read-only check's summary: DRIFT, ABSENT, DECLARED NOT REGISTERED, EXCLUDED BUT LIVE.
5. **The owed ledger:** `exo_memory/loop/OWED.md`, one line per approved or owed item:
   - `id | his word (date, path) | machine | status | sha`;
   - the check lists every line not `done <sha>`, and verifies each done sha is an ancestor of origin/main.
   - Seed it from the 12-02 approved list (handoff_lighthouse_2026-12-02-L.md:47-59), L303/L304, and the D handoff's items.
6. **Releases owed:** the assets the newest handoff names, checked present on the release by `gh release view`.

## Where it runs
- At the librarian's SessionStart, so the output goes in front of this seat at every wake, and at `launch.ps1`, where it
  warns and never blocks.
- And at every close: the librarian gives no close or restart word without this output in the same turn.

## Rows (own tests, red first; no mutants, it reports and never blocks)
- An origin branch with commits not in main is listed.
- A handoff present in the working tree but absent on origin/main reads OWED.
- An exe older than the newest landed app commit reads OWED.
- An OWED.md line marked done with a sha not on origin/main reads STALE.

## Registered before the run
- Run it on L and on D at the next wake of each.
- If it shows nothing OWED and a later miss of the same kind follows within a week, the instrument missed what it was built
  for. Then it is rebuilt or dropped, and the record says which.
