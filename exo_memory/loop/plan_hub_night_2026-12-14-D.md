# Plan: the hub night, the first graph lap (librarian, D, 2026-12-14 17:2x)

**His words, 17:1x:** "back, now we do the graph lap, keep working on track hub while I sleep more to measure usage over the next 6 hours."

**The measurement window:** start 2026-12-14T23:11:34Z (consonance.exe pid 9632, started 17:11:34 local, built from 452f796ee). End about 2026-12-15T05:11Z. At the end: `node consonance/tools/usage-median.js --since 2026-12-14T23:11:34Z --until <end>`. The bar is an all-seats median of 93,792 tokens a request or under (half of L's 187,583). The falsifier is `plan_graph_workchain` :57-66: price-weighted tokens per landed change at least 30% under about 9.3 M, and 12.95 hub turns or fewer per landed change.

**Builder:** `C:\Users\nname\Downloads\t180-fresh`, with origin/main at 908bf51 (L365 closed: the car park is the Showroom). The local main is stale (4da9526), so fetch first. On D: no t180 process is running, C: has 197 GB free, and both heavy slots are free (17:2x).

## Pieces (one lap; the chair routes them, writes and registers the graph: BUILDING.md:333, L's routing change, handoff_chair_2026-12-14-L.md:16-20)

| Node | Seat | What | Tier | Done when |
|---|---|---|---|---|
| h0 Consonance landing | Harmonia | land D717: o-l371-ringdoor 17c02b670, then c-l371-trailer 7936c152b. Then install the three hooks that `launch-hookcheck` reports OWED (his "declared hooks different" warning): `dev\shell\install.ps1 -NoRegister -Only seal-reminder.js,delete-gate.js,scratch.js` | prove it (installs) | full JS and cargo reds identical to base by name; `install.ps1 -Check` exit 0; `node consonance/tools/launch-hookcheck.js` prints no OWED |
| h1 spots | Harmonia | builder: merge origin/c-l365-spots 7b3b3f0 onto 908bf51 (`idleshots.js` +2 −2) | just do it | on builder main |
| h2 axle | chair routes | Type A and Fumee: part of the axle steers with the wheel and sticks out (brief `t180_home_launcher.md:719-723`). Red first: the steered node set holds no axle part, on both wheel sets | check it (he reported it) | red, then green; a still of each car with the wheel at full lock |
| h3 reflection | chair routes | the turntable reflection breaks when the car faces toward or away from the camera (brief :731-735). Bisect the kept exes in `C:\consonance-scratch\p-l365\` for when it changed, then fix | check it | stills facing the camera and facing away, beside the old build's, before and after |
| h4 leftovers | chair routes | the PATCHES.md dual digest (LF blob f992404f…, CRLF checkout 05e18fa7…) and the "no water" red (`handoff_lighthouse_2026-12-14-L.md` :94-97) | prove it (a digest is a data format) | each one red, then green, or named as not ours with the file |
| h5 frames | chair routes | the two frame rows that fail under load, and the late-frame run on about 1 in 6 first visits (cause unnamed). Measure and name the cause before any fix | check it | a table with the cause named, or the honest "unnamed" with what was ruled out |
| h6 S3 | chair routes | the live gate test: one tiny graph lap whose hand-back has no BASE line, so map, scope and tests must come back red and nothing advances | check it | the red ring seen on the board, with the ledger row |
| h7 landing | Harmonia | one train from h2 to h5 on the builder, then install on D only while tasklist shows no hub process | prove it | installed, the hash read back |

h2 to h6 are independent and can run in parallel. h0 and h1 come first on Harmonia (the lander is a fixed seat). h7 waits for all of them. The lap opens with an idle seat reading this plan against the live code (handoff :120). Seams: h3 and h5 both touch the showroom's frame (og.js and the car park theme), so whoever takes them must not undo the other's change; h2 touches only the car meshes.

**If time remains before he wakes** (his order of mention): `plan_world_in_builder_2026-12-14.md` stage 1 (the high desert as the base) and stage 2 (the experimental builder behind a flag, route 1: the layer). His 04:13 scale ask, props sized for 400-900 km/h, comes with it, and the research leads are filed there.

**Standing:** no AC drive and no AI run on a new track; no window opens on his screen (headless, `--mute-audio`). Pictures of real cars stay in scratch. No lap ids or room paths in builder code, comments or test titles.

**Falsifier:** this plan is wrong if at his wake the builder's main holds none of h1 to h5, or if any node ends with no hand-back on disk.
