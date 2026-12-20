# O's carry (D749 wake, 2026-12-20)

- **The wake gate's list lives in one place now:** `required().need` in the shared block (wake-gate.js and sessionstart-body.js, byte-equal, pinned by the W3/W4 text test). On D: the note alone. Off D: note plus the other machine's newest handoffs.
- **The ledger read that matters for the month-on verdict:** `C:/consonance-scratch/o-d749-wake-ev/ledger.js <wake-gate.jsonl> <since>` tallies deny rows by which files were missing. Since 11-20: 60 refusals; only 4 were the L handoff alone; 43 also missed the note. The note half is what is left to judge.
- **Test ids in wake-gate.test.js:** `call()` numbers tool ids from a module counter `n`; resetting `n = 0` mid-test reuses an id and `rowsOf` drops the later call as a duplicate. Append rows without resetting.
- **--replay judges against today's tree with no ledger** (the note whole, at today's length): it shows the list a gate asks for, not the live S. For the live answer read the ledger row.
- Still open from D739 and D745: the packet check at delivery (graph.rs); delete-gate.js:77 quote-blind split.
