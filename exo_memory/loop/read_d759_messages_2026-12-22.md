# My own read, D759 messages (seat A), before the leads

All by reading at base 9036f9ebd; nothing here is shown by a test yet. Files: `consonance/src-tauri/src/delivery.rs` unless named.

## What is there
1. **The waiting list is memory only.** `Inbox` (1425) is a map of queues with no file. `take_ready_read`, `take_interrupt` and `take_order` pop the message
   BEFORE `inject_to_pane` (2601) writes it, so a close, a crash or a failed write between the two loses it; a failed write leaves a board row only.
   Six callers `push` (delivery, graph, seats, warm); all go through the one method, so the file belongs behind that method.
2. **`/` typed by hand reads as an empty box.** `typed_only` (816) keeps default-coloured cells only; a slash command is drawn blue (Rgb 177,185,249).
   Test 7155 asserts the defect, 7184 is the ignored right one.
3. **The box is looked at in `pane_state` and the paste happens later** in `deliver` (2777), under another lock, with no second look. After a STOP's Esc the gap is seconds.
4. **A chair ring to the librarian carries `[chair:MAIN]`,** so `supersedes` (2092) is true and it takes the Esc path at the door (1897) and in the drain.
5. **Nothing looks again after the write.** `NotSubmitted` / not-seen receipts are returned to the caller once; the drain's own writes end at a board row.
6. **`.lock().unwrap()` on Panes** in some 40 places in delivery.rs and 3 in graph.rs: one panic while holding it and every later delivery panics. The Inbox methods
   instead skip silently on a poisoned lock, which is a message lost with nothing said. `harvest_guard::recover` is the safe one.

## What I would do
- New file `waiting.rs`: the list on disk, whole-file temp and rename, wall-clock times, order kept. A message is marked "in hand" on disk before the write and
  removed only after it arrived; one found in hand at launch is given again and says it may be a repeat. A list that cannot be read is set aside whole and said, never overwritten.
- Load it in setup after `set_dirs`, before the drain thread. `messages_waiting` counts it because it is the same list.
- Read the box inside `deliver`, under the writer's lock, right before the paste; text there means put back, not pasted.
- The librarian is waited for unless the message is a STOP or HOLD.
- After a write, look for the message in the pane's transcript (`PaneTranscripts`); if it is not there after a limit, say so on the board.

## What could break
- A pane not awake yet after a relaunch: the 240 s forced delivery must not count that time, or fail into nothing.
- Visits (keep-warm) should not outlive a restart: stale by then, and `withdraw_tail_if` must still take them back.
- Slash colour: text holds have no limit, so a hint read as text would hold a pane for ever. Narrow it to a row whose content starts with `/`.
- `/compact` and other commands the app sends itself: a repeat after a crash is not harmless, and they have no row in a transcript to be found by.
- Tests that pin source text in delivery.rs, graph.rs, seats.rs (B's) and warm.rs (E's); the lines they quote must stay or be mine to change.
- Lock order: list lock, panes lock, emulator lock. The look inside the paste takes the emulator lock under the panes lock.
