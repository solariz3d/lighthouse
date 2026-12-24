# L405, the card at its limit: what the room already has, for O (librarian, 03:3x L)

An update to the chair's order of 03:24, which stands. O's hand-back shows the joined research and E's sheet opened already; this is what lies under them. Code read in `c-l405-night` (8d05f7b), the tree O timed.

## Open first
1. `loop/framerate_swarm_2026-12-23/4_pixels_and_passes.md`, whole: the card's side only. It worked out 8.5 to 12.3 ms for L at 2560x1440 (:29, a sum); O measured 12.1 at the hub's own camera. Its table of every pass and its size: :10-15.
2. `loop/framerate_swarm_2026-12-23/9_critic_our_code.md` :30-34 and :96-111: the same ideas checked against our code, each with its "dead if".
3. `loop/framerate_swarm_2026-12-23/8_critic_sources.md` :50-55, :109, :115: which outside figures do not hold for us.
4. `handback/p-d788-frames-E_2026-12-23.md` :5-20: the same pile of frames in front of the card, found on D (some 310 ms of it), with paced and unpaced runs. `handback/p-d790-pacing-E_2026-12-23.md` :24: a paced median is no measure of cost.

## Of that list, built or not (checked in the code)
| piece | state |
|---|---|
| the land drawn after what hides it | built: `outside/landdraw.js:40`, `:47` |
| the mirror's short list | built: `themes/og.js`, "THE MIRROR'S SHORT LIST"; it was script, not card |
| screen reflections at half size | already on at his size: over 1080 rows (`pixels.js`) |
| **the beams' early stop** | **not built:** `hub/sun.js:96-101` takes all 40 steps on every surface that carries the air, where the ray never meets the room too. The result is multiplied by the sun's or moon's light, which is black when neither is up (`:8`), and the steps are taken then too |
| **the land's layers** | **not built:** `outside/landskin.js` has no `If`; sand and rock are both worked out for every pixel, then mixed. Only the flat form (`level`) leaves the rock out |
| four pictures into three | not built; no measured gain known |

## Two traps in the measuring
- **The card's own clock reads low, and for the edge smoothing most of all.** 4.00 ms planted read 2.95 (E's sheet, :2), and the pass's end is written before the 4 samples are joined, so that joining is in no row (`4_pixels_and_passes.md:99`, from Chrome's source). O's card-held level moved 4.4 for 4.0 planted: by that, the better meter for one part on against off.
- **His window is 2560x1560, not 1440** (`handback/p-l325-dpr-A_2026-12-12.md:61`): 8 % more pixels than the bench.

## Tried before
- Reflections at a quarter: cheaper, visibly blocky, not shipped (`handback/p-l338-light-C_2026-12-12.md:40-42`).
- The edge smoothing is there for the leaves, 4 samples or none, no step between (`handback/p-l365-shimmer-E_2026-12-14.md:19-21`). It cost 0.26 ms on L then (:72), by the clock above, at that size and scene.

## Absent
- No figure of ours for the card at night, by part, at his size. None for the hub's own building, the cars or the sky, which have no switch in E's sheet (`handback/p-l403-sheet-E_2026-12-23.md:23`).
- Nothing on the new land's cost on the card by part.
- Some idle shots triple a frame's time (`loop/plans_all_2026-12-24.md:14`); nobody has looked at which part.

**Wrong if** the beams and the land's layers, each switched off at the hub's own camera, move the card-held level by less than its own spread.
