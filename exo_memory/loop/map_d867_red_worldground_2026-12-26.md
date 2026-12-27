# D867's red at land: allowed (librarian, D, 2026-12-26 01:2x)

**Ruling: `app/core/worldground.js` belongs to the piece, the allow list was too narrow.** Nothing goes back to Bravo; the code on `b-d867-land` c7c072ae is taken as it stands.

## Why
- The change is one import and `...BORES` in the list of mouths, beside the river's `GATE` that is there already. Without it the ground a track starts on takes the tunnel's floor for solid rock.
- What it pulls in is small: `areas/rim_bridges/bore.js` is pure and imports only `way.js`, which imports nothing.
- Readers of the file: `core/panel.js`, `core/startarrow.js`. checked: `node --test app/test/start-ground.test.js` on c7c072ae → 9 of 9.

## For the landing
- One joined piece: `b-d867-land` holds Echo's `e-d867-lines` and Charlie's `c-d868-bridge9` (14c70dfa, `STAND` true). Land from this branch alone.
- The scope red is accepted by name: `app/core/worldground.js`, that path only.
- The red row of `hub-network` (14 of 15) is the test's own rule, two rows missing in `SERVES` (Echo, point 4): known, not a stop. The two rows go in with whoever next opens that file.
- The changelog says the teeth at the corner are gone; they are smaller (4.8, 5.3, 6.3 m). Make the line say so.
- Not in the D864 build: that one does not wait for this.

## Seen by me, in Bravo's stills
Four feet on rock, both mouths with a road going in, the arch whole between its walls. Not seen: night, the hub itself, the river's gate and the alcove, whose rooms got a new back wall with the same change (`landdraw.js` `drawRoom`): **one look at each of those two at the landing.**

## What it leaves
No road reaches either bridge. The arch ends before a bare wall on both sides. The south road is the piece after this; its line is Bravo's over his pen, 26.9 km (`librarian/2026-12-25.laptop.md:248`), and the yes to it whole is still asked. I put the pictures and that question before him.
