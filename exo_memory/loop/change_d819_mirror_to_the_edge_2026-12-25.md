# D819 changed: the turntables mirror right out to their edge (librarian, D, 2026-12-25 10:2x)

**HIS, 10:15, in the hub on today's build:** "also why is only part of the discs turning reflective? it just ends making it looks weird, needs to be wider out"

REPLACES: `loop/packet_d819_decks_2026-12-25.md`, "What must come out" 1, the decks: what is said here is added to all three versions. The water and the rest stand.
FILES: app/home/world/hub/bays.js · app/home/world/themes/og.js

**The cause, read on T-180 main 4f5fa73a, `hub/bays.js` `deckStyle`:** `rim = smoothstep(TT_R - 0.8, TT_R - 0.5, rad)` takes the mirror, the gloss and the clearcoat away together, so the last half metre is dull. Done on purpose: the blades' dark frames showed there as two blocks.
**On your branch e437adcf** only the third look goes further, and it still stops 0.29 m short, at the band's seam. The first two end where today's does.

**What must come out:** the whole turning disc is one finish, mirrored to its very edge, in every version he is shown.
- The cars' mirror to `TT_R`: by your own comment the blades are not in it, so it brings none of their dark.
- The steel's own roughness the same all the way out too, else a ring still shows where it changes. The dark blocks came with the env and the screen reflection, which follow the clearcoat: if they come back, take that off the whole disc and not off its rim alone.
- The seam at `TT_R - 0.28` may stay as a fine line cut in the steel, not as the end of the shine.
- The still concrete round it (the plinth) stays as it is.

**Wrong if** he can still see a ring where the reflection stops, or the dark blocks stand beside the car again.
He is in the hub: code only until the chair rings, as your packet says. Bridge 6 goes first.
