# A ruler for pictures: measure two pictures instead of looking (librarian, L, 2027-01-01 02:4x). For everything we draw; the bench is made
**BUILT, 02:5x, at his word** ("lets implement it into our room for later use"): the bench `pictures/measure-pictures`, five ways (areas, outline, lines, changed, camera), eight checks on pictures with known answers pass; OpenCV is on L. Tried on real pictures: d521 and d611 only. **Not yet tried on a real hub and Assetto pair, nor on a real photograph:** none is on L. First use: the next time the Assetto world is opened for work.
HIS, 02:34: "https://x.com/Aly12138/status/2138296553404309850 i know ur busy but can you read this and then think how it could help a bunch of work we do other than ai line"
**The post** (Chinese, by Aly, 30 December; opened): give the one who models a ruler. OpenCV scripts lay a render over the reference from the same camera: outline against outline and how far they overlap, a heat map of the difference, the worst spots cut out and enlarged, four sides on one sheet. Change the model and never the camera; keep two or three views unseen until the end; only one or two joined sheets are looked at. Its "the effect is so good they keep it secret" is hearsay, no figure given.
**What we have** (opened): `benches/world/map-stills/same.js` compares two checkouts of the hub pixel for pixel, same camera and clock, and names the worst spot; `pictures/side-by-side` lays pictures together; `world/clean-joints` finds parts that run through each other, from the shapes themselves, which beats a heat map for that.
**What we do not have:** outline against a photograph; hub against Assetto by number.
**Tried** (`ruler.py` in scratch, numpy and Pillow): d521's before and after at 2560 x 1440: 9.0 % of the picture changed, boxed, 0.8 s; d611's banding pair: 0.1 %, two spots, 0.4 s.
**What the trial showed:** in the d521 pair the view itself had shifted a little, so the whole grid and both road edges lit up beside the one real change (the amber warning gone). Without the same camera to the pixel the map is mostly noise.
**Where it would serve, best first:**
1. Hub beside Assetto, same place, camera and hour: colour and brightness by area. "Our ground close by is paler than the hub's" (`handback/p-d976-world-A_2026-12-27.md`:12) and "Our rock is paler than the hub's at noon, as before" (`p-d979-walls-light-O_2026-12-27.md`:8) were both told by eye.
2. A model beside its photograph: outline only. The camera must first be matched to the photograph; that is the hard part and where OpenCV earns its place.
3. His drawing laid over what is built.
4. The app's pages and the track builder, before and after: what changed that nobody meant to.
**Limits:** two game frames never match exactly (sky, dust, grain), so area means, not pixels; a high score is not a good look, his eyes stay the judge; an old wreck should not match one photograph.
**OpenCV:** not on L. `opencv-python-headless` 5.1.0.95, Apache 2.0, 48 MB. Needed for 2 only.
**Wrong if** the first hub and Assetto pair gives numbers that do not point at the ground and the rock we already know are paler.
