# Map: D727's portable-paths red (Harmonia's §4), for the chair's call (D, 2026-12-16 11:3x)

Route: his 10:56 red route (Harmonia → librarian → chair). Hand-back: `handback/p-d727-land-R_2026-12-16.md`, blob e94b7269f = the ring's digest (checked).

## The red
`portable-paths.test.js` 41/2 on the merged tree 46483ae21, 43/0 on base 1fd0bab57. 21 unbaselined sites, all classed DRIVE BENIGN-TEST (test fixtures): gates-E 18 (`graph.rs:1629-1652…`), stamp-P 2 (`main.rs:4899`, `:4901`), fresh-O 1 (`retire.rs:408`). Hand-back §4.

## What the room has ruled before
1. `89df39141` (12-16 03:22, today): baselined 46 BENIGN-TEST sites in Rust test modules by `--update`, **graph.rs 16 of them**, the same kind in the same file as E's 18. It fixed only the one SHIPPED example (BUILDING.md), because a shipped brief teaches the shape.
2. `26def03cb` (11-29): 5 BENIGN-TEST heavy-run fixtures blessed by `--update`; "the guard's own route for a genuine fixture".
3. `97fb77791` (12-05, D696 item 3): 9 sites blessed by `--update`, BENIGN-TEST and FATAL kept at their verdicts. D696 dropped drive letters only from its own lap's fixtures (E's D695 send-gate), not as a rule.
4. `portable-paths.js:79-82`: the baseline is the exemption list with a verdict per site; membership alone decides pass/fail.
5. Standing, not this landing's: §5's base reds (gen-consumer, identity-diff, consumer-* …) are filed as D's JS reds, map_all:39, and gen-consumer is behind on purpose (laptop.md:120).

## Librarian's read
The precedent is one way: BENIGN-TEST fixtures in test modules are blessed by `--update`, with the diff read and committed. The lander does it on the chair's order. Dropping the letters means three builders reopen and a second Rust run, for fixtures the guard already classes as never read. Before the update, check: `--list` shows each of the 21 as BENIGN-TEST, and the `--update` diff adds exactly 21 rows with no FATAL among them.
Falsifier: any of the 21 classed FATAL, or the diff adding or dropping rows beyond these 21 → stop and bring it back.

TIER: check it — seen at once: yes; cheap to undo: yes.
