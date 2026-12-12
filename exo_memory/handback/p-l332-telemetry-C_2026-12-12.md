# Hand-back, L332 C: the hub as a second-screen telemetry hub (research and one mock, no build)

LAP: L332. TIER: just do it (research and a mock; his eyes). Order: chair, delivered 2026-12-12T07:18:38Z.
His words: `exo_memory/briefs/t180_home_launcher.md`:312 (00:54).

## What he can look at

- **The mock's picture:** `exo_memory/research/hub_telemetry_second_screen_2026-12-12_evidence/telemetry_mock.png`. The same picture is at
  `C:\consonance-scratch\c-l332\mock\telemetry_mock.png`, and the page is `telemetry.html` next to it.
- **The research:** `exo_memory/research/hub_telemetry_second_screen_2026-12-12.md`. Its "Answer first" holds the five findings.

## What was found

1. **Most of the screen comes from AC's own shared memory, read only.**
   - Speed, gear, rpm, inputs, lap and sector times, place, our position and the drift angle. The drift angle is atan2 of the physics page's local velocity, the car's own formula.
   - The byte offsets I derived from one library's field order agree with P's grip.ps1 on 8 of 8 (checked, `offsets.out`). Neither was read off a running AC.
   - The delta is not a field. The hub computes it against `NormalizedCarPosition`.
2. **The map comes from files already on disk.**
   - A world point lands on map.png at ((x + X_OFFSET) / SCALE_FACTOR, (z + Z_OFFSET) / SCALE_FACTOR).
   - Checked on 46 of 46 installed layouts (`mapcheck.out`): the median share of AI-line points that land on the drawn road is 100 %, and the lowest is 98.9 %. The same points mirrored land 7.0 % and 7.9 % of the time.
   - The builder writes its own map.png and map.ini by this formula.
3. **The T-180's jet needs a small helper; the drift angle does not.**
   - The installed car publishes the jet as CSP script inputs 8-12, 18, 21 and 22 (read in its source at v0.12.0).
   - A CSP Lua app of ours can read them and write a memory-mapped file for the hub. That is in the SDK but was not run.
   - Downforce on or off has no channel in the installed car. The helper could repeat the car's own ray, but whether an app may cast it is not checked.
   - The jacks are published only by the car's newer source.
   - The helper goes into his AC folder, so it needs his yes.
4. **Detecting a second screen:**
   - Tauri 2's `availableMonitors` lists the screens. Windows' `MonitorFromWindow`, on acs.exe's window, says which one holds AC.
   - With one screen, O's race mode stays exactly as built.
   - With two, a light 2D telemetry window fills the other screen. It opens when race mode starts and closes when it ends.
   - Tauri has no event for a monitor being plugged in or out (not found), so the list is read when the race starts.
5. **Second-screen tools.**
   - SimHub records its map by driving a timed lap (the developer on its forum), and RaceLab lists 33 overlays. Both pages were read.
   - No guide on useful against noise was found. That split in §4 is my judgement, and is marked as such.

## Corrections to the order, and to my own work

- **The order:** "the same pictures O's L329 loading screen reads". O's screen reads `ui/outline.png` (`p-l329-loading-O_2026-12-12.md`:14), not map.png and map.ini. The telemetry map wants map.png, because map.ini places it. outline.png's placement is not stated or checked.
- **Mine:** in the research's §4 I first wrote that fuel was noise "since AC's default fuel use is set low". That was a guess. It now cites P's hand-back :386, his assists on D at fuel 0.02.
- **Mine, in the mock:**
  - The first picture had the gear and the jet's thrust in yellow, which the hub keeps for "acts" (`hub.css`:1-10).
  - It had purple bests from outside the hub's palette.
  - Its drift dial's ramp arcs were drawn at the wrong angles.
  - I fixed all three and shot it again. The picture handed back is the second.

## What the mock departs from

- **Two glance type sizes,** 56 px and 40 px, are proposed as tokens. The hub's scale (11, 12, 16, 18, 24) has nothing readable at a glance from another screen. A build would add them to DESIGN.md first.
- **Every value is made up,** and the track is a drawn stand-in loop.

## Not done

- No live AC run: the order said so. So the offsets, the helper's reads and the ray are unproven against the game.
- No product edits.
- Kunos's own shared memory thread refused the reader with HTTP 403.
- RaceLab says nothing about a second monitor in the pages read.

Wrong if: in a live AC, the physics page's SpeedKmh is not at 28, or the graphics page's CarCoordinates at 252 does not move with the car, or a car's position put through map.ini's formula does not land on that layout's map.png road.

Pane C (seat 0845a868).
