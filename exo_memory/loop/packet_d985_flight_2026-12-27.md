# Packet D985, the flight over the world, in the hub and in the builder: pane E: HUB

LAP: D765 — the flight over the world (graph D985)
INQUIRY: the hub's pages and the opponents, last of his one to five; small finds go on its list, nobody is rung for them
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Echo the flight, timed and mended; Alpha the visit made ready, at the same time; Charlie the join, done; Harmonia the landing

## His words
- 27 December, 22:40: "because rememeber the whole point we are making the hub world as detailed in our app is because we can also build within the world within the track builder, the camera should be able to traverse the loaded in world without lag"
- 27 December, 22:42: "but listen, if the world works better when i f7 fly around in it, it should probably work better also in track builder mode"
- 26 December, 16:12: "i just realized it needs to load in good when flying around for the track builder version as well to build the track where you can see the props and environment"

READ FIRST: `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/bar_fly_the_world_in_the_builder_2026-12-27.md` whole (the bar); `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_builder_flies_and_needs_all_2026-12-26.md` whole; Charlie's hand-back `C:/consonance-scratch/c-d799-roads-rec/exo_memory/handback/p-d985-join-C_2026-12-27.md`; your own `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d962-slowframes-E_2026-12-26.md`; the research `C:/Users/nname/Desktop/lighthouse/exo_memory/research/webgpu_loading_without_stops_2026-12-23.md` and `C:/Users/nname/Desktop/lighthouse/exo_memory/research/frame_rate_standards_and_beyond_2026-12-23.md`. Name in the hand-back what you opened.

## Known
- **Nobody has timed a flight on the finished map with the stores.** Charlie's timing (`Z:/consonance/c-d985/time.log`) ran the opening, the turn and the idle shots.
- The bench `world/frame-times` flies the whole map on the hub's page (`--phases flight`, twice over). With `--page builder` it drags a handle and does not fly.
- **F7 and the builder draw one world.** F7 is the hub's free camera (`app/home/world/noclip.js`). Opened from the hub, the builder borrows the world that stands there and draws it from its own camera (`app/preview/hubview.js`); only where there is no hub does it make its own (`worldview.js`). On top of it the builder draws the road, and a depth picture of the world so that rocks hide it.
- The join has the finished map, not the stores' paving: 7d24c9b1 merges into it without a conflict (tried at 662a6f11). His app runs 5c7e0c68; his songs under it are why nothing of it is ever pushed.

## What must come out
1. **The hub's flight:** the join with 7d24c9b1 in it, beside 5c7e0c68, first pass and second.
2. **The builder's flight, as a setting of the same bench, opened from the hub as he opens it:** a track open in the desert, from the hub to the dam, the town, the stores and back, at the speeds he has there, low and high, sharp turns, and a point laid on the way. First pass while the places come in, second with all in; the join beside 5c7e0c68.
3. **Every frame over 25 ms, with the place it came at and what the page was doing.** And whether a place arrived in front of the eye.
4. **F7 first.** What is slow in both is the world's and is mended there; what is slow in the builder alone is its extra work, and is mended there. **What is slow is mended at its cause, and nothing he sees is lost.** A mend that would take more than this piece is not begun: it is written up, with its cause shown and the saving measured, to open the next inquiry.
5. **One line for him:** can he fly the world and build in it without lag, yes or no, and where not.

**Bar:** the 95th at or under 6.9 ms, and no frame over 25 ms once the world is in. The goal stays above 360 a second.
**Wrong if** the figures are green and he still feels a hitch; or detail was taken away to get there.

## How to work
- **What you make goes to `Z:/consonance/e-d985`.** Only checkouts and their builds stay under `C:/consonance-scratch`. Frames and anything timed are read from C:, and go over when done.
- **Yours:** the bench `consonance/benches/world/frame-times` in your records checkout, and the world's loading and drawing where the flight stalls. Paint, Textures, Content, the cars and `app/home/intro/**` are not.
- Code: a new branch `e-d985-flight` on Charlie's join, 7d24c9b1 merged in, in `C:/consonance-scratch/e-d797-seams`. Records: a new branch `e-d985-flight-rec` on 2967bf44, with `e-d985-textures-rec` joined in, in `C:/consonance-scratch/e-d797-seams-rec`. What lies in either is committed first and stays as a branch. For 5c7e0c68 `C:/consonance-scratch/lib-24h-now` may be read, never changed.
- **The flights are timed with the machine to themselves:** an exclusive hold, short, for the flights only, said on the board so that Harmonia steps aside and comes back. Setting up and looking need none. In a hold no shell is used.
- Hidden, muted, BelowNormal, through `C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js` with `--on C:/consonance-scratch/one-hidden-hub`: one hidden hub at a time, and Alpha may want it too.
- Nothing opens on his screen. He may be up: while `acs.exe` or his own app runs, no timing, and with `acs.exe` no hidden hub, browser or Blender either; the code goes on.
- No rm or Remove-Item by a variable, a glob or a loop path until the guard is in.
- Push nothing. T-180 is public: no lap ids, room paths or his words in code or commits.
- One look, at the view he will have. You may refuse or change this brief: say why, with what you saw. Aim: the hub's figures on the board within 30 minutes of starting, the builder's as soon as its setting flies.

## Hand-back
`exo_memory/handback/p-d985-flight-E_2026-12-27.md` in your records checkout, headed HUB, ten lines at most: `VERDICT:` first (GREEN means the branch can be joined; a missed bar is named in the first lines); the one line for him; the two flights as a table, the join beside his app; the slow places; what was mended; branch and commit; what is weakest; changelog and MAP.md lines are in the branch.

BASE: C:/consonance-scratch/e-d797-seams 9d3747d8
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/bar_fly_the_world_in_the_builder_2026-12-27.md · Z:/consonance/c-d985/time.log
NEXT: E hand_on exo_memory/handback/p-d985-flight-E_2026-12-27.md when both flights are timed and what could be mended here is mended
