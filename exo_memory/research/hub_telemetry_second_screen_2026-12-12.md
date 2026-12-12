# The hub as a second-screen telemetry hub: research for L332

date: 2026-12-12 · written by pane C (seat 0845a868), machine L · research and one mock, no product edits, no live AC run
(acs.exe was checked not running before every read under the AC folder; everything there was read only)

His words (`exo_memory/briefs/t180_home_launcher.md`:312): "the hub, if you have a second monitor, becomes like a TELEMETRY HUB for
the session, showing you the LAYOUT, your position on it, all the right telemetry we would need to make it cool but also useful. But
say if the user only has one monitor setup, it will detect and not work since they can only see the game". Read with his 00:52
race mode (:304): with one screen the hub stays out of the way while AC runs.

**Every claim below is marked.** "read" means I opened the cited line or page; "checked" means a script I ran measured it (script and
output in the evidence folder); "[lean]" is my judgement; "[not read]" says where a source was out of reach. Track labels only (L-S2
etc.), and no track's real name or geometry, here or in the evidence.

Evidence: `exo_memory/research/hub_telemetry_second_screen_2026-12-12_evidence/`:
- `mapcheck.cjs` and `mapcheck.out`: the map formula check (§2);
- `offsets.cjs` and `offsets.out`: the shared-memory offsets (§1);
- `telemetry.html` and `telemetry_mock.png`: the mock (§6).

## Answer first

1. **Almost everything on the screen can be read from AC's own shared memory without touching the game.** This covers speed, gear, rpm, inputs, lap and
   sector times, position, our car's world position and its local velocity, which gives the drift angle. The pages are
   `Local\acpmf_physics`, `acpmf_graphics` and `acpmf_static`. P's grip.ps1 already opens two of them read only. The offsets I derived agree with grip.ps1's
   8 of 8 (checked).
2. **The map works from files already on disk.** A world point (x, z) lands on map.png at ((x + X_OFFSET) / SCALE_FACTOR,
   (z + Z_OFFSET) / SCALE_FACTOR), with no axis flip (map.ini gives X_OFFSET, Z_OFFSET and SCALE_FACTOR).
   - Checked on 46 of 46 installed layouts: the median share of AI-line points that land on the drawn road is 100 %, and the lowest is 98.9 %.
   - The same points mirrored land on the road only 7.0 % (in x) and 7.9 % (in z) of the time, by median.
   - The builder writes its own map.ini by the same formula.
3. **The T-180's own channels need a small in-game helper, because the jet and the jacks live inside the car's Lua script.**
   - The installed car publishes the jet's throttle, thrust, rpm, afterburner and heat as CSP script controller inputs 8-12, 18, 21 and 22 (read).
   - A CSP Lua app can read those (`ac.getCarPhysics(0).scriptControllerInputs`) and write them to a memory-mapped file of our own
     (`ac.writeMemoryMappedFile`). The hub then reads that file as it reads AC's (read in the SDK; not run).
   - The drift angle needs no helper: it is atan2 of the physics page's local velocity, the car's own formula.
   - Downforce on or off has no channel in the installed car. A helper could repeat the car's own ray under the car. Whether
     `physics.raycastTrack` runs inside an app is not checked.
   - The jacks' charge is published only by the car's newer source, not by the installed version.
4. **Detecting the second screen: Tauri 2 lists the monitors (`availableMonitors`), and Windows says which one AC's window is on
   (`MonitorFromWindow`).**
   - With one monitor, the hub does what O's L329 race mode does: it releases the world and stays out of the way.
   - With two, it opens a telemetry window on the screen that does not hold AC.
   - Tauri has no event for a monitor being plugged in or out (not found in the pages read), so the list is read again when a race starts.
5. **The mock:** `C:\consonance-scratch\c-l332\mock\telemetry_mock.png` (a copy is in the evidence folder). It wears the hub's own
   tokens and look, and its values are made up.

## 1. AC's shared memory: what is there, and what is worth showing

**Sources.**
- **The field order:** mdjarv/assettocorsasharedmemory, `Physics.cs`, `Graphics.cs` and `StaticInfo.cs` (github.com/mdjarv/assettocorsasharedmemory,
  read by a web reader for this lap). Pack 4, wide characters.
