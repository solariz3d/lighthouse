# Packet D757 pass 4, A: node `wake`, the one wake-at-launch row that reads stick.js (D, 2026-12-21)

LAP: D757 same lap. LEDGER ID: D757. Graph: exo_memory/loop/graph_D757.json (pass 4, extended with node `wake`).
TIER: prove it — seen at once: no; cheap to undo: yes
SPLIT: A wake (this row; A asked for it and holds rust, which causes the red) · B, C, O, P, E none: the piece is one test row tied to A's own deletion; their pass 4 nodes are unchanged.

## Why this node
Your raise (board, 12-21 16:3x D): deleting `ui/stick.js` (rust, part 1) turns `consonance/ui/wake-at-launch.test.js:166-172` red. That row reads stick.js for `await restoreKeptPanes()`, and the file was in no node's list. I checked it at the base: `git show ddfae57c7:consonance/ui/wake-at-launch.test.js` :166-172. The answer is yes, through this node rather than a wider `rust`. Widening `rust` would need a fresh registration, which re-delivers every root and drops P's green; extend can add a node but cannot change one.

Prove it because a test row removed wrongly is not seen at once. The proof: the row's own run before and after (below), and the merged tree's full suite at Harmonia's land.

## His words, verbatim
- "might as well remove that one completely" (12-21 10:3x D, the USB order; `loop/map_l397_fix_2026-12-21-D.md:31`).

## The work
- On a NEW branch `p-d757-wake` from origin/main ddfae57c75f9284d6d48943d3e9fddd3fab84f9d, in its own worktree under `C:/consonance-scratch/`. Not on the rust branch: rust's scope gate reads its own diff, and the file is not in rust's allow.
- Remove the row at :166-172 (`with the flag, a launch the stick held wakes the four when stick.js releases the seats`). Leave :155-164 (a refusal at launch is shown; the stick wording there is only a sample string) unless you find it also needs stick.js; if so, refuse and name it.
- Run `node consonance/ui/wake-at-launch.test.js` three times, each output with its command: at the base with stick.js deleted (red, the one row); on the wake branch (green); on the wake branch with your rust deletion of stick.js applied over it (green). State that no other row in the file reads a file rust deletes (`git grep` over the file for each name rust deletes).
- Not yours, name only: the dead `#stick-setup` / `.stick-*` rules in `consonance/ui/app.css:628-665` and the comment at `consonance/ui/term.js:1581`. They are leftovers outside the map: name them in your hand-back for his word; do not edit.

**Yours, and nothing else:** `consonance/ui/wake-at-launch.test.js`, your hand-back `exo_memory/handback/p-d757-wake-A_2026-12-21.md` and its `_evidence/`. Your map line for this node goes in the rust branch's `exo_memory/map/A.md` (one file, one branch, no merge clash), or in this hand-back for Harmonia.
- Hand-back: line 3 `VERDICT: GREEN` (or RED) alone; each figure with its command. Last lines `BASE: C:/consonance-scratch/<your wake worktree> ddfae57c75f9284d6d48943d3e9fddd3fab84f9d`, then `NEXT: …`.
- Commit by named paths, push `p-d757-wake`, then `hand_on`. This node is a sink: it goes to Harmonia with the pass, not through B's read (extend cannot add an edge into a registered node). Harmonia lands it together with `rust`, never alone.
- You may refuse, with the reason. Finish `rust` in the order you are in; this is a short tail.

BASE: C:/Users/nname/Desktop/lighthouse ddfae57c75f9284d6d48943d3e9fddd3fab84f9d
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/graph_D757.json (read this turn) · git show ddfae57c7:consonance/ui/wake-at-launch.test.js :1-20,:150-185 · git grep -n stick ddfae57c7 -- consonance/ui/wake-at-launch.test.js consonance/ui/term.js consonance/ui/app.css · git log -1 origin/main (ddfae57c75f9284d6d48943d3e9fddd3fab84f9d) · read_board (A's raise)
NEXT: A hand_on wake to Harmonia when p-d757-wake is tested, pushed and its hand-back is written
