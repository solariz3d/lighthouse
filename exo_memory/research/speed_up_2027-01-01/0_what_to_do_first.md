# 0. What to do first (the reader after the eight, D, 2027-01-01, 13:15)

I read pages 1 to 8 whole and tried to show the claims under each page's first two actions wrong, by another way than the author's. Checked = I opened the source or ran a small count. INFERRED = my reckoning. GUESS = nobody has tried it. No game, build or test was run.

**In three sentences.** The cheapest large gains this afternoon are two openings of the game: one drive with a gear rule, and one visit that tries the shade cure on a copied map and the faster map in the same sitting. Three first actions must be changed before anyone builds them: the hub's picture layers (page 8), the far rock in the faster map (page 1) and the cause of the ribs (page 2). Nothing new needs a free builder, and there is none: Alpha and Bravo are on D1010 since 13:04, Charlie on D1007's look, Echo on D1008.

## 1. The order

| | what | size | who, and what it touches | waits for |
|---|---|---|---|---|
| 1 | **The gear rule, driven in the game** (p4, 1) | small | Echo, inside D1008: `driver/real/t180_feet.lua` `F:low`, `driver/brain/place/src/gears.rs` `down` | nothing |
| 2 | **The shade cure on a copied map** (p3, 1) | small | one seat with a script; a copy of `t180b_tour_shade`, no repository | the screen, between Echo's drives |
| 3 | **In the same sitting: the faster map with Full, then the effects one by one** (p1, 1 and 2) | small | stops files in scratch | the screen |
| 4 | **Canyons: streaks on and off on one land, then one bake with wider panels** (p2) | small each | Charlie's branch `c-d1007-join`: `landskin.js`; then `tools/land/faces.cjs` | D1007's look |
| 5 | **One written map with all of it in** | medium | `look/light.js`, `worldland.js`, `worldlook.js`, `worldpoints.js`, the new land | 2, 3 and 4 |
| 6 | **The bench that puts the car down before the bend** (p4, 3) | medium | `e_l286_harness.lua`, `queue987.js`, `gate286.js`, `real_order.js` | D1008's drives |
| 7 | **A second car in practice** (p5, 1 to 3) | medium | new `pair.rs`, `pairs.rs`; one hook in `net/join/src/lib.rs` | the hook: Echo's unsaved changes there |
| 8 | **The night for practice** (p6, 4) | medium | a script in `Z:/consonance` | 1: is the practice car honest |
| 9 | **The release's base** (p7, B) | medium | `limits.js`, `raygap.js`, `lost.js`, `ci.yml`, `test-fast.cjs` | a free builder; collides with nobody |
| 10 | **The hub's memory** (p8) | small, then medium | `scenepass.js`, `kit/shadow.js` | D1010's landing |
| 11 | **The record pass** (p7, A) | small | `loop/OWED.md`, the librarian, any time | nothing |

Why so, and how I would change them:

1. **Gear rule.** All 9 passes with 0.8 s or more of gas in first were lost or spun this morning, and the one such pass of the night before too. Put it in the place of the two drives of `q1_as1_43-end` as it was: its five passes are on disk. **Do not let `k_1x` decide it first,** as page 4 says: that car loses 5.6 of 16 drivers who stay in second, where the game lost 1, so it would call a good rule bad. The game decides. Wrong if it still spins there in second.
2. **Shade.** Raise the bytes to 234 on one half of the map and 250 on the other: one opening then also tells whether 234 is enough. Take only walls in the sun. Wrong if the walls at 2,200 m still lose more than a quarter of their redness.
3. **Faster map and effects.** Add to the stops three cliffs at 1,000 to 2,500 m, seen from the driver's seat, beside the map now in his game (section 2, page 1). The patch does take settings up while it runs, at least for shadows (section 3), so the first pair of page 1's effects list is a check and no longer a gamble. His question after it: some 2 GB more of the card for 0.4 to 2 ms.
4. **Ribs.** The panel widths do not explain which walls are ribbed (section 2, page 2). So first the test that needs no bake: the same land with the streaks on and off. Then at most one bake with wider panels, and the eight good walls must be among those looked at, for they have the same narrow panels and score 2.6. Rows 120 and 145 (page 7, C) go into the same bake.
5. **One map, once.** Everything that changes the written map waits for this: the land, `FAR_SUN`, the stretch, streaming or script. Which stretch is right depends on 3: a factor of 3 for the script way, 1.5 for the patch's.
6. **Bench.** It speeds up every later lesson of the driver; no other page gives so much for one piece. First gate as page 4 has it.
7. **Second car.** The new files can begin when a builder is free; the first lesson should start from the version that 1 brings out.
8. **Night.** Only short runs, many seeds: by page 5, from the driver's own notes, six million decisions bring most of it. Look first whether a run outlives its seat.
10. **Memory.** Only `metalrough` may go to two channels as written: about 90 MB, not 180.

