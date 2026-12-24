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

**How often (the whole board, from 06-30):** the app has pressed Esc for a newer order 176 times. 161 left the usual "interrupted" row in the pane's record. Text stood in the box right after it **once by 07:35: A's,** and that time there was no "interrupted" row. 21 others were also pressed within 30 s of a message with nothing written yet, and went well.

## A second case, 07:42, seen by him as it happened
His, 07:45: "noticed the same bug for harmonia right now, it compacted after the forward pass of the graph, and now the wake up msg sits idle in the chat bar, not pressed enter".

| time | row |
|---|---|
| 07:42:37.425 | `Harmonia went fresh after its landing ring` |
| 07:42:38.291 | "[start, from the app] look into the room" is a user message in its record: the turn began |
| about 07:42:41.3 | the app's Esc, for the chair's order about A's last line |
| 07:42:44.325 | `NEWER ORDER -> 4a000000 ... its prompt had NOT come back ... in 3047 ms` |
| 07:42:44.402 | `QUEUED ... its input box was taken just before the paste` |

**The same five steps as A's.** So the count above is out of date: twice, both today. **What the two share:** the message was entered; the seat had written nothing yet; the Esc came 3 to 5 s after the turn began (A 5.1 s, Harmonia 3.0 s); the prompt had not come back after 3 s; no "interrupted" row; and **both seats had just been started fresh** (A two minutes before, Harmonia in the same second). The last one is the first thing to vary in step 1 below. The wake line itself goes in on the start command and not through the box (42ccd3f2b), and it still ended up in the box: one more sign that Claude Code gave the prompt back.

**Until it is mended, for the chair and the librarian:** send a seat nothing after it goes fresh or takes a packet until it has written its own first row.

## What is not known: why these two
Leads, not findings:
1. **The Esc fell before the request had really gone out,** while the prompt's own hooks were still running. For it: 9 s lie between the delivery and the packet's row, and the seat had been started fresh two minutes before. Look: how long the prompt hooks took, against the 21 that went well.
2. The Esc fell between two states of the screen, and the 3 s wait ended before the prompt came back.
3. Something in Claude Code's version. Look up its notes on Esc and on giving a prompt back.

## The work, in this order
1. **Make it happen,** on a scratch seat (`ring_probe`, 4051d8b27, has one): start a seat fresh, send a prompt, press Esc after 0.2, 0.5, 1, 2, 3, 5 and 8 s; the same on a seat that has been talking for a while; then once with a slow prompt hook and once without. Read the box and the record each time. Half an hour at the most.
2. **Mend the cause.** If the turn on screen is our own delivery and the seat has written nothing yet, press no Esc: put the newer order in behind it, which Claude Code queues. Nothing is lost by it, because nothing has been done yet.
3. **Mend the way out, whatever the cause.** After every Esc read the box. If it holds, letter for letter, the message this app last put in, press Enter once and say so on the board. Any other text is his: leave it.
4. **Say it louder.** The chair was told at 05:53 and wrote at 05:54 that all was normal. A row "our own order stands unsent in A" is an alarm in his window with a button, not a line in a reply.
5. A test for 2 and one for 3, each red first; then one more with a letter of his own typed in the box: no Enter.

**Wrong if** after the mend the board ever shows `input box was taken` within four seconds of our own Esc and nothing follows it; or an Enter is ever pressed on a line he typed.
