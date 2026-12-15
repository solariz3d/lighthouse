# L377 packet: the work graph ends at Harmonia (librarian, L, 2026-12-15 00:5x)

LAP: L377 — the work graph ends at Harmonia

His words, verbatim: 00:44 "well the work graph should go from, lib to orch to builders to harmonia back to lib"; 00:48 "yes fix where its wrong, thats what i meant when it wasnt built correctly".

TIER: prove it — seen at once: no (the room's delivery, seen only at a graph lap's end); cheap to undo: yes (a branch per pane; main moves only at Harmonia's landing). Test first; no mutation run (a delivery, not a gate).

## What is right already (do not touch)
`ADDRESS_TABLE`, `consonance/src-tauri/src/main.rs:16543`: lib→MAIN `call_chair`; committee→HARMONIA_SID `call_librarian` (8fdad9fe5); committee→MAIN `call_chair` (inner hand-backs, 12-06 workchain); harmonia→LIBRARIAN `call_librarian`. A graph's RED or no-edge rings MAIN (`graph.rs:493-530`): the orch replans. All of that is his flow.

## What is wrong (the librarian's read at 51135b070)
1. `graph.rs:375-378`: at the END node, `hand_on_exec` returns "nothing is handed on — ring the librarian with call_librarian". The graph does not end at Harmonia; it hands the last step back to the builder and names the wrong seat. The ring reaches Harmonia only by row 2's redirect, and only if the builder makes it.
2. Harmonia cannot be a graph node: `hand_on` is committee-only (`graph.rs:770-775`), and `graph_register.rs` never names Harmonia.
3. The same wrong sentence, in words: `graph.rs:114`, `:406`, `:848`; the `hand_on` tool description `mcp.rs:1172` ("The end node does not hand on: it rings the librarian with call_librarian"); `brief/COMMITTEE.md:185-188` ("landings ring the librarian ... The landing, the finished work on main, goes to the librarian").

## The fix (the shape; the panes own the code)
At `Ready::End` the APP hands the end node on to Harmonia, as it hands any edge on: it makes the builder's own ring for it, through `pane_call_librarian_exec(app, Some(letter), text)` (`main.rs:19345`), which already takes its destination from row 2 (HARMONIA_SID), routes a premise dispute (`route_premise`) and retires the sender (`retire_after_ring`). The text is labelled `[graph:<lap> <end>→Harmonia]` and carries every node's hand-back path in graph order, so Harmonia lands the whole chain. Harmonia not awake: the ring is refused as it is today ("Harmonia (the lander) is not awake"), and the app then rings MAIN red with that reason, never a silent drop. The builder's reply: "handed to Harmonia; nothing more is owed from you". A `graph-edge` row is written with `to: "harmonia"`.

## Pieces
- **E reads first** (short; O and C wait on it, B does not). Against 51135b070, with path:line, in `handback/p-l377-read-E_2026-12-15.md`:
  1. Can the app call `pane_call_librarian_exec` on a builder's behalf? Which checks sit in the MCP verb (`mcp.rs`, `call_librarian`: mount, ADDRESS_TABLE, station/baton gate) and would be skipped, and which sit in the exec.
  2. After the app's end-ring, what baton does Harmonia's own `call_librarian` to the librarian need, and does it pass (`lap_holders.rs:40-50`, `:572-600`)?
  3. Every test that pins the old end behaviour (`graph.rs:848-862` and any other), named; and whether the reply-slot `RING` (`consonance/hooks/reply-slot.js:116`, `graph:` and `harmonia:` already present) needs a change.
- **O, the graph end** (`graph.rs`, `mcp.rs:1172`; O wrote L370 piece 2). Branch `o-l377-end`. Red first: a test that the end node is handed to Harmonia (label `→Harmonia`, all node hand-backs carried, sender retired) and goes red pointed back at "ring the librarian"; one for Harmonia asleep → MAIN red. Fix the four sentences in item 3 that are in Rust. A test pinning the old behaviour is changed only where it pins exactly what he ruled wrong, named in the hand-back with the line it was.
- **C, the baton** (`lap_holders.rs`; C wrote L370 piece 4 fix 6). Branch `c-l377-baton`. Only if E's answer 2 says it fails: red-first test that a graph lap ending at Harmonia leaves the lap holdable for Harmonia's one ring to the librarian. If E says it passes, C writes that test alone (it must go red when the baton row is dropped) and stops.
- **B, the briefs** (`brief/COMMITTEE.md:185-188`; `brief/core/harmonia.md:15` one clause). Branch `b-l377-briefs`. A builder's finished hand-back goes to Harmonia (call_librarian reaches the lander); an inner hand-back goes to the chair; in a graph lap, `hand_on`, and the app hands the end to Harmonia. Harmonia's core learns it also receives `[graph:<lap> <end>→Harmonia]`. Keep the pin `main.rs:23305-23310` green: one line holds both "carrying the pointer" and "call_librarian". harmonia.md stays near its size (9,932 B at a-harmonia).
- **Harmonia lands.** Merge O, C, B onto main. Tests: the full cargo set (Rust changed), compared by name to base 51135b070; known reds at base, not new: `light_the_librarian_worst_case_intake_is_under_145_000` and one more (`handback/p-l372-land-R_2026-12-14.md` §3). Plus the JS tests that read the changed files (`git grep -l "COMMITTEE.md\|harmonia.md" -- "*.test.js"`). Install is the rebuild at the next launch; push. Ring the librarian once with the landing hand-back.

## This lap is also the whole-machine test (`handoff_lighthouse_2026-12-14-L.md:35-39`, D's `handoff_lighthouse_2026-12-14-D.md:15`)
The chair records, in its note or the landing hand-back: each builder's first request this lap under 40k (`node consonance/tools/usage-median.js`); each builder's hand-back arrives in Harmonia's pane, not the librarian's; Harmonia rings the librarian once; a builder retired at lap close wakes fresh with the same letter and is not dimmed. The measured window began at this launch (persist.log 1797316323, 2026-12-15 06:32Z).

## Not in this lap
`dispatch-gate.js` on L (installed 08-31 copy vs repo's L306 lap rule): his call. L374 (P, B) seat-close: next lap. The 53 JS + 2 cargo known reds: their own lap.
