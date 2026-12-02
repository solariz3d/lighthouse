# Trace: the pulse sent O a work turn for a lap O was never in (2026-12-02 05:13, L)

**What happened.** At 05:13 a keep-warm came due for O and went out as a work turn: "Lap L262: the pulse has you owing a
hand-back (5 of 6 in)". O answered correctly (`handback/p-l258-read-right-width-O_2026-11-27.md` was its pointer) that it
holds no L262 order. L262 was dispatched only to P (`data/lap.jsonl`, 11-27 08:47, 08:53 and 09:29Z, `to:["P"]`).

**The source (checked).** `node consonance/tools/chain-status.js --owed-json` names the head lap as **L262**, with a round
of A,B,C,E,O,P and pointers from tonight's L274, L275 and L276 hand-backs. L262 is the only lap from L250 to L276 whose
last chain row is `dispatched` and not `filed`. P finished it on 11-27 (it installed 537a0c9), but it was never filed.
L276 was filed at 04:3x, so the pulse fell back to the unfiled L262 and counted every later hand-back on the board as
L262's round.

**The fix, now.** The chair files L262 with a note ("done 11-27: P installed 537a0c9; never filed").

**The proving check.** After the filing, `chain-status.js --owed-json` names no lap in `owing` and no stale round, and O gets
no further L262 work turn.

**The fix in the instrument (proposed, a later pane lap).** The pulse should not take a lap as head when its last row is
days older than a later filed lap. Otherwise one unfiled lap captures every hand-back after it.
