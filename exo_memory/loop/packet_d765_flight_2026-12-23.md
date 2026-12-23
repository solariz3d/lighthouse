# Packet D765, node flight: pane B: free flight over the map, timed

LAP: D765 — flight: free flight over the map, timed. same lap; it adds to your farm count and replaces nothing: finish that first
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: one more piece beside the other nodes, all in the bench's own files. Nobody else edits them this pass.

## His words
12-23 13:16, in the 12-22 preview (ff2bcec), not the installed hub: "it runs smoother in the hub for sure. but lags when i noclip around, even tho players cant do that, i still want it to be smooth, bc if its smooth in our render it might be smoother when we export the world to assetto"
In `loop/start_hub_pack_1_2026-12-23-D.md`, "Added 13:16". And 04:14, on an earlier lap: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.

## What must come out
1. **A phase `flight` in the bench `world/frame-times`:** one flight, flown twice in one opening. For each pass: median, p95, longest, frames over 8 ms and over 50 ms. For each of the ten longest frames: when, and which place was near or being built.
2. **The flight goes where the weight is:** besides what it passes today, near enough to the plant and to the terraced farms that their near versions are built, and once high enough to see the whole map. Say which places it reached; a place it did not reach is named.
3. **Red first:** a planted stall in the flight is found, in its pass, and breaks the bar.
4. **The figures for D** on 200fe70f9, at his window's size, as E's sheet has it, beside this bar: second pass p95 under 6.9 ms; first pass no frame over 50 ms. This is a reading, not a gate on your verdict: a hub over the bar is still GREEN if the bench tells the truth.
5. One line on what the two passes say: slow the first time only, slow both times, or both, and at which places.

**Wrong if:** the flight reads smooth and he still feels it lag: then the path, the speed or the window is not his.

## What was looked at (check it yourself)
- `frame-times` has the phases turn and idle and standing cameras; no flight. `--spike` plants a stall in the turn (`bench.json`, `check.test.js:33`).
- `map-stills/same.js` has a flight, for pictures: its own comment says from the hub over the plain, low through the solar farm and round to the solar tower. Whether it comes near the plant or the terraced farms was not looked at. Others run that bench now: read it or load what it exports, do not edit it.
- A place's near version is made the first time the camera comes within 1.35 times its swap distance (`app/home/world/areas/index.js`, "FAR AND NEAR"), and stays far until it is ready.

## READ FIRST (paths under `exo_memory/`)
1. `loop/start_hub_pack_1_2026-12-23-D.md`, "Added 13:16".
2. `loop/sheet_world_cost_2_2026-12-23.md`: the three lanes, and "The one command for D".
3. `research/frame_rate_standards_and_beyond_2026-12-23.md`, sections 1, 2 and 5.
4. E's hand-back for D when it is in: `C:/consonance-scratch/e-d765-measure-rec/exo_memory/handback/p-d765-measure-E_2026-12-23.md`.
The hand-back names which of these you opened.

## Yours
`consonance/benches/world/frame-times/*.js` and its `bench.json`. Your checkout of the hub at 200fe70f9 stays as it is. The start note is newer than your base: read it in the room's checkout.

## How to work
- **One worktree for all of it** (the bench, the hand-back, your line in `exo_memory/map/B.md`): `C:/consonance-scratch/b-d765-flight`, branch `b-d765-flight`, from `C:/Users/nname/Desktop/lighthouse` at a48f2ac51.
- Commit by named path. Everything is committed or removed before you hand on: a file git was never told about turns the gate red. Pictures, records and browser profiles go to `C:/consonance-scratch/b-d765-out/`, never into a worktree, except a few small .jpg.
- **Benches before scripts** (`bench.js show map-stills`, `show frame-times`). On D set `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command itself.
- **Heavy runs** (a browser, a build, more than three test files) go through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. Without `--run` it runs nothing and says nothing. Two slots for all of you: short runs, side by side where they do not touch each other. No run without an end of its own at 6 minutes.
- **The machine alone:** E has it first. Your figures need it too: take the hold only when E's sheet is in and the hold is off, for your runs only, with a board line when you take it and when it is off. The planted stall needs no hold.
- Browsers are headless, muted, titled `zz-headless-test`. No window on his screen. Never close `t180-track-builder.exe` or `acs.exe`; if his game runs, take no frame time. His cars, tracks, saves and AC folder are not opened: use `cars:30`.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, car or picture. Push nothing, install nothing.
- A new file gets its line in a `## MAP.md lines for Harmonia` section of the hand-back, and the changelog line goes in the hand-back too: neither file is edited on your branch.
- Another part's file is asked for on the board, never edited. You may refuse or change this brief: say why, with what you saw.
- What misses its must is taken out of the branch and named. GREEN means: this can be merged as it stands.

## Hand-back
`exo_memory/handback/p-d765-flight-B_2026-12-23.md`, written in your `b-d765-flight` worktree. First line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the two passes side by side, the ten longest frames with their places, the planted stall, the one command to run it again. The first block at most 15 lines, the whole at most 5000 bytes. It carries this line and no other BASE line:
    BASE: C:/consonance-scratch/b-d765-flight a48f2ac513b20baef0a593632154184d9041208e

BASE: C:/consonance-scratch/b-d765-flight a48f2ac513b20baef0a593632154184d9041208e
SOURCES: exo_memory/loop/start_hub_pack_1_2026-12-23-D.md; consonance/benches/world/frame-times/bench.json; consonance/benches/world/map-stills/same.js
NEXT: B hand_on exo_memory/handback/p-d765-flight-B_2026-12-23.md when the flight's two passes on D are in; the app rings Harmonia when the pass is in

## Added 13:22: it froze, so the stops come first
12-23 13:18, his: "it like froze multiple times, not even frame hitching or low fps."
- **In place of the first-pass bar in 4:** no frame over 50 ms in the first flight of the first opening. Every stop over 50 ms is named by what the page was doing (building, compiling, sending to the card, or not known), and by its place.
- **Fly the first opening with a fresh browser profile,** then a second opening with the same profile.
- **With the machine alone, and then once with another browser running:** seats had browsers on the card while he flew. The second is a reading beside the first, not a gate.
- C removes the stops after you (node `near`), with your command as it stands: so the path, the order and the speed do not change after you hand on.

## Added 13:26: he was in the old build, so fly both
The program open on his screen was the 12-22 preview, ff2bcec; the hub installed today had not been opened on D (start note, "CORRECTION, 13:24").
- **Fly ff2bcec and 200fe70f9 in turn,** same path, speed and window, each with its own fresh profile. A detached worktree of your own for the old one: `C:/consonance-scratch/b-d765-old` at ff2bcece349beb3955bcfea0b251f9ffca789aa0, from `C:/Users/nname/Downloads/t180-fresh`.
- **The first line under your verdict says which of the two stops,** with the count of frames over 50 ms and the longest, for each. C builds only if 200fe70f9 has frames over 50 ms in its first flight.
- The run beside another browser: once, on the build that stops, or on 200fe70f9 if neither does.
- His preview is called `T-180 hub preview.exe`: a check for `t180` does not see it. While it is open, take no frame time, and never close it.