**Who touches the same files:** 4 and 5 (`worldskin.js`, the land). Page 8's actions 5 and 6 touch the same two paint files: after 5. Page 8's 1, 3 and 4 touch the hub that D1010 is changing (Bravo's water is in the loader, `areas/whatnext.js`, beside the far places of page 8's action 3): after its landing. 1, 6 and 7 are all in the driver's repository, in different folders.

## 2. Did the first two claims of each page hold?

| page, action | result |
|---|---|
| 1, the faster map | **Figures hold; the picture does not follow.** `second_rows.txt` says what the page says. But it compares two maps that both showed the land only 1.5 times as far as written. At 15:13 that day Alpha found that rock past 900 m then wears the plain far paint, and gave the land a factor of 3 (`p-d990-paint-A_2026-12-29.md`, "The rock"; `carry.lua:12`, `LAND = 3`). The trial map has 1.5 for everything (`stretch.lua:4`, and the same line in `t180b_new_patch`). Laid as it is, it may bring that fault back; cured, it will be slower than the table. Alpha's own way went from 259 to 240 frames a second in the canyon and from 293 to 206 high up, hours apart, and he puts it down to that rock. Echo saw no difference by day, so look before believing either |
| 1, effects one at a time | **Holds, and is safer than it says.** Today's shade visit switched the far ring to 2,000 m and off inside one opening, the file read back "2000" and "0", and the picture changed (`lib-tour-0101/ac/shade/visit.json`; `w042`). For Extra FX itself still not shown |
| 2, the rib number | Its table I did not run again. The marks it is fitted to are thin: of 11 ribbed walls only 4 are named by both readers, so "9 before, 11 after" is no change that can be told from chance (INFERRED) |
| 2, panels too narrow is the likely cause | **Does not hold as a cause.** I ran `panel()` across all 43 walls, square to the eye's line, 800 m wide. Middle gap on ribbed walls 51.5 m, on clean ones 52.4; a ribbed wall is the narrower one 54 times in 100, and 50 is chance. The best walls (`w198` 42 m, `w179` 38 m, `w150` 46 m) are as narrow as `w080` (46) and narrower than `w032` (64). Narrow panels may still be needed for ribs, but something else decides: paint, held rock, light or the wall's own shape. My lines are straight and do not follow the cliff |
| 3, the byte explains the dark belt | **Holds, with two loose ends.** I read the map's bytes myself: round all three walls one and the same copy from 600 to 2,600 m, middle byte 210, none lower. In linear light the wall past the ring keeps 0.2 to 0.3 of its sun, as an exponent of 4.4 to 5 gives. With 5, byte 234 still comes out at 0.95 of the sun, so the cure does not hang on the exact figure. Loose: `w042` is lit at 2,600 m in the afternoon, and lit with the ring off, both with byte 210. The trial settles it |
| 3, `FAR_SUN` 0.84 | Holds: `vao.js:5` and `light.js` do reckon with a square, and the public shader has 2.2 times the exponent in linear colour. The test at `export_look_light.test.js` asserts the old sum, as said |
| 4, the gear | **The count holds, the cause is open.** All 12 passes of this morning used first and 20 of 21 of the night before did not: the two groups are also two nights and two gearboxes. Within this morning it still parts cleanly: 0.24 s or less home (3), 0.8 s or more lost (9). Testing it in `k_1x` first does not hold, see 1.1 |
| 4, practise in both cars | The program does take several lists. But `k_1w` loses 0.1 of 8 where the game lost 7, so "comes home in both" is in truth "comes home in `k_1x`". Harmless; expect little of it |
| 5, a partner, and the bench | **Holds.** Weights for numbers 149 to 159 are exactly 0 in all 64 rows; `feel` calls `make`, without others; `make_told` takes `others` already. The code for Echo's pending hook has moved since: read it again before hooking in |
| 6, hand D1007 on now, Bravo free | **Overtaken.** He closed his hub at about 13:02, so Charlie's last table can run, and Bravo has had D1010 since 13:04. The ribs need another seat or must wait |
| 6, three builders waiting 6.4 hours | **Holds.** Counted again from `lap.jsonl`: 43, 19, 24, 44, 67, 50, 50, 42, 49 minutes = 6.4 h. That drives and joins in between were needed is not taken off |
| 7, the record pass | The rows I tried are done as said (92, 111, 114, 115, 117, 150), and 116 is indeed not on main. Not every row tried |
| 7, the release's base | **Holds.** `limits.js` still says 200; last green run on GitHub 2026-11-25; of the last 60 runs 53 cancelled, 7 failed; the newest stopped after 75 minutes; the 17 standing reds are named in D988's landing |
| 8, two layers in half the room | **Does not hold for `refl`.** Its readers do not take only two numbers: `themes/smoke.js:86-90` writes the smoke's cover into the third, and `themes/mirror.js:612` reads it (`s.b.mul`). With two channels the coloured trail would be laid over the smoke in the Reflection Point world. `metalrough` is read only as r and g (`og.js:413-421`) and is safe: about 84 MB, and 7 on the single copies. Only `output` is blended in this three, so no mixing trouble |
| 8, one memory probe | Could not be checked without running it. Cheaper first (GUESS): Windows' own counter "GPU Process Memory" shows the card's share of a process beside its private bytes |

