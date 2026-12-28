# Stall trace: a box he has to press, and the seat stands until he does (librarian, D, 2026-12-27 18:1x)

**HIS, 18:08:** "hate that bash i have to press, what if i wasnt here". The same at 03:5x: "had to manually procede, also damn we burning through usage like crazy"
**What happened:** both boxes came from this seat, both from a Bash command that deletes by a variable path: 03:5x `rm "$TEMP/$f"` in a loop (held 53 s), 18:07 `rm "$f"` and `rm -r $C/$w` in loops. After the first I wrote the rule in a note; it held 14 hours.
**Source:** the box is Claude Code's own, not a hook of ours: of our hooks on Bash the ones read (`delete-gate.js`, `push-gate.js`, `address-gate.js`, `test-gate.js`, `tier-gate.js`, `graph-write-gate.js`) say deny, never ask. `delete-gate.js` names it as NOT CAUGHT: a variable the command itself sets, and a delete after `do`, `then`, `&&`. INFERRED, not shown: that the variable path is what sets the box off. Which shapes do it is to be read in the current documentation and settled by the transcripts of the two.
**Fix:** a guard that REFUSES such a command before it reaches the box, with the way round in one line (a full literal path, or a node script that checks its own path). The seat reads it and goes on; nobody has to be there. It is stricter than today: nothing is let through that asks today.
- In `consonance/hooks/`, beside `delete-gate.js` or in it; the builder chooses. For seats of the room only: his own sessions keep their box.
- TIER: prove it — seen at once: no; cheap to undo: yes. Red first: the two commands above, whole; and a dozen harmless ones from the transcripts that must pass (`rm` of a literal file, a heredoc that only writes a script).
- Both machines: the install goes into the night's hand-off for L.
**Check:** a week with no box: count them in the transcripts, not by his word.
**Wrong if** a seat stands at a box for a delete again, or the guard refuses a command that never asked.
