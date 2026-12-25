# The T-180 cars to v0.13 and CSP to 0.3.1 on D (librarian, 2026-12-24)

HIS, 22:33: "after all work in motion is done, we need to replace all t-180s with the update, so delete the old and install the new, and also update csp, got it?"
Starts when D812 is installed or left on its branch, and no game or Content Manager is open. This seat does it, no lap.

## Checked, 22:34 to 22:40
- Release v0.13.0, 2026-12-25T03:00Z, `Assetto.T-180.v0.13.0.zip`, 343,191,973 B, sha256 ff4f2b52662ca844d188dcc74aadfbb12446d96a7ba11926faf47ef3937deb51. Only its file list is read so far.
- Two commits after it (42ab1e5d2, 673e8a98a): version 0.13.1, and a fix in `script_opponent.lua` "for CSP v0.2.11". No 0.13.1 release yet. Take the newest release there is at the time.
- D has CSP 0.2.11 (build 3465). acstuff.club/patch: 0.3.1 latest, "untested"; 0.2.11 "recommended"; 0.3.0 "buggy".
- Cars on G: 16 release cars (`ma_t180_*` 7, `ohyeah2389_t180_*` 7, the Mach 4, the Uniron; the T-180s read 0.12.0), and 10 `_active` copies that the release does not have. New in it: `ma_proto_typer`, `ohyeah2389_s125`, the app `OneEightyDash`.
- **Not in the release, on his PC only:** 30 Type A skins, 8 Fumée, 3 Talon, 2 Mach 4, 2 Uniron, `infernal` (Krysha), `racer_x` (Augury); and in the `_active` copies, two Type A skins, one Hangul.
- Type A, Fumée, Mach 4, Krysha and Uniron have reworked models or UVs in 0.13: old skins may not fit them.
- CSP 0.3.0-preview581 was tried here on 09-03: five crashes, the crash text naming the FpvDrone app, then rolled back (`librarian/2026-09-10.desktop.md`). FpvDrone is still in `apps/lua`.

## Steps
1. No `acs.exe`, no Content Manager. Download both; the car zip's sha256 must equal the one above (or GitHub's own for a newer release).
2. MOVE every old T-180, `_active` ones and the two proto cars included, to `Z:/ac_backup_2026-12-24/cars/`, compare count and bytes, then they are gone from G. Copy `dwrite.dll`, `extension/` and Documents `cfg/extension` and `setups` there too.
3. Unpack the new cars and `OneEightyDash`; put CSP 0.3.1 in. His CSP settings and setups are not touched.
4. FpvDrone set aside for the first start.
5. Read back: versions, folder count, the CSP version. A start of the game puts a window on his screen: tell him first.
6. His old skins: only after he says; then one car at a time, looked at.

## After it
- Setups saved for 0.12 may not read right: setup items are now found by id, not by place in the list.
- The builder's checker holds the car's downforce at 200 N per m/s; the release says 150, and the cut of the drop with drift angle is gone. Speeds change too. Its own piece, from the new car's files, before any new limit is trusted.
- D only. L needs the same: a line in the next handoff.