- **Kunos's own reference:** its forum thread ("shared memory reference", thread 3352) refused the reader with HTTP 403 [not read]. So the field
  list here is one library's, which says it follows that thread.
- **Prior art:** P's `grip.ps1` (`exo_memory/handback/p-l315-landing-P_2026-12-09_evidence/l318/grip.ps1`, read). It opens `Local\acpmf_graphics`
  and `Local\acpmf_physics` with read rights only, and reads graphics 4, 8, 132 and 280 and physics 28, 288 and 292. Its hand-back (:396) says surfaceGrip is
  the graphics page's float at 280, and that grip.ps1 was never run against a live AC.
- **The offsets:** `offsets.cjs` lays out the library's field order at pack 4. It agrees with every offset grip.ps1 names, 8 of 8
  (checked). Two sources that were written apart agree, but neither was checked against a running AC.

**Status values** (Graphics.cs, read): 0 off, 1 replay, 2 live, 3 pause. The hub shows live data only at 2, and says "paused" at 3.

**Worth showing** (offsets from `offsets.out`; physics is `acpmf_physics`, graphics is `acpmf_graphics`):

| what | page, field, offset | why |
|---|---|---|
| speed | physics `SpeedKmh` 28 | the one number everyone reads |
| gear, rpm | physics `Gear` 16, `Rpms` 20 | glance; the gear's encoding (where reverse and neutral sit) is not stated in the source read |
| inputs | physics `Gas` 4, `Brake` 8, `SteerAngle` 24, `Clutch` 364 | the 10 s trace; the clutch matters on a T-180, whose "Corner Control" rides the clutch pedal (`t180_car_how_it_works_2026-11-27.md`:39) |
| drift angle | physics `LocalVelocity` 568 (x, y, z) | atan2(x, z): the car's own formula (§3) |
| g | physics `AccG` 44 | a g dot, if wanted |
| our position on the map | graphics `CarCoordinates` 252 (x, y, z) | §2 |
| lap progress | graphics `NormalizedCarPosition` 248 | the delta's key (below) |
| lap and times | graphics `CompletedLaps` 132, `iCurrentTime` 140, `iLastTime` 144, `iBestTime` 148 (ms) | lap clock |
| sectors | graphics `CurrentSectorIndex` 164, `LastSectorTime` 168 | sector boxes |
| place | graphics `Position` 136 | P1 of N |
| pit | graphics `IsInPitLane` 276 | dims the delta in the pit lane |
| grip | graphics `SurfaceGrip` 280 | the track state, small |
| session | static `Track`, `TrackConfiguration`, `SectorCount`, `NumCars` | which map.png and map.ini to open |

- **The delta is not a field.** No delta field is in the library's list (read). The hub computes it:
  - keep the best lap's time against `NormalizedCarPosition`;
  - compare the running lap at the same progress.
  This is what lap tools do [lean, not read].
- **The other cars' positions are not in these three pages** (only ours, `CarCoordinates`). The CSP app below can add them: `ac.getCar(i).position`
  and `.splinePosition` (`ac_apps/lib.lua`:4050, :4092, read).
- **Update rate:** the pages say nothing about it (read). The library's 10 ms physics polling is its own choice. [lean] The hub reads at its
  frame rate and needs nothing faster than 60 Hz.

**What CSP adds** (read, in the CSP Lua SDK shipped with the game, `extension/internal/lua-sdk/`). CSP adds no new pages that I found, but it lets a script make its own:
- `ac.writeMemoryMappedFile(filename, layout)` and `ac.readMemoryMappedFile` (`ac_apps/lib.lua`:6447, :6457; also in the car physics SDK,
  `ac_car_cphys/lib.lua`:6298). The name is the shared memory name "without Local\", and a new file starts zeroed.
- Every car's physics script inputs, as `ac.StateCarPhysics.scriptControllerInputs`, 256 items from 0 (`ac_apps/lib.lua`:4306, :4320). The car
  physics SDK says scripts write them as `controllerInputs`, and "other Lua scripts can access via car physics state"
  (`ac_car_cphys/lib.lua`:9127).
- `ac.connect` shares a structure between scripts. "car scripts can only connect to other car scripts, and track scripts can only connect to other
  track scripts" (`ac_apps/lib.lua`:6203), unless a namespace is given (:6209).
