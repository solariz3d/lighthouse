# Map: the Sports-125's own spot, wind in the leaves, the light poles' shadows (librarian, D, 2026-12-26 13:5x)

Three pieces, apart from one another. The split is the chair's.

READ FIRST: his words below; `loop/idea_proto_hub_2026-12-25.md`; `loop/change_lamp_shadows_2026-12-25.md`; `research/csp_far_scenery_and_trees_2026-12-23.md`; photographs of the real thing before any stroke.

## 1. The light poles' shadows. First of the three: he has said it before
**HIS, 13:51:** "also the shadows from the light poles we tried to fix multople times yesterday are still bugged out bad". His picture of 12-25 13:20: `~/Pictures/Screenshots/shadow bug on these lights.png`.
- checked: they are no real shadows. `roadside/castshade.js` lays flat strips on the ground, three points each, a pole in four strips, the arm in two, the head in one. The ground they ask is the land and the tar only (`land.at`, `on()`): never a rock heap, a wall, a bridge, a kerb, a thing. Between two points a strip is straight, whatever the ground does.
- checked: patched four times since it was made: acc2f82b (onto the water), b023b31c (back off it, onto the bed), 34fe331b (cut where it hangs), 070fc4ca (takes that cut out again, mends the slope's sign). Two undid the one before. **So no fifth patch to the strips: put them away, and let the poles, rails and signs throw a true shadow that falls on whatever stands there.**
- My lean, not proven: a depth picture from the sun round the eye, as `kit/shadow.js` makes for a place, read by the land, the tar, the rock, the walls and the water. The other way is a shadow worked out for each seen point from the picture's own depth. The builder picks; cost at rest and held (`held.js`) is part of the pick.
- See it: `world/map-stills --places shot69 --at 0.2 --lights "his=2026-12-25T13:18" --areas farms,dam` is his own view. Look at a road on a slope, one by rock, one on a bridge too, and at a low sun.
- **Wrong if** a pole's shadow bends where the ground does not, breaks, floats, stops short or crosses another that it should not; or he says it a fourth time.
- TIER: check it. seen at once: yes; cheap to undo: yes

## 2. The Sports-125, the novice car, on a spot of its own
**HIS, 13:54:** "the new S-125 on its own area, i forgot completely about that new car, its like, the novice t-180 for beginners, it could have its own spot dedicated to it being the new novice tier car somewhere in or around the hub."
- checked: installed, `ohyeah2389_s125`, 5 MB, three skins, 920 bhp, 775 kg, tagged WRL, awd, 4ws; its own words: "entry-level cars similar to the T-180 in concept, but standardized, cost-reduced, and most importantly, easier to drive".
- checked: the hub does not find it. `src-tauri/src/home.rs` `read_car` takes a T-180 by id, tag, name or pin, or a proto by `is_proto`. Its id and tags say neither. It needs a kind of its own, as `proto` is one; not folded into the T-180s, or it joins the ring and the counts.
- One plate, its name, and a word that it is the one to begin with. Seen from the ring, so a beginner finds it; not on the ring. A drawing in the hub itself first, before it is finished; he sees that one.
- In Change car: a section **Novice** under T-180s and Protos (Echo makes the sections, `change_d925_protos_in_change_car_2026-12-26.md`).
- The proto place's makers serve again: `protocars.js`, `areas/protos/`.
- **Wrong if** it is not found from the hub in a glance, or cannot be picked and driven from Change car, or the T-180 count changes.
- TIER: check it; the scan's rule gets its test, for a wrong list is not seen by looking on another's PC.

## 3. Wind in the shrubs and trees
**HIS, 13:50:** "simulated wind in the shubry and trees"
- After D929 and in the same hands: the same materials. The sharp tree first.
- Trunks nearly still, branches slow, leaves quick and small, each plant at its own beat; gusts that cross the land, one wind for all, and the same one the sound has (`sound/wind.js`). Palms by their fronds.
- checked: the farms' crops bend already (`areas/farms/near.js`, `sway`).
- checked: the catch is `held.js`: what reads the clock is painted in every frame, not held. All leaves live at once is a real cost at rest. Near plants move, far ones stand; the figure is read at rest before it lands.
- The leaves' shadows on the floor: not looked at. If they stand still while the leaves move, near ones will tell.
- **Wrong if** it is seen as one wave through all, or a trunk slides on its foot, or the hub at rest goes over 2.77 ms by it.
- TIER: check it. seen at once: yes; cheap to undo: yes

## 4. The updated cars: his guess, weighed
**HIS, 13:49:** "i feel like the new models of the cars for the new update might be what is running resources more than they should, good hypothesis to check"; 13:50: "to my eye, they look a lot more crisp and better quality".
- checked, with the hub's own reader, the set of before (Z:) beside the installed one, 15 cars in both: triangles 1.51 M to 1.93 M, draws 219 to 277, files 532 to 755 MB. Eight of the 14 T-180s of his ring were read as pairs with no or little change; the heavy ones are Krysha, Mach 6, Fumee, Type A.
- checked: **the protos are the heavy part:** 95 MB of files before, 460 now with the Type R. The Mach 4's pictures 22 to 155 MB on the card, the Uniron's 68 to 96.
- inferred: more to read and send while the hub opens, so part of the long loading; not shown to be the cause of the drops, which has its own cause in the code (D926).
- One run settles it: `world/frame-times --cars-from` with the old set beside the new, in Harmonia's timing. The pictures need not go up at full size for a car nobody is near.
SOURCES: this turn's reads of castshade.js, kit/shadow.js, held.js, home.rs, ui_car.json of the Sports-125
