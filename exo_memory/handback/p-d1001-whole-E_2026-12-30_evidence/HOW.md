# Two more cars for the laptop, beside `laptop-car-2026-12-30.zip`
This pack stands on its own: it holds the two cars and everything they are built from. Unpack it into its own folder, not over the first.
`<pack>` below is that folder, `<driver>` a checkout of the driver's repository.

1. `node <pack>/make.js sums` says whether every file arrived whole.
2. The machine must have itself: Node 24 and Git; Assetto Corsa with Custom Shaders Patch; the installed car `ohyeah2389_t180_mach6`; the track
   `thunderhead_raceway`. `make.js build` compares the track with the first machine's files (`tracks.json`) and says which differ.

| car | what | driver |
|---|---|---|
| `t84s` | Thunderhead, share 0.84: the car that drove 129.527 s, with the share let go on straights | **21a7e83** |
| `t84q` | the same table, and hands that read a bend half as far ahead | **0d90442** |

**When this was packed neither had been driven in the game.** Outside it both go round the road as it is. They are laid ready on the first machine; whether they came round
stands in the room's record of that day, not here.

## Build one
Both commits are on the driver's branch once it is landed. Each needs its own:

    git -C <driver> worktree add --detach <driver-s> 21a7e83
    node <pack>/make.js build t84s --driver <driver-s>

and for `t84q` the same with 0d90442. It ends with `THE SAME, all ... files` when the car equals the one packed here, or names what differs. Nothing is written over.
Both also lie ready built in `built/`, so one can be driven without building it.

## Drive one
**This opens the game on the screen: tell the player first. Never while the game or Content Manager is open.**

    node <pack>/make.js order t84s --driver <driver-s> --heavy <lighthouse>/consonance/tools/heavy-run.js

starts nothing. It writes the order into `<pack>/drive/t84s` and prints two commands for Git Bash: the first opens the game, drives, closes it and puts the player's folders
back as they were; the second prints the page of the drive. To stop it before the game opens, lay an empty file `STOP` into `<pack>/drive/t84s/work`.

If the game lies in another place than `harness/tools/roots286.js` lists: `--ac <folder>` for `build`; for `order` and the drive set `E286_AC` and `E286_DOC`, both.

## Paths of the first machine
They stand in `built/*/build.txt` and `track_car.json` as a record; `make.js` needs none of them. There are no recordings in this pack, so `make.js read` has nothing to read.
