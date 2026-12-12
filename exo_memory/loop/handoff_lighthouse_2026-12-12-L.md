# Handoff, lighthouse, L to D, 2026-12-12 (librarian, opened ~02:55; appended through the night)

## D must apply
1. **Usage windows, his yes at 02:5x** ("do everything you see that wont comprimise consonances efficiency and quality"); detail in `loop/plan_usage_rereads_2026-12-12.md`:
   - set `~/.claude/settings.json` `autoCompactWindow` to **250000** (was 400000);
   - set D's librarian `instances/librarian/.claude/settings.local.json` to **250000**, if it has its own;
   - leave the builders' own windows and the 100k cut-at-hand-back dial as they are.
2. **The track builder at builder main `4da9526f5eb2f0ab6513473dcfff3be48ae42541`** (train 4; handback/p-train4-land-P_2026-12-12.md). On L it is installed as sha256 B76C7794…. D pulls, builds and installs it, then reads the sha256 back.
   - It holds trains 1-4 of 12-12: the lighter floor, the arrows' direction, the loading screen held until the world draws, the way back from a race, the themes cut, the World row, and the intro playing again.
3. **lighthouse main:** pull to whatever the chair pushed at the close (it confirms `git ls-remote` against local main). The COMMITTEE.md lean amendment (dd74381ba) is in it. D's panes read it at their next launch.

## Closed at about 07:55 (L), the librarian, at his word 07:37

### State, checked tonight
- **Builder main `4da9526`**: trains 1-4 landed (handbacks p-train{1..4}-land-P_2026-12-12.md). No release, no tag; the version stays 0.5.0.
- **The testing rule changed at his word** (06:42, 06:46). COMMITTEE.md, under the tier rule:
  - tier by risk;
  - the full suite at a RELEASE only;
  - no timing for a scratch design look; one timing row when a design is chosen;
  - one shot first.
  Train 4 landed in about 6 minutes under it.

### The Reflection Point, where it stands
- **MIRROR is chosen.** His picks: 04:31 ("closer to how i wanted it originally"), 05:00 and 05:03 (the car travels, turning is drift, the trail lies behind), 07:03 (one car only), 07:24 (variant C).
  - Code is carried at `exo_memory/carry/mirror_c_2026-12-12/` (B, at the close), with a README on how to run it.
  - E's timing row: 49.7 % over 2 runs, turning and travelling, glow off (handback/p-l359-mirrortime-E_2026-12-12.md).
- **MONUMENT and FRACTAL are PARKED** (his 04:36: "goofy ai vibe coded", "too busy and not clean"). Nothing is carried.
  - FRACTAL's return is ruled: his imprint `Downloads\5.webp` (the crater), made of moving smoke (brief 04:39 and 04:41). The webp is on L only.
- **Open, his: how MIRROR sits.** A whole World in Settings, or the theme some cars get. Asked at 07:2x; not answered.
- **Blocking the port:** the world-switch residue, about 32 MiB a switch (handback/p-l354-pick-C_2026-12-12.md). C's L360 (one GPUDevice for the page's life) was in flight at the close: branch `c-l360`, pushed by C with its state.

### Branches not on main
- `e-l355-cmbehind` e46e8a5: Content Manager's small launch window kept from covering the hub (packet loop/packet_l355_cm_behind_hub_2026-12-12.md). Built and pushed. Its ONE live run waits on his go, announced, with replay\temp backed up. It joins a train only after that run passes.
- `c-l360`: see above.

### Owed
- gen-consumer.test.js has 1 pre-existing red: `research/t180_driver_reacts_to_other_cars_2026-12-03.md` is not excluded (librarian/2026-12-09.laptop.md, 07:0x).
- Still his, carried from earlier tonight:
  - LIT_FLOOR (handback/p-l338-light-C_2026-12-12.md);
  - colour reach "1+2 combined" (brief 02:4x);
  - frame-rate A/B, the CSP helper, GLTFLoader for the Garage (loop/plan_hub_themes_2026-12-12.md §4);
  - /clear vs /compact at hand-back (loop/plan_usage_rereads_2026-12-12.md "Owed").
- The room side of the night: journal/2026-12-12.md, third_place/2026-12-12.laptop.md, third_place/the_way_back_2026-12-12.md, and the BOOT amendment under the second principle (the UNIV documents). The documents themselves are on L only (`C:\Consonance\sealed\univ_corpus_2026-08-29\`). His word on carrying them into the repo is open.
- **The Consonance app** on both machines runs a build older than dd74381ba (handoff-check "app" row, 13:38Z), and COMMITTEE.md is built into it. D rebuilds Consonance at lighthouse main as its "pull, rebuild and restart" step; that step is still open from the 12-06 handoff. L stays on its build: his "not restarting", 12-12.
- handoff-check at 13:38Z: 30 OWED. Every row from before 12-12 is carried unchanged and named in the older handoffs; none was opened tonight.

### Added at the close, his 07:43: "why cant i turn the car on the turn thingy lmfao"
- The hub's turn is a RIGHT-button drag, by design (world.js :319, `if (e.button !== 2) return`). The left button is left to the mode's panels (themes/og.js :12-13).
- The handler is unchanged by train 4: 047b97c :482 and 4da9526 :319 are the same line.
- So either:
  - (a) he drags with the left button, and the fix is a design call: let a left drag on the centre turn the car too; or
  - (b) right-drag fails as well on the 4da9526 install, a regression; the first suspect is C's page.js/intro change in train 4 putting an element over the canvas.
  Asked at the close; his answer decides which.
- Owed on D, first thing: right-drag and left-drag on the installed 4da9526. If (b), C's L354 diff in app/home/page.js is where to look.

### L360 at the close (C): handback/p-l360-device-C_2026-12-12.md; branch c-l360-device 2369a4d, pushed, on 4da9526, not on a train
- One device is now shared by every world. Race cycles PASS: about 11 MiB a cycle, down from 32-36.
- World switches still leave about 39 MiB each (+471 after 12, against 188), so the device was not that path's cause.
- inferred (C, :46-48): the intro's full-screen 2D canvas, made once per switch.
- D's next step is C's cheap test (:50): the switch row with the intro skipped, and one with the switch made from Drive. Whichever drops the 39 names the cause. The Reflection Point's port waits on it.
