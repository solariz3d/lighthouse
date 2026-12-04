# Packet (on L; five panes): the AI driver on N2-3, its no-jack flights first

TIER: prove it (an AC run on an installed track with his car in the pit) — seen at once: no (a wrong profile or pit line shows only in a run); cheap to undo: yes for the offline parts, no for a run that touches his car or his settings

The lap id is lap-row.js's, given when the chair opens the lap. The librarian does not coin it.

**His words, 00:3x (L):** "yep, ready when ever you are to keep testing". Before that, at 00:28, he downloaded N2-3 and said "u can install it".
**Why N2-3 first:** his catch on D, 23:25 ("why didnt you test it on [TH] or [N2-3]?"). The plan is `loop/handoff_t180_2026-12-02-D.md`, "2026-12-03 23:2x (D), FOR L", its "Added 23:2x". C's flight model was fitted on N2-3's no-jack flights #3, #5 and #6 (`handback/p-d692-p5-B_2026-12-03.md`, B's Part 5 §4), so an AI with no jack should match them.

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

## Ruled 00:4x (L): the run uses P's runup-1 profile (`handback/p-l291-n23-profile-P_2026-12-04.md`, git-blob 352eab68, read)
- **The file:** `C:\consonance-scratch\p-l291\n23\n23_driven_lips_bank_runup1_L.csv` (sha256 5848418e…), with the AI line `n23_ai_line_L.csv` (sha256 edc64aca…).
- **Why:**
  - On the recipe's file (fc705ee2…), the AI reaches #3 at 525.8 km/h and #5 at 444.4. C's windows are 534-590 and 571-631 (`handback/p-l291-n23-registration-C_2026-12-04.md` §1). By C's §3 VOID rule, both passes would be void and the run would score #6 alone.
  - With runup 1, the rows before the lips read 561.9 and 601.0, and the other six lips are unchanged.
  - P measured #5's ramp mesh straight; the brake was the profile reading his car running off the ramp's end as a crest.
- **Kept knowingly:** #8 still brakes on a real crest (about 327 km/h at its lip against his 406). #8 is not one of the scored flights.
- **C's registration stands** as written (§3, N1-N4, VOID rules). Its risk note for E and B is carried to item 6: a PAST pass on #3 or #6 may crash and tow.

OUTPUT → NEXT: changed — the recipe's own file would void two of the three scored flights, so the run takes the runup-1 file.
NEXT: chair passes this ruling to A and E when their rings land, and item 6 waits on A, B and E

## Collated 00:4x (L): all five in
- **P, the profile** (`handback/p-l291-n23-profile-P_2026-12-04.md`, git-blob 352eab68): ruled above. The runup-1 file is the run's file.
- **A, the pit line** (`handback/p-l291-n23-pitline-A_2026-12-04.md`, git-blob 622439e1, read): `C:\consonance-scratch\a-n23\out\pit_lane.ai` and the driver's 1 m CSV `t180_pit_N23.local.csv`. His ai/ folder is untouched (0 files). E's gate PASSES with the pair and is red without it. With one AI car only box 1 is used; more cars were not tested.
- **B, the car** (`handback/p-l291-car-B_2026-12-04.md`, git-blob 900ed192, read): `final141air` staged in `b-l291\staged\`. Script b6926231, rebuilt byte-equal on L; 140 of 141 files rebuild byte-equal, the one other differing only in its compile-time text; placecheck and the three guards green. The stall test (H-A against H-B) and the app teleport are registered, not built; E's 30 s stall end covers this run.
- **E, the harness** (`handback/p-l291-harness-E_2026-12-04.md`, git-blob bb85c80c, read): 171/171; all four guards shown firing on copies; his live files 0 of 487 changed; `n23-run.cmd` runs DRY end to end.
- **C, the registration** (`handback/p-l291-n23-registration-C_2026-12-04.md`, git-blob a5bcb841, read): N1-N4 with VOID rules and the degenerating conditions; C's lean is that N1 fails model-early and N3 holds (car 1 does not fly them as he does).

## Ruled 00:4x (2): item 6, the run
1. **The profile file is the runup-1 file without its bank column.**
   - A found (§4) that carout-air's reader refuses the ten-column header. The car's air script does not read the bank yet (P's D693 §7.5, "Not done"), so the column carries nothing for this run.
   - E writes the nine-column twin of `n23_driven_lips_bank_runup1_L.csv` (sha256 5848418e…) by dropping column 10. E checks the first nine columns equal the source's on every row, and gives the twin's sha256.
   - The reader that takes the bank column is next lap's, with the timing and the yaw.
2. **The skill is 0.65.** That is C's §4 rule (his 266.502 s over the model's 177.238 s at skill 1.00 = 0.665, rounded down), from P's §2 figure.
3. **The car** is B's `b-l291\staged\` copy, placed by E's script. **The pit pair** is A's. **The gate** runs on the twin, A's pair and the car before the launch, and its red stops the run.
4. **One car, his car in box 0, AC closed before.** The tasklist check gates the launch in the same command. Restore and the SAME/SAME read come after.
5. **His eyes:** he is at the screen and said "ready when ever you are". E rings the chair one line before the launch so he can watch.
6. **Scored by:** C on N1-N4; B on the guards and stops; E on the files and the restore. C's risk note stands: a PAST pass on #3 or #6 may crash and tow.

OUTPUT → NEXT: changed — the run's profile drops the bank column the car cannot read yet, and the skill is 0.65 by C's rule.
NEXT: chair sends item 6 to E (with B) now; E rings one line before the launch