- Not found: a CSP extension of the three Kunos pages. The reader searched no CSP page for one [not read], so this stays open.

## 2. The track map and our position on it

- **Files**, per layout, under the track's folder (layout folder when there is one): `map.png`, `data/map.ini` ([PARAMETERS] WIDTH, HEIGHT,
  X_OFFSET, Z_OFFSET, MARGIN, SCALE_FACTOR, DRAWING_SIZE: read in one installed layout's file), and `ui/outline.png`.
- **The formula:** pixel = ((x + X_OFFSET) / SCALE_FACTOR, (z + Z_OFFSET) / SCALE_FACTOR), with x and z the world position. The picture's down
  is +z.
  - Read: the builder's own writer states it and cites Content Manager's renderer: `src/export/trackfiles.js`:127-134 at bb49977, AcTools'
    `TrackMapRenderer.cs`:762-793 as quoted there.
  - Checked: `mapcheck.cjs` reads every installed layout that has map.ini, map.png and `ai/fast_lane.ai`: 47 found, 46 read, 1 unreadable.
    - It puts the AI line's points (world x, z; the layout as in `src/export/ailine.js`:11-13) through the formula. It counts a hit when the drawn picture
      has a pixel within 2 px.
    - **Median 100.0 %, lowest 98.9 %; all 46 at 95 % or over; 191,145 of 191,145 points inside the picture.**
    - The null: the same points mirrored about the picture's centre. Median 7.0 % in x and 7.9 % in z; no layout where a mirror does better.
    - map.ini's WIDTH equals the picture's width on 46 of 46.
  - A forum user plotting telemetry on map.png reported it looked flipped left to right (overtake.gg, "understanding in game car coordinates",
    seen in a search summary only [not read]). The check above says the formula has no flip. A chart drawn y-up would show one.
- **O's L329 loading screen reads `ui/outline.png`, not map.png.** O's hand-back (`p-l329-loading-O_2026-12-12.md`:14) says it draws it as a CSS
  mask in the look's text colour, because AC's outlines are white on clear. So the order's "the same pictures" is half right.
  - The telemetry map wants map.png, the picture map.ini places.
  - outline.png has no stated placement. Its fit to the world is not checked here.
- **[lean] Draw it as the hub draws outline.png:** map.png as a mask in the look's colour, so it reads on every look. Our dot and trail go on top.
  A track with no map.png falls back to the AI line itself, drawn as a line through the same formula (§2 shows the two agree). O's designed
  empty state covers a track with neither.
- **Our tracks:** the builder writes map.png and map.ini for its exports (`trackfiles.js`:147-150, :176), so a builder track always has a map.

## 3. The T-180's own channels

From `exo_memory/research/t180_car_how_it_works_2026-11-27.md` (read) and the car's public source, cloned read only at
`C:\consonance-scratch\b-l286\car` (head e20c2488a; tag v0.12.0, which is what is installed, per that note :14). No car folder names here.

| channel | installed car (v0.12.0) | head | how the hub gets it |
|---|---|---|---|
| **drift angle** | the turbine's own ramp uses atan of local velocity (`script.lua`:171 @v0.12.0) | `math.deg(math.atan2(Data.localVelocity.x, Data.localVelocity.z))` (`script.lua`:476) | physics `LocalVelocity` 568: no helper needed. The jet's ramp is 20 to 60 degrees installed and 30 to 60 at the head (note :54-56), worth drawing on the dial |
| **jet spool** | script controller input 10 = shaft rpm; 8 throttle, 9 thrust (0-1 of 1-8 kN), 12 afterburner, 21 core heat, 22 frame heat, 18 damage (`script.lua`:195-204 @v0.12.0) | the same numbers (`script.lua`:250-259) | the CSP helper: `scriptControllerInputs[8..22]` |
| **downforce on or off** | no channel. The sensor is a ray 1.0 m down from 0.4 m above the car, 1.0 m ahead (`script.lua`:377 @v0.12.0) | `syntheticDownforce` in its telemetry struct (`script.lua`:477; `script_telemetry.lua`:5) | the helper casts the same ray, `physics.raycastTrack` (present in the apps SDK, `ac_apps/lib.lua`:14129; that it runs in an app is not checked: the SDK also has `physics.allowed()`) |
| **jump jacks** | not published | charge, force and position per jack (`script_telemetry.lua`:33, :51-55) | head only. On the installed car, show them only if a later version publishes them |
| speed, gear, lap, delta | AC pages | AC pages | §1 |

