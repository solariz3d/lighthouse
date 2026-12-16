# Packet D727: the Rust lap (chair, 2026-12-16 09:2x D)

TIER: prove it — seen at once: no; cheap to undo: no (delivery, gates, the wake). Node scroll is check it if its read finds the work open; node check is a read.

LAP: D727 (the LAP.md row). LEDGER ID: D727. Graph: exo_memory/loop/graph_D727.json.
Shape: fresh (O), stamp (P), gates (E) and scroll (C) build side by side; all four join at review (A); check (B) runs alone. Harmonia (R) lands once review and check are both green.

HIS WORDS:
- 08:50 D, via the librarian's ring (map_all_lighthouse_2026-12-16-D.md:3): "do all of lighthouse work in planned out chunks per lap. No restart till all is done"
- 08:54 D (map :10): "dont try and be cheap work as normal, our fixes should expand our 6 percent to around 6+ hours of work". Normal quality and normal tier: no lowered tier, no skipped check.

THE OBJECT: map_all_lighthouse_2026-12-16-D.md, "Lap 2" (blob fa67137c3, commit 526bab64a), items 1-6 with 4b and 6b. Read your item there yourself. This packet only splits them and gives the code sites a reader found (room-reader, 09:2x). Check each site; lines may have moved.

STANDING FOR EVERY NODE
- No restart, and no swap of the running exe (consonance.exe pid 22796). Never write under consonance/src-tauri/target/. Every cargo build or test uses CARGO_TARGET_DIR under C:\consonance-scratch\<you>-d727\ and runs through `node consonance/tools/heavy-run.js --run --priority belownormal`, in the background, waiting on its notification. The swap is D731's.
- BASE: your own worktree under C:\consonance-scratch\, made from 526bab64ac12b1633f268202b76c3711a51692a3. The hand-back's line is `BASE: <your worktree> 526bab64ac12b1633f268202b76c3711a51692a3` (graph_gates.rs:20).
- Commit by named paths, on your own branch d727-<node>-<you>, only inside your node's allow (graph_D727.json), plus your hand-back, its _evidence and exo_memory/map/<you>.md.
- main.rs is shared by fresh (O) and stamp (P), on disjoint ranges: O owns the fresh-line and respawn code (≈ :8239-8260, :12270-12600); P owns core_seen_at / core_source_lines (≈ :4610-4700, the tests beside them) and the intake test (≈ :11270-11280, :11550-11590). If your fix needs a line outside your range, stop and say so in the hand-back. Don't edit across.
- src/MAP.md: add only your own rows. Harmonia merges the rows.
- Test what you change: the primary path and at least one edge, by behaviour. Name the cargo filter you ran and its `test result:` line.
- Hand back with hand_on. You may refuse any part; write which part and why.
- SPLIT: every pane has a piece. Harmonia lands.

## Node fresh (O): item 1, the fresh line never cuts a reply he has not read
- Sites: retire.rs:142-145 (FRESH_LINE, fresh_line_due); main.rs:12278 fresh_line_tick (ready && inbox == 0 && !leaving && open_tasks == 0, :12282); the watch loop :12425-12443 (mark, fixed_seat_respawn_fresh, audit row); fixed_seat_respawn_fresh :12452-12487; retire_on_spawn :8241; harmonia_respawn_fresh :12563. The reader found nothing in this path that knows whether the keeper has read the last reply.
- Evidence of the defect (map item 1): board.jsonl:78814; the attics 0c0c0c0b-…115b.20261216-072349-740.jsonl, …074412-157.jsonl, …074903-484.jsonl.
- The fix also has to say on the pane that the line fired (map item 1).
- FALSIFIER (map): a seat crossing the line mid-reply still loses the reply on screen.
- Allow: consonance/src-tauri/src/main.rs (your range), consonance/src-tauri/src/retire.rs, consonance/src-tauri/src/MAP.md.
- HAND-BACK: exo_memory/handback/p-d727-fresh-O_2026-12-16.md. Map line: O, D727 fresh, the fresh line waits for a read reply.

## Node stamp (P): items 4 and 4b
- 4, sites: main.rs:4619-4636 core_seen_at (git hash-object --no-filters on to_string_lossy() of a \\?\ path, exit 128 → CoreSeen::NotChecked :4623); header :4668; the "not checked" row :4687, with its test :4823. Seen live in this seat's own CLAUDE.md header today: core/main.md read through \\?\, "git hash-object exited 128". The other hash-object callers (graph.rs:658, :739; graph_gates.rs:157; graph_register.rs:319; mcp.rs:2763, :3014) aren't yours. Read whether each can be handed a \\?\ path and list them in the hand-back; don't edit them.
- 4b, the librarian's ruling (map item 4b): light_the_librarian_intake_is_under_target_with_the_cards_and_the_room (main.rs:11556) is red on D at 5941e7d09: light 144,283 B against strict 141,604 B, 679 B over `strict + 2_000` (:11586). The bar stays. Measure first which side grew: the L391 stamp or D's room data (NEWEST_NOTE_RESERVE, :11273). If it's the stamp, fix the stamp. If it's room data, bring the figures to the librarian in the hand-back and leave the bar alone. It changes only by a named ruling. Falsifier: intake_light green at the base on D with no change means it was the day's notes, not the code.
- Allow: consonance/src-tauri/src/main.rs (your range), consonance/src-tauri/src/MAP.md.
- HAND-BACK: exo_memory/handback/p-d727-stamp-P_2026-12-16.md. Map line: P, D727 stamp, \\?\ hash-object + intake_light measured.

