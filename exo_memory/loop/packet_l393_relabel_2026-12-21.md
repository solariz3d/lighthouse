# Packet L393, node relabel (P, root, sink): the fix pass for Harmonia's red 2

LAP: L393 (LEDGER ID: L393). The fix pass after Harmonia's HOLD, `exo_memory/handback/p-l393-land-R_2026-12-21.md` (b40057656). Red 1 (core-names) is already fixed on main at 227c4fe90: core-names is 5/0 there.
TIER: check it (the amended tier, map_blender_world_2026-12-21-L.md:218: a next-pass fix runs at check it, which means the touched tests only).
SPLIT (the graph, `exo_memory/loop/graph_L393.json`, registered fresh for this pass): one node, yours. Harmonia lands it, then pushes.

## READ FIRST
- Harmonia's hand-back, `exo_memory/handback/p-l393-land-R_2026-12-21.md`: :3-6 (the two reds), :78-82 (the test table and its fix lines).
- `exo_memory/research/INDEX.md`: scan it, and say in the hand-back whether anything in it bears on this node. A plain "nothing" is fine.
- The hand-back carries a `READ FIRST opened:` line.

## The node: two one-line brief edits on your kept branch
Work in your kept worktree, `C:/consonance-scratch/p-l393-readfirst` (branch p-l393-readfirst, at 40b0460bc on def871239). Add one new commit. Files you own: `consonance/tools/consumer-relabel.js` and `consonance/src-tauri/brief/core/main.md`. Your BUILDING.md item stays as it is.
1. **consumer-relabel.** Your READ FIRST item in BUILDING.md adds a 25th line that names the keeper, and `consumer-relabel.js` registers 24. Classify the new line in consumer-relabel.js, the way its neighbours are classified. Measure it: `node --test consonance/tools/consumer-relabel.test.js` on your branch, red now (I ran it: "25 lines still name the keeper (expected 24)"), green after.
2. **The chair's core gets the shared line** (the librarian's ask; shared.md:39 already carries it). In `consonance/src-tauri/brief/core/main.md`, as the last bullet of the section `## The loop`, add exactly:
   `- **Trust the process; build** (his, 12-21). I write packets by it: a forward node is just do it (build, one smoke run, hand on); the next pass fixes at check it; prove it only on named rows. No clock.`
   Measure it: `node --test consonance/tools/core-names.test.js` on your branch stays 5/0. main.md is 11,203 B now, against the 12 KB cap.
- You may refuse either item, with the reason in the hand-back.
- The verdict line is the bare form, alone on its line: `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`.
- Map line: `exo_memory/map/P.md`. No source file is added, so MAP.md doesn't change.
- Hand-back: `exo_memory/handback/p-l393-relabel-P_2026-12-21.md`, with `BASE: C:/consonance-scratch/p-l393-readfirst def871239ca8488ddd0fc33c809b24273aa2879e`. It tells Harmonia: land p-l393-readfirst (your 40b0460bc plus this commit), run the touched tests (consumer-relabel, core-names), then push. The push was held only on these two reds (p-l393-land-R :89-95). Install the brief by the usual path.

BASE: C:/Consonance/lighthouse def871239ca8488ddd0fc33c809b24273aa2879e (the graph's base; your BASE line names your worktree at this sha)
SOURCES: C:/Consonance/lighthouse/exo_memory/handback/p-l393-land-R_2026-12-21.md · `node --test consonance/tools/core-names.test.js` (main, 5/0) · `node --test consonance/tools/consumer-relabel.test.js` (in C:/consonance-scratch/p-l393-readfirst: red, 25 vs 24) · C:/Consonance/lighthouse/consonance/src-tauri/brief/core/shared.md (:39) · C:/Consonance/lighthouse/exo_memory/loop/map_blender_world_2026-12-21-L.md (:218)
NEXT: P hand_on exo_memory/handback/p-l393-relabel-P_2026-12-21.md when both tests are green on p-l393-readfirst
