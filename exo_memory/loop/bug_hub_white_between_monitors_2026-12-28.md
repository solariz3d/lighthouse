# Bug, his: the hub goes white when its window is dragged to the other monitor (librarian, D, 2026-12-28 23:1x)
**HIS, 23:14:** "also,  there is still that bug, if you drag the screen in windowed mode to another monitor and it resizes it bugs out white screen and needs to reload"
**What he will see when it is mended:** the hub dragged to any screen goes on, or is dark for a moment and comes back where he was; never white, never a reload by hand.
TIER: prove it (a loss that shows only when it fails). Hub 1196e67c, built program, D.

## Checked
- The hub's own log, copy on the private page D to L: `hub-white-2314.log`, last lines. 23:14:10, 89.7 s after the start: `device lost`, reason `unknown`, **"A valid external Instance reference no longer exists."**, window 1400x860, one new size only, ratio 1, focus gone and back in the half second before. Then one stop of 561 ms, and nothing after it in the log.
- The device had drawn well to that moment: 2.9 ms in the middle, 317 draws.
- D has two screens of 2560x1440, the second at the left; the ratio is 1 on both here, so it is not the ratio.
- The same as 12-26 15:56 (`map_hub_white_after_a_click_2026-12-26.md`), whose cause was then only inferred. The hub has had a hand for a lost device since (`_lost`, `app/home/world/world.js`:209), and it did not bring him back.

## Inferred, not proven
The message reads as the browser's whole card connection gone (the instance, not only the device), as when its graphics process begins anew for another screen. Then asking the same page for a new device may not be enough: the old `navigator.gpu` must be asked again for an adapter, or the page itself begun again. D989 already begins the program again when an OPENING finds no card; the running hub may need the same way.

## The piece
1. The return first: lose the device in a hidden hub with this very message or as near as can be, and see why `_lost` does not bring it back.
2. If a new device cannot be had in the page: begin the page again by itself, dark, at the place he stood.
3. The move itself needs two screens, so the real try is on D; L has one. On L: 1 and 2.
**Wrong if** a drag between his two screens on D leaves a white window, or he has to reload.
