# Centrifuge and Sakura with the straights let go, and the recordings of the day's last four drives
This pack stands on its own for its two cars. Unpack it into its own folder, not over the first two (`laptop-car-2026-12-30.zip`, `laptop-car-2-2026-12-30.zip`).
`<pack>` below is that folder, `<driver>` a checkout of the driver's repository at **21a7e83**:

    git -C <driver repository> worktree add --detach <driver> 21a7e83

1. `node <pack>/make.js sums` says whether every file arrived whole.
2. The machine must have itself: Node 24 and Git; Assetto Corsa with Custom Shaders Patch; the installed car `ohyeah2389_t180_mach6`; the tracks
   `centrifuge` and `sakura_speedway`. `make.js build` compares each track with the first machine's files (`tracks.json`) and says which differ.

| car | what | drove, by the game, from a stand |
|---|---|---|
| `c82s` | Centrifuge, share 0.82, the share let go on straights | 326.125 s (352.766 at 0.80 without) |
| `s62s` | Sakura Speedway, share 0.62, the same | 258.481 s (278.413 without) |

The cars of the two Thunderhead drives are `t84s` and `t84q` in the second pack; here are only their recordings.

## Build one
    node <pack>/make.js build c82s --driver <driver>

It ends with `THE SAME, all ... files` when the car equals the one that was driven, or names what differs. Nothing is written over. Both also lie ready built in `built/`.

## Drive one
**This opens the game on the screen: tell the player first. Never while the game or Content Manager is open.**

    node <pack>/make.js order c82s --driver <driver> --heavy <lighthouse>/consonance/tools/heavy-run.js

starts nothing. It writes the order into `<pack>/drive/c82s` and prints two commands for Git Bash: the first opens the game, drives, closes it and puts the player's folders
back as they were; the second prints the page of the drive. To stop it before the game opens, lay an empty file `STOP` into `<pack>/drive/c82s/work`.
If a run ends at once with `RUN ABORTED (contact with car 0)` at t 0.000, it was no contact but an unfilled first frame (once in 17 runs): order it again.

If the game lies in another place than `harness/tools/roots286.js` lists: `--ac <folder>` for `build` and `read`; for `order` and the drive set `E286_AC` and `E286_DOC`, both.

## The recordings
`drives/<n>/read.txt` is the page of each drive, `order.json` its order, and the folder beside them the game's record.
`node <pack>/make.js read 5-sakura-straight --driver <driver>` reads it again on this machine; the two Thunderhead ones need the track `thunderhead_raceway`.
The fourth order of the day, Sakura's first try, never drove and is not here.

## Paths of the first machine
They stand in `built/*/build.txt`, `track_car.json`, `drives/*/go.sh`, `order.json`, `run.out` and the logs as a record; `make.js` needs none of them. Not in here: the films, and the game's
`log.txt`, which holds the player's account number.
