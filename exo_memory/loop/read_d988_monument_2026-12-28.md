# A's own read, D988 monument and aqueduct (before the leads)

Opened: both concept pictures, his aqueduct picture (and its ringed part five times enlarged), `ring/cars.js`, `cars_cut.js`, `loop.js`, `meet.js`, `areas/aqueduct/index.js`, `mesh.js`, `cast.js`, `kit/index.js`, `kit/place.js`, `kit/surface.js`, `areas/byhub.js`.

## The cars
- **What holds them:** `cars.js` `placeCar` stands each car straight, as far out as its furthest point lets it (the nose or the tail), so the tyres are off the wall by up to a metre or more, and puts a black block under each tyre. It also leans each car 0.21 rad toward the drive (`loop.js` `LEAN`), which alone lifts two of the four tyres.
- **Why a straight car cannot do it:** 18 m to the wall; at 2.3 times life size the axles are some 7 m apart and the car 12 m long. With the tyres on the wall the ends would go through it.
- **What I would do:** bend the car to the loop: a point z along the car goes to the angle z / R, a point y up goes to R - y from the middle. Then every tyre touches and the floor keeps its own height all along. No lean, no blocks. What could break: the top of the body is pressed together by y / R (about a tenth), the test that names a car set on the road, `carFaults`, the shade under the car.
- **The skeleton from afar:** the far car is the near one with its points gathered into blocks until 450 triangles are left (`blocked`). Thin faces fall together and holes open. I would let the near shape stand at every distance (three times 11,000 triangles), so there is nothing to change over.

## The aqueduct
- Three states along it in his picture: no roof near him, frames with no panels, a closed sheet from 520 m on.
- Enlarged, the sand shows through between the rims: the near slats' upper faces are not drawn, only their 7 cm rims, the posts and the rails.
- By the code both near and far faces look up, and `pale` does not touch `glass`. Not found yet: why the near ones do not show. To be asked of the running scene, not of the text.
- The far sheet is closed and pale; near has gaps of 14 %. Even with the panels back the change would show: the far one needs the same slats, or the same share of light.
- No roof within 260 m of the hub or past 1,460 m: that is by intent (`areas/dam/index.js`:206).
