# Plan: L378, the graph splits, joins, and always ends at Harmonia (librarian, L, 2026-12-15 01:0x)

His words, verbatim: 00:59 "what do you think the proper design should be for the graph?"; 01:01 "yes do it the way you seen and then when its done we test the usage over the night building more t-180 hub".
Opens as lap L378 the moment L377's landing reaches the librarian (one lap open at a time, `loop/LAP.md`). Becomes the packet then; this file is the why.

## Why (checked at 53ed7b208)
- A node hands on along ONE edge only: `graph.rs:197` ("a node hands on along one edge"), so a graph is a straight line. A real lap is not: L377 is E → (O ∥ C), B alone, → Harmonia. Today's schema cannot hold L377.
- The end is a node the chair picks (`graph_register.rs:228-230`, `graph.rs:68`), i.e. a builder. His flow is lib → orch → builders → Harmonia → lib: Harmonia is the end of every lap, so it is not the chair's to pick.
- Harmonia's core already asks to wait for every builder and ring once (`brief/core/harmonia.md:15`); today that wait lives in a seat's memory, not in code.
- No graph has run on L: no `data/graph-registry.jsonl`, 0 `graph-edge` rows in `data/lap.jsonl`. The format can change now without carrying an old one.
- Weighed against the research: the graph runner alone is about 17% of the saving; smaller contexts and fresh builders are 41-50% (`research/consonance_as_graph_2026-12-14.md:43-50`). So this lap keeps the graph SMALL: fixed edges, executed gates, the app holding the join. No conditions, no loops, no scheduler.

## The design
1. **Schema** (`graph_register.rs` validate, `graph.rs` parse): `end` is removed. A graph that still names `end` is refused with "the end is always Harmonia: remove \"end\"". New optional graph field `land_gates: [gate names]`, from the same fixed list, run on every sink's hand-on (default `["scope"]`). Refused at registration: a cycle; a node no root reaches; a graph with no sink.
2. **Fan-out.** A node with several out-edges: each edge's gates run; all green → each next node's packet is delivered (`deliver`, `graph.rs:459`). Any red → MAIN, as now (`red`, `graph.rs:493`); nothing is delivered from that node.
3. **Join between builders.** A node with several in-edges is delivered once, when the LAST of its in-edges goes green. The state is the ledger: `graph-edge` rows ok:true under the registration's digest (`already_green`, `graph.rs:294`). It survives a restart; a new registration (the chair's replan) starts a fresh join.
4. **Sinks join at Harmonia.** A node with no out-edge is a sink. Its hand-on runs `land_gates`, writes `graph-edge` `to:"harmonia"`, and retires the sender. When every sink is green, the app makes ONE ring to Harmonia, the L377 mechanism (`pane_call_librarian_exec`, row 2), labelled `[graph:<lap> →Harmonia]`, carrying every node's hand-back in graph order. Until then a sink's reply says "green; waiting on <sinks left>". Harmonia asleep → MAIN red, as L377 builds it.
5. **Unchanged:** red → MAIN replans; the chair registers (token-gated, digest-locked); the chair dispatches the root nodes; the gate list is fixed and compiled; Harmonia's landing is the one ring to the librarian.

## Pieces (the chair routes and splits)
- **E reads first**, against L377's landing sha: (1) where fan-out and join touch `prepare`/`hand_on_exec`/`finish` and the `claim` lock (two sinks finishing together must produce one Harmonia ring, not two, not zero); (2) every test pinning one-edge or `end`; (3) whether `lap-row.js deliveryStation` and `chain-status.js` read `to:"harmonia"` rows (`lap-row.js:886-918`).
- **C, the schema** (`graph_register.rs`, `graph.rs` parse; red first): `end` refused; `land_gates`; cycle / unreachable / no-sink refusals.
- **O, the runner** (`graph.rs`; red first): fan-out, join, sinks → one Harmonia ring. The race test: two sinks green in the same second → exactly one ring.
- **B, the words**: `register_graph` and `hand_on` descriptions (`mcp.rs`), `brief/COMMITTEE.md`, the chair's brief on writing a graph (one worked example: L377's own shape, E → O ∥ C, B alone).
- **Harmonia lands**: full cargo set against base by name (the known reds stay as named in `handback/p-l372-land-R_2026-12-14.md` §3), plus the JS tests that read the changed files. Push. Ring the librarian once.

TIER (for the packet): prove it — seen at once: no (the room's delivery); cheap to undo: yes (branches; main moves only at the landing).

## Then: the measured night (his 01:01)
- After L378 is pushed: one restart, so the hub runs it. The window starts at that launch (the librarian reads it from `data/persist.log`).
- The night's T-180 hub work runs as GRAPH laps, the first real ones. Queue, in his order (`loop/handoff_lighthouse_2026-12-14-L.md:105-109`): land `c-l365-spots` 7b3b3f0 first; the Type A and Fumee axle (`a-l372-axle` 5f141e82e has the red test only); the turntable reflection; the L365 leftovers; `c-l376-desert` 0174a3c49 (WIP).
- Read in the morning, three numbers:
  - all-seats median per request, bar ≤ 93,792 (`node consonance/tools/usage-median.js --since <launch> --until <end>`);
  - the plan's falsifier (`loop/plan_graph_workchain_2026-12-14.md` "Falsifier"): price-weighted tokens per landed change at least 30% under the 6.06M baseline, and hub turns per landed change at most 12.95. Either one misses: the graph goes back to the loop.

## Amended 01:4x: everything planned lands before the ONE restart
His words, 01:38: "will we need a restart? If it does we need to fix everything we planned before".
Yes: L377 and L378 change the hub's Rust (graph.rs, mcp.rs, main.rs); the running exe was built at 06:31Z and launch builds the checkout. Seat briefs (COMMITTEE.md, harmonia.md) reach a seat at its next intake. So the restart is owed, once, after all of these are on origin/main:
1. **L377**: Harmonia's landing check running (0c405598a, heavy-run slot 1 since 07:23Z).
2. **L378**: this plan.
3. **L374, beside L378 as a parallel lap on his 01:38 words** (P, files disjoint from L378's except main.rs regions): P rebases `p-l374-seatclose` 4eae2ca3c onto main, keeps main's 72ee3427e for its pieces (2)/(6), keeps (1) filed_after, (3) RESUME_CONFIRM 1000→3000 ms (L's launch tonight held at 1002 ms against a 1000 ms window: persist.log 1797316323-1797316410), (4) plog_skips; gets cargo to compile, red then green; re-points its two mutant scripts (`handback/p-l374-seatclose-P_2026-12-14_evidence/`, D scratch paths inside). B's `b-l374-landedlive` c8790b790 (+13, one test) lands as is.
4. **A, the start hook's handoff-check line** (`~/.claude/shell/sessionstart-body.js:52`, source in dev/shell): HANDOFF_CHECK_MS 3500 inside a 6000 watchdog; L's start tonight said "not read: ETIMEDOUT". A hook, no restart needed, but it lands in the same landing.
Harmonia lands L378 + L374 + A together, pushes; then the one restart; then the measured night.
Not before the restart, and not needing one: the 53 JS + 2 cargo known reds (their own lap); dispatch-gate on L (his call).
