# What the hub's world costs, second sheet: the new green, the three lanes, cars like cars (E; L, 2026-12-23)
T-180 at 935f8ec, 14 grey boxes, noon, 1600x900, headless, uncapped, the machine held alone, L's card. No figure is D's. A running frame is one of the hub's own, none waited for. "By hand" is one frame at a time, each waited for, in pairs.

## The three answers
1. **The new green (all green drawn to 160 m, beside 110) costs the card 0.25 to 0.48 ms a frame, and no running frame was longer for it.** Two rounds; on the card they agree within 0.05 ms at every view. That clock reads about a quarter low, so perhaps 0.35 to 0.65. Running, the 160 page was between 1.2 ms shorter and 0.2 longer in both rounds: the second browser ran slower at four of five views both times, and the run with the same page in both browsers was stopped when the machine ran short of memory. So "no longer" stands; "shorter" does not. 8 to 12 % more triangles, the same draws. Last lap's 9.1 to 10.4 ms was two checkouts in two runs, one after the other. Pictures: `C:/consonance-scratch/e-l404-out/green-1/` and `green-2/`, five views, `<view>_shipped.jpg` (160) and `<view>_changed.jpg` (110). I opened the outside pair and could not tell them apart.
2. **The lanes work at once: a running frame is as long as its script, not the three added.** So each has to be under 2.8 ms, and none is: script 9.0 / 12.4 / 21.0 ms at the hub / outside / over the map; the browser's drawing process 6.1 / 6.9 / 11.0 ms of processor; the card 6.4 / 5.3 / 5.3 by its clock. Error: 3 ms planted in script lengthened the running frames by 3.9 / 2.8 / 2.9. About 3 to 4 ms planted on the card lengthened none outside or over the map (-0.6, -1.4). At the hub it added 0.75: the card there is nearly as long as script, and script's own planted cost read 30 % over, so the hub's test is not read. One round.
3. **Cars: grey boxes of 30 draws each add 4.0 ms to a running frame at the hub and 7.3 outside, about 1 ms for each 100 draws, nearly all of it script.** 30 is a guess: no count of a real car's materials is written down, and his cars were not opened. One round; the shipped page's own spells moved by up to 1.9 ms.

## The table
**Lanes** (ms a running frame)
| | draws | frame | script | drawing process, processor | card | the three added | processors busy at once | by hand: script / card / whole |
|---|---|---|---|---|---|---|---|---|
| hub | 400 | 9.3 | 9.0 | 6.1 | 6.4 | 21.5 | 1.83 | 11.3 / 5.3 / 19.9 |
| outside | 707 | 12.8 | 12.4 | 6.9 | 5.3 | 24.6 | 1.53 | 13.1 / 4.9 / 22.2 |
| over the map | 1,624 | 21.3 | 21.0 | 11.0 | 5.3 | 37.3 | 1.51 | 20.3 / 5.1 / 33.0 |

The hub's own loop ran 9.9 ms a frame and the bench's 9.5. Reading the card's clock lengthened no frame. A hub that draws nothing keeps 0.02 of a processor busy.

**The green: what 160 adds over 110** (round one / round two)
| view | draws | running frame at 160 | running | card, by hand |
|---|---|---|---|---|
| ring, stop 0 | 400 | 9.8 / 9.8 | -0.02 / -0.30 | +0.25 / +0.28 |
| ring, stop 4 | 1,106 | 16.8 / 17.2 | +0.21 / +0.12 | +0.31 / +0.33 |
| ring, stop 7 | 464 | 10.5 / 11.0 | -0.29 / -0.55 | +0.29 / +0.29 |
| ring, stop 11 | 366 | 9.2 / 9.5 | -0.30 / -0.45 | +0.29 / +0.34 |
| outside | 707 | 12.3 / 15.1 | -0.89 / -1.16 | +0.48 / +0.44 |

**Cars: what boxes of 30 draws add over boxes of one**
| view | draws | running frame | running | by hand: script / card / whole |
|---|---|---|---|---|
| hub | 400 to 748 | 11.9 to 15.9 | +3.98 | +3.55 / +0.39 / +3.75 |
| outside | 707 to 1,519 | 11.6 to 18.6 | +7.26 | +6.90 / +0.04 / +7.00 |

## Still not known
- Whether a second browser runs slower by itself: the control, `--beside green:160`, was stopped.
- How many threads share the drawing process's 6 to 11 ms. Under 2.8 ms each is possible only if several do.
- The hub's planted test: it needs a smaller cost on the card.
- A real car's draws and its cost on the card; night; near versions; the camera in flight (every frame here was taken standing).
- The same outside view ran 11.6 to 15.1 ms in four runs tonight: read differences inside a run, not frames across runs.
- Anything on D or at his window's size. My reading: where the card is the longest lane, the green will show in frames.

## The one command for D
`node consonance/benches/bench.js use frame-times --checkouts <a T-180 checkout> --lanes yes --plant 3 --beside cars:30 --beside-places hub,outside --window <his window's size>`, then `--beside green:110 --beside-places ring,outside --pictures yes` without `--lanes`.
