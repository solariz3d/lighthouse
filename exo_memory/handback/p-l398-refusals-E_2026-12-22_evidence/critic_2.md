# Second-round read of the staged tier-gate.js

Verdict: not ready as it stands. (b) lets a second landing through on the only real case it applies to. (a) differs from the app's rule after a red.
(c) and (e) are right. (d) is better than before, with one real reader's hand-back still misread.
Staged gate: C:/consonance-scratch/e-l398-work/stage/consonance/hooks/tier-gate.js. Scripts beside this file: probe.js, replay.js, hb.js, mut.js.

## 1. The five changes

(b) WRONG on its one real example. RAN (probe.js), READ (the hand-back).
- Of 119 real landing hand-backs the gate reads, one is `held`: exo_memory/handback/p-d735-land-R_2026-12-19.md. Its line 3 is `VERDICT: HOLD`.
  Its title says "pushed 3c48edd62", and its line 5 says "the landing is merged, installed and pushed".
- Input: a new packet_d735_land2 beside it. Staged gate: allow. Before this round: deny. Should: deny.
  In this room HOLD on a landing means "something needs a ruling", not "nothing landed".
- The other way: `VERDICT: HOLD (…)`, `VERDICT: HOLD — nothing pushed`, `VERDICT: HOLD.`, `**VERDICT: HOLD**` and `VERDICT: RED` all count as landed
  (gate.js:425 wants the bare line). The first two shapes occur in real hand-backs, though not in a landing one.
- Fix: take (b) out (the MID-LAP LANDING line is already the way through), or excuse only a hand-back that says nothing was pushed.

(a) Right in the ordinary pass; wrong after a red. RAN (replay.js: every registered pass, event by event, the registered graph blob, against my port of pass_left).
- One mismatch in all the real passes, and it is a false refusal: L393 at 12-21 10:14:48Z. The app's pass was over (it rang Harmonia). passState still has
  `blockout, stills` out. They sit below the red `tools` and never hand on, so it stays "partly out" until a new registration (42 minutes that day).
  Cause: gate.js:540 counts nodes below a red as out; graph.rs:666-674 drops them. Fix: read `edges` and drop what is below a red.
- A fix pass opened by EXTENDING the graph (the room does this: L393 at 08:20, 08:48, 08:52) is refused at its opening. Pieces meter and reader in, `fix` just added:
  deny. The app also calls that partly in, so this is a design choice, but it hits a retry after a held landing, which (b) means to let through.
- The graph file is read as it is now, not checked against the registered digest. New file saved, not yet registered, one node id reused
  (old `read` in, new `fix`): deny. Should: allow. Found by probe, not seen in the real ledger.
- Right where one might doubt it: `extends` is read from the registry, not from lap.jsonl as the app does; the replay found no difference.
- No miss against the app's rule: `out` always contains the app's list (READ, and the replay agrees).

(c) Right. A new nameless raise is refused; the same raise on an existing packet passes. Way past, by design: write it at check it, then Edit in the raise.
(d) Better, one hole. RAN.
- p-d182-land-read-B_2026-09-28.md is B's READ of a landing, and is read as a landing. The optional middle word (gate.js:454) takes any word, not a repository.
  Input: an edit of packet_l400_land with p-l400-land-read-B in: deny. Should: allow. The old pattern had this too.
- Misses: p-d749-land-R-pass3_2026-12-20.md and p-l369-landHarmonia-P_2026-12-14.md are not read. (D749 also has p-d749-land-R, so its lap is still seen.)
(e) Right. Advice and refusal share one counter (testFilesIn), so they cannot disagree.

## 2. False refusals on the real record
- By (a), landing packets of L393 to L399 at first write: none. Each was first written before its pass was registered or as it opened (git add times and file birth
  times against the registry). There is no landing packet for L394.
- By (a), after the pass: L393's window above. No new landing packet was written in it.
- By (b): no real false refusal; one real false pass (D735). By (d): one real misread (D182).
- By (c) and (e): 353 real packets through decide(), old gate against staged, as new, as first commit and as existing: 0 decisions changed.

## 3. GATES.md, "The packet gate": sentences not true
- "A landing whose hand-back says `VERDICT: HOLD` near its top **landed nothing**": D735's was pushed and installed.
- "So does one written when everything is in.": not after a red with pieces below it; the app calls that pass in, the gate does not.
- "The packet written as the lap opens passes: nothing is in yet.": not when the pass opens by extending an earlier graph.
- "or one with the repository before the seat, is read too": any one word there is read, `read` included.

## 4. New rows that stay green when the rule breaks
RAN on my own copies (mut.js; the 16 landing and pass rows, all green with each change):
- `extends` followed one step only. The fixture has one extension; the real L393 has three.
- HOLD looked for in the whole hand-back instead of its top lines.
- HELD loosened to any line containing HOLD. A real green landing quotes another's HOLD on its verdict line (p-d737-land-R_2026-12-19.md:3).
There is also no row for a red with a piece below it, which is the (a) fault.

## Tests
RAN once each: tier-gate.test.js 82 pass, 0 fail; tier-gate.lap.test.js 26 pass, 0 fail.

## Not checked
The D-machine passes (D757, D758): their ledger is not here. The mutation runners were not run or read. pass_left was ported to JS by me, not run in Rust.
