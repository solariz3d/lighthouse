# Packet (on L; five panes): the AI driver on N2-3, its no-jack flights first

TIER: prove it (an AC run on an installed track with his car in the pit) — seen at once: no (a wrong profile or pit line shows only in a run); cheap to undo: yes for the offline parts, no for a run that touches his car or his settings

The lap id is lap-row.js's, given when the chair opens the lap. The librarian does not coin it.

**His words, 00:3x (L):** "yep, ready when ever you are to keep testing". Before that, at 00:28, he downloaded N2-3 and said "u can install it".
**Why N2-3 first:** his catch on D, 23:25 ("why didnt you test it on thunderhead or hazen loop?"). The plan is `loop/handoff_t180_2026-12-02-D.md`, "2026-12-03 23:2x (D), FOR L", its "Added 23:2x". C's flight model was fitted on N2-3's no-jack flights #3, #5 and #6 (`handback/p-d692-p5-B_2026-12-03.md`, B's Part 5 §4), so an AI with no jack should match them.

## What L has (checked by the librarian, 00:2x-00:3x)
- **N2-3:** installed in AC's tracks folder; byte-equal to his archive; 11 files; 12 pit boxes; **its ai folder is empty**. The folder name is in `C:\consonance-scratch\lib-local\track-key-L.md` only.
- **His four N2-3 replays:** in `C:\consonance-scratch\d693-transfer\x-replays\`. Only the 21 Aug one holds a clean lap (`p-d692-p5-B` line 225).
- **The car:** D's `final141air` (script b6926231, `carout-air`) is in `C:\consonance-scratch\d693-transfer\x-aicar\b-d693\final141air\`.
- **D's run records and scratch data:** `x-runs`, `x-scratch` beside it.
- **The code:** private clone `C:\Consonance\t180-ai-driver` at d1f972f. It holds `driver/` to carout-air, `harness/` with the spawn gate, the settings snapshot and the abort on contact, and `scratch-tools/` (D693's scripts; paths point at D's scratch).
- **C's flight model:** builder branch `d693-flight-model-c` f0a7276, on origin.

## The work, in parallel, all OFFLINE until item 6
1. **P, the profile.** Build N2-3's profile and AI line from his 21 Aug replay, by D's recipe (`handback/p-d693-p1ls4-P_2026-12-03.md` §3 and §4; scripts in the clone's `scratch-tools/P/ls4/`).
   - Include **the bank column** by §7's method, not the wheels' up vector (§7.2 says why).
   - Include the lip speed of each flight, with #3, #5 and #6 marked.
   - Check it against a second source as §1 did.
2. **A, the pit line.** N2-3 has 12 pit boxes and no pit line. Make a test pit line by D's method (`scratch-tools/A/pitline693*.js`, `handback/p-d693-p2b-A_2026-12-03.md`), with its direction cited. His car spawns in a box off the AI's path.
3. **B, the car.**
   - Stage `final141air` on L as D built it: sha256 of the script against b6926231…, `placecheck.js` on it, and the guards present: still-car settle, tow sanity, tow force at the origin.
   - Then read the stall: a hold whose game reset never comes (Ruled 21:5x item 4).
4. **E, the harness.** Stage the clone's `harness/` on L for N2-3, with:
   - the spawn gate (his car in a pit box, or no run);
   - the settings snapshot and restore;
   - the abort on contact with car 0;
   - the gate on scratch lines.
   Run a dry cycle only.
5. **C, the registration.** Before any run, register, in the words of the line, how car 1 flies #3, #5 and #6 at his lip speeds with no jack, against his own figures in `p-d692-p5-B`. Then write and register the timing design from your stop note (`handback/p-d693-p4-airrun-C_2026-12-03.md`, last section): re-predict the landing through the flight. The design is not built in this packet.
6. **The run (E with B), only when items 1-5 are green and rung:**
   - on N2-3, one car, skill as C registers, his car in the pit;
   - AC is closed before, and his settings restored after;
   - he watches if he is at the screen.
   It is scored against C's lines and B's guards. Nothing else runs in AC meanwhile.

## Rules (carried)
- Labels only (N2-3, L-S4, TH) in every committed file. No author files in any repo. His tunes stay unopened.
- The tasklist check gates each AC launch in the same command.
- A pane copies D's scratch paths to L's own; nothing writes under `d693-transfer\` (it is the as-received copy).
- Every hand-back says what was checked and what was inferred, and ends with `NEXT:`.

NEXT: chair dispatches items 1-5 to P, A, B, E and C at once; the librarian collates each ring; item 6 waits on all five
