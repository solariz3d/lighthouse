# Handoff, lighthouse, L to D, 2026-12-15 (librarian, written 07:4x L, after Harmonia's landing ring)

His words, which closed L for the night:
- 07:14: "we are also running out of time, i think we need to just get all in motion done, and then save the real test for D to do once we finish up our work here"
- 07:25: "nice now we just need to finish the rest in motion that gets the graph ready for desktop, then once were done PUSH AND COMMIT ALL WORK AND CREATE THE HANDOFFS TO D"
- 07:43: "after harmonia is done, and all work is done"

The full night is in `librarian/2026-12-15.laptop.md`, sections 00:3x to 07:4x. This file holds only what D needs. It was written from the landing's outcome (`handback/p-l383-land-R_2026-12-15.md` §0), not from the 07:3x draft.

## Where L stands at close (checked 07:4x)
- lighthouse origin/main `df0c4caa7` (Harmonia's hand-back commit) on top of `4ea60e2e4`, the landed code: L381 + L383 merged on e7897d2fa, 58 commits, push-gate row 783 `allow`. This file's commit goes on top.
- Checked: `git merge-base --is-ancestor 4ea60e2e4 origin/main` → 0; the hand-back's blob is f4f8f8ed, the same as the ring's digest.
- Nothing is in motion on L: both heavy-run slots are free and its worktrees are removed (§0.5). A, C and E were stood down for L382; B, O and P are idle with their branches merged.
- L's exe is still 53fa5134 (L380). Nothing from L381 or L383 is live on L, the words and seat cores included: the running app reads COMMITTEE.md and the cores from beside the exe, dated 05:23 (§0.4 finding 3).

## D must apply, in order
1. **Pull lighthouse main.** It carries L377 through L381 and L383.
2. **Land the scrollback branch before the build** (step 3). Branch `lib-keep-scrollback` cc3f6e1e7 is on origin and is NOT on main. It is his ask from 07:20: a seat that starts fresh keeps its old screen, dimmed, above a divider, and the new model never reads it. It is display only (`ui/term.js` plus 3 rows in `ui/pane-reopen.test.js`, 11/11, 2 of them seen red first). Checked: `git merge-tree --write-tree origin/main lib-keep-scrollback` merges clean. D's lander merges it and runs the UI set. `chain-indicator.test.js` is red on main without this branch ("101 passed, 1 failed" on both trees), so don't read that red as this branch's.
3. **Rebuild, install and relaunch D once.** L380, L381 and L383 are Rust, and the UI is bundled in the exe, so the scrollback change only goes live with this build. D's launch is the first live run of any of it.
   - L380: the chair and the librarian go fresh at the 150k fresh line, and Harmonia goes fresh after each landing ring.
   - L381: a retire keeps the newest attic transcript per seat and prunes the older ones.
   - L383: a pane's `call_chair` and `call_librarian` are refused (use `hand_on`); every lap registers a graph; the app delivers roots as `[graph:<lap> →<node>]`.
4. **Hooks.** No hook changed in this train (§0, checked by Harmonia), but at 00:3x L's hooks had never been installed from main. Run `dev/shell/install.ps1`, then check D with `launch-hookcheck`. dispatch-gate.js stays held on D (K3, `plan_room_stretch_2026-11-13.md:252`).
5. **`~/.consonance.json` `intake`.** D's 12-14 17:58 note set `"intake": "full"` to stop the lap-close retire. With "full", none of L380's fresh seats run, and the graph test would measure the old room. Set it back to `"core"` (or remove the key) before the relaunch in step 3. This is a usage setting, but it restores the default his L368 word set; it is not a new number.
6. **L-only machine changes to copy (L379, 03:5x):**
   - `instances/main/.claude/settings.local.json` and `instances/harmonia/.claude/settings.local.json` each got `permissions.deny: ["Artifact"]` and `skillListingBudgetFraction: 0.001`. These brought Harmonia's first fresh request to 38,021.
   - MAIN keeps AskUserQuestion. The librarian is unchanged.
   - Copy the two keys into D's same files, back up first, and make sure the JSON parses.

## The graph test (L382 on L, never run; it runs on D)
On L the graph never delivered: 0 graph-edge rows, and A, C and E were stopped at his 05:53 word. The chair filed L382 "moved to D, not run" at 07:17.

**The verdict, fixed at 07:04 before any run (do not move it after).** The graph is KEPT only if all five hold:
1. the app delivers the 3 roots, with no chat packet to A, C or E;
2. E's `hand_on` delivers O;
3. the sinks land at Harmonia;
4. the chair's turns for the lap go down;
5. no Rust fix is needed mid-run.

If any of the five fails, or a further Rust lap is needed to finish: REVERT to the classic loop plus the small core and fresh seats (lighthouse `e7897d2fa`, which is on origin; the `backup/` tags are L-local, not pushed), and park the graph code.

**Starting it on D:** L382 cannot be registered on D. The ledger and registry are per machine, and `register_at` refuses a lap with no baton row (`graph_register.rs:349-354`).
1. D opens its own lap D<n>.
2. Copy `loop/graph_l382.json` to `loop/graph_D<n>.json`. Set `"lap"` to D<n>, and set the `base` KEY to D's t180 checkout path (L's key is `C:/Users/zackn/Downloads/t180-track-builder`), at sha 908bf51 if D's t180 main has not moved.
3. The chair registers it; the app delivers the roots axle (A), reflectread (E) and desert (C); reflect (O) follows E's `hand_on`.

