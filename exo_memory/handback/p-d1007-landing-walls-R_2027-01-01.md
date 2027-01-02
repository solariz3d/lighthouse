VERDICT: GREEN
BRIEF: held
# HUB. The canyon walls are in his hub and on T-180 main (Harmonia, D1007)

**For him: the new hub is in, installed 22:01. Open it and the canyon has its new walls.** His songs, the cards and Night Tape are as they were. The Assetto map is not written yet; that is Bravo's half.
One picture, out of the built hub: `Z:/consonance/r-d1007/4_w080.png` (beside it `4_w047.png`, `4_w149.png`, `1_opened.png`, `2_night_tape.png`, `3_card.png`).

## Heads, read back
- T-180 `main`, public: 1bb33ab665ab66642b03d231065c0fa0da095bd5, from 257f670a; `c-d1007-ribs` f843cf18 joined `--no-ff`. One clash, CHANGELOG.md, both sides kept. Push gate: `allow`, 2027-01-02T04:04:18.719Z. 0 never-push branches on the public side.
- His hub, private, on D only: `his-d1007-NEVER-PUSH` a2d03750, from de99335e: the walls' fourteen commits picked, the join af44dbd3 left out, and one of mine that puts a changelog line back beside its own. Same changelog clash.
- Every file of the walls is byte for byte f843cf18's in both trees, but for CHANGELOG.md and MAP.md, which hold both sides.

## INSTALLED, 22:01:03, his hub and the game both closed
- New: `da09c15826bf9633210dc7526c41bb99942d6f9da81af47e65d8ae0175c3fe57`, 335,184,384 bytes; built, incoming and installed read the same.
- Old, beside it as `t180-track-builder.exe.before-d1007`: `071a49bc976cec9393297cacc30e3a6681d5b57b080af209cecfc3696a1d097c`, equal to the installed file before the write.
- **For the laptop, by the private page:** `Z:/consonance/r-d1007/hub-d1007.exe`, the new sum.

## The look, before the install
The built program on a hidden desktop with its own data folder: it opens, 0 page faults, his own data unchanged. Read inside the running program against the tree: walls 11 of 11, songs 8 of 8, cards 98 of 98, Night Tape 2 of 2. The songs were compared, not listened to.

## Tests, once
| tree | files | tests | pass | fail |
|---|---|---|---|---|
| T-180 public, no browser | 93 | 1,065 | 1,051 | 14 |
| T-180 public, can open a browser | 40 | 475 | 475 | 0 |
| his hub's tree | 12 | 119 | 118 | 1 (the licence row, known since D1010) |

**Two new reds, both in the checks and not in what he sees; no test changed by me:**
- CHARLIE: `hub-areas.test.js` 9, "no water at 2300, 3540". The plan (`areas/plan.js`, `LAKE.arms`) names side canyons the new walls have closed: the ground at the five points marked `sheet` now stands 10 to 94 m over the water. The lake is sound: 2.828 km2 (was 2.840), it still stops, and no more of it lies outside its sheet than before. The list wants the new shore.
- BRAVO: `export_worldwalls.test.js` 2, sheet 3 is 59.7 % taken, the check wants over 60. There is room on all eight sheets (26 to under 100 %), so the map can be written from this land.

**Red on base 257f670a too, the other twelve:** `hub-ground` 3, `hub-network` 2, `hub-roadside` 1, `roadside-ring` 1: the same rows. `world-lie` 5, where its last base run (D1010, on 8f322f8c) had 6.
Scans of what went up: 171 objects opened, none of the songs; 0 key-shaped lines; 0 film names. "Mail-like 2" and "server numbers 8" are bytes inside the land's `.bin` files.

## My corrections
- I said on the board that the build would stay under 3 GB. It takes up to 6.6, so it cannot lie beside a game. Five tries were ended by my own guard, the first beside an open game and four as one opened; the sixth went through, 21:55 to 21:59. He waited some half an hour longer for that.
- The first failed build was reported as "exit code 0": that was the last command of the line, not the build. The log said otherwise.

## What waits
- Bravo's map, then the librarian's ring. `b-d1007-map-rec` goes to lighthouse main with the next landing.
- The two checks above. The track builder's own small map still shows the old walls (Bravo's finding).
- From Charlie's page, what he may still notice: fine upright lines at w032; flat faces at w012, w254, w289, w290; a smooth cone at w089; a needle at w305. Making the land takes some half a second longer.

**Wrong if** his hub opens with the old walls, or without a song, a card or Night Tape.
Leftovers: orphan browsers 0, fake roots 0, long-running 0, 36 linked worktrees on lighthouse. My two T-180 trees are removed; `r-d1010-his` stays, it is the tree of the hub he has.
Opened: the packet, `p-d1007-ribs-C`, `p-d1010-landing-R`, one of Charlie's pictures (w080) and the six of my look. Not opened: `research/real_canyon_walls_2027-01-01.md`.
