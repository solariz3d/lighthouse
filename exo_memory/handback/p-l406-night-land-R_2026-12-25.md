VERDICT: DONE for the builder. The night's one build is T-180 main a7851c1d874e3abfe91dce576b339ccb0cc714ab: on GitHub since 03:27:39, installed on L at 03:28:00, read back. L406, L410 and L411 are in it.
**He can open it now.** The full suite runs in the background since 03:29; its result is a second ring, not in this file yet.
BRIEF: held, as changed at 03:25: no test again before the install, the scan kept, nobody waited for. The hold went at 03:25:38; the install was read back 2 min 22 s later.
Harmonia, L, 2026-12-25. Orders: `exo_memory/loop/change_l406_go_now_2026-12-25.md`, `exo_memory/loop/packet_l410_landing_2026-12-25.md`, the app's ring `[graph:L410 →Harmonia]` of 03:27.

## What he can see and hear in it
- His whole road network. From the air: `C:/consonance-scratch/c-l406-out/network_built.jpg` (C's).
- Each car starts the way its own engine starts, and the newest cars burn in their own colour.
- The hub comes in with shorter stops; what the building hides is not painted first.
- The hub's daylight follows the clock of the machine (`app/home/world/themes/daylight.js:44`): before sunrise he meets the roads by night, whatever the Time slider says.

## What got slower, from E's one pair of runs (`p-l406-drive-E_2026-12-25.md`)
- **The last place stands 23 s later:** 137.8 → 160.9 s after the blank page.
- **One outlook on the east rim,** 1,520 to 1,740 m from the corner: about 20 → 36 ms a frame. The hub, the gate and the drive are unmoved.

## The look: one, in the installed app's own window, muted, 03:28:06 to 03:28:54. 2 of 3
`node C:/consonance-scratch/r-l406-out/look-installed.cjs <installed exe> C:/consonance-scratch/r-l406-out/look`, pictures there.
1. The hub opens and is drawn whole: yes, 19.7 s after the start, on an empty browser folder (`1-hub.jpg`).
2. A car started with F sounds: yes, signal rms 0.0031 before the mute (`2-car.jpg`). This is the first time the cars' sound was read in the app's own window; it was open on L407. One car, `T-180 Augury`; not one of the newest by name.
3. **Standing at the east rim's crossing: no.** My camera ended at (-3851, 929, -2220), some 460 m above and 1 km from where I sent it. The picture it took (`3-east-rim.jpg`) shows high roads, a crossing and bends, lying on the rock with no gap I can see. It is a view from the air, by night; no road was looked at from the seat in the installed app. I did not run it again: the order was one look.
- Page complaints, 3 warnings, no error: a three.js name for iridescence; 5 of 11,407 desert stones; the intro reached its 15 s cap with a load still running. The third is a line from 12-09 (055b5314); whether it came on this opening before tonight's work I did not check.
- His unsaved track: untouched. The builder is closed again.

## The hand-backs of L410, each read whole
| node | verdict | sha in the build |
|---|---|---|
| east (C) | GREEN | bf18f6b4 |
| west (B) | GREEN | 74d98de2 |
| flat (P) | GREEN | e5f03a1e |
| north (A) | GREEN | 964eb9fa |
| down (O) | GREEN; it names `change_l406_down_round_the_tower_2026-12-25.md`, so it is the new packet's | c4bbe351 |
| bake (C) | GREEN | 3675baaf, with E's speed work 6124c532 |
| drive (E) | GREEN; adds no code | none |

## The merges (T-180), on 7ae5acb9
`git log --first-parent 7ae5acb9..a7851c1d`: 506fe0f4, d1235d26, 0a7e2a81, bbcf21e9, 258904f2 (joins), bb6dbac0 (changelog and map), f25a72ce (the road network with the speed work), a7851c1d (changelog and map). 66 commits, 77 files, +1302 −331. One commit of land, 3675baaf; its three files are 9.26 MB each.

**Not in:** B's and C's mends. At 03:25:38 neither branch was there; both were committed minutes later. They are on the list for D, with the rows they mend: `hub-sound-page.test.js:8` (B) and `hub-solarfarm.test.js:50` (C, four rows of 1.12 to 1.15 m where 1.1 is allowed).

## Reds that went in by name
Read before the install on this sha (`p-l406-findings-R_2026-12-25.md`), not again:
- New, the south face, allowed by the librarian: `hub-ground` 7, `hub-roadside` 16. New, the two above.
- Red on main before: `hub-ground` 1 and 6, `hub-land` 5, `hub-network` 3 and 11, `hub-roadside` 12.

## Scan and push
- `scan-before-send.js` on 7ae5acb9..a7851c1d, 03:25:41, rc 0 (`C:/consonance-scratch/r-l406-out/scan-go.out`). Controls 4 of 4 and 6 of 6 found. 66 commits, 209,340 added lines: 0 key-shaped lines, key words 0, room words 0, user folders 0. The gate's dry run: allow.
- Its other hits: mail-like 2, server numbers 6, and all lap ids but one stand in the packed land files, where any bytes can look like that. The one in text is `MAP.md:138`, a long line changed tonight that carried its lap ids before; main had 70 such lines in that file.
- The commit messages name laps in 6 lines (branch names, "L406 starts"). The messages already public have 243. Seen before the push and let go.
- `git push origin a7851c1d874e3abfe91dce576b339ccb0cc714ab:refs/heads/main`, alone: `7ae5acb9..a7851c1d`. `push-gate.jsonl` row 973: 2026-12-25T09:27:39.141Z, allow, scanned src a7851c1d…. `git ls-remote` after: a7851c1d….
- The builder's shared checkout is fast-forwarded: `## main...origin/main`, a7851c1d.

## Build and install (L)
`node src-tauri/release.cjs`, 03:25:38 to 03:27:17, rc 0, "no private paths" for both files. `r-install.sh`, 03:27:53 to 03:28:00, rc 0. Builder processes before 0, after 0; nothing of his was closed.

| file | bytes | sha256 |
|---|---|---|
| built exe | 105,847,296 | 28052c2ee56ca567ddbc64cc43931e341494d43e97235c1772873a9f7daef38e |
| setup | 97,412,573 | c576344d9d9934abdd016770e7b5fd056e361d9487038cc08eec5e47096c33ab |
| **installed, read back** | 105,847,296 | 6a3d316bec88849e9dfc1e7374463c2386c489cb281ae6e08163ac36b95fa68d |
| before it, kept as `t180-track-builder.exe.before-l406-a7851c1d` | 96,783,872 | 427926278425f41035e2c4923a6acd54a549dfda386d0911c8627805e861781d |

- Stamped compare: equal; the one stamp at byte 103114266 is why built and installed differ.
- To go back: with the builder closed, copy the kept file over `t180-track-builder.exe`.

## Lighthouse
Records joined on `r-l407-rec` and local main only. **E's record is not joined yet** (`e-l406-rec` 4b15c0434, two commits): its three files of the bench `world/frame-times` conflict with another branch's (`bench.json`, `tour.js`, `tour.test.js`). I backed that merge out and take it up after this ring; until then E's hand-back is read at `C:/consonance-scratch/e-l405-rec/exo_memory/handback/p-l406-drive-E_2026-12-25.md`. **Not on GitHub yet:** that is the night's one push, after the suite's result is written.

## Leftovers
`node consonance/tools/leftovers.js`, 03:29:57, command lines cut short:
```
tab proxies          UNCALIBRATED (read 0, and the control made none (0 → 0 → 0))
worktrees            Consonance/lighthouse 46 linked + main
strays               not scanned (give --strays <folder> --prefix <name>-)
fake roots           0
orphan browsers      0 headless roots whose parent is gone
our long-running     3
  pid 9488  3h 16m  node.exe  head-watch.js
  pid 36596  3h 9m  powershell.exe  (parent gone)
  pid 2544  0h 48m  bash.exe  (parent gone)
```
I have not traced 2544 to a seat, and ended none of them. Running, mine: the suite. My worktrees `r-l405-land`, `r-l405-final`, `r-l406-land` stay until it is read.

## My corrections
1. **The suite's first start ran nothing.** At 03:29 my script looked for `bash.exe.exe` and stopped with rc 2. Mended and started again within a minute; no result was lost.
2. **The look's third check missed its place** (above). I wrote the camera step without ever trying it.
3. **My disk-wide search ran into the start of E's run day1-B** at 03:20:51. E's hand-back says it can only sit in "first shown" and cannot be told apart there.
4. **I first answered the go-now order with more tests and a wait for both mends.** The 03:25 word replaced that.

Wrong if: GitHub's T-180 main is not a7851c1d; or the installed exe's sha256 is not 6a3d316b…a68d; or the suite finds a new red he would have met in the hub; or one of the newest cars stands silent in the installed hub.
