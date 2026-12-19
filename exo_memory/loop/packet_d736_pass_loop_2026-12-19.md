# Packet D736: the pass loop, pass 2 (chair, D, 2026-12-19 02:5x)

LAP: D736 (the LAP.md row) · LEDGER ID: D736 · GRAPH: exo_memory/loop/graph_D736.json
TIER: prove it — seen at once: no; cheap to undo: yes
TIER BY NODE: red is prove it (the delivery code); wake is prove it where it touches main.rs's fresh-seat path, check it for the hook; trim is check it (the intake row is its measure); the brief words are just do it.
SPLIT: O finishes the red route on its own branch with B's fix, B reads it again; C makes a fresh chair's first turn carry the next pass; E trims LIBRARIAN.md under the intake bar. A and P are left idle on purpose (no busywork).

## His words, verbatim, and their source
His 12-18 23:5x D (`exo_memory/librarian/2026-12-18.md:18`, quoted at `exo_memory/loop/scan_D735_2026-12-19.md:6`): "I want every forward motion through the graph to be one singular run that makes the solution we need, even if it could be broken, because then once harmonia lands it and you see it, you scan it with the room and the original inquiry to see if it matches, if it doesnt, then it goes back into the graph forward motion again to be fixed with a tighter vector. And every time, the orch, and all the panes compact to fresh to save tokens, and this would mean you have to too, and so does harmonia."
His order, same time: "fuck it lets make it the new way first before any other real work".

## Read first
The scan: `exo_memory/loop/scan_D735_2026-12-19.md`, "## The tighter vector for pass 2" (:25-32). This pass builds its first three bullets. Not built here: the `verdict` gate on edges (the running app started 12-18 22:47 local, before the gate landed at 01:01; it goes live only at his relaunch), and gaps 6 and 7 (his calls). The 12-16 rule stands: Harmonia lands NO red code (`map_d733_red_route_2026-12-16-D.md:11`).
D733 stays open and parked at his order (`map_recall_lighthouse_2026-12-18-D.md:10`); its piece 1 is the red route finished here. Check 7's STALE line for it is true and stays until he unparks or closes it.

## The chair's own miss, which is the wake node's evidence
After D735 filed, this chair went fresh and woke at 07:08Z on a keep-warm visit ("from the room, not the keeper, and not work … otherwise reply: ok"). Its carry said "NEXT, FRESH, NO RING COMING: open pass 2". It answered "ok" to that visit and to the next ones at 07:54Z and 08:40Z, and opened nothing until the librarian rang at 08:45Z. So a pointer in the chair's wake is not enough: the only turns a fresh chair gets are visits that tell it not to work.

## The graph
```
red  (O) ──► red-review (B) ─► Harmonia
wake (C)                    ─► Harmonia
trim (E)                    ─► Harmonia
```
Base for every node: c69640fdd (local main: origin 2a86bd4eb plus two record commits). Every BASE line: `BASE: <your own worktree> c69640fdd`, reads included (map and scope fail closed without one). New worktrees go under `C:/consonance-scratch/`, branch `d736-<node>-<letter>`. O continues on `d735-red-O` in `C:/consonance-scratch/O-d735-red` after merging c69640fdd into it.
No `verdict` gate (not in the running exe). A red this pass rings the chair on today's build; the chair will not replan. It forwards the red to Harmonia once every node not downstream of it is in.

## Nodes (disjoint files)

