# Map D733: lap 5b, the red route and the late node, with four pieces folded in (librarian, D, 2026-12-16 15:4x)

The chair's order 21:29Z. LAP.md D733 opened 15:3x D. His words, 10:56 D (`librarian/2026-12-16.md:13`, `map_all_lighthouse_2026-12-16-D.md:60`): "instead of going back to the orch, wouldnt it make sense to still send the failures to harmonia to land, then sends to the lib for them to try and figure out with the library, then once it is, it is then sent back to the orch?"
TIER: prove it for the delivery code (pieces 1, 2, 3, 5). Piece 4 is check it. Piece 6 is just do it. The split is the chair's.

## Before the build: his rule-4 answer
The chair's own ruling (20:50Z): "5b waits on this answer". I put it to him at 15:0x D and no answer is on disk yet. If he says "revert as fixed", the graph code is parked and pieces 1, 2 and 5 have no base. This map stands either way; only the build waits.

## Piece 1. The red route: red → Harmonia → librarian → MAIN (prove it)
- `consonance/src-tauri/src/graph.rs:13-14` (header), `:326-339` `red_message` ("The baton is the chair's"), `:989-1040` `red()`: today every red rings MAIN, then writes the `graph-edge` row (ok false) and `red_baton_row`, which moves the baton to the chair `--by panes`.
- `graph.rs:891-933` `land_sink` already rings Harmonia through `crate::pane_call_librarian_exec` and rings MAIN red when Harmonia is not awake. The red ring can take the same door and the same fallback.
- What his words and the ruling (note :13) fix: Harmonia lands NO red code. It lands the green nodes that do not depend on the red, plus the red's record (the hand-back and the gate output on main, with the branch kept), then rings the librarian through its existing landing ring. The librarian returns a map (prior attempts, what the record knows, the generator; a mechanical gate red gets a one-line map the same day) and rings MAIN with it.
- Seams to settle in the build, unbuilt today:
  (a) **The baton.** `red_baton_row` hands the baton to the chair at the red. On the new route it should pass to Harmonia, then to the librarian. Read `consonance/tools/lap-row.js` (the `handbacks-in` and baton rows) so that neither Harmonia's landing nor the librarian's ring is refused out of turn.
  (b) **"Greens that do not depend on the red":** the descendants of the red node are excluded. Nodes still running when the red fires: Harmonia waits for every node not downstream of the red (the wait-for-all-outputs rule). It never lands a partial train.
  (c) **The red's own text.** `red_message` ends "The baton is the chair's: replan". On the new route that line names Harmonia.
- Falsifier, from map_all :65: over the next three reds, measure the time from red to replan, and whether the librarian's map changed the replan (named in the chair's packet). If the maps change nothing, the hop is cost, and the route reverts to red → MAIN.
- Prove-it rows: a red edge rings Harmonia, not MAIN; Harmonia asleep falls back to MAIN, red, with the reason; descendants of the red are not in Harmonia's ring; the baton row lets each next ring through. Mutation over `red()` and the new routing.

## Piece 2. The late node: the chair adds a node to a running graph (prove it)
- The record: board 2026-12-16, `hand_on C REFUSED — refused: no open registered graph names …/p-d727-hidden-C_2026-12-16.md as pane C's hand-back`, and the same for A's review-hidden. The chair rang Harmonia by hand (map_all :64).
- The cause: `graph.rs:147-200` `prepare` refuses a graph whose file "CHANGED since it was registered" (:22-23 inside it), and the green state is keyed by the registration's digest (`already_green` :460, `edge_green` :472, `join_left` :485). Re-registering an edited file starts a new digest, so every node could run again (test at `graph.rs:1432`: "a re-registered graph may run the node again").
- Two shapes, and the chair picks one: (a) a chair verb that appends nodes and edges and registers the new digest, with a row naming the old digest it extends, so green rows carry forward; (b) `register_graph` (mcp.rs:1384) takes an `extends` field. Either way, an existing node or edge must not change, only be added to. Otherwise "extend" becomes a way to rewrite a running graph.
- Falsifier: register, green n1, add n4 with an edge n1→n4 or n2→n4; n4's hand_on is accepted, n1 is not delivered again, and the join counts n1's earlier green. An extension that changes n1's packet or gates is refused.

