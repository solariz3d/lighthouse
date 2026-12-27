# The opening: 23 s on D, and the menu that came before the world (librarian, D, 2026-12-25 13:5x)

**HIS, 13:53:** "what about more frames? where is the research for that? and the load times, it needs to be faster, also, the ui shows up before the world actually loads, which is dumb"
**HIS, 08:37:** "it needs to be under like 5-10 seconds"

**What he will see:** the menus and the world together, and that within 10 s of the click.

## READ FIRST
`loop/map_hub_opens_fast_2026-12-25-D.md` whole (the three clocks, the ways, the trace that was never made); `research/webgpu_loading_without_stops_2026-12-23.md`; `handback/p-d814-opens-E_2026-12-25.md`.

## His opening of 13:53, build 1e42c2bf, from the processes and `input-late.log`
| | time | since the click |
|---|---|---|
| program starts | 13:53:05.0 | 0 |
| the page's process starts | 13:53:06.1 | 1 s |
| the world's frame record is made (`world.js:411`) | about 13:53:17.8 | about 13 s |
| the world's first drawn frame | about 13:53:28.5 | **about 23 s** |
| places still coming in | 13:54:02 | 57 s and more |
- About 12 s go by before the world has got as far as its record, and 11 more before it draws. What fills either is NOT known.
- It was the first opening after an install, so the desert was worked out afresh by design (D814). A second opening has not been timed. Two different faults; time both.
- Frames in the first 45 s: middle 12.9 to 15.3 ms.

## The menu: mended by me
Cause, by reading, and the times fit: the opening film gives up at 15 s from the page's start (`intro.js` CAP_MS), the world came at about 22; and any click or key ended it. T-180 branch `lib-intro-covers`, one commit on 1e42c2bf, in `C:/consonance-scratch/lib-d816-panel-solid`: a minute's cap, no skip at the opening, the bar's tabs wait too. Four test files pass, 50 rows; one row's bound was changed with the rule (20 s to a minute). NOT seen running: his hub is open. One look at an opening in the build.

## The order: the trace, then the mend it names
1. One trace of an opening on D, page and drawing process side by side, first and second opening. After Echo's timing (D838), when his hub is closed.
2. The largest thing in the 23 s first. Candidates: the scan, the shaders, all 14 cars read and compiled before the first picture (the film waits for every one of them, `intro.js` `whole`), the kept desert.
**My lean:** draw when the hub, the chosen car and its neighbours stand, and bring the other cars in after. Against it: his of 12-12, that nothing pops in. So only if the far bays can fill unseen.
TIER: check it — seen at once: yes; cheap to undo: yes
**Wrong if** the second opening is still past 10 s; or the menus show once without the world.

## His log to 13:57, read for what slows him (`input-late.log`, build 1e42c2bf, 2560x1440)
| since the click | view | frames a second | middle frame | draws |
|---|---|---|---|---|
| 23 to 58 s, places loading | hub | 59 to 75 | 12.9 to 15.3 ms | 701 to 785 |
| 58 to 147 s, places loading | hub | 116 to 144 | 6.1 to 7.3 ms, single frames to 136 | 722 to 761 |
| from about 147 s, all in | hub, window in front | **205** | 4.5 ms | 766 |
| all in | "skimming the roof" | **74** | 12.8 ms | 1,178 (8.9 M triangles) |
| all in | "up the drive, through the Ring" | 83 | 10.6 ms | 1,147 |
| all in | "up through the opening" | 336 | 3.0 ms | 296 |
- **The first two minutes are the slow part.** Places come in until about 2 min 27 s after the click, and the hub runs at a third to two thirds of its speed until then.
- Once all is in, nearly every long frame is the drawing call, and it follows the draws. This is what D832 found; nothing in it changes what Echo times.
- "skimming the roof" is slower than its draws alone explain: D832's 0.46 ms for each 100 would give roughly 6.5 ms from the hub's 4.5. Not known why; its triangles are the most in the list.
- Five seconds at about 13:58: nothing of ours used the processor to speak of; the card 46 % busy. **Mine:** two short test runs of my own went beside his hub between about 13:54 and 13:56, so those rows may read a little low.
