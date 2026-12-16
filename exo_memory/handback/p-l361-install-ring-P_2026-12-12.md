# L361: train 4 installed on D, its sha256 read back, and the drag check (P, D, 2026-12-12)

**Order.** [chair:MAIN] L361, ledger D712, sent 2026-12-12T20:28:39Z: the landing pane for train 4 on D (`loop/handoff_lighthouse_2026-12-12-L.md` "D must apply" item 2, and :47-54).
**Tier.** Prove it for the install; check it for the drag.
**No earlier order was open** (my last work was the L322 landing, rung on 12-10), so there was nothing to stop.

**Falsifier (mine, written at hand-back, after the work).** If he right-drags on the installed hub's Drive world and the car does not turn, §3's "(a), not a regression" is wrong. If the installed exe on D does not read sha256 59C5DC16…, §1 is wrong.

## 1. Pulled, built, installed

- **Pulled.** checked: in t180-fresh `git merge --ff-only 4da9526f5…` → HEAD 4da9526f5eb2f0ab6513473dcfff3be48ae42541. It was 322 behind on main. Its one untracked entry (`grep.exe.stackdump`, touched by none of the incoming paths) was left as it was.
- **Built** in my landing worktree, pinned to the same commit, into my own target folder, under heavy-run at BelowNormal. checked: `build.times` → queued 20:29:24Z, build end 20:30:29Z rc 0. checked: `build_tail.txt` → exe 28,774,400 B and setup 20,467,491 B, both "no private paths".
- **Installed** through the repo's `scripts/install-local.ps1`. It waits rather than closing the hub, backs up first, and checks the stamped hash. Announced on the board first. His hub, AC and CM were counted 0 in a separate step, then again just before the run. The heavy-run lock was free.
  - checked: `install.txt` → 20:31:57.619Z t180 0, acs 0, CM 0; backup `.before-l361-4da9526-p` = the L322 install (346339DE…); installed sha256 **59C5DC166F305652E065A9D11B32720920EC2EEE3853518660193EF3845E197E**, ProductVersion 0.5.0, 28,774,400 B; "stamped compare: equal"; exit 0 in 3,547 ms at 20:32:01Z.
  - So the installed exe is D's build, with only the installer's 3-byte stamp changed.

## 2. The sha256 against L's B76C7794…: it differs, and it is the build, not the source

- checked: L's hand-back (`handback/p-train4-land-P_2026-12-12.md` :16, :44) → L built 28,731,392 B (sha256 7d944a4a…) and installed B76C7794…. D's build is 43,008 B larger, so the installed hashes differ.
- **The source is the same.** checked, in my worktree at the build:
  - HEAD = 4da9526f5;
  - `git status` clean (untracked 0, ignored files under app/, src/, tools/ 0);
  - `Cargo.lock` tracked;
  - `src-tauri/dist` (what `build.rs` bundles) is 345 files, exactly the tracked non-test files of app/, src/ and tools/, every one cmp-equal to the tree.
  - D built from the commit and nothing else.
- **Not the build folder.** checked: `grep -ac` in the exe → "consonance-scratch" 0, ".cargo/registry" 0. The exe embeds no build path, so different folders on the two machines do not explain it.
- **So it is the build.** inferred: a release build of this app is not byte-reproducible across D and L. The likeliest cause is the toolchain: D has rustc 1.96.0 (ac68faa20 2026-05-25). L's toolchain is not recorded in its hand-back.
  - What would settle it: `rustc -V` on L. If L's toolchain is the same, a second D build of 4da9526f5 into a fresh target folder would tell whether one machine is reproducible with itself.

## 3. The drag check on the INSTALLED hub: (a), a design call; right-drag works

I drove it through WebView2's DevTools port, on hubs I started myself (never his) and closed by their pids. Mouse input went through CDP `Input.dispatchMouseEvent`, so the page's own hit-testing picked the target. The car's turn was read from the scene object the world's tick writes (`slots[chosen].turn.rotation.y`), found as the one object turning at the slow turn. Script: `drag-live.js`. No car names are printed, only indices.

- **What is under the pointer.** checked: `drag_check.json` `top` → at the world's centre (1280, 742; rect 0 44 2560 1396), `elementFromPoint` is the `canvas` inside `t180-world`. The stack is canvas, t180-world, div#drive-world.dm-world, section.page.on, main#stage, body. `inWorld` is true.
  - Nothing covers the canvas once the hub has loaded: not the intro, and not C's L354 page.js change.
  - Every press and release in all four runs landed on the canvas or `t180-world`.
- **Right-drag turns the car.** checked: `drag_check.json` `right`, `right2` → a 200 px right drag turned the chosen car 1.607 and 1.608 rad, against the design's 200 × 0.008 = 1.6 rad, on a slow turn measured at 0.360 rad/s just before.
  - The fling then eased back to the slow turn (trail 1.95 → 3.40 rad over 1.2 s).
  - The chosen car stayed 7 throughout, with no glide.
  - The contextmenu event was prevented.
- **Left-drag does not.** checked: `drag_check.json` `left`, `left2` → 0.175 and 0.165 rad in about 0.47 s, which is the slow turn alone (0.363 and 0.364 rad/s). The drag's own share was −0.001 rad both times. The events were `pointerdown` and `pointerup`, button 0, on the canvas.
- So his 07:43 is (a): the turn is a right-button drag, as designed (world.js :319). A left drag on the centre turns nothing. Letting the left button turn the car too is his design call. Per the order, I am reporting only; nothing was changed.

## 4. Corrections (mine, this lap)

- **Two drag runs read wrong before the clean one.** In the second and third runs (`drag_second_run.json`, `drag_third_run.json`), the first right drag read −7.46 and −7.79 rad. After it, the tracked object stopped moving altogether.
  - The cause was my script: it found the turning object once and kept reading it. After the load, the chosen car's object was replaced (inferred: the car placed again in its sharp pictures), so the stale object's angle jumped and froze.
  - The fourth run (`drag_check.json`) finds the object again before each drag. It reads +1.607 and +1.608, and the chosen car is unchanged. Those wrong readings were never reported as findings.
- **The first run's slow turn read 0.055 rad/s**, not 0.36 (`drag_first_run.json`). I first put that down to C's GPU rows, then checked the times. My drags ended at 20:32:24Z and C's hold began at 20:33:01Z, so that cause was wrong. inferred: the same replacement after the load. Every later run read 0.36.
- **The board: I told C its first rows ran beside my hub, then corrected it.** My hub closed at about 20:33:01Z and C's hold began at 20:33:01.174Z, so the overlap was at most about a second. Both posts are on the board.

## Leftovers (they count)

- **His:** whether a left drag should turn the car too (§3). His 07:43 answer decides it.
- **The reproducibility question** (§2): L's `rustc -V`, and if it matches, a second D build into a fresh target to see whether one machine is reproducible with itself. Not run; the order asked for the explanation, not a second build.
- **The install's backup** stays beside the exe as `.before-l361-4da9526-p` (install-local's own, by design), so D can go back to the L322 build.
- **Not mine, seen on the way:** the Consonance rebuild on D (handoff :17), which carries the lean COMMITTEE.md to D's seats, is still open. `grep.exe.stackdump` sits untracked in t180-fresh and in Desktop/lighthouse.
- My drag hubs ran on his unlocked desktop (LogonUI 0) four times, for about 30 to 90 s each (pids 16648, 10144, 11892, 5180). Each was announced and closed by its pid. If he was at the screen he saw them.

BASE: the t180 checkout (t180-fresh) 4da9526f5