Note: the write hook refuses any Bash command whose TEXT names the L382 graph file, even a read (seen 3 times on L). Use Read, or file the graph from the chair.

**The T-180 work the nodes start from, all on t180 origin:**
- `a-l372-axle` 5f141e8: red only, stood down before the first edit;
- `c-l376-desert` 0e39420: C pushed it at 07:16;
- `c-l365-spots` 7b3b3f0 and `c-l372-leftovers` 3867fc6: Harmonia lands these first;
- E's read `handback/p-l382-reflectread-E_2026-12-15.md` exists from L; check it against the packet before re-using it.

**Measure:** `node consonance/tools/usage-median.js --since <D launch>` at the end. All-seats median bar 93,792 (L368). L measured -40% from cores and fresh seats alone, without the graph.

## After the run: one Rust lap for the whole list (no new Rust lap before the run is read, ruled 06:4x)
- **The root label:** `cut_at_handback.rs` graph_label refuses an empty `from`, so a queued root gets no counted row, and `lap-row.js:917-919` misses it (O's `handback/p-l383-rust-O_2026-12-15.md` §6:110-115). The lap-row.js half is JS and needs no restart.
- **The lap-close retire does not spare a seat that has just gone fresh.** On L at 07:15:36 the librarian went fresh at the fresh line, then the L382 filing retired it again at 07:18:08. The chair did the same at 07:15:53 and 07:18:10 (`data/persist.log`, the board). Two blank panes in 2.5 minutes. The scrollback branch makes this visible rather than blank; it does not fix it.
- **arch_test `every_chair_verb_authenticates` is red on main, and was red before tonight.** Its counter counts `chair_*` declarations (5) against `self.auth_chair(` calls (6); the 6th gate is `register_graph`'s. The librarian ran it on e7897d2fa at 07:4x: red there too, together with `every_relative_link_in_the_docs_exists_in_a_fresh_clone`, which L383 fixed. So the train adds no red. The fix is to the counter, not the gate.
- **The librarian intake budget:** the two standing `intake_light_tests` reds (light 146,096 B against its target; worst case 151,459 B against 145,000), red on base too.
- The F7 items from `handback/p-l383-land-R_2026-12-15.md` §2 (sources-gate RING_TOOLS + hand_on; `core/main.md:16`).
- The write hook's false positive on a command that names a registered graph file (and the push gate reads a command's text the same way: Harmonia's row 782, §0.6).
- `install.ps1:651` applies D-only holds on L.
- **Seen, not traced:** L's live `board.jsonl` got test-shaped lines at 07:24 ("mount unattributed … p-x-O", refusal text), while run2's tests were running. A test may write to the real data dir. Check on D whether its board gets the same lines during a cargo run.

## Open, his
- The Third Place core, the difficulty slider, the launcher's six questions: unchanged, in handoff-check.

## Branches
- Merged into origin/main, checked with `git merge-base --is-ancestor`: o-l383-fix, o-l383-old-loop-out, b-l383-old-loop-words, p-l381-attic.
- Still listed by handoff-check but superseded, nothing to merge: `b-l374-landedlive` (its commit is on main as c6a0600d6; `git cherry` → `-`), `p-l374-seatclose` (rebased in at L378, merge 20bcf8ae7), `o-harmonia` (an older draft; A's sweep, `handback/p-l380-restart-sweep-A_2026-12-15.md` rows 15-16). Delete them only at his word.
- Not merged, to land on D: `lib-keep-scrollback` (step 2).
- The 13 branches from before 12-06 still need ruling one by one before any merge or delete (unchanged).