## Piece 3. P's m3 test gap (prove it, one test)
- `handback/p-d732-land-R_2026-12-16.md:48-61`: mutant m3 (`cat-file -t == blob` check → `Ok(_) => {}`) survived. No test points the ring at a path that resolves to a tree in a ref. The code is right as written (`mcp.rs:3709-3713`).
- The test: a pointer naming a directory committed at origin/main → `Unknown("… is a tree, not a file")`.
- Falsifier: the new test fails with m3 applied and passes without it. Re-run R's six mutants: 6 of 6 caught.

## Piece 4. B's open question: a non-B read of §web (check it)
- `exo_memory/research/t180_real_track_research_2026-12-14.md:352-516`. §web and the add commit (147758baf) are pane B's on L, and B froze it as CLEAN in D732 (`handback/p-d732-freeze-B_2026-12-16.md:44`, :52-55). No reader of another letter read it.
- The read: does it instruct a seat, and does it carry withdrawn wording (B's table columns)? Verdict CLEAN or HOLD. A HOLD goes to the chair as E's did (the 21:05Z ruling's route (a)).
- Falsifier: on CLEAN, `node consonance/tools/carrier-drift.js` stays rc 0 with no registry change. The reader adds one line to the registry's `_refreeze_log` naming the other-letter read.

## Piece 5. The gate gap: an edge goes green on a hand-back that carries a HOLD (prove it). It belongs with the red route.
- The gates are `digest, map, lap, private, scope, tests` (`graph_gates.rs:108-116`). None reads a verdict. B's finding, the chair's 21:05Z board post.
- Measured: of the 53 December `p-d7*` hand-backs, 0 carry a `VERDICT:` line, 1 `Verdict:`, 3 `**Verdict`, 9 the word HOLD and 3 BLOCKING. There is no verdict line to read yet.
- Why it belongs here: a HOLD is a red the gates cannot see. Once a gate can see it, its red takes piece 1's route (Harmonia lands the rest, the librarian maps the HOLD, MAIN replans), which is how E's HOLD actually travelled in D732, by hand.
- Shape: one machine-read line in a hand-back (for example `VERDICT: GREEN | HOLD | RED`), written by the pane, and a `verdict` gate that reads it. Only graphs that list the gate require it, so the 53 existing hand-backs are not turned red after the fact. The packet template carries the line.
- Falsifier: a hand-back with `VERDICT: HOLD` on an edge gated `verdict` goes red, not green; a missing line on a gated edge is red (fail closed); an ungated edge is unchanged.

## Piece 6. C, E and O's map lines (just do it; the chair's defect, D732 allow [])
- The lines are written out in the hand-backs: `handback/p-d732-read-C_2026-12-16.md:84-86`, `p-d732-read-E_2026-12-16.md:79-80`, `p-d732-read-O_2026-12-16.md:47`. Each goes to its own `exo_memory/map/<letter>.md`: one writer per file, so each seat appends its own.

## Standing line for this lap's landing
Until the app is rebuilt with 93d9736a1 (P's digest fix, `mcp.rs:3615-3732`), the shared checkout `C:/Users/nname/Desktop/lighthouse` is fast-forwarded (`git merge --ff-only origin/main`, tracked files clean, untracked copies of pushed files moved aside, not deleted) BEFORE any landing ring. Why: R §10 (`p-d732-land-R_2026-12-16.md:107-113`) and D731 R §8: each first ring was refused.

## Two records that disagree, left standing
- `loop/map_kept_screen_fresh_line_2026-12-16-D.md:24` puts the respawn's `reopening` emit in "the Rust lap 5b or the next Rust build". The chair's 17:52Z ruling (map_all, lap 6) says no emit now: the lap-6 look decides. On the ruling, it is not in D733. The chair says which.
- My D732 ring's NEXT named lap 6 as next. The chair corrected it: 5b is unbuilt (map_all :59-66), and no LAP.md row from D726 to D732 carries it.

## Also before lap 6, by map_all :42-44, not in this order
install.ps1:347-348's stop.js `Excluded` row against its live registration (stop.js:65 exits 1 on `null`); the graph-write hook refuses a read-only `cat` of a graph file; the SPLIT line gate. Fold them in or route them; they gate lap 6, not 5b.

## What to run first
`cargo test --bin consonance -- graph::tests` (the existing graph rows) on the base, under the heavy-run lock, so piece 1's and piece 2's reds start against a known green.

## Absent
No measure of time from red to replan exists yet (piece 1's falsifier starts counting at the first red after the swap). No verdict-line convention exists (piece 5 makes one).
