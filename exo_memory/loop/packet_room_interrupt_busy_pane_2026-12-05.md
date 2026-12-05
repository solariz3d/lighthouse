# Packet L295 (on L; two panes, read first, then one build): a stop or hold reaches a busy pane, and a pause stops the work turns

TIER: prove it — seen at once: yes; cheap to undo: no (an Esc that lands mid-merge, mid-push or in his half-typed draft leaves state behind). Category: concurrency, a gate.
(The touched files' own tests, plus a live probe on one scratch pane. Whole suite once at the landing.)

## His words (L, 2026-12-05)
- 01:48: "bruh didnt i say no track builder work until the restart or when the usage work is done"
- 01:50: "do you think it would be ideal to some how, change how queued inputs work, if a new input is sent, the pane or seat should stop current work and intake the input"
- 01:57: "but you think that is worth it?" Ruled then: the rule only (a pause is stop, never finish). Ruled again at 02:0x, after the second late delivery: build it. The record is `loop/packet_room_usage_slim_seats_2026-12-05.md`, "Added 01:4x", item 3.

## What happened, checked
- The pause reached C queued behind its turn; C built to 01:07.
- The librarian's push hold to A was sent 08:02:57Z, held 262 s by the queue, and delivered 08:07:19Z. A had pushed origin main 8ef57dc57 at 08:05:54Z.
- B was woken at 01:43 by a keep-warm visit sent as a work turn. That path is `main.rs`:15178 and :15226 (D628: "a seat the pulse names as OWED gets a work turn in place of the visit"). It fired while the room was paused.
- The holder is `gate_or_queue` (`main.rs`:13621). It also guards his own typing in the composer (D074); that guard stays.

## Pieces (disjoint files)
1. **Pane A: the interrupt (`main.rs`, `gate_or_queue` and its callers).**
   - First, a probe on one scratch pane, not a room seat: what a busy Claude Code pane does with (i) text written mid-turn, and (ii) Esc then text. Write down what is seen, with the transcript lines.
   - Then build: a message marked STOP or HOLD (the chair's and the librarian's only) sends Esc, then the message, at once. Every other message is unchanged and still queues.
   - D074 stays: if his own draft is in the composer, the interrupt waits for it and says so on the board. It never clears his text.
   - Rows that prove it: a STOP to a busy pane is delivered within 5 s; an ordinary ring to a busy pane still queues; a STOP with his draft in the composer does not send Esc and is posted as waiting; a STOP to an idle pane is delivered as a normal message.
2. **Pane B: the work turn under a pause (read first; `main.rs`:15170-15230 only).**
   - Trace: what set B as OWED at 01:43, and whether that count was wrong. File it as `loop/stall_trace_work_turn_2026-12-05.md`.
   - Build, if the trace agrees: while the room is paused, an OWED seat gets the plain visit, not a work turn. Rows: paused and OWED gives a visit; not paused and OWED gives a work turn, as today.
3. **Landing (the chair names the pane):** merge, build and install, the whole fast suite once, then the live probe again on the installed build. Push only through the push-gate, and only when nothing is waiting on his word.

## Registered before the run
- A STOP or HOLD to a busy pane lands within 5 s (tonight: 262 s, and about 13 min for C's pause).
- No turn is lost: after the interrupt, the pane states what it was doing and where it stopped (a merge, a push, an AC run) before it takes the message.
- **Unwelcome outcome, named:** an Esc that lands in his composer and drops or splits his draft, or an interrupted push or merge left half-done with no line saying so. Either one means the build is reverted before anything else.

## D must apply
The same build on D at its next session. This goes into tonight's lighthouse handoff with L294.
