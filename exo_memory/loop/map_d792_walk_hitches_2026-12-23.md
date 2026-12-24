# Map D792: small hitches on foot, E at a car, and the ramp's curve (librarian, D, 2026-12-23 22:4x)
READ FIRST: his words, 22:40, `loop/start_walk_hitches_2026-12-23-D.md:4`; `handback/p-d785-feet-O_2026-12-23.md`; `research/webgpu_loading_without_stops_2026-12-23.md` sections 2 and 5; `research/frame_rate_standards_and_beyond_2026-12-23.md`; `handback/p-d765-felt-A_2026-12-23.md`.

## What settles the three questions
**3. The base: 1374700, both parts.** I agree with the chair. No seam in fact: `world.js`, `walk/` and `app/home/drive/` are the same on 1374700, `p-d780-newland` 8d3dc03 and P's `p-d786-join` ec0d606 (`git diff --stat`, empty). P still holds the right to edit them, so P is told. Only `CHANGELOG.md` and `MAP.md` will clash.

**1. The bar.** His screen is at 360 Hz now (read from Windows): one step is 2.78 ms.
- **Our on-foot laps could not see his hitches.** Only frames over 25 ms were listed. And the laps ran under the browser's own cap: `openHub` was given no flags (`feet.js`), which D788 measured as 7.2 ms a frame. So O's median of 7.5 is mostly the cap, not the hub (inferred). Uncapped, with his cars, camera still: 4.3 to 4.7 (`handback/p-d765-sun-B_2026-12-23.md`).
- **Standard way:** Apple counts the time frames come late, in ms for each second: under 5 good, 5 to 10 noticed, over 10 "quite distracting" (WWDC20, developer.apple.com/videos/play/wwdc2020/10077; its newer Xcode bands are looser, 10/25/50). From a search summary; the pages were not opened. Made for phones.
- **Must do, on foot in the hub, the first minute after opening apart:** (a) late time under 5 ms a second in every 10 seconds, where late is what a frame takes over two steps (5.6 ms); (b) no frame over 5 steps (13.9 ms). And the sheet says how many frames took 1, 2, 3, 4 and more steps, because an uneven beat is felt with no long frame in it.
- (a) and (b) are my proposal. **Wrong if** his own walk passes them while he still sees hitches: then the bar moves, not his word. His eyes are the last judge.

**2. Frame times out of the installed app: a small recorder in it.** While he walks, and only then; written once, when he leaves.
- **Prior art, in the app already:** `append_input_log` (`src-tauri/src/lib.rs:362`): off the main thread, capped at 256 KB, whole lines, into the app's data folder. `app/core/inputlog.js` never writes on the key's own path. Reusing the command needs no Rust; `world.js` has `this.invoke`.
- **What it keeps:** each frame's gap in a fixed array made beforehand (nothing allocated in a frame); the count by steps; late time for each 10 s; the 30 longest, each with: seconds since the hub opened and since he set off, `tick` ms, `render` ms, whether the places are all in, and which of these fell in it: a car's pictures asked, read, sent (size), put on, let go; the sun's 10 s step. Cars by slot number; no name, no path.
- **Why tick and render apart from the gap:** a long gap with short script puts the cause outside the page's own work (the read's hand-over, the browser, the card, garbage). That is the split that picks the mend.
- From the chair's leads: also how far the eye moved in each frame against its time, so a jump with no slow frame in it shows (the body runs in fixed steps, drawn between two of them, `walk/clock.js`); and any shader built while he walks.
- It does not see a frame the browser dropped after the page was done. Say so.
- **Not chosen:** starting the installed app with a debug port (`WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS`, used on Consonance, `handback/p-d169-render-proof-C_2026-09-27.md:24`): it needs us to open the hub on his screen. PresentMon: not found on this machine, a new tool.
- It is a product repo: a plain name, no room words.

## Added 22:47: it stutters with the hub in the background too. This changes A
**HIS, 22:46:** "when i tab out and its on my monitor it like stutters while moving, i dont think its as good as u say, def progress but not there yet for optimization"
- **REPLACES in "2" and in part A: "while he walks, and only then".** The recorder runs whenever the hub is drawn, walking or not, and writes a line when the walk ends, when the window loses or gains the focus, and at most every 60 s. Each line says: window in front or not, on foot or not, idle shot or not, and the step of the screen it is on. The bar is held for each of these apart.
- **His two screens are not alike:** DISPLAY1, the main one, 2560x1440 at 360 Hz; DISPLAY2, to its left, the same size at 60 Hz (read from Windows, 22:47). On the 60 Hz one a step is 16.7 ms, so bar (a) and (b) are counted in that screen's steps. Which screen he meant is asked.
- **Our own runs were on the card while his hub was open.** Slot 2 was taken at 22:45:16 by E's bench check; his hub's process was still there at 22:45:45 and gone by 22:47:08. So part of what he saw may be ours, not shown either way. **Must do, now and for every pane:** no browser starts while `t180-track-builder.exe` runs, and one already running ends. O's `guard.js` (`C:/consonance-scratch/o-d785-feet-out/feet.sh`) refuses at the start; the shared lock does not ask.
- What the hub does itself out of focus: nothing on 1374700 but let the walk's keys go (`world.js:609`). So a difference there comes from Windows, the web view or the other programs, or was there all along. One web search found no source for a WebView2 window that is visible but not in front; reports of mixed-rate screens stuttering exist for other browsers.

