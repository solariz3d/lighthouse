# L286 grip, the car's side (pane C, L): the AI car's grip is the same on any track. Its script turns AC's tyres off and pushes each wheel sideways by its own slip, with no surface term and no ceiling. His installed car is carried by AC's own tyres, and the surface's friction scales those

Seat: pane C (seat 0845a868, L). It answers the chair's order of 2026-12-03T12:42:19Z, "Ruled 06:4x: grip is read from three
sides", C's item (packet `loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md:1942-1944`, librarian 632097d).
- TIER: check it (a read).
- **No car code is in this file.** Everything is cited by file and line.
- **What was read:**
  - B's sources: the librarian's mirror `C:\consonance-scratch\b-l286-mirror\`, `src.pbru/` (the run-up car) and its
    `script_opponent.head.lua`, the car's own AI script that every B car carries;
  - the CSP SDK copy at `tools/lib.lua`;
  - his installed car as B unpacked it, `acd/installed_data/` (read only);
  - AC's `system/data/surfaces.ini` on L (read only).

## 0. The answer first

**The AI car (car 1, every car B has built, run 9's included): its grip is the same on any track.**
- **AC's tyres are switched off on all four wheels.**
  - checked: the head's update sets ForcelessTyres for `ac.Wheel.All` at `script_opponent.head.lua:321`. That is
    `src.pbru/script_opponent.lua:953` and `parts/40_update.lua:4`.
  - checked: the SDK describes that switch as "tyre is pretty much non-existent, but rim-ground collisions can still occur"
    (`tools/lib.lua:8435`, `:8440`).
  - So whatever AC's tyre model does with a surface's FRICTION does not reach this car.
- **The script makes the wheel forces itself**, in its `Wheel` class (head `:16-67`; assembled `:31-82`):
  - **Sideways ("grip"):** each wheel pushes against its own sideways slip velocity, at 300 N per m/s, times the car's vertical g
    held between 1 and 4 (head `:55`, assembled `:70`).
  - **Along the wheel:**
    - 5,000 N × gas;
    - the brake: 400 N per m/s of forward speed × brake (head `:56`, assembled `:71`).
  - **Where they act:** both are applied only when that wheel is within 0.45 m of any track surface (head `:60`, assembled
    `:75`).
  - **There is no surface term.** No friction or grip value of the surface under the wheel enters any of the three.
- **There is no ceiling either.** The sideways force rises in step with the slip, with no limit, so the car can hold any sideways
  g by sliding more.
  - inferred, my arithmetic from `:70` and `car.ini` TOTALMASS 850: at a vertical g of 1, holding 3 g sideways needs about 20.8 m/s
    of slip across the four wheels. At 800 km/h that is about 5.4° of slide.
  - The driver aims along the velocity, not the chassis (`src.pbru/parts/20_driver.lua:11`, PROFILE_DIR_BLEND 1), so a slide of that size
    is what it already drives with.
- **Nothing in the AI script reads the surface.**
  - checked: `grep -i "surface|grip|friction"` over `src.pbru/script_opponent.lua` and its parts finds only the grip line above
    (`:69-79`) and the comments "within `range` m of a surface" (`:458`, `:598`, `:749`).
- **So on L-S4 the 0.75 changes nothing for the AI car.** It holds what it would on friction 1, which is what he means by "the
  model cheats that track". On any track it holds what the profile asks, if it slides enough.

**His installed car: AC's own tyres carry it, and the surface's friction scales them.**
- **The script neither turns the tyres off nor pushes the wheels sideways.**
  - checked: `grep -i "ForcelessTyres|addHubForce|addForce|surface|grip|friction|overrideSpecificValue"` over
    `acd/installed_data/*.lua` finds none of the first two.
  - It finds three forces, none of them on a wheel:
    - the jet's thrust (`script_turbojet.lua:102`, `:119`);
    - the jump jacks' own contact friction, only while a jack acts (`script_jumpjack.lua:127-146`);
    - the suction, a straight push down on the body (`script.lua:377-386`).
- **The tyres:** `tyres.ini` VERSION 10, with the sideways friction from `tire_lat_curve.lut` (`tyres.ini:43`), a coefficient
  that falls with load per tyre (`tire_lat_curve.lut`, 88 lines):
  - 2.000 at 1,000 N;
  - 1.520 at 10,000 N;
  - 1.379 at 15,000 N.
  - checked: both files are byte-equal in B's car, sha256 `103ed20551317d97` and `000432e5615624df`, but the AI never uses them.
- **The surface:** AC's default road is FRICTION 1 (`system/data/surfaces.ini:1-3`, `[SURFACE_0]` KEY=ROAD). L-S4's road is 0.75
  (the librarian's lookup, packet `:1923-1924`).
  - inferred, not shown by any file read: AC multiplies a tyre's friction by the FRICTION of the surface under it. That is the
    key's purpose in AC; its tyre code is not in these files.
- **Load raises his grip with speed.** The suction pushes down by <masked> N per m/s of speed when the sensor reads 0.5 m or less, and
  fades to none at 0.9 m (`script.lua:377-384`).
  - inferred: at 800 km/h that is about 44,400 N, about 5.3 times the car's weight.
  - That load goes into AC's tyres, at the curve's lower coefficient for high load, times the surface's friction.
  - So his grip rises with speed and is cut to three quarters on L-S4.

**The AI car's scaling by load is partly like his, by another route.**
- inferred: B's car's suction runs for car 1 too (`carout-r0/.../data/script.lua:427-456` sits after the player-only branch,
  which closes at `:212`).
- inferred: its downforce pushes the car onto its hover spring, which shows as vertical g. Through `:70`'s 1-to-4 factor, that
  raises the AI's grip with speed.
- The surface is the part with no counterpart.

## 1. Where a surface could enter, for the plan's P9 (a pointer, not a design)

- **CSP gives a car script the surface under each wheel:** `ac.StateWheel` carries `surfaceGrip`, "Grip of the surface below the
  wheel" (`tools/lib.lua:3773` class, `:3824` field). The same class carries the `surfaces.ini` section index (`:3823`).
  - inferred: that is the surface's FRICTION, read per wheel.
- **Two inputs a grip limit for the AI could take:** that value, and his tyres' own coefficient by load (`tire_lat_curve.lut`).
  Neither is read by the AI script today.
- Whether to cap the AI's sideways force, or have the profile ask less (A's and P's reads), is the chair's to rule.

## 2. Registered, for the record to test later

- "If car 1's sideways g at the same speed and the same line curvature differs between L-S4 (0.75) and a friction-1 track by more
  than the scatter between two crossings of one track, something in the AI car reads the surface that this read did not find."

## 3. Corrections

- My first draft cited PROFILE_DIR_BLEND at `parts/20_driver.lua:10`, its line in my own copy; in the run-up sources it is `:11`. Fixed before the ring.
- One thing I did not settle: the SDK gives `gForces` no description (`tools/lib.lua:9085`, class `ac.StateCphysCar` at
  `:9078`). "Vertical g" for its y is inferred from the name and from its use at `:70`.

BASE: none in a repository (a read; the room changed only by this hand-back)
