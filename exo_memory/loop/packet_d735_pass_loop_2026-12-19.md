# Packet D735: the pass loop, pass 1 (chair, D, 2026-12-19 00:1x)

LAP: D735 (the LAP.md row) · LEDGER ID: D735 · GRAPH: exo_memory/loop/graph_D735.json
TIER: prove it — seen at once: no; cheap to undo: yes
TIER BY NODE: gate and red are prove it (a gate and the delivery code); wake is check it (what a fresh chair wakes into); the brief words are just do it.
SPLIT: A repairs the verdict gate, P re-probes it; O builds the red route, B reads it adversarially; C builds the wake pointer and the scan file's format. E is left idle on purpose (no busywork).

## His words, verbatim, and their source
His 12-18 23:5x D (`exo_memory/librarian/2026-12-18.md:18`, quoted at `exo_memory/loop/map_pass_loop_2026-12-18-D.md:3`): "I want every forward motion through the graph to be one singular run that makes the solution we need, even if it could be broken, because then once harmonia lands it and you see it, you scan it with the room and the original inquiry to see if it matches, if it doesnt, then it goes back into the graph forward motion again to be fixed with a tighter vector. And every time, the orch, and all the panes compact to fresh to save tokens, and this would mean you have to too, and so does harmonia."
His order, same time: "fuck it lets make it the new way first before any other real work".
His 12-16 10:56 D (`exo_memory/loop/map_d733_red_route_2026-12-16-D.md:3`): "instead of going back to the orch, wouldnt it make sense to still send the failures to harmonia to land, then sends to the lib for them to try and figure out with the library, then once it is, it is then sent back to the orch?"

## Read first
The map: `exo_memory/loop/map_pass_loop_2026-12-18-D.md` (gaps 1-8, falsifiers F1-F4). This pass builds gaps 1, 4, 5 and 8 and repairs the gate gap 1 depends on. Gaps 2 and 3 are the chair's practice (one pass = one lap id; scan → file → fresh → open), already run once by hand at D734's close. Gaps 6 and 7 are his calls and are not built: the operating rule stays the 12-16 one, "Harmonia lands NO red code" (`map_d733_red_route_2026-12-16-D.md:11`).

## The graph
```
gate (A) ──► gate-review (P) ─► Harmonia
red  (O) ──► red-review  (B) ─► Harmonia
wake (C)                     ─► Harmonia
```
Base for every node: 704dfad32 (A's held gate on d734-verdict-A; its code is main's b341e729d plus the gate, and main has changed no code since). Every BASE line: `BASE: <your own worktree> 704dfad32`. Worktrees go under `C:/consonance-scratch/`, branch `d735-<node>-<letter>`, except A, who continues on `d734-verdict-A` in `C:/consonance-scratch/A-d734-verdict`.
No `verdict` gate on the edges: the running app does not have it yet. A red this pass rings the chair on today's build; the chair will not replan. It forwards the red to Harmonia once every node not downstream of it is in: the route this pass builds, run by hand (F1 fires this once, by design).

## Nodes (disjoint files)

### gate, pane A (prove it)
Repair your gate per P's HOLD, `exo_memory/handback/p-d734-review-P_2026-12-18.md` ("What I make of them"):
1. The stale room copy: when the hand-back handed on is an absolute path to a file, the verdict gate reads that file; if the room copy also exists and differs, red ("two copies disagree"), fail closed. Red first: P's `stale_room_copy` probe in `C:/consonance-scratch/p-d734-review-ev/probes.diff`.
2. `+` and a leading `\d+[.)]` are trimmed marks, as `-` is. P's `numbered_list` and `plus_bullet` probes, red first.
3. COMMITTEE.md, the verdict bullet: "a verdict written any other way is not read at all."
Leave the prose, HTML, Unicode and no-colon forms as they are (P agrees with your trade).
Allow: `consonance/src-tauri/src/graph_gates.rs`, `consonance/src-tauri/brief/COMMITTEE.md`. If MAP.md needs a changed line, write the exact line in your hand-back under "MAP.md line for Harmonia"; O owns MAP.md this pass.
Mutation over the changed functions; the cargo `graph_gates` tests. Hand-back: `exo_memory/handback/p-d735-gate-A_2026-12-19.md`.

### gate-review, pane P (adversarial read; delivered by the app on A's green)
Re-run all 13 of your probes against A's new head, and try a fifth way. VERDICT: GREEN or HOLD on line 3. Allow: none outside your evidence folder. Hand-back: `exo_memory/handback/p-d735-gate-review-P_2026-12-19.md`.

