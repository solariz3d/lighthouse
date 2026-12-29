# Handoff, D to L, 2026-12-28 (librarian; opened 22:05, he leaves for work at 23:30)

HIS, 22:01: "do it now, you have till 11:30 when i have to leave to work and everything has to make it to L"

## FIRST: the map in his game on L is PINK; the mended one is on the private page
Since L412 one file, `pictures.kn5`, carried the pictures of all others, and the game does not lend them: road, rock, sand and ring magenta, on D seen in the game 22:11, on L surely the same since 06:46. MENDED by Echo, on T-180 main (d44106f5 each file its own pictures, d1de2dff the fountain jets by day) and seen right in the game on D at eight stops. **Lay in `map_mended.tar.zst.*`. The pink one is off the page.**
**Memory: with this map the game took 32.4 GB on D** (and the card 13.9 GB with every other program's). L has 32 GB of memory in all: whether it runs there is NOT known. First opening on L: nothing else open, and be ready for it to fail. If it does, that is the next inquiry's first piece, not a night's fight.

## L must apply
1. Pull lighthouse and the T-180 (main d1de2dff: D989 with the mend of the map). The app's own code: only the map's lines changed since L's last build; a rebuild can wait.
2. **The private page** `d-to-l-private-2026-12-28`: `gh release download d-to-l-private-2026-12-28 -R solariz3d/t180-ai-driver` into an empty folder; check with `sha256sum -c --ignore-missing` against each `.sha256` on it (`d-to-l-2026-12-28.sha256` still names three files of the pink map: skipped, they are gone).
3. **His hub:** with the hub closed, keep L's exe under another name, then lay **`t180-track-builder-smoke-bd640809.exe` (4d25efde…, the newest, with the smoke film; sum in `d-to-l-5.sha256`; the 1196e67c one is only the way back)** over `t180-track-builder.exe` in `%LOCALAPPDATA%/T-180 Track Builder/`. Six songs are in it: **never on anything public.** Do not build it. Not opened on L by anybody: watch its first opening there.
4. **The map in his game on L:** the pieces `map_mended.tar.zst.00` and on, sums in `map-mended.sha256`. In Git Bash: `cat map_mended.tar.zst.0? > w.tar.zst`, then `/c/Windows/System32/tar.exe -xf w.tar.zst`: 123 files, one folder `t180b_world_look`, 8.2 GB. With Assetto closed, move the present one aside (never write INTO it) and put this one in the game's tracks, then `node tools/world-make.cjs --pack <folder>` in the T-180 checkout. Open it once and LOOK before telling him it is right.
5. **Memory notes:** `memories-D-2026-12-28.tar`, all seats. Compare, take what is newer, never lay over.
6. L keeps no leftovers: when 3 and 4 are checked, the downloads and the joined archive can go.
7. **The branches that lay on D only** (three bundles on the same page; Harmonia's lines):

In the download folder: `sha256sum -c d-only-bundles.sha256`. Then in each checkout, beside and never over; the first line must come first, the bundles lean on what GitHub has:

    git fetch origin
    git fetch <download folder>/t180-d-only-2026-12-28.bundle 'refs/heads/*:refs/remotes/d/*'

The same two lines in lighthouse with `lighthouse-d-only-2026-12-28.bundle`, and in the driver's checkout with `driver-d-only-2026-12-28.bundle`. The branches then read `d/<name>`: his hub's code is `d/r-d989b-his-NEVER-PUSH` (1196e67c).

**Never push from the T-180 one without the song check.** The song check is on the page: `push-check.cjs`. It wants the songs branch by its own name, so once in the T-180 checkout: `git branch c-d982-songs d/c-d982-songs` (never pushed). Then before any T-180 push: `node push-check.cjs <checkout> <sha>`, exit 0 or no push. The 22 heads with songs, found by the song files themselves and not by name:
c-d982-his, c-d982-songs, lib-24h, lib-24h-now, lib-hub-songs, lib-hub-tonight, lib-idle-inside, lib-lamps-glow, lib-song-the-end-NEVER-PUSH, lib-songs-and-click, o-d967-app, o-d967-wait, r-d765-next, r-d765-stand, r-d765-way, r-d765-yard, r-d960-join, r-d964-join, r-d982-his, r-d988-his-NEVER-PUSH, r-d989-his-NEVER-PUSH, r-d989b-his-NEVER-PUSH.
Four of them (c-d982-his, lib-hub-songs, lib-hub-tonight, r-d988-his-NEVER-PUSH) do not stand on any of the shas the order names. No commit that brings a song is on any GitHub branch of the T-180.

Seven heads named `detached/...` (three lighthouse, four T-180) are commits that stood in a worktree on no branch. lighthouse `main` is not in its bundle: it goes by the push.

9. `driver-centrifuge-B4.tar.zst` (on the page, sum in `d-to-l-4.sha256`): the new car's Centrifuge record the driver plan starts from; the other runs (11 GB) stay on D.
8. `lib-drivein-uncommitted.patch` (on the page): my unfinished drive-in tyres, on T-180 04bf27fc.

## Where the work stands
- **D989, round two of the hub and the map, is landed** (`handback/p-d989-landing-R_2026-12-28.md`). The hub opens with its world 12 times of 12, the dam stays. Memory with the dam in: 8.16 GB private, the card 4.32. The bar of 4 GB is not met.
- **He has not yet judged the new hub or driven the new map.** His word on both comes first.
- **The visit to Assetto on D** (the map timed, bare and with the effects): ran 22:02 to 22:11 and was called off: both maps pink, no frame rate counts. **Run on the mended map 22:53 to 23:08, whole:** hub 262 frames with his settings, 201 with Full; worst 140, the monument by night with Full. The goal of 300 is not met; figures in `loop/goal_frame_rates.md`. STILL OWED, on D: the sweep of single effects. How it is read: `handback/p-d989-visit-E_2026-12-28.md`, `p-d989-visit-read-E_2026-12-28.md`.
- **After his look:** the talk about the AI drivers (his order of 08:55): `third_place/plan_driver_among_others_2026-12-28.md`, `loop/plan_our_driver_2026-12-27.md`. No order before his GO.
- **DONE ON D 23:22, asked for by him before he left (was: first piece on L). HIS, 23:12, on opening the new hub: "WAit what isnt the newest intro in it also", "didnt u finish it".** The film, full speed, with its sound, now opens the hub: branch `lib-smoke-intro-NEVER-PUSH` bd640809 (its own bundle on the page, needs 1196e67c), built and in his app on D. After it white stands until the load is done; the drawn road stays for reloads. 21 intro tests pass, played once in a hidden browser, not by me in the built program: his eye decides. NOT on T-180 main: whether the film goes public with its sound of other makers' cars is to be looked at first. Both cuts are in the smoke pack: `page/the_smoke_2.mp4` (full speed) and `page/the_smoke_2_slow.mp4`. Slow, or thicker, at his word; the large run is D's. Its scene, scripts and sound are in `d-smoke-2026-12-28.tar.gz`; the simulated smoke itself stays on D (4.3 GB). The large run is D's.
- **FIRST PIECE ON L, HIS, 23:14: the hub goes white when dragged to the other monitor and needs a reload.** Caught in his log with its message: `loop/bug_hub_white_between_monitors_2026-12-28.md`; the log is on the private page, `hub-white-2314.log`. The return can be built on L; the drag itself is tried on D, which has two screens.
- The drawn intro is set aside at his word; `lib-ink` is kept, in no build.
- **Owed:** the flight along a road (does fetching roadsides make a frame long; tried once, no answer); two small reds of Echo's (`OWED.md`); his yes for the empty `G:/t180-laying-d989`.
- **On an owed visit to the game** (his, 22:01): it runs when nobody is home, after telling him, with no yes awaited; we start Steam ourselves. Only a locked screen stops it, and **Windows locks D by itself**: last key 22:01, the screen went dark after the game closed, locked 22:27 (inferred from the times and `DelayLockInterval` 0). So the screen must be kept awake from his leaving until the game opens; the bench does not do that yet: first piece of the next visit.
