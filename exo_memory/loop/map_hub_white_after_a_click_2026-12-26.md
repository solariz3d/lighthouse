# Bug, his: the hub goes white after a click and does not come back (librarian, D, 2026-12-26 15:5x)
**HIS, 15:56:** "i clicked the hub window, it resized and bugged out didnt come back white screen"
**What he will see:** whatever happens to the card, the hub comes back by itself in seconds, where he was; never a white window.
TIER: prove it, for the return (it does not show until it fails). His installed build, `t180-track-builder.exe` of 12-26 13:39.

## Checked
- The hub's own log, copy `C:/consonance-scratch/lib-from-L-1225/drive2/input-late_white_1556.log`:
  - to 15:55:59 well: 6.1 ms a frame in the middle, 156 draws at the last.
  - 15:55:59 the window is no longer in front; frames fall to 19 ms. Focus comes and goes four times by 15:56:10.
  - 15:56:10: one stop of **587 ms, and after it 0 draws, 0 triangles, 306 frames at the screen's full pace.** The page lived and beat; nothing was drawn.
  - 15:56:21 a new start of the program (his).
- That is what a lost graphics device looks like in our own code: three marks the renderer dead and every later `render()` returns at once (`three.webgpu.js:23269, 23931`).
- **The hub has no hand for it.** `onDeviceLost` is taken up only in `app/preview/worldview.js:89` and `ownworld.js:65`; in `app/home` nowhere. Today's own map of 11:0x named "the hub comes back with a lost device and a black stage" as a danger.
- No crash file from today, and I saw no error in Windows' own log (that search came back empty, which is weak).
- **We were on the card with him:** two hidden hubs of ours began at 15:55:05 (Papa, D941) and 15:55:44 (Bravo, D926), seconds before; a third job at 15:56:58. Card 93 to 97 % busy, 8.7 to 9.4 of 16.3 GB.
## Inferred, not proven
That the device was lost, for the reason is written nowhere; that the resize (a drag or double click on the title bar takes the window out of full size, and every step of it makes the drawing's buffers anew) and our load together tipped it.
## The piece (one hand, the hub's)
1. Red first: in a hidden hub, destroy or lose the device while it runs, and see the dead stage. Then resize many times quickly under load, and see whether the loss comes by itself.
2. The return: on a lost device say why in the hub's log (reason and message, size, focus), throw the world away and build it again by the ways that exist (`releaseWorld`, `restoreWorld` in `app/home/page.js`), at the place he stood, with a dark screen and never a white one. At most a few tries in a row, then a plain line with a button.
3. A resize: one new size when the pulling ends, not one a step.
4. The hub frozen by a lost device while the game runs must come back too.
**Our side, from now:** while his hub or his game is open, one hidden hub of ours at a time, the short lane counted.
**Wrong if** a lost device still leaves a dead window; or the return loops; or he has to start the program again.
