# Packet D734 replan: the time-correct replay, the verdict gate, the labels (chair, D, 2026-12-18 23:4x)

LAP: D734 same lap (the LAP.md row) · LEDGER ID: D734 · GRAPH: exo_memory/loop/graph_D734.json (re-registered; replaces the first graph)
TIER: prove it — seen at once: no; cheap to undo: yes
SPLIT: E replay (measurement), A verdict gate (build), P review of the gate (adversarial read), B labels 11-14..11-25, C labels 11-26..12-07, O labels 12-08..12-18; no pane idle.

## His words, verbatim, and their source
His 23:1x D, quoted in `exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md:3-6`: "lets do it. it will dictate what happens after for lighthouse." and "go you got this". His order on the gate gap (same map :10): it waits behind this lap, and the chair may put it on panes this lap leaves idle.

## Why a replan, read first
`exo_memory/loop/map_d734_reds_2026-12-18-D.md` (47 lines, 58256fbd7). The control's red has two causes. (1) The exam leaked the future: each miss's top passage was committed after his message. (2) Plain words find quotation, not recognition, which is predicted and not yet run. The prereg's red: 16 held out against a bar of ≥25, which stays. The gate gap: two RED hand-backs passed green.

**Cancelled:** the first graph's `measure` (O) and `score` (P). O's HOLD stands for them; nothing from them runs.

## The graph (no chains of reds: every node but one is its own sink)
```
replay (E)                     ─► Harmonia
verdict (A) ──► review (P)     ─► Harmonia
label-b (B), label-c (C), label-o (O) ─► Harmonia
```
The edge gates still read no verdict, so the only edge is verdict → review. A red build there reaches a reviewer, not a run. Every other node is a sink, so Harmonia reads each hand-back whole before it lands anything.

## Nodes, each with its own files (disjoint)

### replay, pane E (measurement)
Run the positive control again, exactly as you ran it, with one change: the corpus. Replay each of the 8 messages (your `messages.json`) against the lighthouse tree at the last commit before that message's timestamp. Use `git worktree add` at that commit under `C:/consonance-scratch/e-d734/`, one per distinct commit. Leave out the lap's own files even where older (the two maps, both packets, graph_D734.json). Use A's `recall.js` at 30525abce, with no constant changed. Report the same table as your first hand-back, the old and new ranks side by side. This is the map's prediction (:28-29), and it can come out either way: if P2-P4 hit, the leak was the whole cause.
- allow: your evidence folder only (automatic). Remove your worktrees before handing back, and say so.
- Hand-back: `exo_memory/handback/p-d734-replay-E_2026-12-18.md`.

### verdict, pane A (build, prove it)
Build the `verdict` gate as designed in `exo_memory/loop/map_d733_red_route_2026-12-16-D.md` "Piece 5" (:37-41). That piece moves to this lap and leaves D733. The shape:
- One machine-read line in a hand-back, `VERDICT: GREEN | HOLD | RED`.
- A `verdict` gate in `graph_gates.rs`, added to `GATES` (`graph_register.rs:26`).
- Fail closed on an edge that lists the gate: a missing line is red, and HOLD is red.
- Edges that don't list it are unchanged, so no existing hand-back turns red after the fact.
- The hand-back template in `COMMITTEE.md` and the gate list in `BUILDING.md` "Writing a graph" carry the line and the gate.

Write the tests first, then the code: the map's falsifier (:41), each case one test. Run mutation on `graph_gates.rs`'s new gate and report it caught or survived. It goes live only with the next app rebuild, at a natural restart. Do not rebuild or restart.
- allow: `consonance/src-tauri/src/graph_gates.rs`, `consonance/src-tauri/src/graph_register.rs`, `consonance/src-tauri/src/graph.rs`, `consonance/src-tauri/src/MAP.md`, `consonance/src-tauri/brief/COMMITTEE.md`, `consonance/src-tauri/brief/BUILDING.md`.
- Heavy cargo runs go through `heavy-run.js` in the background at BelowNormal.
- Hand-back: `exo_memory/handback/p-d734-verdict-A_2026-12-18.md`.

### review, pane P (adversarial read)
P is delivered A's verdict gate. Read A's diff against the map's falsifier and try to make it lie. Three ways in: a hand-back with no VERDICT line on a gated edge going green, a lower-case or bolded `**VERDICT:**` slipping past, and an ungated edge changing. Do it by test or by reading, and say which. A RED build reaches you too, because edges don't read verdicts yet. Then say so and stop.
- allow: your evidence folder only (automatic).
- Hand-back: `exo_memory/handback/p-d734-review-P_2026-12-18.md`.

### label-b, label-c, label-o: panes B, C, O (read)
Label reach-miss turns toward the population: about 18 more are needed (`map_d734_reds` :33). Each pane takes one span of dates:
- B: 11-14..11-25;
- C: 11-26..12-07;
- O: 12-08..12-18.

**The rule, the same for all three:** ECHO's R2a (`exo_memory/loop/retriever_labels_2026-08-31.md` §5). It includes the existence check: the label's file must be shown to exist at the miss's timestamp (`retriever_closing_2026-08-31.md:25`). It also includes C's registration §0, read at its commit: `git show 24b81a278:exo_memory/loop/recall_registration_2026-12-18.md`.

**The sources:** the ones the 11-13 ledger drew from (its header, `loop/vector_swarm_2026-11-13/00_ledger.md:1-35`), over your span only.

**Constraints:**
- Do not run the recall hook, and do not read the replay's output. Labels are made blind to the matcher.
- Tonight's P2-P4 are not yours to label: they are the control.
- Count what you find, and stop at your span's end. No target number to reach.
- One row per turn: board, timestamp, his message or the seat's turn, the target path:line, and the existence check (commit and time).

**Files:**
- Writes:
  - B: `exo_memory/loop/recall_labels_2026-12-18-B.md`;
  - C: `exo_memory/loop/recall_labels_2026-12-18-C.md`;
  - O: `exo_memory/loop/recall_labels_2026-12-18-O.md`.
- allow: your own file.
- Hand-backs: `exo_memory/handback/p-d734-label-{B,C,O}_2026-12-18.md`.

## For every node
- Permission to refuse: if the packet is wrong against the map or the disk, refuse in your hand-back with the line that shows it.
- Write `VERDICT: GREEN | HOLD | RED` as its own line near the top of your hand-back now, ahead of the gate that will read it.
- Each hand-back carries its pane's map line in `exo_memory/map/<letter>.md`. A's carries the code-map line too.
- Hand on with `hand_on` and your hand-back's path. Never use call_chair or call_librarian.
- USAGE: read files by section (grep, sed -n), never whole long files.
- USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
- USAGE: prefer a command that returns a number to one that returns pages.

## Harmonia, at the landing
1. Read every hand-back's VERDICT before landing it.
2. Land the green ones: A's gate source, if P does not break it, plus the label files.
3. Run cargo's graph tests plus the named JS tests, then the credential scan, then push-gate.
4. Install nothing: the gate goes live at the next rebuild, in his restart window.
5. Hand the reds, with the replay's result, to the librarian. If (2) holds, the choice between meaning-based routes is his (`map_d734_reds` :45-46).

BASE: <your own worktree> <the graph's base sha, in graph_D734.json>
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d734_reds_2026-12-18-D.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d733_red_route_2026-12-16-D.md · C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/graph_register.rs · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/vector_swarm_2026-11-13/00_ledger.md
NEXT: each node hand_on with its hand-back when its work is committed; Harmonia lands when the last sink is green
