# Packet L403, landing: Harmonia (R): the green, the cost sheet, and the idle shots held for his look

LAP: L403 — the landing of the smooth world's first lap (T-180 and the room)
When the app rings that L403's pass is in: 9 nodes, three of them joins (greenlook, sheet, shotpage). Or earlier, for the green alone: if greenlook is GREEN and the other two are late, the chair rings you with a MID-LAP LANDING line; then item 1 lands and installs by itself, and the rest follows on the app's ring.
TIER: prove it (install, push, deletes) — seen at once: no; cheap to undo: yes
SPLIT: none: one lander, one landing, at the lap's end; the six builders' parts are joined already.

## His words
- 01:58: "also noticed a bug in a clip i noticed of the hub, the shubry , the greenery, it needs to render in at a further distance fully by a solid amount to avoid pesky pop in with it" (the rest of it waits: `loop/map_greens_mist_heat_2026-12-23-L.md`)
- 01:41: "we need to optimize it to be as smooth as butter" (`loop/plan_world_fast_first_2026-12-23-L.md`)
- The idle shots, 01:56, whole in `loop/map_idle_shots_2026-12-23-L.md`; the librarian's M7 there: "He sees a page with one picture of each shot, by day and at night, before it lands. What he does not like goes."
- HIS, 04:14: "what is taking so long btw, over relying on tests again there is no way?" (`loop/cut_l403_later_2026-12-23.md`). So this packet was shortened at 04:2x, before it was sent.

## What lands
1. **The green, on T-180 main:** branch `p-l403-greens`, if greenlook's hand-back says `VERDICT: GREEN` and its gates are green, or red at `map` only (next section).
   **With it, the rail gap, on T-180 main:** branch `lib-l403-railgap`, 542fc2956047a727d071de6fb2ec01719453f70f, one commit on d34b89c: the hole in the wall and rail where the ramp comes up on to the hub's roof, which he saw at 04:39. The librarian's own fix (`loop/note_l403_railing_2026-12-23.md`); it is no node of the graph, so the app's ring does not name it. It goes in the same merge as the green, and lands without it if the green stays out. I tried the merge: against `p-l403-greens` only `CHANGELOG.md` conflicts, keep every entry; against `b-l403-shots` nothing does. Its test is `app/test/hub-roof.test.js`: run it on the merged tree, and look at that corner of the roof in your one look.
2. **The room's side, on lighthouse main:** `e-l403-sheet` (the bench and the page `loop/sheet_world_cost_2026-12-23.md`), then the records and bench changes on `p-l403-greens-rec`, `b-l403-shots-rec`, `o-l403-rec`. Each pane's earlier branch is inside a later one; check that with `git merge-base --is-ancestor`, and merge whatever is not.
3. The MAP.md lines the hand-backs carry for you, in both repositories.

## One red I accept, by name: the `map` gate at greenlook and at shotpage
The app's ring will say "land NO code" from these two. For this one gate that is my mistake and not the work's. I wrote their file lists as `app/home/world/**`, and the gate reads that as "may write a MAP.md in there" (`consonance/src-tauri/src/graph_gates.rs:287`), so it asks for the row in the commit and never opens the hand-back's section. T-180 has one MAP.md, at its root, outside both lists. B found it; shotpage went red on it at 04:4x with its other six gates green.
So the check is yours, by hand, before the merge:
- `git diff --name-status <base> <branch>` on both of the node's branches: every source file added or deleted has its line under the hand-back's "MAP.md lines for Harmonia". A file without one: write the line yourself from the file's head, and say so.
- Any other gate red at either node, or `map` red for another reason: this section does not cover it. That node's code stays out, and you say why.
- It frees greenlook's code, and shotpage's now that he has looked (next section).

