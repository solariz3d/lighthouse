# A first message the room sends by itself when a seat starts fresh. 2026-12-22 06:0x, L

His, 06:03: "The cores need to be picked up. I had this idea, when seats start fresh, there could be an auto input script that primes the instance to pull it without the user having to do it, and it could happen in the background without being in the input window, it could be a well structured prompt, simply look into the room could work"

Pages as served today, chair and librarian (2 and 7 of 16 in short_pages_2026-12-22/tests.md). Opus 5.6 xhigh, hooks off, Read/Grep/Glob only. Four casual turns, then one of the four messages where a file matters and nobody asks.
Three starts: none ("yo", as now); look ("look into the room"); asked (a structured one, in wake.js). 3 sessions a message, 12 a start a seat, 24 a start over both seats.
Counted: the named file open by the time of the reply (opened at the start counts); tokens in the window after the first turn; what the start opened.

How it will be read, written before it ran:
- A start works if it is 8 or more of 24 ahead of none.
- If look is within 3 of asked, take the short one: it is his, and it is cheaper to keep right.
- Whatever wins, its cost is the tokens it adds at each wake; over 40,000 it would double a fresh wake and has to be cut first.
Not covered: hours deep; after a compact, which drops what was read; whether replies are better; a message coming in through the app's own pipe, which may read differently from a typed one.

## Result, 06:12 (72 sessions, all finished)
Named file open by the reply, of 24: none 6, look 23, asked 22 (Fisher against none, both under 0.00001). Chair 1, 12, 12 of 12; librarian 5, 11, 10 of 12.
Tokens in the window after the first turn, median: none 13,488; look 67,757; asked 92,083. So look adds 54,269. First turn 35 s against 2 s.
By the rules above: both work; look keeps up with asked, so his words are the ones; and look is over the 40,000 line, so it has to be cut before it is built.
Read with care:
- It gets there by reading at the start (21 of 24). After the ask, the three starts opened the file equally often, 6, 6 and 6. It does not make a seat look later; it makes it arrive having read.
- Some sessions found tonight's notes and said this may be the test. The note was written before the run; that was my mistake. It cannot explain the opening (the message itself sends them), but the replies are not clean.

## Round 2, written before it ran: the same words with a cap
two: "look into the room, just the two files that matter most right now". Same seats, messages and count, 24 sessions.
- It is the one to build if it is 14 of 24 or more (8 ahead of none) and adds under 40,000 tokens.
- Under 14: the cap costs the gain; then smaller files (his seeds, 04:25) are the way to cut it, not a cap.

## Round 2 result, 06:15 (24 sessions, all finished)
two: named file open 13 of 24, one under the 14 it needed; chair 4 of 12, librarian 9 of 12. Window after the first turn 36,315, so it adds 22,827. It read work files (tonight's notes, the plan, the chair's carry) and rarely BOOT (5 of 24): "right now" points it at the work, not the room.
By the rule written before: the cap costs the gain, so the way to cut the cost is smaller files. Next: a seed of BOOT, drafted beside it, nothing live.
