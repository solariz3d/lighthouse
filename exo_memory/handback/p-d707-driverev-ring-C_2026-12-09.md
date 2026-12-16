# D707 C: the Drive screen UI (L318 piece C), hand-back

Pane C (sibling-0845a868), 2026-12-09. Order: chair [chair:MAIN] D707 16:21:25Z, with addenda at 16:22:02Z, 16:26:18Z (N1) and 16:27:56Z (F7, F8).
Tier: check it, raised in part. The AI floor, the preset format and the launch fields are a stored format and the launch's input, so they got new tests and planted faults.

## 1. What landed, and where

    checked: git -C C:/consonance-scratch/c-d707/wt log -1 --format="%H %s" → 87a6eff136a8a6471767ba1d13f48b27ce586f7c L318 C: the Drive screen as one mode layer over the world, at Quick Drive parity
    checked: git ls-remote origin refs/heads/c-d707-drive → 87a6eff136a8a6471767ba1d13f48b27ce586f7c
    checked: git diff --stat da8901bfa 87a6eff13 → 9 files (4 new under app/home/drive/ and app/test/; controller.js, two tests, MAP.md, CHANGELOG.md)

Branch `c-d707-drive` on solariz3d/t180-track-builder, from p-l315-land da8901bfa. Builder main is untouched (HELD).

**New, in `app/home/drive/` (mine):**

- `session.js` (`window.T180Drive.createDriveSession({ home, invoke, store, cmQuickDrive })`): the Drive mode's state, with no DOM, on the Home controller.
  - The Home keeps what it already had: the scan, the choice, session, time, weather, laps, minutes, opponents, the strongest level and the launch.
  - The session adds every other kept control as a RaceSpec field of B's launch.rs (b-l318-launch acec523): trackState, airTemp, roadTempCustom and roadTemp, windMin, windMax and windDirection, penalties, ghost, ghostNoRecord and ghostAdvantage, ballast, restrictor, fuelRate, tyreWear and aiLevelMin. A practice with no length sends minutes 0.
  - `grid()` spreads the range as launch.rs `ai_levels` does (rounding half to even).
  - `loadStats()` calls `home_stats` and drops an answer that is stale for the current choice.
  - `seedFromCm()` takes his CM's temperatures as the defaults, through `settings_cm_values(['__QuickDrive_Main'])` and E's `cmQuickDrive`. It is skipped once the hub has values of its own.
  - Presets use the hub's own format (`t180-hub-drive-preset`, version 1). They are kept by name in the store and can be saved as a `<name>.t180preset.json` file. Open a file reads one back and lists what it could not apply.
- `layer.js` (`window.T180DriveLayer.mount(host, opts)`): the DOM.
  - The world slot `#drive-world` holds a placeholder until A's world lands: the look's sky and ground with the chosen skin's still at the centre, `contain: strict`. `mount({ world })` takes the real world element instead.
  - The mode is drawn over it. Its root takes no pointer events and only its panels do, so the centre stays the car's:
    - car and track at the top left;
    - the four stats and the last result at the left;
    - Practice / Hotlap / Race with their controls, then "Car and rules", at the right;
    - the conditions along the bottom;
    - Presets and DRIVE at the bottom right.
  - The blocking states and the launch error words moved in from page.js. So did Ctrl+G, which fires only while Drive is the tab.
  - `unmount()` removes the mode whole, for a later mode such as the Livery editor.
- `drive.css`: layout only, on the builder's tokens. Glass panels use `color-mix(var(--panel) 86%)` with a 10 px blur (DESIGN.md §4: fill ≥ .80).
- `app/test/home-drive.test.js`: 22 tests, using the real controller and mocking only the native boundary.

**Outside the folder (said plainly; each is named in the order or forced by it):**

