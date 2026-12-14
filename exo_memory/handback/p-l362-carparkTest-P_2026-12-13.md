# L362 open car park: one TEST build installed on D, not a landing (pane P, 2026-12-13)

LAP: L362 (same lap). Order: chair 05:04:54Z, the one exception to the stop, from his 23:0x ("can I test open car park on build here? that shouldnt take long"):
merge builder c-l362-carpark d24df3464 onto main 865d658fa (train 45) on a TEST branch; make the car park reachable; run the touched world tests; build; back up train 45's exe; install when no hub runs; read the sha256 back; say how he opens it. Main stays at 865d658fa.

Tier: check it.

stopped at: read-only checks of my worktrees for the 05:04:18Z stop order. Nothing was removed, committed or pushed. This order came first and adds to the stop order; I go on with the stop order after it.

The order's BASE line names the chair's builder checkout at 865d658fa. I worked in my landing worktree `C:\consonance-scratch\p-d707\land`, from the same sha.

## 1. How he opens it

**It opens in the hub, in the Showroom's place.** The Showroom is the default world. If he had chosen another world, the way back is Settings ▸ The hub ▸ World ▸ Showroom.

- Settings ▸ The hub ▸ World does NOT list the car park. That row lists the controller's own three worlds (`app/home/controller.js:66`, Showroom, Reflection Point, Garage), and `isBuilt` (`:185`) takes only an id in that list. So `entry.js` WORLDS_BUILT carrying `solar_carpark` is not enough to put it in the row.
- So, per the order's second case: on the test branch only, `world.js` maps the Showroom's id to the car park, `const WORLDS = { og: solar_carpark, reflection, solar_carpark }`. The car park draws og's ring by its own import of og.js, so nothing reads the mapping but `connect`'s lookup (`world.js:133`).

      checked: git grep T180World.worlds / WORLDS_BUILT in app/home → page.js:32 hands T180World.worlds to the controller as `built`; controller.js:66 the three-world list; controller.js:185 isBuilt
      checked: grep _world in world.js → :133 WORLDS[world], :165 mod.load; solar_carpark.js imports og.js and calls og.build

## 2. The test branch

- `p-l362-carpark-test`, local to my landing worktree, not pushed to main.
  - 09ebc0a: the merge of d24df3464 onto 865d658fa. No conflict (MAP.md and world.js merged clean). The car park's file and entry.js equal C's.
  - f20467359: the one-line Showroom mapping above.
- Builder origin/main is untouched at 865d658fa.

      checked: git merge --no-ff --no-commit origin/c-l362-carpark → "Automatic merge went well"; solar_carpark.js and entry.js blobs = d24df3464's; CR 0; git log -1 → 09ebc0a, parents 865d658 d24df34

## 3. The touched world tests

- `home-world-connect.test.js` and `home-world-pick.test.js`, in headless Chrome (zz-headless-test) under a heavy-run hold at BelowNormal, 05:06:18–05:06:36Z: **10 tests, 9 pass, 1 fail.**
- The fail is pick row 6, which asserts the entry lists exactly `['og', 'reflection']`; it reads `['og', 'reflection', 'solar_carpark']`. That is C's own entry.js line on its concept branch (not for landing), not the test branch's mapping. I left the test as it is.
- Explorer's TabProxyWindow count: 0 before, 0 after (Shell_TrayWnd 1 both times, so the 0 is not blind).

      checked: p-d708/cp-test.txt → ℹ tests 10, pass 9, fail 1; the ✖ row and its actual/expected lines
      checked: tabproxy-count.ps1 before/after → TabProxyWindow total 0 / 0

## 4. The build and the install

- Build of f20467359 (release.cjs, heavy-run at BelowNormal), 05:06:58–05:08:11Z, rc 0; the bundled pages equal the branch's (0 differ). Built exe sha256 48DBB6E7…AE63, 28,920,320 B.
- Tasklist: 0 builder processes at 05:08:15Z; install ended 05:08:19Z, rc 0; 0 after. No window: the installer ran silently from a background script, and the builder was not started.
- **Installed exe: sha256 BB694172A1B03E574321D1296E9BFE2767025AB0391425E523679F74E6EE8A57**, 28,920,320 B, version 0.5.0; the installer's stamped compare reads equal.
- **Train 45's exe is backed up beside it** as `t180-track-builder.exe.before-l362-carpark-test-f204673-p`, sha256 582CFE235FDE4BF1DC98AF0292F185266A14B6CDFD6758999FAE6C25D95D4869, train 45's installed hash.
- Train 45 goes back on at his word, from that backup (copied over the exe with the hub closed).

      checked: p-d708/times-cp → build end rc=0, dist differs count 0, built sha256 48dbb6e7…ae63; tasklist before 0, install rc=0, tasklist after 0; installed sha256 BB694172…8A57 len 28920320 ver 0.5.0
      checked: p-d708/install-cp.txt → backup sha256 582CFE23…4869; stamped compare: equal

## 5. Falsifiers

- If the installed exe on D does not read sha256 BB694172…8A57, §4 is wrong.
- If the backup does not read 582CFE23…4869, it is not train 45's exe and the way back is wrong.
- If builder origin/main is not 865d658fa, the test branch reached main and §2 is wrong.
- If he opens the hub with the Showroom chosen and sees og's ring, not the car park, the mapping did not ship.

No corrections.

SOURCES: chair 05:04:54Z; land: git fetch, git merge, blob compares, git log; app/home/controller.js:66,185; app/home/page.js:32; world.js:47,133; p-d708/cp-test.txt; tabproxy-count.ps1; p-d708/times-cp; p-d708/install-cp.txt.

NEXT: librarian tell him it opens in the hub as the Showroom when he next opens it; train 45 goes back from the backup at his word. P goes on with the stop order now.
