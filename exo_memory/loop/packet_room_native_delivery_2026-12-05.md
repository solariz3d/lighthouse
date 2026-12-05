# Packet L299 (on L; three panes read first, then the build): native Claude Code delivery between seats, in place of paste-and-Enter

TIER: prove it — seen at once: no; cheap to undo: no (it changes how every seat is reached). Category: a gate, concurrency.
(Read pieces are no-suite. The build runs the touched files' own tests and a live probe on scratch sessions. The whole fast suite runs once at the landing.)

## His words (L, 2026-12-05)
- 05:39: "didnt we change consonance and how it sends the packets back and forth? Instead of pasting it into the input box, we used anthropic claude codes native infrastructure"
- 05:43: "LMFAO IT WAS NEVER BUILT"
- 05:44: "i think we should pause all track builder and do the build we should have done first, it helps with usage as well"
- 12-02 01:40, the approval: "yes sounds good. do it all after." (item 1, `loop/handoff_lighthouse_2026-12-02-L.md`, "Approved for after 0.4.42")

## Prior art (open before planning)
- `handback/p-l277-native-A_2026-12-02.md`, the 12-02 "don't switch". Inbound control is per receiver only, and `accept` opens a seat to every session on L.
- `research/room_vs_native_match_2026-12-02.md` (Watch out 1-4) and `research/claude_code_native_catalogue_2026-12-02.md`.
- `loop/packet_room_interrupt_busy_pane_2026-12-05.md` (L295), tonight's stalls: a ring held 262 s, C's pause about 13 min late, and at 11:4xZ a chair message to C queued 531 s and was withdrawn unrendered (board).
- The app's delivery: `consonance/src-tauri/src/main.rs` `gate_or_queue` (:13621 at L295's base) and `unwrap_pasted` (:2799-2830).

## Pieces, read first (disjoint)
1. **A: the native side.** Read the docs verbatim (cross-session-messaging, settings-reference, on 2.1.334 or the installed version). Then answer:
   - Can a non-Claude process (the Rust app) send a native message (socket, inbox file, CLI)? Or must the sender be a Claude session?
   - What sender identity does a receiver see?
   - What does a busy receiver do with a native message: inject mid-turn, queue to turn end, or interrupt?
   - What do `hold` and its release do?
   Register, then run, one probe on two scratch sessions (never a room seat): latency to a busy receiver and to an idle one, and whether an open dialog can be answered by it.
2. **B: the app side.** In `main.rs`, trace every path that pastes into a seat: `gate_or_queue` and its callers, HELD, WITHDRAWN, the D074 composer guard, the address table, the NEXT/ring gates, and keep-warm visits. For each, say where a native send would plug in and which check must stay in the app. File it as a table.
3. **C: the usage side.** Measure what a delivery costs today, from tonight's transcripts: tokens per paste (with its wrapper), re-sends, withdrawn and held messages, and turns that are only "queued/rendered" notices. Then say what native delivery would change, with the number checked or marked inferred. This is his "helps with usage", weighed.

## Then (ruled after 1-3, by the librarian)
Build: the app keeps the address table and every gate, and native carries only the delivery. If 1 shows the app cannot send natively, the fallback is named there, not guessed here.

## Registered before the read
- A message to a busy seat is delivered (seen by the receiver's model) within 10 s, against tonight's 262-531 s.
- No check is lost: every refusal the address table and ring gates make today is still made and posted to the board.
- **Unwelcome outcome, named:** native delivery cannot keep the sender gate (any session on L can reach a seat), or it drops or splits his own draft in a composer. Either one means paste stays, and the native part is limited to what passes.

## D must apply
Any settings or launch change goes into tonight's lighthouse handoff under "D must apply", in the same turn.

## Added 06:0x, his words (06:04-06:05): "if a new msg is sent, there is no queue, it auto stops work of the newest prompt if things had changed" / "for the newest prompt i meant"
The build includes: **a newer order from the chair to a busy pane supersedes the one it is working on.** Whether by native mid-turn delivery (picked up at the next tool step, if A's probe shows it) or by the L295 Esc path, it is delivered at once, never queued. The pane states what it stopped and what state it left (a merge, a commit, a push, an AC run) before it takes the new order. L295's merge/push guard and the draft guard stay. Hand-backs and notices are not orders and keep today's path. Row: a second order to a busy pane is acted on within 10 s, and the first order's work stops with a "stopped at" line.

## Ruled by him, 06:3x (L), after stage 2 (plan §10.2)
- **A room STOP may NOT deny a pending tool in his name.** Native sends use plain priority only, and STOP stays on L295's Esc path. (His pick: "No, plain priority only".)
- **The peer framing is accepted for stage 3.** (His pick: "Yes, it's the truer label".) Switch one seat first and watch whether it questions or refuses orders before a second seat is switched.
- His 06:0x newest-order-wins is then carried by plain native delivery: the newer order is read at the pane's next tool boundary (7.7-7.9 s in stage 2), and the pane stops the old order there, saying where.
- **06:3x, UNCONFIRMED:** the two picks above may be a pane's paste plus Enter landing in the librarian's open dialog (his catch: "someone accidently sent a packet into your question"), not his clicks. Held until he confirms. B's stage-3 build may proceed offline, but nothing switches.
