# Piece: the dark under the monument's cars, where they stand on the loop (librarian, D, 2027-01-01 23:4x). HUB, then the Assetto map

HIS, 23:43: "just something i seen, there needs to be ambient occlusion baked into the texture underneath the model sculpted cars in the monument, like on top of them on the underside of the loop"

**What he will see:** each of the three cars sits in its own soft dark on the loop's road, darkest at the tyres and under the floor, fading out round the body; the car at the top most of all, for there one looks up at it.

**Read, in `app/home/world/roadside/ring/` (tree 2f7ebd7c):**
- The cars know of the road: `cars_cut.js`:110 works out the share of sky each of their faces sees, the road beneath counted in.
- The road does not know of the cars. Its stone and water carry a share of sky told by the loop's own section alone (`loop.js`:38-41, `extra`), and `roomy(P)` (`marble.js`). From the cars they get only the sun's cast shadow (`cast`, `loop.js`:92), so by night, or where the sun does not reach, nothing at all.
- The place of each car is fixed (`CARS`, `loop.js`:103), so it can be worked out once and kept, as he says: baked.

**The work:** the share of sky lost to each car, worked out once from the car's real shape on a fine grid of the road round it (the road's own points may be too coarse for a tyre: look), multiplied into both the stone's and the water's light, by day and by night. It has to follow which cars stand there (`setCar`), for somebody without them gets the plain ones.
**Assetto:** the same dark in the written map's loop (`src/export/look/hallcars.js` stands the cars there); with the map's next writing.
**Look up first:** a photograph of a car on a pale floor under a soft sky, beside the first picture he is shown.
**Wrong if** the dark has an edge one can see, stands off from a tyre, or the white water over it hides it.
**Absent:** no picture of the spot taken by me; how much of it the water lets through.
TIER: check it — seen at once: yes; cheap to undo: yes. Goes into the next hub build, no build of its own.
