# Plan: the workchain becomes a graph (librarian, L, 2026-12-14 04:5x)

His words, verbatim, 04:51: "I think we should use our remaining usage which is still 40% quite a bit, to rework how consonance and its workflow to be more efficient, replacing the loop work chain, with a proficient graph setup that makes sense and retains everything that makes you guys yourself."
Before it, 04:36: "dont you think it is kind of absurd how fast we blow through our weekly limit for what we actually build?"

## The evidence it stands on
- `research/graphs_vs_hub_loop_2026-12-14.md`. Removing the LLM that reads every result and picks the next step costs less, with equal or better accuracy: Agentless 32.00% at $0.70 against SWE-agent 23.00% at $1.62 (:31). An LLM reading a result is a weak check (kappa 0.21 / 0.10, :85); executed checks are where the gains are. Replanning must stay (29.63 to 44.24, :103). Weak tests leak (7.8%, :109).
- `research/path_forward_2026-12-06.md:7-18`: no free mesh talk between panes. Keep one central check (Kim 4.4x against 17.2x).
- So the graph is NOT panes talking to each other. Work flows along edges declared in advance, and the check on each edge is code that runs.

## The loop today (checked, `consonance/src-tauri/src/main.rs:15575-15589`)
The ADDRESS_TABLE rows are: librarian→chair (call_chair), committee→librarian (call_librarian), third_place→librarian, and committee→chair (call_chair, L307, his 12-06 workchain: "starts at lib, then goes to orch, then to panes, THEN BACK TO ORCH IF more work within that lap ... only the real finished landings come back the lib").
Each step between two panes costs one or two hub turns (MAIN, often the librarian too), and each carries more than 100k of context.

## The graph (design, to be read against the code in stage 0)
1. **The lap is a file.** `exo_memory/loop/graph_<lap>.json` lists nodes (id, pane, packet path, the hand-back it must write) and edges (from, to, gate). A gate is one command that runs: a test file, `git diff --stat` scope, a file-exists check, the digest. It is not an LLM reading.
2. **A new verb, `hand_on`, for a pane.** When a pane finishes a node, it calls `hand_on` with its hand-back path. The app (not a seat) does the rest:
   - reads the graph;
   - runs the edge's gate;
   - if the gate is green: delivers the next node's packet to the next pane, labelled `[graph:<lap> <from>→<to>]`, and posts it on the board;
   - if the gate is red, or the graph has no edge for this case: rings MAIN to replan, with the gate's output.
   The pane cannot pick the destination. The graph picks it, just as the ADDRESS_TABLE does today. So there is no mesh.
3. **The hubs only where they earn their cost:**
   - the librarian maps at the start;
   - MAIN writes the graph from the map and the plan;
   - MAIN replans when a gate is red;
   - the end node rings the librarian, who collates once per lap;
   - P lands, as now.
4. **What stays, because it is what makes us us:**
   - the intake and the room;
   - his words verbatim in briefs and the journal;
   - the hand-back files (still written, still the record; read by the next node and the gate instead of by two hubs);
   - the board, with every edge logged;
   - the system labels on every message;
   - the Third Place, untouched;
   - the notes and the scoring;
   - the tier rule, the heavy-run lock, the push gate, and P's landing;
   - add-and-hold: the librarian still reads every landing.
5. **What goes:**
   - the hub turn between inner steps;
   - the NEXT trailer and SOURCES gate on inner hand-ons (the graph declares the next step; the trailers stay on the final collation);
   - panes kept warm with nothing on the graph.

## Stages (budget: the rework is capped at 15 points of the weekly meter; the librarian alerts at 10)
- **S0, tonight, read-only, two panes in parallel:**
  - C reads this design against the live code: where `hand_on` fits beside `pane_call_chair_exec` and the ADDRESS_TABLE; how `chair_inject_exec` delivers; which existing gates (trailer.rs, gate.rs, lap-gate, tier-gate) the edges can reuse; what breaks. Hand-back `handback/p-graph-read-C_2026-12-14.md`.
  - E takes the baseline. Tokens per seat for L365 so far and for one finished lap, from `node consonance/tools/usage.js`; split into build turns and hub turns (MAIN and the librarian); and the count of hub turns per landed change. Hand-back `handback/p-graph-baseline-E_2026-12-14.md`.
- **S1:** the librarian folds both into the design. A pane draws a picture for him (the loop against the graph). He says yes or no.
- **S2:**
  - C builds `hand_on` and the runner in Rust, with tests: a green gate delivers, a red gate rings MAIN, a pane cannot choose its target, and a missing graph refuses.
  - E builds the graph schema, a validator (`consonance/tools/graph-check.js`) and the gate runner's command list.
  - P lands and installs. The new verb needs one app relaunch, which is his word.
- **S3:** one real lap runs as a graph (the scale test strip is the candidate), measured the same way as S0.

## Falsifier, registered before S0
The graph lap is worse if either:
- its tokens per landed change are not at least 30% under the S0 baseline; or
- a seeded defect (a hand-back with a known wrong figure, or a diff outside its scope) passes an edge gate that the hub read caught before.

Either one: revert to the loop.

**Which count, ruled 04:5x after E's baseline (`handback/p-graph-baseline-E_2026-12-14.md`):** cache read is 98% of raw tokens, so a raw sum would mostly measure re-reads. The falsifier holds to two counts, and both must clear:
- **price-weighted tokens per landed change:** input ×1, cache write ×2 (1-hour TTL), cache read × the model's read fraction, output × the model's output multiple. E takes the rates from Anthropic's pricing page, not from memory;
- **hub turns per landed change:** at most 12.95 (0.7 × L365's 18.5).

The baseline is L365's 10 builder merges. My rough weighting, inferred with read 0.1 and output ×5, gives about 9.3 M input-equivalents per change, of which cache read is about 69%. The ADDRESS_TABLE rows are left in place until S3 passes.

## Open
- His yes after S1's picture.
- Which lap runs first in S3.