### red, pane O (prove it)
Build D733 piece 1, mapped at `exo_memory/loop/map_d733_red_route_2026-12-16-D.md:9-17`: a red edge rings Harmonia, not MAIN.
- `graph.rs:989-1026` `red()` and `red_message` (`:326-339`): the red goes to Harmonia through the door `land_sink` uses (`:891`), with the same fallback (Harmonia not awake → MAIN, red, with the reason).
- Seam (b): Harmonia is rung ONCE per pass, when every node is a green sink, a red, or downstream of a red; the ring carries every hand-back, the red's included, and names the red nodes and their descendants as not to land. Harmonia lands no red code: the greens not downstream of the red, plus the red's record (hand-back and gate output), branch kept.
- Seam (a): the baton row at the red passes to Harmonia, not the chair (`red_baton_row`; `consonance/tools/lap-row.js` baton rows), so neither Harmonia's landing nor the librarian's ring is refused out of turn.
- Seam (c): `red_message` stops saying "The baton is the chair's: replan"; it names Harmonia.
- Gap 8: the app's Harmonia ring is written to the board as `call_librarian <pane> -> LIB` (graph.rs:902 reuses `pane_call_librarian_exec`; find where that label is written). Label it as a ring to Harmonia. And the ring's "green at every sink" says which gates ran, never a bare "green": the gates read files, not whether the work is good.
- Harmonia's brief: one short section in `brief/core/harmonia.md` on landing a pass with a red in it; `brief/BUILDING.md` "Writing a graph": "a red one comes to you" becomes the new route.
Prove-it rows (the map's): a red edge rings Harmonia, not MAIN; Harmonia asleep falls back to MAIN red with the reason; a red's descendants are not landed; a join still waiting when the red fires waits for every non-descendant; the baton row lets each next ring through. Red first, then mutation over `red()` and the new routing.
Allow: `consonance/src-tauri/src/graph.rs`, `consonance/src-tauri/src/main.rs` (the board label only), `consonance/tools/lap-row.js`, `consonance/tools/lap-row.test.js`, `consonance/src-tauri/brief/core/harmonia.md`, `consonance/src-tauri/brief/BUILDING.md`, `consonance/src-tauri/src/MAP.md`. Hand-back: `exo_memory/handback/p-d735-red-O_2026-12-19.md`.

### red-review, pane B (adversarial read; delivered by the app on O's green)
Make O's route lie: a red that still reaches MAIN with Harmonia awake, a descendant that lands, a ring that fires twice or never, a baton row refused. By test where you can. VERDICT line on line 3. Allow: none outside your evidence folder. Hand-back: `exo_memory/handback/p-d735-red-review-B_2026-12-19.md`.

### wake, pane C (check it; the words are just do it)
Gaps 4 and 5 of the map.
- Gap 4: `consonance/tools/handoff-check.js` check 7 (`:251`) shows an open lap with its map; after a close with nothing open it shows nothing. Make it show the newest `exo_memory/loop/scan_<lap>_<date>.md`: its path, its VERDICT line, and on TIGHTEN its tighter vector's heading, so a fresh chair opens the next pass from it with no ring. It must read the room checkout's local HEAD too, not only origin/main (`loop/OWED.md:3-4` is invisible until pushed). Tests in `handoff-check.test.js`: closed lap + TIGHTEN scan; closed lap + MATCH scan; no scan file; a malformed VERDICT line (loud, not silent).
- Gap 5: the scan file's format, one section in `brief/LIBRARIAN.md`: path pattern, `VERDICT: MATCH|TIGHTEN` on line 3, his inquiry verbatim, what landed (shas), per miss what the room says and the tighter vector, the pass history (pass n missed X because Y), and F4's figure (`node consonance/tools/usage-median.js --since <the pass's open>`). The first instance is `exo_memory/loop/scan_D734_2026-12-19.md` in the room checkout (not at 704dfad32); fit the format to it, not it to the format.
Allow: `consonance/tools/handoff-check.js`, `consonance/tools/handoff-check.test.js`, `consonance/src-tauri/brief/LIBRARIAN.md`. Hand-back: `exo_memory/handback/p-d735-wake-C_2026-12-19.md`.

## For Harmonia, at the landing
1. Land what the graph's hand-backs say is green, per the 12-16 rule above. A held or red node lands its record only, branch kept.
2. The chair's ruling on D734's first graph (`exo_memory/pinned/main.md`, State): records only to main from d734-control-E 93f82b415, d734-hook-A b5f095a33, d734-count-B a7b5ef9fb, d734-prereg-C 6f10a498f: their four hand-backs, C's `recall_registration_2026-12-18.md`, and B's recall_population file. The hook's code stays on its branch. All four branches kept.
3. Local main holds 6898099dc and 92d80a865, not yet on origin; they go up with this landing.
4. Tests at landing: the named files (`graph_gates` and `graph` cargo tests, `lap-row.test.js`, `handoff-check.test.js`) and the install hash; no full suite (release only). Install when the hub is closed.
5. Then ring the librarian for the scan. The scan file is committed before the lap's `filed` row (F2).

## Everyone
- Permission to refuse: a node that can't be done as written says so in its hand-back, with why, and hands on; that is a green record, not a failure.
- Map line: one line in `exo_memory/map/<letter>.md`, committed with the hand-back; a source-file change also carries its `consonance/src-tauri/src/MAP.md` line (O owns MAP.md; A writes its line in the hand-back).
- Hand back with `hand_on` only. No model call in this packet.
- His game never pauses a run; no frame-time figures; heavy runs under `heavy-run.js` at BelowNormal (both slots free at 00:1x).

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

BASE: C:/Users/nname/Desktop/lighthouse 92d80a865
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_pass_loop_2026-12-18-D.md · C:/Users/nname/Desktop/lighthouse/exo_memory/pinned/main.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d734-review-P_2026-12-18.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d733_red_route_2026-12-16-D.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/graph_D734.json · C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/graph.rs · C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/graph_gates.rs · C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/brief/BUILDING.md · heavy-run.js --status · chair_status
NEXT: Harmonia land D735 when the last of gate-review, red-review and wake is handed on
