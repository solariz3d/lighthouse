# ASSETTO: D984 bench, the answers, each with its source (B, 2026-12-27, D)

"lib N" is line N of `G:/SteamLibrary/steamapps/common/assettocorsa/extension/internal/lua-sdk/ac_track_script/lib.lua` (patch build 4302, `extension/config/data_manifest.ini:16`). "Page" is the patch's own page, read by a helper: https://cup.acstuff.club/docs/csp/tracks/general-extended-physics-options . "Server page": https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki/Misc-%E2%80%93-Server-extra-options . "Enabling page": the same wiki, "Tracks – Enabling extended physics".

## 1. The right to move and fuel a car
- **In the track's `data/surfaces.ini`, both:** `WAV_PITCH=extended-0` in `[SURFACE_0]`, and `ALLOW_TRACK_SCRIPTS=1` in `[_SCRIPTING_PHYSICS]`. lib 7702-7715 and the Page say the same block; the page's default is 0. The two sources do not differ.
- **Our world does not have it.** checked: his installed world's `surfaces.ini:57-58` has `[_SCRIPTING_PHYSICS]` with `ALLOW_APPS=1` alone, and the bench given that file says `rights: NO`. The world is written with that line at `tools/world-ac.cjs:128` (and `tools/look-ac.cjs:14`). One word more there, in the script piece.
- What the right opens: `physics.setCarPosition` (lib 14187), `setCarFuel` (14232), `resetCarState` (14227), `teleportCarTo` a spawn (14181), `setCarVelocity` (14192), `lockUserControlsFor` (14217). Each of the first five spoils the lap. `physics.allowed()` (14540) tells the script; without the right only `physics.raycastTrack` is there (14538).
- The car is laid on the track's surface (14183). Without a direction it is laid along the AI line (14186): **always give one, a free world has no line.**

## 2. A server
- Whether a server takes a track's script's right away: **said nowhere.** Ask `physics.allowed()` each time.
- `surfaces.ini` is "the file that's being checked for integrity with most online servers" (Enabling page). So the new line must be in the server's copy and in every friend's, or they are turned away (inferred from that).
- The server's own way needs no right of ours: `[TELEPORT_DESTINATIONS]` with name, group, place, heading, each car allowed in the entry list (Server page). It spoils the lap too. Refuelling by it: not mentioned.
- A server may send a script of its own, `[SCRIPT_...]`, "pretty much the same set of functions track scripts can do and more" (Server page), and that kind has a `drawUI` (`ac_online_script/lib.lua:15354`).

## 3. What a script is told
- Race: `sim.raceSessionType` (lib 5033) against `ac.SessionType` (898-906; Race is 3); `sim.isSessionStarted` (5031); `ac.onSessionStart` (3813).
- Replay: `sim.isReplayActive` (4994), `isReplayOnlyMode` (4937), `script.onReplayStart` and `onReplayStop` (14748-14749). Online: `sim.isOnlineRace` (4938).
- Pause: `sim.isPaused` (4988), `sim.dt` is 0 then (4987); `sim.isLive` is neither paused nor replay (4992); `sim.isInMainMenu` (4989).
- The car: `speedKmh` (4656), `position` (4633), `look` (4640), `fuel` and `maxFuel` in litres (4652, 4581), `isInPit` and `isInPitlane` (4704-4705).
- Others standing about: `ac.iterateCars()` (7329), `ac.getCar(i)` (7302), each with `position`, `aabbSize` (4588), `isConnected` (4697), `isActive` (4696).
- A jump of any cause, ours or the game's: `ac.onCarJumped` (4059).

## 4. Where a list may be kept
- `ac.storage` (7421-7452): words, numbers, yes or no, vectors, colours; **no tables**, so one yes or no for each place. Written by itself a few seconds after a change (7445).
- On disk in `Documents/Assetto Corsa/cfg/extension/state/lua/<mode>/<script ID>` (345, 7444). No track's script has kept anything on this PC yet, so what `<mode>` and the ID are for one is not seen.

## 5. THE FINDING THAT CHANGES THE PLAN: a track's script is given no flat screen
- What the game calls in it is only `update`, `draw3D`, `frameBegin`, `onReplayStart`, `onReplayStop` (14744-14752). There is no `drawUI`, and `ui.onExclusiveHUD` says "Not available to car and track scripts" (14048-14061). `ui.onChat` likewise.
- **The way that is open by the reference:** paint name and menu onto a `ui.ExtraCanvas` (15806, 15842) with the `ui` drawing words, and lay that over the picture from `script.draw3D` with `render.fullscreenPass` (14898), or on a quad before the eye with `render.shaderedQuad` (14951).
- What follows from it: it is drawn with the world, so before the lens and tone (lib 5053 gives `whiteReferencePoint` for that), and under the game's own dials. **Buttons do not work on a canvas** (15816): the menu does its own hit test from `ac.getUI()` or is steered by keys through `ac.ControlButton` (16330), which can be set on a wheel. The page that sets the button, `:control()`, needs a flat screen (16391), so a track's script cannot offer it: the default key must be good, and the pad's too.
- An app would have the flat screen and has the right today (`ALLOW_APPS=1`), but it is a thing to install. The way back if the canvas looks poor on his screen.

## 6. Said by nothing: for the one visit
1. **Which way `setCarPosition` faces the car.** A mode installed in his game gives it a marker's third axis turned about, and that axis is the marker's forward (`src/export/markers.js:8`): so the direction is likely that of the TAIL. inferred, one case. The script can settle it by itself: a moment after the move it holds `car.look` against what it wanted, and if it is turned about, sets it once more the other way.
2. Does `physics.allowed()` say yes once the line is in; does the tank fill by small steps while he stands.
3. Does the canvas show, how bright by day and night, over or under the game's own dials; in triple screen or goggles.
4. Does a button of the script's own reach it, on key and wheel; does the mouse.
5. Is the list there after a restart, and after a newer world is put in its place.
6. Is `update` called while paused or in the menu; what a call without the right does.
7. On a server: all of it. Needs a server, so after this visit.