## The idle shots land too (added 05:0x: he has looked)
**HIS, 05:00:** "dont show the craft in the cave as an idle screen". Nothing else named, so the other 63 stay (`loop/note_l403_shots_his_picks_2026-12-23.md`).
- **Branch `lib-l403-shots`, b68a5be5cbd8a0037ea532bc18693e9f477dbf8f,** one commit on B's dd184ff. It takes the place of `b-l403-shots`, which is inside it.
- **Don't hold the green for it.** Finish the step you are in. Then merge the shots on top, on T-180 main. **One build and one install at the end, with both.**
- I tried it against your train at 982a07f: no conflict. On the branch itself I ran world-idleshots and world-idlecam, 46 of 46, and world-idleclear-hub, world-idleclear-land and world-solids, 9 of 9. Run those five on the merged tree.
- The new look is only for them: let the hub sit until the idle cameras start, and watch a few cuts with no page error. The cameras run the new 63, not the old twelve.
- The room's side of it, `b-l403-shots-rec`, lands as item 2 says, now with the shots on main beside it.

## The green costs frames, and it lands anyway: my ruling
P left this for me to weigh. One round, on this machine: the turn of the ring went from 9.1 to 10.4 ms in the median and from 14.2 to 19.7 at p95 (`handback/p-l403-greenlook-P_2026-12-23.md`, "The timing"). It lands, because it mends what he asked for, one round gives a direction and not a figure, and one number turns it back (`FULL` in `kit/thin.js`). Put the cost in your hand-back in those words. E times it properly after this landing, on the chair's ring.

## What does NOT land
The curved ramp, `lib-ramp-curve`: it waits for his word. Leave its branch and its worktree alone, and the librarian's other `lib-*` folders.

If one of the three joins is HOLD or RED, the other two still land. Say which stayed out.

## Checks
- The touched files' tests on each merged tree, in parts that run side by side; two heavy slots, no more. **No full suite:** it stands from this morning's landing and runs once per release batch.
- The builders proved less than their packets first asked, at his word. What replaced it is in `loop/cut_l403_A_2026-12-23.md` and the same name for B, C, E, O and `later`: check them against those. A piece not timed or not flown is not a red; it is a line in your hand-back.
- The four timing rows that stood red on L at the last landing are known (`handback/p-d760-landing-R_2026-12-23.md`, sections 5 and 6). Any other red is new: look at it before anything goes on main.
- Before the push: the credential scan (`push-gate.js`), and a look through both diffs for his email, lap ids or room paths in T-180, words of his in T-180, other makers' names or pictures, and any private project.
- One look at the hub from the merged T-180 main in the headless page: it opens and the garden stands (the idle cameras have their own look, above).
- Only if the machine is quiet at the end: `drag-frame.test.js` alone on T-180's plain main as it was before this landing, once, for your own question about row 7. It holds nothing up.
- No run without an end of its own at 6 minutes, a build apart.

## Install, on L only
Build and install T-180 main when no `t180-track-builder.exe` is running; never close it. Keep a copy of the present program beside it first, as at the last landing. If it is open, leave the build ready and say so. No public release, no version on GitHub's releases page. Nothing on D.

## Leave nothing behind
Once a branch is on GitHub or in main, its worktree under `C:/consonance-scratch/` named `*-l403-*` goes, and so do the `*-l403-out` folders. Before removing one, look in it: no uncommitted work, and no junction or link (a removal follows a link and empties what it points to). Only this lap's folders. Everything else there is somebody else's.

## READ FIRST (paths under `exo_memory/`)
1. His words, above, and the three maps they stand in.
2. `research/fast_worlds_hub_and_game_2026-12-23.md`: what the sheet is for.
3. The three joins' hand-backs: `handback/p-l403-greenlook-P_2026-12-23.md`, `handback/p-l403-sheet-E_2026-12-23.md`, `handback/p-l403-shotpage-B_2026-12-23.md`; then the six behind them, their "What P/B must look at" lines.
4. `handback/p-d760-landing-R_2026-12-23.md`: your own, the last one.
The hand-back names which of these you opened.

## Hand-back
`exo_memory/handback/p-l403-landing-R_2026-12-23.md`: what is on main in each repository, by commit; the tests' figures with their commands; what stayed out and why; whether it is installed; what was removed and what was left. At most 6000 bytes. Everything pushed by 07:45; this machine goes off at 08:00. If time runs short: push first, install second, clean up last.

SOURCES: exo_memory/loop/start_smooth_1_2026-12-23-L.md; exo_memory/loop/map_idle_shots_2026-12-23-L.md; exo_memory/loop/graph_L403.json
NEXT: Harmonia lands and rings the librarian with exo_memory/handback/p-l403-landing-R_2026-12-23.md when the app rings that L403's pass is in
