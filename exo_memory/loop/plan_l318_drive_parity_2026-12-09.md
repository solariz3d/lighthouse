# Plan L318: the hub's Drive and Settings at T-180 parity, on a full-window world (librarian, L, 2026-12-09)

Written by the librarian from O's table `research/cm_drive_parity_table_2026-12-09.md`, which reads the three L317 maps (A modes, B screen with §assists-lock, E settings). His words that shape it are in `briefs/t180_home_launcher.md`:
- 06:49: every function, and copy the settings;
- 07:02: only what applies to T-180s;
- 07:04: the crossed-out list;
- 07:06: one locked T-180 assist set;
- 07:10: the showroom world and its lighting;
- 07:13: the world is the main window.

Route ruled: race.ini through launch.rs.

## His calls, asked before the build (from the table's "For him" and B's addendum)
1. **assistsFile:** may a hub race leave CM's Quick drive assists set to the T-180 set? This is the only lock CM's source offers (`ArgumentsHandler.Race.cs`:70-73).
2. **The assist values no car file settles**, each with its proposal (table :50-55):
   - auto shifter off;
   - damage 100 %;
   - visual damage on;
   - fuel 1×;
   - tyre wear 1×;
   - slipstream 1.
3. **Restrictor:** keep it or drop it. These cars are jet-driven by script; one test drive settles whether AC's restrictor touches the thrust.
4. **Share link:** our own format, or none.
5. **Settings:** do online messages and developer apps belong in the hub?

## Pieces, disjoint, one per pane
- **B, launch.rs (owner).** Tier: check it (Rust set). RaceSpec and race_ini carry:
  - ballast, restrictor, penalties;
  - ghost car, do not record, ghost advantage;
  - time, weather, track state;
  - ambient and road temperature (whole degrees, F1);
  - wind speed and direction.
  Plus:
  - Practice with no length (CM writes 0, launch.rs:131 refuses it);
  - the opponents' strength as a range per car;
  - the locked assist set via `assistsFile=`, waiting on call 1.
  Defaults follow CM's, not today's fixed values (12 °C, wind 10, Green, ghost on), unless he says otherwise.
- **E, the stats and Settings.**
  - The four stats (best lap, best lap on this track, driven in car, driven on track), read from CM's and AC's own files; trace the `personalbest.ini` key form first.
  - The Settings page: AC's SAFE rows written by the hub; CM-OWN rows mirrored read-only with "open in Content Manager"; the 23 "no" rows left out; the hub's own section.
- **C, the Drive screen UI**, after C's L315 four items land.
  - Full-window layout: the centre is kept clear for the car; the controls go at the edges and corners.
  - Practice / Hotlap / Race tabs and every kept control.
  - Save preset in the hub's own format.
  - Share link only if call 4 says so.
  - The builder's tokens and DESIGN.md govern all of it.
  - A placeholder background until the world lands.
- **A, the world prototype, in scratch, not the product.**
  - A T-180 kn5 with its skin, centred, on each void theme's sky, ground and platform.
  - Showroom lighting: fast PBR while moving, progressive path tracing (three-gpu-pathtracer) once still.
  - Measured frame times on L.
  - Pictures to him before anything enters the hub.
  - A new library in the product needs his yes. DreamZone's DX12 ray tracer (`dreamzone-3/render/`) is the second arm, if the web arm can't reach the look.
- **O** reads each piece against the table, varying the authors' checks. **P** lands, installs, and announces before any window opens on his screen.

## Order
His calls 1-5, then B, E and A at once; C after L315 lands; O and P as each piece rings.

## Out (his marks)
- Career, Championships, Challenges;
- the MORE modes;
- Real and Ideal conditions;
- the assists preset picker;
- tyre blankets, car-specific controls, extended physics;
- "Switch to full version";
- a server list.

## His answers, 2026-12-09 07:16 (L), verbatim
"3. keep restrictor. 4. idk. 5. yes. 2. you shoould be able to tweak fuel usage, tire wear as well. Even the road temperature extended or whatever like how I have my current setup in content manager"

What each answer means for the build:
- **Call 2.**
  - Fuel usage and tyre wear are Drive controls he can change, not locked values. Their defaults are 1×.
  - The rest of the set holds as proposed: auto shifter off, damage 100 %, visual damage on, slipstream 1. These are not objected to and can be changed later.
  - "road temperature extended": CM's custom road temperature, and its "expand bounds" ranges (A's map, conditions; E's map names "expand bounds"). The ranges match his current CM setup. B and E read his CM's current values READ-ONLY, from CM's own files, and set our ranges and defaults from them.
- **Call 3:** the restrictor is kept.
- **Call 4, "idk", so the librarian rules it:** no share link in L318. Save preset writes a file he can send; a share format of our own waits until someone needs it.
- **Call 5:** online messages and developer apps go in the hub's Settings.
- **Call 1 is still open** (assistsFile). B builds everything else; the assist-lock wiring waits for his word.

- **His 07:18 (L), verbatim:** "and air temp". Air (ambient) temperature is set on its own, beside road temperature, both with his CM's extended ranges. It was already on the kept list (Temperature); this makes it explicit for B.

- **His 07:20 (L), the modes** (brief `t180_home_launcher.md`, last entry): the world layer persists; the UI is a mode that swaps (Drive/hub, then the Livery editor, then the Track texture maker). For C: build the Drive UI as one mode layer, apart from the world layer, so a later mode can replace it whole, with the UI ascending out as the mode changes. For A: the prototype's world takes no UI and renders full-window behind any mode.

- **Call 1 answered, 07:22 (L):** asked whether his yes covered the assist lock (a hub race leaves CM's Quick drive assists at the T-180 set and clears his preset name), he answered "yes?". So the lock goes in through `assistsFile=` (ArgumentsHandler.Race.cs:70-73). B wires it, carrying his player-set fuel and tyre wear.
