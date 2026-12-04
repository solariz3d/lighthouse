# D693: his handoff's replays and pictures (pane P, machine D, 2026-12-03)

This answers the chair's 21:16 dispatch, from his 13:28 ask. Tier: just do it. Read only: no AC launch, no suite. Nothing was
copied into the room.

## 1. Replays: AC wrote one for every D693 run that launched

E's restore moved each into `<run>\after\added\replay\temp\`, under `C:\consonance-scratch\e-d693\p4\`. Each folder holds exactly
one `.acreplay`. Its file name carries the track's folder name, so it is given here by folder and label.

| run | track (label) | folder under `e-d693\p4\` | size (bytes) | written (local) |
|---|---|---|---|---|
| run 1 | 2b | `run1\after\added\replay\temp\` | 1,764,033 | 13:41 |
| run 2 | 2b | `run2\after\added\replay\temp\` | 1,811,421 | 14:29 |
| run 3 | 2b | `run3\after\added\replay\temp\` | 3,738,355 | 14:50 |
| sweep, 2b | 2b | `sweep-2b\after\added\replay\temp\` | 5,676,178 | 15:04 |
| sweep, oval | the oval | `sweep-oval\after\added\replay\temp\` | 22,705,182 | 15:22 |
| L-S4 control | L-S4 | `ls4ctl\after\added\replay\temp\` | 24,689,725 | 15:56 |
| safety | L-S4 | `safety\after\added\replay\temp\` | 12,546,474 | 17:17 |
| air run | L-S4 | `air\after\added\replay\temp\` | 4,957,353 | 21:09 |

checked: `find e-d693 -iname '*.acreplay' -path '*after*'`, then `ls | wc -l` in each folder → the eight files above, one per
folder.
- `abort`, `air-dry` and the dry runs have no added replay. The dry runs never launched AC.
- His own `Documents\Assetto Corsa\replay\temp\` is empty: no replay from today was left there.

## 2. Pictures, in `C:\consonance-scratch\p-d693\pics\`

Each was opened and looked at after rendering (headless Edge, its own profile in that folder; Explorer TabProxyWindows 0 before
and 0 after).

- **`a_pit_exit_2b.png`** (36,590 B): run 1's car 1 from the start, turning back into car 0 at box 0 (the contact marked), against
  runs 2 and 3's exits along the pit line. Plan view, on our own 2b export's `fast_lane.ai` and `pit_lane.ai`, with a 50 m scale.
- **`b_oval_nose_swing.png`** (37,584 B): the oval sweep's 310 straight 1 s windows by time and skill, against his 2.6° (p90) and
  1.0° (median). The 290 windows wholly on a straight and 1 s or more past the turn are filled: median 0°, p90 0.07°, largest
  0.91°. The 20 that take in a turn's exit or entry are open: largest 4.5°.
- **`c_jump1_roll.png`** (61,873 B): jump 1's roll from the lip through touch-down. The control's 12 passes are grey; the air run's
  2 are red. It is a time series only.
  - checked: the passes are taken from the records (lip row 687 on all 14). Roll at touch-down: control 19 to 75° either side of
    level; air run −1.4° and −3.0°.

The script is `pics.js` in that folder. Its SVGs sit beside the PNGs. There is one render each. Before handing over, (a) and (c)
were re-rendered once each, to clear a title overlap and to break roll's wrap at ±180°.