## Node gates (E): items 5 and 6b
- 5: graph_gates.rs:20-24 header ("A BASE line counts only when its commit is the same commit as one of the graph's base shas") against bases() :173-207, which errors when no BASE line matches (:201-203). Your own L370 file. Make the header and the code say the same thing. Which one moves is your call; argue it in the hand-back.
- 6b (Harmonia D726 §1): the graph's ring joins the repo-relative handback to the base checkout (graph.rs:309 in join_packet_message, :358 in end_message; onward at :246), where the file exists only after the land. A and C saw hand_on refuse the repo-relative path. The ring should name the branch, or `git show <branch>:<path>`, until the land. Read p-d726-land-R_2026-12-16.md §1 first.
- Allow: consonance/src-tauri/src/graph_gates.rs, consonance/src-tauri/src/graph.rs, consonance/src-tauri/src/MAP.md.
- HAND-BACK: exo_memory/handback/p-d727-gates-E_2026-12-16.md. Map line: E, D727 gates, BASE header vs bases + ring paths.

## Node scroll (C): item 2, L384's open half
- CHECK FIRST whether it is still open. packet_l384_pane_scroll_2026-12-16.md names your keptscreen node: consonance/ui/term.js (keptScreen ≈1103-1117, resetForReopen ≈1086-1099) and consonance/ui/pane-reopen.test.js. term.js has commits since: 04fb7b8b7 "the kept screen holds only the session before the last gap, and one reopen draws one divider", b234b5065 and 27bf676d1. If those already make the open half true, prove it with a test that fails without them, and change nothing else. If they don't, build the rest.
- Allow: consonance/ui/term.js, consonance/ui/pane-reopen.test.js, consonance/src-tauri/src/MAP.md. Tests gate: consonance/ui/pane-reopen.test.js.
- TIER: check it.
- HAND-BACK: exo_memory/handback/p-d727-scroll-C_2026-12-16.md. Map line: C, D727 scroll, L384 open half.

## Node check (B): items 3 and 6, both look already landed
- 3: main.rs:1557 already sets CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1 in spawn_claude_pane (added by 189d59e40, "Every seat on the main screen"), and a test pins it (≈ :1162). Check that 189d59e40 is an ancestor of f808edd61, the build that is running, and that a live seat's process has it. Then say whether D726's settings.local.json edit was redundant. Don't undo it.
- 6: OWED.md:45, the native door's LOCAL\ backslash. 0888bc1a3 is a notes merge, not this fix. native_door.rs:200 now splits on '\\' and checks segments, and the test at ≈ :419 accepts LOCAL\cc-msg-…. Find the commit that fixed it (c36c38295 per git log -S), check it's in origin/main, and run native_door's tests (cargo filter). The verdict is whether the OWED row is stale, for lap 5 to close. Don't edit OWED.md.
- A read: allow is empty. Your branch carries the hand-back and map line only.
- HAND-BACK: exo_memory/handback/p-d727-check-B_2026-12-16.md. Map line: B, D727 check, items 3 and 6 verified.

## Node review (A): the adversarial read, delivered once fresh, stamp, gates and scroll are green
- Read each of the four branches' diffs against 526bab64a, not their hand-backs' summaries. For each: BLOCKING (wrong behaviour, a test that measures nothing, an edit outside the allow or the main.rs range) or NOTE. Run each branch's named tests yourself once, in your own target dir under heavy-run.
- Allow is empty. Your branch carries the hand-back and map line only. Hand on green with zero BLOCKING; red with any BLOCKING, naming the branch, file:line and the fix.
- HAND-BACK: exo_memory/handback/p-d727-review-A_2026-12-16.md. Map line: A, D727 review.

## Harmonia (R), on the graph's ring
- Merge the four builder branches and B's and A's notes into main (src/MAP.md rows from three branches). Then run the full cargo set and the JS file pane-reopen.test.js, in a separate target dir, not consonance/src-tauri/target. Compare with E's D726 full set: the only red there was intake_light. Credential scan, push-gate.js, push. Nothing installed, no rebuild of the running exe, no restart: the swap is D731's.
- TIER: prove it. HAND-BACK: exo_memory/handback/p-d727-land-R_2026-12-16.md, by call_librarian with a pointer and the ls-remote sha.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

BASE: C:\Users\nname\Desktop\lighthouse 526bab64ac12b1633f268202b76c3711a51692a3

SOURCES: C:\Users\nname\Desktop\lighthouse\exo_memory\loop\map_all_lighthouse_2026-12-16-D.md (awk Lap 2, Lap 3); git -C C:\Users\nname\Desktop\lighthouse show 526bab64a:consonance/src-tauri/src/main.rs (sed 1553-1558, 11580-11588); git show 526bab64a:consonance/src-tauri/src/native_door.rs (sed 194-202); git merge-base --is-ancestor 0888bc1a3 origin/main + git show --stat 0888bc1a3; git log -S on native_door.rs and main.rs (c36c38295, 189d59e40); git log -- consonance/ui/term.js; git ls-remote origin refs/heads/main (63dab2331); room-reader report on the code sites (09:2x)

NEXT: fresh O, stamp P, gates E, scroll C and check B hand_on when their parts are done; review A hand_on when the app delivers it; the app rings Harmonia when review and check are green
