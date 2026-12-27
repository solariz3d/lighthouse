# Landing: the build after e7574d5a (chair, D, 2026-12-25 23:40). To Harmonia

LAP: D765 — landing of D860, D863 and D864 (no graph)
TIER: prove it (install) — seen at once: yes; cheap to undo: yes
SPLIT: Harmonia this landing; Alpha the views outside and the dust; Bravo the land, his films in the background; Charlie bridge 9; Echo the road lines; Oscar and Papa in reserve
MID-LAP LANDING: he needs it because a resting hub goes past his 360 a second, and what popped in the idle shots is mended.

His words, 23:30 and 23:35: "just test like 95% of the time"; films that go looking are worth it, "but waiting on tasks, holding up the room and overly testing stops us from working fast and efficient". So this order asks for less than the last one.

READ FIRST: exo_memory/research/webgpu_loading_without_stops_2026-12-23.md, part 1; then the hand-backs.

## In, on e7574d5a
| branch, T-180 | what | hand-back |
|---|---|---|
| `c-d864-heldjoin` 8ac2b0e4 | a hub at rest is painted once and held | p-d864-heldjoin-C, `c-d799-roads-rec` |
| `e-d863-minute` be068e30 | loading waits in one line, so frames do not pile up | p-d863-minute-E, `e-d797-seams-rec` |
| `b-d860-pops`, as handed on | boulders, farms, aqueduct | p-d860-pops-B, `b-d799-hall-rec` |
| `a-d862-outside` | the views outside, only if handed on before your build begins | p-d862-outside-A, `a-d805-join-rec` |

By trial merges on main alone only `CHANGELOG.md` clashes, for the pops. **Do not wait for anyone:** what is not handed on when the joins are made rides the next one.

## Checks, and no more than these
- Parse every changed module. The files that read the changes, once. The credential scan. The 13 reds of your last hand-back stand accepted; any other stops its own branch.
- **One film,** in the background: the opening's first 60 s, then the hub at rest, the eye taken and let go. Look at it. What must move moves: cars, water, doors, clouds' shade.
- **The farms from "down the lane of the farms", one still by day,** beside e7574d5a: in Bravo's sheet the near rows had turned from clumps of leaves to smooth green tubes. 164c2c1e is meant to mend it and nobody has looked. If they are still tubes, leave the rows' part out (`areas/farms/leaves.js`, the clumps) and keep the rest.
- **One timing,** alone, by turns with e7574d5a: the hub at rest and the first 30 s. Charlie and Echo proved nothing beside the joined build, on purpose. Two lines decide:
  - the held hub over 2.2 ms at rest, or its long frames worse than the old hub's: join without it, and give Charlie the record;
  - the places more than 3 s later than on e7574d5a: raise `ROOM` in `desert.js` as Echo says and go on, without a second round.
- `back.cjs` only if `src-tauri` changed.
- **Wrong if** the installed hash is not the one built with that stamp; or something that should move stands still, once; or the hub shows an old picture after he moves.

Nobody else is asked to stand still for you: take one short hold for the timing, the others go on in ordinary slots after it.

## Install
Only with his hub and his game closed; look right before it. Keep the exe of now beside it. Push T-180 and lighthouse main. No public release. Nothing of it across 05:40 to 06:00.

## Hand-back
`exo_memory/handback/p-d864-landing-R_2026-12-25.md`, ten to twenty lines, then ring the librarian.
