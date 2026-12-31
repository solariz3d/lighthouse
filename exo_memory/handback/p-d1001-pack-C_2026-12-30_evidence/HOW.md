# Our driver in the real Mach 6, packed for the laptop (2026-12-30)

For a pane that knows nothing of today. The driver is an AI that drives a copy of the player's own car, the T-180 Mach 6, in Assetto Corsa.
Its code is in the private repository `t180-ai-driver`, branch `d992-ai-car`. **This archive holds what the code needs and the repository does not have.**
None of it may be committed anywhere: it is made from other people's car and tracks.

## Before anything
1. Unpack into an empty folder with a short path and no spaces, for example `C:/t180-pack` (1.1 GB). Below it is `<pack>`.
2. `node <pack>/make.js sums` says whether every file arrived whole.
3. The driver: `git fetch`, then a checkout of **756ca21**. Below it is `<driver>`. Centrifuge's car was built with the older **008a256**; for that one
   `git worktree add --detach <driver-old> 008a256`.
4. The machine must have itself: Node 24 and Git; Assetto Corsa with Custom Shaders Patch; the installed car `ohyeah2389_t180_mach6` (it stands parked in a
   drive); the tracks `thunderhead_raceway`, `centrifuge`, `sakura_speedway`. The tracks are not in here. `make.js build` compares them with the
   first machine's files (`tracks.json`) and says which differ. Another version of a track is no error, but the car is then another one.

## Build a car: one command
    node <pack>/make.js build t84n --driver <driver>
Ten to forty seconds, up to 4 GB of memory. It ends with `THE SAME, all 184 files` when the car equals the one that was driven, or names what differs.
The car lies in `<pack>/made/t84n`. Nothing is written over; delete that folder to build again.

| car | what | driver | drove, by the game |
|---|---|---|---|
| `t84o` | Thunderhead, share 0.84, the older table of speeds with the lifts marked | 756ca21 | 131.938 s from a stand |
| `t84n` | Thunderhead, 0.84, the table with the air's load counted right. **The quickest** | 756ca21 | 129.527 s from a stand |
| `t84x3` | `t84o` for three laps | 756ca21 | 132.016, then 129.147 and 129.135 s flying |
| `s62` | Sakura Speedway, 0.62 | 756ca21 | 278.413 s from a stand |
| `c80` | Centrifuge, 0.8, with a most speed for every row, no override | **008a256** | 352.766 s from a stand |

The share is how much of what the tyres hold is asked. All five also lie ready built in `built/`, so you can drive one without building it.

**A new car** (another share, another line): `make.js` calls `<driver>/driver/real/track_car.js`; its head explains every option. The inputs:
`--tree <pack>/from/builder --can <pack>/from/t180_car.txt --car <pack>/from/ohyeah2389_t180_mach6 --setup <pack>/from/his_lap_1230.ini --stab -3`, and
`--line` with `--up`: Thunderhead `from/thunderhead/t180_profile_…csv` and `t180_up_…csv`; Sakura `from/sakura/way.csv` and `way.up.csv`; Centrifuge
`from/centrifuge/way.csv` and `way.up.csv`, with `--bound from/centrifuge/way.most.csv`. Copy the pit line from `built/<car>/line/t180_pit_…csv` into the new
car's `line` folder, or `real_order.js` stops.

## Drive one
**This opens the game on the screen: tell the player first. Never while the game or Content Manager is open.**

    node <pack>/make.js order t84n --driver <driver> --heavy <lighthouse>/consonance/tools/heavy-run.js

starts nothing. It writes the order into `<pack>/drive/t84n` and prints two commands for Git Bash: the first opens the game, drives, closes it and puts the player's
folders back as they were; the second prints the page of the drive. It takes the car from `made/`, or from `built/` when there is none.
To stop it before the game opens, lay an empty file `STOP` into `<pack>/drive/t84n/work`.

## The recordings
`drives/<n>/read.txt` is the page of each of the four drives of today, `order.json` its order, and the folder beside them the game's record.
`node <pack>/make.js read 2-thunderhead-air --driver <driver>` reads it again on this machine.

## Paths of the first machine
`make.js` needs none of them. They still stand in these files, as a record; do not run them here:
- `drives/*/go.sh`, `go.out`, `order.json`, `run.ini`, `run.out`, `done.json`, the game's logs: `Z:/consonance/…`, `C:/consonance-scratch/…`, `G:/SteamLibrary/…`
- `built/*/build.txt`, `track_car.json`: the same
- What the laptop has in their place: the game is found by `<driver>/harness/tools/roots286.js`, which lists `C:/Program Files (x86)/Steam/steamapps/common/assettocorsa`
  with `OneDrive/Documents/Assetto Corsa`. If it lies elsewhere: `--ac <folder>` for `build` and `read`; for `order` and the drive set `E286_AC` and
  `E286_DOC`, both. `--heavy` is the laptop's own lighthouse checkout.

## Not in here
- The films of the drives (1.6 GB) and the game's own `log.txt`, which holds the player's account number.
- The trials outside the game, and the walks of the three roads: `track_car.js` without `--line` makes a walk anew.
- **Not tried on the laptop:** all of it was built, read and ordered on the first machine only. No car made from this pack has been driven.