## The parts
**A. The recorder,** as above. Must do: a planted 20 ms wait in one frame comes out as the longest, by its cause; and the recorder's own cost is under 0.05 ms a frame.

**B. E at a car.** Must do:
1. On foot, near a car and looking at it, a short line says E takes it. Not near, or not looking: no line, and E does nothing.
2. E: the walk ends, the menu is back, that car is the chosen one, in the picture and in the panels. E at the car already chosen just brings the menu back.
3. Held down, E acts once. Esc as now, with the car as it was.
- **Code:** `walk.js` `down()` swallows E today and has no use for it; `selectCar(id)` (`app/home/controller.js:269`) is what the arrows end in, and `world.js:528` follows it. The id is the slot's shown version, `sl.car.id`, not the ring entry's. The keys' line is `app/home/drive/layer.js:134`.
- **Mind the arrival:** the hub's camera glides round the ring from the old car. From across the hub that would throw his view back to the old car first. He should arrive at the car he stands by.
- **Mind the pictures:** `flyOff` lets the near car's full set go (`:569`) as the choice asks for the same set (`goNow`). It must not flash to the small ones or be read twice.
- Near and looking are the builder's to pick (I would start at 4 m from the body and the middle of the view on it). Tests: rows 1 to 3 in `world-walk.test.js`.

**C. One known long step, whatever the recorder says.** A near car's 4096 x 4096 uncompressed picture is sent whole in one frame: up to 15.1 ms, four such on a lap past his 14 cars (D785, `base1.log`). That alone breaks bar (b).
- Prior art: `C:/consonance-scratch/a-d765-out/pieces/app/home/world/upload.js` and its test: sends pictures over several frames. Never drawn one, never landed. It was sunk because no frame passed 42 ms; at 13.9 ms that reason is gone.
- Must do: on O's laps, no single send over 2 ms, and the car looks the same once dressed.
- Both A and C touch `holdCar` in `world.js`; A and B both touch the walk's end. One hand, or an order: that is the chair's split.

**D. The ramp's top curves the whole way** (added 22:46). HIS, 22:42: "but wait, the top design of the spiral ramp is still that straight line, wasnt it supposed to be the curve the whole wauy?" It was built on L at 05:0x, `origin/lib-ramp-curve` 8b9395c (`loop/note_ramp_curves_out_2026-12-23.md`), and waited for his word. I had its merge down as mine for today and did not do it.
- **The cost, counted again on the T-180 bays: 9 bays, 62 to 53 with 14 cars** (inner row 29 to 20), not 11. Both versions of `roofPlan` run in node on the joined files. The lane round the roof stays 7.1 m wide.
- **The join onto 1374700:** `CHANGELOG.md`, and two spots in `hub/roof_plan.js`. Keep main's `STALL_W = 4.2, STALL_L = 6.9` and its `STALL_W` in the inner row's count; keep the branch's `ROW_IN` in place of the 0.5. The way out's circle becomes 24.4 m by itself (23.7 before), because the bays are longer.
- **His feet:** `walk/feet.js:110-112` lays the landing as a straight slab with straight walls and rails, and `:146-152` closes the planter by the same straight line. Both must follow the curve: `sizes.js` now gives `landing.point`, `turnAt`, `from`, and the walls run on past the opening's edge. `hub-walk-feet.test.js` holds the shapes to the drawn hub, so it should go red first; if it does not, it does not look there.
- **Must do:** no straight piece from the spiral to the roof's lane; on foot up the ramp and out on to the roof he never falls through, floats or meets a wall he cannot see; a car's width stays clear all the way.
- **Files:** `app/home/world/hub/{garden,roads,roads_shape,roof,roof_parts,roof_plan,sizes}.js`, `walk/feet.js`, `app/test/hub-{garden,roof,sizes,roads,walk-feet}.test.js`, `tools/hub-roads-probe.cjs`. None is touched by A, B or C. The new land's join (ec0d606) leaves `hub/` alone and clashes in the same two files only.
- Look at: the idle shots that stand on or cross the roof; one frame's cost there (one more draw, about 2,000 triangles, never timed); before and after from where he stands at the top.

## Order
D is apart and can run beside the rest. B, A and C on one branch from 1374700; with D, one landing on T-180 main, installed when his hub is closed. His next walk writes the file; we read it and mend what it names. Not a public release.
No browser of ours while his hub is open (it was at 22:43).

## Absent
- No measurement of his window exists, on foot or not. What he felt at 22:40 has no recorded cause yet; C is one that is certain to be there near cars, not shown to be the one he felt.
- Whether his screen's variable refresh is on in the app's window: not known.
- Ruled out before, at coarser bars: the sun's 10 s step (longest 10 to 23 ms, the 23 not repeated; `p-d765-sun-B`).

TIER: B and D check it — seen at once: yes; cheap to undo: yes. A and C check it — seen at once: no; cheap to undo: yes
