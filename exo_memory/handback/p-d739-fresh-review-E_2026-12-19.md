# Hand-back: D739 fresh-review (pane E, 2026-12-19)

VERDICT: HOLD (one red row on real rows: the librarian's ring inside a reply to him starts it fresh mid-conversation; the rest holds)
Packet: `exo_memory/loop/packet_d739_pass5_2026-12-19.md`, node "fresh-review" (:46-47), against fresh's items 1-6 (:36-44). Read: branch `d738-floor-C` at f3ea74422 (fresh's code 434263ca2, on floor's d203f2635), in my detached evidence worktree `C:/consonance-scratch/e-d739-fresh-review-ev`. I wrote nothing in C's worktree. Tier: prove it, as a read. The probe rows lived in the evidence worktree, and its file is restored (`git status --short` → empty).

## The HOLD: talking with him wipes the librarian when its ring is part of the reply (items 1 and 2 collide)
- **Code:** `main.rs:20172` marks the librarian on every accepted ring to the chair. `retire.rs:165-176` (`after_hand_off`) then gives Fresh at the first 5 s tick after the turn ends. Nothing distinguishes a ring sent in a turn **his own message began** from one sent in a turn a delivery began (Harmonia's landing, a pane).
- **Today's rows (the librarian's attic transcript, `~/.claude/consonance-attic/C--Consonance-instances-librarian/0c0c0c0b-…115b.20261219-104430-768.jsonl`).** checked: node over that file → his messages at 16:12:59, 16:14:43, 16:16:20 and 16:17:16. At 16:17:16 he wrote, verbatim: "well isnt nothing in motion right now i just checked". Inside its answer the librarian rang the chair (call_chair at 16:18:12.391 and 16:18:18.311). Its Stop came at 16:18:28.758. At 16:18:54 he wrote, verbatim: "well fix the cause of the hitch too, why did it?". Four more messages of his followed (16:21:03, 16:23:47, 16:28:05, 16:30:15), the 10:28 model among them.
- **What D739 does with that turn: Fresh.** checked: `e_probe::e_a_ring_inside_a_reply_to_him_is_not_a_fresh_start`, run through the shipping `cut_at_handback::later_turn_began` and `retire::after_hand_off` on the cut rows → `assertion left != right failed: later_turn=false … left: Fresh` (`C:/consonance-scratch/e-d739-fresh-review-evid/e-probe.log:112-115`). So the librarian goes fresh at about 16:18:33, 21 s before his next message. That message lands in a session that has no idea what "the hitch" is. The composer hold covers only typing at the tick itself, not reading the reply.
- **The withdraw comes too late.** checked: `e_his_next_message_withdraws_only_after_the_fact` → ok. With 16:18:54 in the tail, the rule would withdraw, but the seat has already gone fresh.
- **Control:** `e_control_a_ring_after_the_landing_goes_fresh` → ok. Harmonia's landing ring (16:33:41) began that turn, the librarian rang the chair at 16:34:20, and it goes Fresh. That one is right.
- **What it means:** today, 2 of the librarian's 3 rings were talk and 1 was forward motion. The talk ones are the case his words rule out. His words, verbatim (packet :11): "the user should be able to talk to the instance however much, but as soon as it recieves the handoff within the forward motion graph, that is when it does its real job, then after doing it, compacts".
- **The narrow fix (C's file, the chair's call).** Mark, or keep the mark, only when the turn holding the ring was begun by a delivery into the seat, not by his own message. In the watch: take the last prompt row at or before `marked`. If it carries no app delivery header (`[harmonia:HAR]`, `[pane:X]`, `[third-place]`, `[chair:MAIN]`, `[delivery, from the app`), Withdraw.
- **The red row is `evidence/e_probe.rs`.** It goes green under that fix, and its control must stay green.
- **For the chair, a question, not part of the HOLD:** the same holds for the chair if he says "go" and it dispatches. His model names the chair's dispatch as its hand-off, so I left it.

## What held (each could have come out the other way)
- **Mid-turn: the hand-off turn never withdraws itself, so the trigger does fire.** checked: `evidence/handoff-probe.js` over every hand-off on disk (chair: 3 register_graph turns; librarian: 3 call_chair turns) → 0 of 6 have a counted prompt row inside the hand-off's own turn. The first later row is a ring or his message, 35-978 s later, never a meta or hook row.
- **No token count cuts them.** checked: grep `fixed_seat_respawn_fresh(` in main.rs → one caller, the watch (:12786). Grep for `FRESH_LINE`, `fresh_line_read`, `fresh_line_tick` → gone (C's row too). Harmonia's respawn has its own two triggers, unchanged.
- **The Third Place is never cut.** checked: `mark_after_hand_off` is called only with MAIN_SID or LIBRARIAN_SID (:20172, :22947). The builders' mark path returns early for every fixed seat, the Third Place included (`main.rs:19592`, `fixed_seat_cwd` includes THIRD_PLACE_SID at :14213). No watch is started for it.
- **Harmonia and the builders.** checked: the hunk headers of `git diff d203f2635 434263ca2 -- main.rs` touch only `harmonia_respawn_fresh` (the two emits packet item 4 asks of "both respawns") and a doc line. `retire_after_ring`, `retire_respawn` and Harmonia's watch are not in the diff.
- **Never coming back.** checked by reading: the marker is spent at the top of `retire::on_spawn` (:69) before the move, so a failed move cannot loop the watch. The watch thread outlives the respawn (STARTED per app run). A spawn that fails emits `reopen_failed` and refuses what was held, each sender told.
- **The lap close.** I agree with C's one case (a lap run with no `register_graph`). I found no second one. A chair whose marker talk withdrew now carries its thread until its next dispatch, with Claude Code's own compact as the backstop, which his 10:3x words accept.
- **The kept screen, varied.**
  - checked: C's `term-kept-screen.test.js` against base ea7010df0's term.js in `evid/head-ui` → 6 passed, 3 failed: the same three reds C reports, reproduced independently.
  - Against f3ea74422 → 9 passed.
  - The backend emits no `pane-exit` for the killed old child (`on_pane_exit`: `still_ours` is false once the pane left the map, :14225), so nothing releases the hold early.
- **Cargo, my own build** (different worktree path and filter set). checked: `heavy-run --priority belownormal … evid/cargo.sh e-probe.log -- e_probe d739_hand_off_tests retire::tests` → 39 passed, 1 failed (`e-probe.log:122`). That is C's 37 rows green, my control and withdraw rows green, and my one finding red. 8 warnings, the same as C's count.

## Smaller findings (not the HOLD)
1. **A hand-off that never arrived still marks the seat.** inferred, by reading:
   - The librarian is marked at :20172, before the write. When `inject_to_pane` fails (:20200, "call_chair -> Main FAILED") the marker stands, and it goes fresh after a ring the chair never got.
   - The chair: `deliver_roots_exec` returns its "N root(s) … each goes through" reply before the delivery thread runs (`graph.rs:1310-1317`). A dispatch whose every root then FAILS still marks the chair. The board rows ask for a re-registration that the blank chair has no reason to make.
   - Narrow fix: unmark on the Err arm. For the chair, mark from the delivery thread on the first `Fired(Ok)`, which needs a hook in graph.rs (O's file).
2. **A marker standing at app close wakes the seat fresh after talk.** inferred: `on_spawn` reads no transcript (C's existing row `retire.rs:212` shows it retires whenever a marker exists). If he is talking with a marked seat and closes the app before the watch reads that seat Ready, the relaunch starts it fresh. This is narrow and inherited from the lap close's "mark while busy". Fix: run `later_turn_began` at spawn too.
3. **A builder's fresh start, unchanged by D739 and outside its allow.** checked: `evidence/kept-probe-rows.js` drives the builder's sequence (no `pane-respawning`, as `retire_respawn` sends) → on a bare start the last reply is LOST. On a late word it is kept (`evid/kept-probe.log`). D738's observed loss was on builder B, and these rows do not explain it, so the next look at a builder's fresh start decides.
4. **Pre-existing.** "left alone: its brief is missing; the marker stands" (:12803) re-fires every 5 s, each time with a "went fresh" board row. The old lap close did the same.

## Corrections, mine
- My first read of `librarian_call_exec` took a comment at main.rs:17286 to mean it is the call_librarian actuator. If so, rings *to* the librarian would mark it. Reading the CallChair arm (:22885-22892) showed it is call_chair's, so that worry was wrong.
- My first builder row checked only that the reply was kept. Against base term.js, the late-word failure C reports is the divider order, not the reply. So my "late word: kept" for builders says nothing about where the divider lands.

## Peak context
`node C:/consonance-scratch/c-d738-floor-ev/peak-since.js ~/.claude/projects/C--Consonance-instances-sibling-07b8a48f/a2122153-a37e-41a6-a86f-534267ec0565.jsonl 2026-12-19T16:58:00Z` → requests 49 | first 42,401 | **peak 157,433 tokens**.

## Left on disk
- Evidence worktree `C:/consonance-scratch/e-d739-fresh-review-ev` (detached at f3ea74422, clean). Remove it once the HOLD is settled.
- Evidence folder `C:/consonance-scratch/e-d739-fresh-review-evid`. It holds the transcript slices with his words, so it stays out of the repo.
- My worktree `C:/consonance-scratch/e-d739-fresh-review` (branch `d739-fresh-review-E`).
- Cargo artifacts for my path went into C's target dir `c-d737-target`, the shared cache, as a separate crate path. Nothing is running.

BASE: C:/consonance-scratch/e-d739-fresh-review ea7010df0
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d739_pass5_2026-12-19.md (:1-47, :66-73) · exo_memory/loop/packet_d738_step2_2026-12-19.md (:42) · C:/consonance-scratch/c-d738-floor/exo_memory/handback/p-d739-fresh-C_2026-12-19.md (read at f3ea74422) · git diff d203f2635 434263ca2 (retire.rs, main.rs, term.js) · consonance/src-tauri/src/retire.rs (:14-45, :64-77, :165-176, :195-230) · main.rs (:8638-8655, :12755-12845, :14200-14262, :14740-14743, :19395-19398, :20150-20205, :22880-22892) · cut_at_handback.rs (:215-252) · graph.rs (:1281-1335) · consonance/ui/term.js (:1225-1266) · consonance/ui/term-kept-screen.test.js · librarian attic transcript 0c0c0c0b-…115b.20261219-104430-768.jsonl (16:05-16:45Z) · chair transcript 0c0c0c0a-…0a01.jsonl and attic · C:/consonance-scratch/e-d739-fresh-review-evid/e-probe.log, kept-probe.log
NEXT: chair route fresh's HOLD to C (the librarian's talk-begun ring, red row evidence/e_probe.rs) when this is handed on
