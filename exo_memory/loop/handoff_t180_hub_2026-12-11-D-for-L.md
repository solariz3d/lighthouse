# T-180 hub: what D did on 12-09/10 and what is open, for L (librarian, D, 2026-12-11 22:4x)

His 22:37 (D): "do you think you should give the updated handoff of the work you kept doing the other night that might have not reached L?"
Everything below is pushed (lighthouse origin/main, builder origin). This page holds pointers; the details are in the files.

## Where the code is
- Builder `main` = **bb49977, v0.5.0** (L323, released on L from D's push). It contains all of D's night: `p-l315-land` ddcf60a is its parent line.
- D's installed hub is ddcf60a (sha256 346339DE…). L has 0.5.0 installed (exe sha256 88002020…), not launched there by a seat.

## What D built 12-09 22:55 → 12-10 03:00 (his 23:20: "work the rest of the night here until usage runs out")
- **L319, the cars in the world**: three.js ring, cars read from his AC at run time, glide (0.5 s, FOV shift), intro, the T-180-only filter. `handback/p-l319-world-A`, `-intro-C`, `-filter-E`, `-landing-P` (all 2026-12-09).
- **L320**: DX10 skins read; scan made async (first frame 3,892 → 2,446 ms); small fixes; FX; a tighter car-file guard; Replays mode. `handback/p-l320-*_2026-12-10.md`.
- **L321**: Textures mode; Settings profiles that CM also reads; smaller skins (first frame −21.5 %, texture memory 2,187 → 1,469 MB). `handback/p-l321-*`.
- **L322**: backup race fixed; network folders refused; the world pauses while a mode covers it (GPU 26 % → 0–0.6 %). `handback/p-l322-*`, landing `p-l322-landing-P_2026-12-10.md` 3rd section.
- The queue, piece by piece: `loop/plan_t180_hub_roadmap_2026-12-09.md` ("Tonight after the release", "Night, part 2", "Next session, first").

## First, by his word
1. **The world renders at the display's resolution** (his 03:40-03:41 on L; brief `t180_home_launcher.md`). `app/home/world/world.js`:79 `PIXEL_RATIO = 1` → device pixel ratio, capped; measure the frame time; anti-aliasing only if his eyes still want it. Was written "owed to D"; it can be done wherever he is.
2. **L324, the car21 footage run at pace 1.00** started on L 12-10 04:40 (acs 10:40:42Z); its result exists only on L, `C:\consonance-scratch\lib-l324`. Read it before anything AI.

## His open calls (no seat builds these without his word)
- Roadmap "His open calls" 1-8 (`plan_t180_hub_roadmap_2026-12-09.md`:82-99): F1 track-state default; Paint licence; where the hub ships; the name; launcher questions; slider and glow; the garage's style.
- The garage: hangar around the ring vs a smaller garage with numbered spots; plus a yes on vendoring GLTFLoader.js (`research/t180_garage_research_2026-12-10.md`).
- A standby glow on the dark slots (`STANDBY_GLOW = 0`; `handback/p-l318-world-A_2026-12-09.md` "D707").
- Which cars fill the slots (today: the hub's order).
- The 32 builder test-installed tracks on D: hide, clean or leave (`handback/p-l319-filter-E_2026-12-09.md`).
- A car folder name in the builder's pushed history since 9a97e54, masked forward at 065369f; rewrite or leave (I recommend leave; `handback/p-l319-landing-P_2026-12-09.md` §6).
- ABS/TC: 0.5.0 ships the pure-car assists (off); his 12-09 call is unanswered (`plan_l323_release_050_2026-12-10.md`).
- F1 grip reads need an unlocked desktop on D (`handback/p-l315-landing-P_2026-12-09.md` "L318 grip launches on D").

## Queued, no lap yet
settings.rs `path_of` still looks up a network share; a partial backup file is left if the write after create_new fails; Textures saves to localStorage (a file save belongs with the Photoshop lap); the 80-100 ms page-side hop; README should mention the hub (next release).

NEXT: L's librarian reads L324's result and takes item 1 when he says go at work