The head also carries a telemetry connector for a third-party logger (`extension/data_override/telemetrick_connection.lua`, added 2026-09-23,
not in v0.12.0: `git cat-file` refused the path at the tag). It opens the same struct with `ac.connect(..., true,
ac.SharedNamespace.Shared)` (:7-31). So when the installed car moves to a version with it, the helper can read every T-180 channel by
connecting to that struct, instead of reading raw input numbers. [lean] The helper should try the struct first and fall back to
inputs 8-22.

**The helper is a new thing to ship.** It is a CSP Lua app (an `apps/lua/<name>/` folder) that writes one memory-mapped file. It
touches AC's folder, which is his, so it needs his yes and the same gates as any AC install. Without it, the hub still shows everything
in §1 and §2 and the drift angle; only jet, downforce and jacks need it.

## 4. What second-screen tools show, and what is useful against noise

Read (pages fetched for this lap):
- **SimHub**
  - "simhub can display a dashboard on any monitor" (simhubdash.com, "external graphic dashboard: what are the options", read). Its dash editor
    "use[s] every data available in supported games" (its wiki, Dash Studio).
  - Its track map is recorded by driving, not read from the game's files. The developer, on the SimHub forum, 2020-02-22: "As soon as you will
    get a first valid (timed) lap simhub will record it and show the related map" ("TrackMap overlays not displaying", read).
  - A user in another thread says a recorded map was "HUGE and is not a connected lap" ("generated track maps", read).
  - [lean] For AC, map.png and map.ini give the map before the first lap, and exactly; that is an edge over recording.
- **RaceLab**
  - Overlays, as its home page lists them (racelab.app, read): Relative, Standings, Laptime Spread, Input Telemetry, G-Force Meter, Delta,
    Delta Trace, Session Timer, Laptime Log, Laptime Graph, Track Map, Flat Map, Minimap, Fuel Calculator, Radar, Flags, Weather Monitor, and
    more (33 in all).
  - Its release notes spend their delta work on the predicted lap time and on not flashing a false best (8.8.2, 8.6.0, read).
  - None of its pages read say it runs on a second monitor.
- **Not read:** Z1 Dashboard (an empty page to the reader), Garage 61 (a loading shell), and no review or guide on what is useful while driving
  (three tries, none found). So the useful-against-noise split below is my judgement, not a citation.

**[lean] Useful against noise, for a screen glanced at, not read:**
- **Useful, big:**
  - the delta to best (one bar, one number, green or fuchsia);
  - the current lap clock;
  - speed and gear;
  - the map with our dot and the others' dots;
  - for a T-180, the drift angle against the jet's ramp, and downforce ON or OFF. These are the two things the car does that no other car does, and the
    two a driver cannot feel exactly.
- **Useful, small:** last and best laps, sectors, the jet's spool and heat, jack charge, position, track grip.
- **Noise during a lap** (fine in a pause or a replay):
  - tyre pressures and temperatures. The T-180 runs one compound with stock tyres, and no setup changes mid-lap;
  - fuel: his assists on D set fuel use to 0.02 (`p-l315-landing-P_2026-12-09.md`:386), so it barely moves in a session;
  - suspension travel, ride height and the ERS/KERS/DRS fields. The car has none of DRS, ABS or TC (note :45-46).
- **The test for adding a number:** would he act on it within the lap? If not, it goes on a page he opens after the lap.

## 5. Finding the second screen, and staying out of the way on one

