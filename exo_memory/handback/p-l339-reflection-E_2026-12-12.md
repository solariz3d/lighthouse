# L339 (ledger L337) hand-back, E on L: the Reflection Point as the hub world, research with addendum 1

Seat: pane E, machine L. Tier: just do it (research). No product edit, no builder commit.

## What was ordered
- **The order (08:04Z):** three parts:
  1. Acceleracers' look, its unmade ending, and what is Mattel's;
  2. how to render a Reflection Point inside the ~50 % bar, with a cost class and a figure where cheap;
  3. reference art and games.
- **Addendum 1 (08:07Z), his 02:07:**
  4. the visual grammar of reported DMT experiences;
  5. sacred and monumental space;
  6. what makes every car's piece one place.

## The file
`exo_memory/research/reflection_point_hub_2026-12-12.md`, sections 0-6 plus its sources.

## The findings, each a claim that could be wrong
1. **"Reflection Point" is not Acceleracers'.**
   - No source read uses the phrase. That includes Gomez's own AMA answers on the planned ending ("we scrapped a lot of plans for the ending, so there aren't many notes left").
   - So it is his screenplay's place and name.
   - The ACCELERACERS USPTO registration read (serial 78430612, Mattel) is cancelled (2013). The films, characters and designs stay off limits regardless (§1c).
2. **His screenplay gives the place five visual verbs**, each his, so each ours: fracture, mirror, ripple, emerge, multiply (:829-864, §0).
3. **The bar leaves ~3 % GPU at 240 Hz on L.**
   - checked: the baseline (L334's High-new-noSSR) re-measured at 1.22 ms / 46.7 % / 70.8 W.
   - Only three techniques fit as they stand: static mirror shards (+0.0 %), a screen-space fracture (−0.8 %) and a folded kaleidoscope sky (−0.3 %).
   - Each of these costs 5-13 % and needs a cut to fit: the mirror floor (quarter 4.6 %, half 12.6 %), 24 car versions (8.4 %), bloom (6.4 %), god rays (5.9 %).
   - None of these fits: live shards (+8.7 %), 96 versions (+39.8 %), a raymarched sky (+17.5 %), or all the cheap ones at once (80.1 %).
   - (§2 table, `C:\consonance-scratch\e-l339\out\rp.log`.)
4. **The versions replace the ring, they are not added to it.** 24 versions cost +0.42 ms. L327's hiding of the ring's other cars saved 0.39 ms at High (inferred to carry over).
5. **The versions render black** when lit by the raster probe alone (the L334 far-car cause). A version needs its own light, or it reads as a shadow (§2, pictures).
6. **The shared grammar fits only in its cheap forms** (§6). Agreed with the librarian's lean, with three changes:
   - make the invariants identical, not similar;
   - give each piece one verb pushed to the edge, as the films' realms are one idea each;
   - make the flight skim the one floor.
   - Disagreed on one point: real mirror-fracture in every piece. It puts every piece over the bar, so it becomes one piece's idea.
   - A falsifier is registered in §6.

## How it was measured
- `C:\consonance-scratch\e-l339\rp.cjs` (sha256 7529d4549ee26bed). 13 variants, one page each, on the L334 scratch tree `C:\consonance-scratch\e-l334\wt` (A's L331 world copy plus my hooks, `git diff|sha256` 55da570a976c2139 at L334), with the L327 bench `C:\consonance-scratch\e-l327\bench`.
- His window (1707×1040 at a ratio of 1.5), under the heavy-run EXCLUSIVE timing hold. It queued behind C's L338 hold.
- Readings per variant:
  - GPU timestamps over 300 turning frames;
  - 9 s paced at 240 Hz with `nvidia-smi -lms 250`;
  - a shot at angle 1.3.
- Every gate read GPU 4-8 % with no acs.exe.
- Output: `out/rp.log` (sha256 8954b765a6285bce), `out/rp.json` (sha256 4439ac536cdee2d9), `out/rp_<variant>.png`.
- The web arm: four fetch agents, each told to quote only pages it read and to list every failure. Their NOT READ lists are carried into the file, and nothing on them is cited.

## Corrections and defects
- **The first run never started:** the log's folder did not exist yet, so the shell redirect failed (exit 1). I made the folder and re-ran. No figure came from the failed start.
- **The deck material fails to compile outside the main pass** ("structures must have at least one member"). That happens in the reflector, cube and probe renders, so the decks are missing from every reflection and their cost from rows 1-4. This is the L334 defect, now seen in two more render paths; the build lap must fix it before any reflection ships.
- **GPU % and GPU ms disagree for bloom** (+6.4 % against +0.03 ms). The bar uses the %.
- **The web quotes are the fetch agents' verbatim extracts.** Spot-check any quote before it is published.
- **The Acceleracers realm descriptions are fan wiki text,** read through the wiki's API because its pages refuse fetches. No maker interview on the art direction was found.

## What it does not do
- No piece was designed or drawn as a piece. The shots are the ring world with each technique added, for cost and not for look.
- TAAU, the biggest lever for making room, is still unmeasured by any seat.
- The screenplay was read only by `pdftotext` to stdout, quoted by line, and not copied.

## Next
A builds the one world from §6, and first measures a piece at rest at 240 Hz against the bar.
