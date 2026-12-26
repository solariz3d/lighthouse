# Packet D847, node steer: pane B: Classic, Modern and Active come out

LAP: D847 — steer (graph D847)
TIER: check it — seen at once: yes; cheap to undo: yes

## His words
13:55: "also i realized, we dont need to label the active and modern cars because its a setting inside the native assetto corsa tunes now to swap the configs there, so we can scrap that ui and plumbing" (C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_scrap_steering_2026-12-25.md:3)

## What must come out
**Change car is one row for each T-180, with no Classic, Modern or Active anywhere, and a race from the hub starts exactly as it did before 3a099bda, his own setup deciding.**
1. Out: everything the librarian's list names, in the page and in `src-tauri/src/launch.rs`, with its tests and its changelog lines (never released).
2. Stays: the protos' scan, and the older folding of a separate `_active` car folder under its own car.
3. A choice saved on his disk with `steer` in it still opens, the word ignored. That one gets a test, with a made-up saved file; his own saved files are not opened.
4. 760af1bb also changed the list in other ways: say which of those stay without the three, and why.
5. Revert or by hand is yours; later work stays whole.
**Wrong if** a race from the hub starts otherwise than before 3a099bda; or `git grep -i steer_not` finds anything.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_scrap_steering_2026-12-25.md, whole.

## Yours
`app/home/controller.js`, `app/home/demo.js`, `app/home/drive/layer.js`, `src-tauri/src/launch.rs`, `home-controller.test.js`, `home-drive*.test.js`. The word "steer" elsewhere (`kn5car.js`, `recipe.js`, `mirror.js`, `world_steer_axle`) is the wheels' and not this.

## How to work
- D846's shadows stand at b8018576 with a draft hand-back; this goes in between, while you wait for its films.
- Code: `C:/consonance-scratch/b-d799-hall`: `git switch -c b-d847-steer 1e42c2bf6bbfd71cccb05d8f72bd1d10af6c2104` (main as installed). Hand-back: `C:/consonance-scratch/b-d799-hall-rec`: `git switch -c b-d847-steer-rec d968de2c843eb89d1aa242a4b2198dc5ccdf78a3`.
- **After your hand-on,** or when I ring for the runs you still owe, put both folders back: `b-d846-shadows` and `b-d846-shadows-rec`.
- His hub is open: no browser and no compiling. Page tests of the files you touched may run, one process, under half a minute, through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js`.
- No helpers. No new worktree. Push nothing, install nothing. Delete nothing on disk but your own scratch.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` first.
- **No cargo from you:** the start of the race is tested by Harmonia at the landing, `cargo test --lib launch::` once. In the hand-back, show instead that `launch.rs` against 3a099bda's parent differs only in what later work changed. Nobody opens Assetto.

## Hand-back
`exo_memory/handback/p-d847-steer-B_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what went, what stayed; `launch.rs` against 3a099bda's parent; the page tests; what is weakest. This BASE line only:
    BASE: C:/consonance-scratch/b-d799-hall 1e42c2bf6bbfd71cccb05d8f72bd1d10af6c2104

BASE: C:/consonance-scratch/b-d799-hall 1e42c2bf6bbfd71cccb05d8f72bd1d10af6c2104
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_scrap_steering_2026-12-25.md
NEXT: B hand_on exo_memory/handback/p-d847-steer-B_2026-12-25.md when it is committed and the page tests are read