### red, pane O (prove it)
Finish your route from `d735-red-O` (code 6be02cb5d, record a024dbd3f). Merge c69640fdd first.
1. B's hole (`exo_memory/handback/p-d735-red-review-B_2026-12-19.md:9-12`): after the fallback to MAIN no marker is written, so a late hand_on rings the pass again. Write the marker when the fallback reaches MAIN. Red first: B's two probes in `C:/consonance-scratch/B-d735-red-review-ev/probes.diff`, failing on your current head, then green.
2. Your unlanded words go with the code: the harmonia core's red section, BUILDING's "Writing a graph" route, gap 8's ring wording.
3. `mcp.rs:1252` (`hand_on`'s description: "Any red: it rings MAIN") and `mcp.rs:1590` (the server instructions, "MAIN on a red"): reword to the new route (R findings 4, `exo_memory/handback/p-d735-land-R_2026-12-19.md:98`). Your two refusals B ruled sound stay refused.
Mutation over the fallback path; the cargo `graph` tests; `lap-row.test.js`.
Allow: `consonance/src-tauri/src/graph.rs`, `consonance/src-tauri/src/mcp.rs`, `consonance/tools/lap-row.js`, `consonance/tools/lap-row.test.js`, `consonance/src-tauri/brief/core/harmonia.md`, `consonance/src-tauri/brief/BUILDING.md`, `consonance/src-tauri/src/MAP.md`. Hand-back: `exo_memory/handback/p-d736-red-O_2026-12-19.md`.

### red-review, pane B (adversarial read; delivered by the app on O's green)
Re-run your probes against O's new head, the two that found the hole first. Then make it lie again: a late hand_on after the fallback that still rings, a marker written when Harmonia was in fact rung (so a real ring is swallowed), a red that reaches MAIN with Harmonia awake. By test where you can. `VERDICT: GREEN` or `VERDICT: HOLD` on line 3. Allow: none outside your evidence folder. Hand-back: `exo_memory/handback/p-d736-red-review-B_2026-12-19.md`.

### wake, pane C (prove it for main.rs; check it for the hook)
Make a fresh chair's first turn carry the next pass, so F3 holds with no ring from the librarian.
- Your finding (R findings 6): check 7 runs only in the librarian's SessionStart (`consonance/hooks/sessionstart-body.js:271`, `isLibrarianCwd`). Give the chair's wake (MAIN's cwd) the newest scan pointer too: path, VERDICT line, and on TIGHTEN the "tighter vector" heading with its line number.
- That alone would not have fired today (see "The chair's own miss"). The keep-warm visit lives in `main.rs` (`VISIT_ROW`, :2964, and the text it sends). When the newest scan says TIGHTEN and no lap is open since it, the chair's visit must not say "not work, reply ok": it names the scan and its vector as work. Find the narrowest seam (the visit's text for MAIN, or the fresh-seat respawn's first prompt, `fixed_seat_respawn_fresh`, :1189) and say in your hand-back which you chose and why. Keep the visit as it is for every other seat and for MAIN with a lap open.
- Tests: a scan TIGHTEN with no later lap gives MAIN's wake the pointer and a work visit; a scan MATCH gives neither; a lap open since the scan gives neither; the librarian's wake is unchanged; no scan file is loud, not silent.
Allow: `consonance/hooks/sessionstart-body.js`, `consonance/hooks/sessionstart-body.test.js`, `consonance/src-tauri/src/main.rs`. If MAP.md needs a line, write it in your hand-back under "MAP.md line for Harmonia" (O owns MAP.md). Hand-back: `exo_memory/handback/p-d736-wake-C_2026-12-19.md`.

### trim, pane E (check it)
The intake red (R findings 1): `light_the_librarian_worst_case_intake_is_under_145_000` (`main.rs:12049`) went red from C's scan-format section in `brief/LIBRARIAN.md` alone (143556 → 146108 B). The librarian's ruling (scan :29-30): trim, do not move the bar; the bar is a size on his words and moves only at his word.
Keep what a machine reads (the scan path pattern, line 3's two words `VERDICT: MATCH|TIGHTEN`, the "tighter vector" heading) and point to `exo_memory/loop/scan_D734_2026-12-19.md` as the worked example. Cut the prose that example already shows.
Done when that exact cargo row passes on the built binary with at least 435 B of headroom (the live index's growth), figure and command in the hand-back. Do not edit main.rs (C owns it); the row is your measure, not your file.
Allow: `consonance/src-tauri/brief/LIBRARIAN.md`. Hand-back: `exo_memory/handback/p-d736-trim-E_2026-12-19.md`.

## For Harmonia, at the landing
1. Land what the hand-backs say is green, per the 12-16 rule. A held or red node lands its record only, branch kept.
2. Local main holds faf21cf39, c69640fdd and this packet's commit, not yet on origin; they go up with this landing.
3. Tests at landing: the named files (`graph` and `graph_gates` cargo tests, the intake row, `lap-row.test.js`, `sessionstart-body.test.js`) and the install hash; no full suite (release only). Install when the hub is closed. Say in the hand-back that the route and the visit change reach the running app only at his relaunch.
4. Then ring the librarian for the scan. The scan file is committed before the lap's `filed` row (F2).

## Everyone
- Permission to refuse: a node that can't be done as written says so in its hand-back, with why, and hands on; that is a green record, not a failure.
- Map line: one line in `exo_memory/map/<letter>.md`, committed with the hand-back; a source-file change also carries its `consonance/src-tauri/src/MAP.md` line (O owns MAP.md; C writes its line in the hand-back).
- Hand back with `hand_on` only. No model call in this packet.
- His game never pauses a run; no frame-time figures; heavy runs under `heavy-run.js` at BelowNormal (both slots free at 08:5xZ).

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

BASE: C:/Users/nname/Desktop/lighthouse c69640fdd
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/scan_D735_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d735_pass_loop_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/graph_D735.json · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d735-land-R_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/consonance/hooks/sessionstart-body.js · C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/mcp.rs · C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/main.rs · C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/graph_gates.rs · C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/brief/BUILDING.md · heavy-run.js --status · chair_status · git worktree list
NEXT: Harmonia land D736 when the last of red-review, wake and trim is handed on
