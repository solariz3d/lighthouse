# Plan: why an order stands in a pane's box without being entered (L, the librarian; for D, before the first lap)

**His word, 07:34:** "but what makes that bug happen? we should save a plan to figure that out, when a packet idles without entering". And 07:31: "i had to manually send a packet to A just noticed now".

## What happened tonight, from the board (checked; the rows are only on L, so they are copied here)
| time | row |
|---|---|
| 05:49:35.916 | `DELIVERED -> 6fe15f0a [stamp=ready]`: A's packet goes in |
| 05:49:45.061 | the packet is a user message in A's own record: **it was entered, and the turn began** |
| about 05:49:50 | the chair's note comes; A is mid-turn, so the app presses Esc in A's pane (`delivery.rs`, `EscThenDeliver`, `send_esc_and_settle`) |
| 05:49:53.178 | `NEWER ORDER -> 6fe15f0a ... Esc sent, its prompt had NOT come back ... in 3025 ms` |
| 05:49:53.246 | `QUEUED ... its input box was taken just before the paste; nothing was pasted` |
| 05:53:53.486 | `WAITING ON TEXT IN THE INPUT BOX`, read as text for 240 s |
| 07:31:44 | he presses Enter; the same packet text comes in as a message. So the box held the packet |

**So it is not a lost Enter.** Those were found and mended before (D415, 143e16125; R2, 859fa5a51). **Our own Esc took the packet out of the turn and back into the box.** Claude Code can hand a prompt back to the box when a turn is stopped early; that it did so here is inferred from the rows, not seen on a screen.

**How often (the whole board, from 06-30):** the app has pressed Esc for a newer order 176 times. 161 left the usual "interrupted" row in the pane's record. Text stood in the box right after it **once: this time,** and this time there was no "interrupted" row. 21 others were also pressed within 30 s of a message with nothing written yet, and went well.

## What is not known: why this one of 176
Leads, not findings:
1. **The Esc fell before the request had really gone out,** while the prompt's own hooks were still running. For it: 9 s lie between the delivery and the packet's row, and the seat had been started fresh two minutes before. Look: how long the prompt hooks took, against the 21 that went well.
2. The Esc fell between two states of the screen, and the 3 s wait ended before the prompt came back.
3. Something in Claude Code's version. Look up its notes on Esc and on giving a prompt back.

## The work, in this order
1. **Make it happen,** on a scratch seat (`ring_probe`, 4051d8b27, has one): send a prompt, press Esc after 0.2, 0.5, 1, 2, 4 and 8 s, once with a slow prompt hook and once without. Read the box and the record each time. Half an hour at the most.
2. **Mend the cause.** If the turn on screen is our own delivery and the seat has written nothing yet, press no Esc: put the newer order in behind it, which Claude Code queues. Nothing is lost by it, because nothing has been done yet.
3. **Mend the way out, whatever the cause.** After every Esc read the box. If it holds, letter for letter, the message this app last put in, press Enter once and say so on the board. Any other text is his: leave it.
4. **Say it louder.** The chair was told at 05:53 and wrote at 05:54 that all was normal. A row "our own order stands unsent in A" is an alarm in his window with a button, not a line in a reply.
5. A test for 2 and one for 3, each red first; then one more with a letter of his own typed in the box: no Enter.

**Wrong if** after the mend the board ever shows `input box was taken` within four seconds of our own Esc and nothing follows it; or an Enter is ever pressed on a line he typed.
