VERDICT: GREEN
BRIEF: held
# A red hand-back goes back to its pane and is not handed on (E, at the keeper's word, no packet)
His, 11:24: "well how about if its Red u just dont hand it off and fix whatever it is before giving it to harmonia"; 11:25: "just build it now i guess".
Branch `e-red-awake`, off f5d0168f2, can be merged. It is live only after an app build and restart.
- **Any red gate:** `hand_on` names each red to the pane. No row, nothing down the graph, no fresh start, no limit on tries.
- **Recorded as a red only** when the hand-back's own verdict line says RED or HOLD.
- **The chair may add paths** to the allow-list of a node not handed on yet (`extend: true`). Mine, beyond his words: without it the case that began this, D1006 `home`, leaves the pane awake and still stuck.

## What changed
`graph.rs`: `red_return`, `cannot_mend`, `give_back` (a tests red, from the thread), `grows`, `widened`; `form_return` and its bound of two are gone. `graph_gates.rs`: `says_cannot`. The texts of `hand_on` and `register_graph` in `mcp.rs`. Rules: BUILDING, COMMITTEE, both cores, GATES, the code map.
Still a red at once, for no pane can mend it: an edge with no gates or no end, a packet that could not be delivered, tests that never started after three asks.

## Checks
- checked: `cargo test -- graph delivery:: hand_on address fresh_start waiting` → 510 passed, 0 failed.
- checked: the old rule planted, with two more faults → 5 of 189 `graph::` tests red; restored, tree clean.
- checked: `node --test` of core-names, front-door-links, whats-live, blind, reply-slot, sources-gate → all six exit 0.
- Not run: the full suite (the landing's), and a real red `hand_on` in a running app. The first red after the next build is that look.
- Tests changed because the rule changed: the form-only and twice-at-most rows are replaced; the "changed node" rows stand as they were.

## To know
- A pane that gets a red back and then goes quiet holds its lap open, as a pane that never hands on does now.
- My runs were counted against D1006 `home2` by the run queue; that piece needs none.
- On disk: `Z:/consonance/e-red-awake` (build folder and logs, may go after the landing). Nothing of mine runs.

BASE: C:/consonance-scratch/e-red-awake f5d0168f22de2c4833708bcc58fcd3f2210ce280
NEXT: MAIN give this branch to Harmonia when the next landing is made up
