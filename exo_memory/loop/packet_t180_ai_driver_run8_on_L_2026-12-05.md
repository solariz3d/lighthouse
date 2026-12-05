# Packet L296 (on L; three panes, beside L295): run 8 on L-S2, parked, with B's jack and C's line

TIER: prove it (install) — seen at once: yes; cheap to undo: yes
(The AI car goes into AC's content for an AC run through the harness. The run gates stay: tasklist, his car parked in a pit box, abort on contact, settings restore. Nothing lands in the builder, so no whole suite.)

## His words (L, 2026-12-05)
- "Lets get back to track builder work, where were we? Lets plan on how to get back into it and a progress map". The map is at https://claude.ai/artifact/J41ZwBmhbC4yUvTUcCCjzi. This run is checkpoint 5.
- 00:34: "i dont care to test it driving myself, so bring back the script that auto presses go when you test". So CAR0=parked.

## Pieces
1. **C: the merge.** Start from B's car8 (`C:\consonance-scratch\b-l293\car8\b_d691_t180_ai`: rod 0.51 m, landing recovery). Add C's least-steer line (`C:\consonance-scratch\c-l293\car7c\b_d691_t180_ai\data`) by the hunks named in `handback/p-l293-least-steer-C_2026-12-05.md` §3. Write the merged car to `C:\consonance-scratch\c-l296\car9\`, with its sha256 list. B is busy on L295; read its hand-back `handback/p-l293-jack-B_2026-12-05.md` instead of asking it.
2. **E: the run.** Use car9 on L-S2 with CAR0=parked and the harness default (`e_l286_harness.lua`), 10 laps or the end. The record goes in E's usual place.
3. **P: the scoring.** Score B's registered band (below, verbatim) and C's registered rows (`handback/p-l293-least-steer-C_2026-12-05.md`). Then compare against run 7 on lap time, the jump landed or not, corner apex speeds against his, and the nose swing in the 2.5-7 Hz band.

## Registered before the run (B's, verbatim, `handback/p-l293-jack-B_2026-12-05.md`)
"the kick by this file's `kh.js` is **3.6-5.8 m/s** on every pass; the peak over the lip's y is **5.5-10.5 m**; no deck contact. **Unwelcome outcome, named:** a kick over 7 or under 2.5 m/s means the push is not this spring's, and sizing by rod length is void. If the peak misses with the kick inside its band, the deceleration differs at the lower path (inferred: it is aero at 440 km/h)."

## Also measured (L294's second prediction)
The mean context per pane call over this lap, measured with the librarian's `usage2.js`, is under 120k (tonight before the fix: 125-299k).