- **Tauri 2** (read: v2.tauri.app `reference/javascript/api/namespacewindow`, docs.rs `tauri` 2.13.0):
  - `availableMonitors()`, `primaryMonitor()`, `currentMonitor()` and `monitorFromPoint()`. In Rust they are `available_monitors()` etc. on
    `AppHandle`, `Window` and `WebviewWindow`.
  - A `Monitor` has a name, a position, a size, a scaleFactor and a workArea, all in physical pixels.
  - A new window's `x`/`y` are logical, so convert first with `position.toLogical(scaleFactor)`.
  - `setFullscreenOnMonitor` (since 2.12.0) fills the monitor that holds a given physical point.
  - The getters are in `core:window:default`. The setters are not, and must be granted (`core:window:allow-set-position` and the like; these names came from the reader's summary of the permissions page, not its verbatim text).
  - No monitor added or removed event was found. `ScaleFactorChanged` fires on a resolution or scale change, or a move to another display.
  - `WebviewWindowBuilder::new` deadlocks on Windows in a synchronous command; use an async one.
- **Which screen AC is on** (read: Microsoft Learn):
  - `EnumWindows` with `GetWindowThreadProcessId` finds acs.exe's top-level window.
  - `MonitorFromWindow` gives "the display monitor that has the largest area of intersection with the bounding rectangle of a specified window".
  - `GetMonitorInfo` gives that monitor's `rcMonitor` and the `MONITORINFOF_PRIMARY` flag.
  - [lean] Done in Rust in the builder's Tauri side, once the race's acs.exe window exists. It reads only.
- **The rule** [lean]:
  - When the hub's launch says the race is up (O's race mode keys on the launch's `waiting`, `p-l329-loading-O_2026-12-12.md`:20, :86),
    read the monitors.
  - **One monitor:** race mode exactly as O built it. The world is released and no telemetry window opens.
  - **Two or more:** open (or move) a telemetry window to the largest monitor that is not AC's, and fill its work area. The world is still released;
    the telemetry page is light (2D, no WebGPU).
  - When the race ends, the window closes and the hub comes back as O's race mode does.
  - A Settings switch "Telemetry on a second screen" defaults to on, so he can turn it off.
- **Known gaps:**
  - A race started from Content Manager, not from the hub, is not race mode, because the hub cannot see it (O's hand-back :130). Seeing the
    shared memory go live (status 2) would catch that case too, but that is a new trigger, not O's.
  - With AC windowed across two screens, `MonitorFromWindow` picks the one with more of it.

## 6. The mock

`C:\consonance-scratch\c-l332\mock\telemetry.html`, shot headless at 1600 x 900 into `telemetry_mock.png` (copies in the evidence folder).
- It links the builder's own `app/lib/tokens.css`, `app/lib/chrome.css` and `app/themes/hub.css` from his checkout (bb49977, read only),
  under `data-theme="hub"`. Its colours, faces (Barlow Condensed, IBM Plex Sans, Cascadia Mono), square corners and 12-degree slabs are the hub's.
- Colours keep the hub's jobs (`hub.css`:1-10): blue for yours and selected, fuchsia for live and alert, green for good. The one yellow
  (yellow acts) is used only for the jet's ramp, the drift trail past it, the heat and the rpm's top.
- **One departure, said:** two glance sizes, 56 px and 40 px, as proposed tokens (`--glance-1`, `--glance-2`). The hub's type scale (11,
  12, 16, 18, 24, as the design-tokens test reads it) has nothing readable at a glance from a second screen. DESIGN.md says a page that needs
  something new adds a token first, so a build would add these there.
- What it shows:
  - **left:** the layout with our car (its body turned by the drift angle against the dashed path), the others, start and sector marks, and the
    last 5 s of path tinted by drift angle. Under it, the inputs for the last 10 s, and the laps.
  - **right:** the lap clock, the delta bar, best, last, position and sectors; speed, gear and rpm; then the T-180 panel: the drift dial with the
    jet's 20-60 degree ramp, jet spool, throttle, afterburner, thrust and heat, a DOWNFORCE ON chip, and four jack charges.
- Every value is made up, and the track is a drawn stand-in loop, not a layout. It is a picture for his eyes, not a build.

## What this does not settle

- No figure here was read from a running AC. The offsets agree between two sources, and the map formula is checked on files only.
- Whether a CSP app may call `physics.raycastTrack`, and whether `ac.connect` with the Shared namespace reaches a car's struct from an app.
  Both are a few lines in a test app on a live AC, which this lap did not run.
- Whether he wants the helper app in his AC folder at all. Without it: everything but jet, downforce and jacks.
