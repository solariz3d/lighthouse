# Piece for D988, new: the monument's cars hug the loop; the far things that come apart (librarian, D, 2026-12-28 09:4x)
Goes into round one's hub build. For the chair to place: nobody holds these files (looked at 09:35: A has `ring/kept.js`, `hub/**`, `outside/desert.js`; E `themes/og.js`, `world.js`; C the idle files). My lean: whoever is free first; the cars were Alpha's.

**HIS, 09:29:** "also wtf i want the monument to hug the t-180s in the loop exactly like the concept of the monument loop, reference the artifact for it, i dont want to see like a line holding it to the loop. Also from far away, those models of the car in the loop become skeleton like its not loaded in."
**HIS, 09:30,** a picture he named "aquaduct room doesnt load and can see lower quality past certain point" (I read "room" as roof; the ring is round the roof frames): `Z:/consonance/lib-1228/aqueduct_his.png`

## 1. The cars hug the loop
**The target:** `Z:/consonance/lib-1228/monument_concept_1.jpg`, `_2.jpg` (his page, https://claude.ai/artifact/XE83K3vg9zioi4VSgsffeN). Tyres on the wall, the body close along it, no post, no block. His cars are in them: they stay out of the repository.
- Read: the "line" is a black stone block under each tyre, made in `roadside/ring/cars.js` `placeCar` (BLOCK). It is needed because the car sits only as far out as its furthest point allows (`REACH` = the road less 0.2 m): on an 18 m circle a car some 10 m long touches with nose and tail first, and its wheels hang in the air.
- The concept set the car so its wheels meet the wall and let nose and tail go into it (`drive7.py`:483-484).
- **My lean:** wheels to the road (`carRoom` in `loop.js` has the sum: R less the drop over the wheelbase), then what would go through the wall is laid along it: a point further out than the water's face is brought back to it, so the underside follows the curve. No blocks. The water parts round the tyres or runs under them; look which reads better.
- `carFaults` asks for four blocks: that rule goes, its test with it; the new one: every tyre touches, nothing stands through the outer face.
- The game's own monument (`src/export/look/hallcars.js`) stands its cars by the same place: the same change there, in the map's next write.

## 2. From far they turn to skeletons
Read: past 350 m (`loop.js` FAR) each car is its `far` cut, 450 triangles at most (`cars.js` MOST). At that count the thin cut leaves holes. inferred, not seen by me.
Wanted: from any distance a whole, closed car with its colours. Take the triangles it needs: three cars, a few thousand each, are nothing beside the scene. Look at the swap itself, just before and just after, at his 2560x1440.

## 3. The aqueduct's roof
In his picture: the near water is bare, then come posts and bars with no panels, then a smooth pale strip.
- Read, `areas/aqueduct/index.js` `roof()`: nine dark panels a span ('glass'), on a frame ('painted'), and only where `solar` says so. The far shape is one flat sheet. The change is at 520 m (`farAt`), a span of the channel at a time.
- **Not found: why the near panels do not show** while their edges do. To look at first: the 'glass' surface near by (its winding, its wear, whether its shader is ever made).
- Wanted: the panels there, near and far; the far roof with the same gaps, colour and frame, so the change is not seen.
- **Then the same look at every other far shape he can see from the hub:** Alpha's piece leaves ONLY far shapes there, so a poor one will now always be in the picture.

TIER: check it — seen at once: yes; cheap to undo: yes. One look each, his own place in the picture beside the new one.
**Wrong if** he sees anything holding a car, daylight under a tyre, a car with holes at any distance, or the place where the aqueduct changes.