- `app/home/controller.js` (mine from L315, named as C's in B §5.1):
  - `LIMITS.aiLevel` changes from [60,100] to [70,100], and the default from 90 to 95, to match launch.rs's floor and default.
  - `drive(over)` lays the mode's fields over `spec()` on the one launch path, and refuses a non-object.
- `app/test/home-controller.test.js`: the AI-level test is **AMENDED by name**, because the rule changed. It carries a comment saying why: launch.rs now refuses a level under 70. It used to assert 90 by default and kept 60; it now asserts 95, kept from 70, with a saved 60 reading as 70. A new test covers `drive(over)`.
- `app/test/design-tokens.test.js` (mine from L315): **strengthened**. It read every entry of app/home as a file, so any subfolder threw, and E's `settings/` would have broken it as much as this `drive/`. It now reads subfolders. The fixture test plants `page/d.css` with a raw colour and expects it named.
- `MAP.md`: one new line for `app/home/drive/`. `CHANGELOG.md`: one Added entry and one Changed entry (the AI floor, with a roll-back).

## 2. The order's rows

| row | state |
|---|---|
| full window, centre clear, controls at edges and corners | done; evidence pictures 01 and 02 |
| Practice / Hotlap / Race tabs, every kept control | done; see the field list in §1 |
| opponents' strength, LIMITS.aiLevel [70,100] plus aiLevelMin | done |
| F7: weakest above strongest pushes the other along | done, both ways; tests `F7 …` |
| F8: fuel usage and tyre wear step by 0.01, default 1× | done; the inputs' step is 0.01 and the session rounds to 0.01 |
| N1: air tops at 36 °C, road at 60 °C | done; `AIR_TOP` and `ROAD_TOP`, one constant each |
| F1: track-state default | `TRACK_STATE_DEFAULT = 'green'`, **one constant, marked OPEN** in the source |
| the four stats via `home_stats` | done |
| road temperature via `settings_cm_values` plus `cmQuickDrive` | done; air and road both seed from his CM |
| Save preset in the hub's own format | done (the store, and a file) |
| NO share link | none built |
| tokens and DESIGN.md | design-tokens.test.js passes over drive.css (§3) |
| placeholder background until the world lands | `#drive-world`, `data-placeholder="true"` |
| player name | nothing built, per the addendum |

## 3. Checks

    checked: node --test app/test/home-drive.test.js app/test/home-controller.test.js app/test/design-tokens.test.js (in C:/consonance-scratch/c-d707/wt, on the final tree) → tests 66 / pass 66 / fail 0
    checked: node C:/consonance-scratch/c-d707/red.js → planted 11 / red 11 / NOT APPLIED 0

The planted faults:
- the N1 tops, the F8 step, the F7 push, untimed practice and the stale stats;
- CM not read once the hub has its own, the preset format check and the grid spread;
- the AI floor 70, drive(over), and design-tokens reading drive/.

Each was restored byte for byte, and the script checks that.

**Correction to myself:** on the first run, the "CM not read once the hub has its own" fault stayed GREEN. Its test checked only the outcome, which the later `own` check also produced. I added the assertion that `settings_cm_values` is not called at all, re-planted, and it went RED.

    checked: keyscan680.js reference_key … . da8901bfa HEAD → {"terms":9,"lines":1059,"hits":{},"control":3}
    checked: node line-ending read of the 4 new files → no CR in any

**Headless pictures:**
- Chrome ran `--headless=new --mute-audio`, with the page titled zz-headless-test, from a scratch harness (`C:/consonance-scratch/c-d707/shot/drive.html`). It loads the worktree's files over demo.js's stand-in plus placeholder answers for E's two commands.
- No window on his screen. Placeholders only: "T-180, car A", track "F1".
- Evidence is in `exo_memory/handback/p-d707-drive-C_2026-12-09_evidence/`:
  - 01, race at 1400 × 860 in the Hub look;
  - 02, race at 900 × 600, the app's minimum (`tauri.conf.json` minWidth 900, minHeight 600);
  - 03, practice in Skyline with Change car open.
- The pictures found three faults, all fixed before the commit:
  1. the wind direction wrapped to a second row of the conditions;
  2. checkboxes were drawn 72 px wide by home.css's `.picker .num input`;
  3. at 960 × 700 the stats panel ran under the conditions.
- At the minimum size, the track's picture is hidden and the stats and session panels scroll. 02 shows this.

Not run:
- the layer inside the real app (no window allowed);
- the Blob download.

    inferred: a Blob <a download> writes the preset file in the app, because WebView2 downloads are on by default in Tauri 2 (wry 0.53.0 release notes). Not seen live; P's install is the first place to check, and if it fails the fallback is a save command through the dialog plugin (today it carries only allow-open and allow-message).

## 4. This doesn't fit the plan as "one mount line": the landing's edits, named

The mode layer replaces page.js's Drive half and index.html's Drive section and `#left`. So mounting it is a few edits in E's files, not one line. The landing pane makes them:

1. `app/home/index.html`:
   - after `<link rel="stylesheet" href="home.css">` (:17), add `<link rel="stylesheet" href="drive/drive.css">`;
   - before `<script src="page.js">` (:144), add `<script src="drive/session.js"></script><script src="drive/layer.js"></script>`;
   - replace the Drive section's contents (:45 on, `.drive-page`) with nothing, and remove `<aside id="left">` (:115);
   - give the section the id `drive-mode` (or mount on the section itself).
2. `app/home/page.js`, **the mount line**:

       const driveMode = T180DriveLayer.mount(document.querySelector('.page[data-tab="drive"]'), { home, invoke, store: localStorage, cmQuickDrive: window.T180HubSettings && window.T180HubSettings.cmQuickDrive, fx: { on: fxOn, lights, launchOut, sweep } });

   Then drop page.js's own Drive drawing:
   - the painting of the cards, conditions, result, grid and states;
   - `watchResult` (:301) and its Ctrl+G;
   - the Drive `STATES` and `ERR`, which moved to layer.js.

   page.js keeps `fxOn`, `sweep`, `lights` and `launchOut` (:36, :37, :279, :286) and hands them in.
3. `app/test/home-windows.test.js` :186-207, the car-slot test. It asserts `id="car-stage"` inside `.frame` and `#car-stage { position: absolute; inset: 0; contain: strict; }` in home.css. The slot is now `#drive-world` with the same `contain: strict`, in drive.css, so the test is **amended by name**. The rule it guards (a world slot sized by the layout, never its content) still holds, on the new id.
4. `cmQuickDrive` exists only on E's branch (e-l318-settings 5bdbbd72b), so E lands first. Without it, `seedFromCm` reports `unavailable` and the temperatures stay the hub's own; nothing fails.

The `.page[data-tab="drive"]` and `body[data-tab="drive"] #stage` rules in drive.css assume page.js's existing `data-tab` on the body and the pages, as on p-l315-land.

## 5. Open

- **F1**, the track-state default: `TRACK_STATE_DEFAULT` in session.js is `'green'` (launch.rs's default), marked OPEN. His call.
- The live preset download (inferred, §3).
- A's world replaces `#drive-world` through `mount({ world })`, or by replacing the placeholder's children. The slot's size belongs to the layout.

## 6. Map

Appended to `exo_memory/map/C.md`: one line, pointing here.

BASE (first hand-back): C:\consonance-scratch\c-d707\wt da8901bfa
SOURCES (first hand-back): git log/ls-remote/diff --stat in c-d707/wt; node --test (3 files); red.js; keyscan680.js; headless Chrome pictures in c-d707/shot; tauri.conf.json; page.js and index.html line greps
NEXT (first hand-back): librarian collate the Drive build when this hand-back is read; landing pane mounts it per §4 after E's settings land

## 7. Revision, same lap: his 11:09 ("way too much clutter, with a middle window")

**The order** (chair, 17:09Z): no middle window, a full-bleed placeholder (A's raster picture for the look), fewer and lighter panels, the same
tests plus one that fails if anything is drawn at the centre (red first, on 87a6eff13), and new pictures at 1400×860 and 900×600. TIER: check it.
The landing waits for his look at these pictures.

stopped at: nothing (D707 was handed back; no merge, commit, push or AC run open).

**What changed** (builder `c-d707-drive`, forward commit `9cf66bc5d` on `87a6eff13`):
- **No middle window.** The placeholder world draws nothing at the centre: the skin's framed still, its ground glow and its caption are gone.
  It is full-bleed: the look's sky and ground, or the picture that `mount({ backdrop })` returns for the look worn, covering the whole page.
  `backdrop(look)` is asked again when the look changes.
- **A choice I made: A's pictures are not shipped in the builder.** The builder repo is public, and the pictures are the world's (A's), not
  this folder's. So the product draws the sky-and-ground placeholder until A's world or a `backdrop` is handed in. The pictures below pass A's raster
  pictures in as the backdrop, from scratch copies. What would change my mind: if he wants the hub to show A's pictures before the world lands,
  that's six files in `app/home/drive/` plus one line in the landing's mount call. The default look, Hub, has no picture of A's, so it would keep the
  sky and ground.
- **Fewer, lighter panels:**
  - the track picture goes;
  - the four stats become one line at the foot of the car and track panel;
  - the session panel is only as tall as its fields;
  - the grid, "Car and rules" and the wind detail each fold behind one button (the builder's own drop-down; the wind button reads "Calm" or
    "5–12 km/h from 90°");
  - the last result shows only once there is one;
  - DRIVE's idle words moved into its tooltip, so the hint line shows only a reason DRIVE is held, plus Ctrl+G.
- **Panels on screen, before → after:** 5 always (car and track, stats, session, conditions, DRIVE) → 4 (car and track with the stats line,
  session, conditions, DRIVE), plus the last result once there is one.
- **The landing's edits (§4) are unchanged:** the mount line needs no `backdrop` and draws the sky and ground without one.

**Checks:**

    checked: node --test app/test/home-drive-page.test.js on 87a6eff13 (a scratch worktree, the new test copied in) → row 1 RED, "drawn at the centre (33 in all)": the world slot's img, i.dm-ground and span.dm-car-none in every case; row 2 RED, no backdrop
    checked: the same test with the session panel planted at the centre (drive.css .dm-session grid-column 2) → row 1 RED, "drawn at the centre (85 in all)"
    checked: node --test app/test/home-drive-page.test.js app/test/home-drive.test.js app/test/design-tokens.test.js on 9cf66bc5d's tree → tests 37 / pass 37 / fail 0
    checked: keyscan680.js . 87a6eff13 HEAD → {"terms":9,"lines":200,"hits":{},"control":3}
    checked: git ls-remote origin refs/heads/c-d707-drive → 9cf66bc5dea2bc2e0e803f75b780abc25b3ca886

- **The new test, `app/test/home-drive-page.test.js`:** headless Chrome through the builder's own launcher (`soundrender.js` launchChrome: `--headless=new`,
  `--mute-audio`, the browser-slot cap), with the page titled zz-headless-test.
  - Row 1: at 1400×860 and 900×600, in each session, the world slot holds no element and no ::before/::after. No drawn element of the mode has a box
    in the centre, which the test takes as the middle 30 % of the page's width by 40 % of its height.
  - Row 2: the world's box is the Drive page's, and a backdrop covers it (`background-size: cover`).
- **A correction to my own test, before it was committed:** the first green run still failed, on the closed drop-down menus' contents. Chrome reports
  layout boxes for what is inside a closed `<details>` but does not draw it. "Drawn" now means `checkVisibility()` with opacity, visibility and
  content-visibility. With that rule the old code is still red (above).
- **Not run:** home-controller.test.js (not touched by this revision) and the full suite (the landing's).
- **My run of 3 files waited on P's lock:** a heavy-run lock marked `timing: true` ("P D707 the 6 red files … rerun alone", pid 24268) appeared during
  my first run. I ran nothing more until it cleared (255 s).

**Pictures** (headless Chrome, A's raster world picture for the look behind; placeholder car and track names from demo.js), in
`p-d707-drive-C_2026-12-09_evidence/`:

| file | what | sha256 |
|---|---|---|
| `04_revision_race_1400x860.png` | Race, Skyline, 1400×860 | `4a65b91a09118fee…` |
| `05_revision_race_900x600.png` | Race, Skyline, 900×600 (the smallest window) | `5e5ac1ff2bc01c17…` |
| `06_revision_practice_1400x860_rules_open.png` | Practice, Skyline Night, 1400×860, "Car and rules" opened | `668b035ba6e54455…` |
| `07_revision_hotlap_900x600_sigil.png` | Hotlap, SIGIL, 900×600 | `71885520daaf464c…` |

- **What they show, by looking:**
  - the car fills the centre with no frame around it, and the turntable runs under the panels to the edges;
  - at 900×600 the conditions take two rows and still stop short of the car's body;
  - A's raster picture is one car, so the picture's car does not follow the chosen car. That is the placeholder's limit until the world lands.

**Open:** F1 (the track-state default) and the live Blob download, as in §5. New: whether the hub ships A's pictures until the world lands (above).

BASE: C:\consonance-scratch\c-d707\wt 87a6eff13
SOURCES: briefs/t180_home_launcher.md (his 11:09); node --test (3 files) on 9cf66bc5d and on 87a6eff13; keyscan680.js; git ls-remote; headless Chrome pictures in c-d707/shot (shoot.js)
NEXT: his look at pictures 04-07, then the landing pane mounts it per §4