## 3. Where two pages disagree

- **Row numbers in OWED.** Page 8 says close 108, 110 and 111. As the file stands now the grandstand is 111 and the breakers 112; **110 is the drive-in's tyres and still open.** Go by page 7's numbers, or better by the row's words.
- **Pages 1 and 7 against 3:** two say nobody knows whether settings are taken up live; the visit page 3 rests on did just that.
- **Pages 1 and 3:** page 3's larger code change (the extra copy) is for the script way, page 1 wants the patch's way, where it is not needed. Decide the way first (order 3), then write.
- **Pages 4 and 6:** page 6 wants a drive soon after a short practice, page 4 none until the version comes home in both practice cars. I side with 6 for the first one or two drives: they test the practice car, not the driver. After that page 4's rule.
- **Page 4 with itself:** the rule that keeps the driver in second is to be tried in the car that punishes staying in second.
- **Pages 2 and 6:** page 2 offers two bakes this afternoon, page 6 gives them to Bravo. Bravo is taken.

## 4. What none of them looked at

- **The new canyon land's price in frames,** in the hub or in the game. Its sheets grew by 2 %, and broken walls thin out less well far off. Time the canyon stop before and after the next map.
- **Full and the shade cure together.** Full turns HBAO on, and the far sun is the lesser of our byte and that shade. Page 3 names it in a line; no plan tests it. Add one far wall with Full in order 3.
- **How steady the blind readers are.** Nobody gave them the same picture twice, so no one knows how many rib marks are chance. Ten repeats among the next pictures would tell.
- **Who is free.** Eight pages propose some forty pieces for four builders who all have work. Only 1 to 3 above fit beside it today.
- **The laptop,** except in passing: its frame goal, and which of the two map ways it should get.

## 5. Not fit for a public repository

- `7_inventory.md` line 138: the newer car's downforce figure and the one beside it come from the car author's script. Say "less than the 200 we use". The same figures already stand in `loop/update_l406_limits_2026-12-25.md`, from which the page took them.
- To weigh: `5_two-drivers.md` line 59 uses a corner's nickname from another creator's track, without the track's name. "The hard bend", as page 4 says, would do.
- I searched all eight for names, mail, addresses, passwords and track names and found nothing else.
