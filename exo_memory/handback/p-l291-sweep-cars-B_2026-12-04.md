# L291 sweep cars (pane B, machine L): three copies of pin\ pinned at −1, 0 and +1; each differs from pin\ only in [WING_1]'s three lines; placecheck ok on each; not launched

Seat: pane B (L). It answers the chair's order of 2026-12-04T09:10:09Z, "Ruled 03:1x"
(`exo_memory/loop/packet_t180_ai_driver_n23_on_L_2026-12-04.md:244`).
- TIER: prove it. Offline only: every check was gated on no `acs.exe`. Labels only.
- His car and his tunes were not opened.
- `pin\` is as run 3 had it. checked: a whole-tree sha256 compare against run 2's car still shows exactly my two files (script
  f660b6d7…, setup.ini e3d2e86b…), after the copies were made.

## 0. The answer

| stabilizer | folder | `data/setup.ini` sha256 | `data/script_opponent.lua` sha256 |
|---|---|---|---|
| **−1** | `C:\consonance-scratch\b-l291\sweep\wingm1\b_d691_t180_ai\` | `c13a1f021c045de91ed984d354cfc3677a43d6f4ae6325a76a118c673d1f4738` | `f660b6d7c98265d0b9fb38c8353606f523888670e86a0ae1ca10e44821cd5909` |
| **0** | `C:\consonance-scratch\b-l291\sweep\wing0\b_d691_t180_ai\` | `8d06cd49f8ad10b3fe269c62787135bb1403ee3c259aafbe44c405215ea646d3` | `f660b6d7c98265d0b9fb38c8353606f523888670e86a0ae1ca10e44821cd5909` |
| **+1** | `C:\consonance-scratch\b-l291\sweep\wingp1\b_d691_t180_ai\` | `3426236f4e6c433e274504611910c681d05d80f730afce252fefb74f345e12da` | `f660b6d7c98265d0b9fb38c8353606f523888670e86a0ae1ca10e44821cd5909` |

The script is run 3's, unchanged, in all three. For comparison, pin\ (−2) has setup.ini `e3d2e86b60ecbdb4…`.

1. **Built by** copying `pin\b_d691_t180_ai` whole (`cp -a`) into each folder, then `node pinwing.js <copy>\data\setup.ini <v>`.
   - For each copy, pinwing printed `[WING_1] at line 1099 (was pinned at -2): MIN=<v> MAX=<v> DEFAULT=<v>`.
2. **Each copy differs from pin\ only in the wing value.** checked, for each copy:
   - The whole-tree sha256 compare against pin\ gives 142 files each, and **one line differs: `./data/setup.ini`**.
   - `diff pin\…\setup.ini <copy>\…\setup.ini` gives **lines 1103-1105 only**: `MIN`, `MAX` and `DEFAULT`, from −2 to v. No line
     was added or removed.
   - The copies' `setup.ini` stay CRLF (1,284 CRLF of 1,284 newlines, counted by node).
3. **placecheck on each copy** (`node wt/driver/tools/placecheck.js <copy>\data\script_opponent.lua '!checkPutBack@runProfileControl'`):
   - ok on all three: 32 methods, 0 nested, `checkPutBack` the first statement in `runProfileControl` at line 1267;
   - "placements as wanted". Outputs are `<scratch>\b-l291\sweep\placecheck_wing{m1,0,p1}.out`.

## 1. For E's launches: the copies keep aero.ini at −2

- All three copies keep **`aero.ini` `[WING_1] ANGLE=-2`** (4f9482d30a92b2c7), as pin\ does. The order changes the wing by the
  pin only, so that is what changed.
- **inferred:** the start line tells which one the car reads.
  - Run 2 had no pin and read −5. Run 3 was pinned at −2 and read −2, so the setup range moved what `ac.getSetupValue` returns.
  - But at −2 the pin and `aero.ini` agreed, so run 3 cannot say which of them the *flight* uses.
  - **On each sweep launch:** if the start line reads the copy's v (−1, 0, +1), the pin is the value the car's script reads.
  - If the −1, 0 or +1 copy's start line reads −2 instead, the pin is not the lever, and the sweep is not a sweep. Stop there.
- Whether the flight's physics uses the value the script reads is C's and A's to read from the flight.

## 2. pinwing.js v2, because v1 refused a pinned car (test first)

v1 (`pinwing.v1.js`, kept, 3abd7be688de1dcc) refuses a `[WING_1]` section that has a DEFAULT, and pin\ now has one. So it could
not pin a copy of pin\.

**v2** (`<scratch>\b-l291\pinwing.js`, **7ad7dc249ec13ca9**):
- It also takes a section with one DEFAULT equal to MIN and MAX (an earlier pin), and replaces all three in place, adding no line.
- It refuses:
  - a DEFAULT that differs;
  - a DEFAULT with MIN ≠ MAX;
  - two DEFAULTs;
  - no MAX;
  - no `[WING_1]` or two of them;
  - a value that is not a number, empty, or missing.
- It keeps the file's line ending.

The test is `pinwing_test.js` (5e8b2a6a7b81f0fe), run on temp copies of run 2's setup.ini (unpinned) and run 3's (pinned at −2):
- `node pinwing_test.js <pinwing> <run 2 setup.ini> <run 3 setup.ini>`
- **red on v1: 13 passed, 4 failed.** The 3 re-pins of the pinned file failed, and so did "refuses an empty value": v1 took `''` as 0
  and pinned at 0. That is a real v1 bug; v1 was used only with "-2". (`pinwing_test.v1.out`)
- **green on v2: 17 passed, 0 failed.** (`pinwing_test.out`)
- Seeded faults: `node pinwing_seeds.js <pinwing> <test> <U> <P>` gives **applied 10 / caught 10 / NOT APPLIED 0** (`pinwing_seeds.out`).
  - The seeds: the pinned check dropped; MIN = MAX not required; a second DEFAULT allowed; a DEFAULT added twice; the DEFAULT left
    at −2; two `[WING_1]` allowed; the empty value allowed; LF written; the section running past the next header; MAX left as it was.
- All three files are in my scratch, not a repository. The setup.ini pin was never a part.

## 3. Corrections

- **My run-3 hand-back (`p-l291-pin-B_2026-12-04.md` §0.1) says setup.ini "keeps its LF endings". It is CRLF.**
  - checked: node counts 1,283 CRLF in run 2's setup.ini and 1,284 in run 3's, with no bare LF.
  - v1 kept the CRLF, so the file is right and the sentence is wrong. I misread a `cat -A | cut` print.
- **The cause of run 3's first failed red, found now:** in this shell, my bash heredocs lost backslashes (`'\\s*='` arrived as
  `'\s*='`).
  - That is what stripped airtest's regex escapes then.
  - It also left v1's key regex as `'^MINs*='`. That matched `MIN=` by luck, because `s*` can match nothing.
  - v2, its test and its seeds were written with the file tool, not a heredoc.
  - inferred: no other file of mine from run 3 is affected. airtest's I cases print the lines they matched, and they matched
    (`pin_airtest_carout-pin.out`).
- My first pinwing_test had two faults, both fixed before any result here:
  - it appended an LF section to a CRLF file;
  - its section reader was hit by the same lost backslashes.
- I also printed `exit=$?` after a `$(…)`, which reported the wrong command's exit. The exits above are each read straight after node.
