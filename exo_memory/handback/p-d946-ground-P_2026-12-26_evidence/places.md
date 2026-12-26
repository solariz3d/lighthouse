# D946: the places by name

## Where a car's floor came from the far shape (written world, tools/world-ac.cjs at 5d33a0ad)
- dam is hit where a car can come to it: 701503 of 1016554 triangles, 148613 of them floor; its far version's floor lies elsewhere on 8430 m2, by 110.00 m at most at 1479.5,212.0,2382.5; A CAR WOULD FALL on 82 m2 it stood on before, 287.93 m at most at 1412.5,307.0,2467.5
- farms is hit where a car can come to it: 2033003 of 2235404 triangles, 289118 of them floor; its far version's floor lies elsewhere on 15586 m2, by 5.90 m at most at 1060.5,14.4,1755.5; A CAR WOULD FALL on 687 m2 it stood on before, 4.84 m at most at 1387.5,60.0,1757.5
- solartower is hit where a car can come to it: 165572 of 439364 triangles, 19087 of them floor; its far version's floor lies elsewhere on 81850 m2, by 16.48 m at most at -1361.5,18.6,-2713.5; A CAR WOULD FALL on 3 m2 it stood on before, 1.30 m at most at -670.5,1.0,-1398.5
- grandstand is hit where a car can come to it: 712584 of 760435 triangles, 307337 of them floor; its far version's floor lies elsewhere on 107398 m2, by 41.96 m at most at -666.5,3.1,3364.5
- cliffs is hit where a car can come to it: 279381 of 421984 triangles, 87829 of them floor; its far version's floor lies elsewhere on 54664 m2, by 45.04 m at most at 114.5,79.4,1770.5; A CAR WOULD FALL on 1 m2 it stood on before, 11.43 m at most at 37.5,53.2,1775.5
- solarfarm is hit where a car can come to it: 3167117 of 3563840 triangles, 518445 of them floor; its far version's floor lies elsewhere on 58104 m2, by 10.94 m at most at -3494.5,13.0,756.5
- nuclear is hit where a car can come to it: 941673 of 1444764 triangles, 179217 of them floor; its far version's floor lies elsewhere on 32582 m2, by 22.12 m at most at 3269.5,7.4,1579.5; A CAR WOULD FALL on 183 m2 it stood on before, 14.82 m at most at 3651.5,21.8,1559.5
- cave is hit where a car can come to it: 770339 of 768312 triangles, 181579 of them floor; its far version's floor lies elsewhere on 11617 m2, by 68.44 m at most at 1767.5,74.0,-2175.5; A CAR WOULD FALL on 1 m2 it stood on before, 1.20 m at most at 1751.5,6.2,-2039.5
- base is hit where a car can come to it: 285440 of 523405 triangles, 66670 of them floor; its far version's floor lies elsewhere on 25710 m2, by 65.59 m at most at 4378.5,53.7,-2454.5; A CAR WOULD FALL on 293 m2 it stood on before, 71.59 m at most at 4566.5,59.6,-2132.5
- town_streets is hit where a car can come to it: 104495 of 191956 triangles, 14430 of them floor; its far version's floor lies elsewhere on 6184 m2, by 21.65 m at most at 462.5,4.6,1344.5; A CAR WOULD FALL on 3 m2 it stood on before, 0.65 m at most at 157.5,0.7,1240.5
- circuit_pits is hit where a car can come to it: 139542 of 253196 triangles, 32188 of them floor; its far version's floor lies elsewhere on 26025 m2, by 12.08 m at most at -1845.5,17.1,-5913.5; A CAR WOULD FALL on 129 m2 it stood on before, 6.79 m at most at -1653.5,5.0,-5955.5
- well is hit where a car can come to it: 1812233 of 2085871 triangles, 1045122 of them floor; its far version's floor lies elsewhere on 1491 m2, by 4.69 m at most at -5659.5,-2.2,-4030.5
- motel is hit where a car can come to it: 122646 of 170094 triangles, 13364 of them floor; its far version's floor lies elsewhere on 1034 m2, by 10.50 m at most at -686.5,14.6,1285.5; A CAR WOULD FALL on 1 m2 it stood on before, 1.50 m at most at -634.5,5.2,1342.5

"WOULD FALL": squares of 1 m where the far floor carried a car and nothing does now but land more than 60 cm lower. Looked at, the largest patches of each: strips a square wide along the dam's parapets, the farms' terrace walls, the plant's fan-tower plinths and the pits' barriers, where the solid thing stands; at the base scraps of rock of 15 m2 or less behind faces over 45 degrees, and 56 m2 at its foot under ground. Not every patch was looked at.

## Buildings looked into (rays from every spot a car can come to, 21 places)
Mended: the canyon's workshop (hidden), six shade sails in the circuit's pits. Named and left: the cave, one crack about 37 m up at its own -36,-135. The other 19 needed nothing: mine, gaswest, gaseast, gastown, motel, visitors, drift_paddock, drift, drift_hall, garden, old_planes (its find is a plane's hull, no room), ears, cable_ferry, circuit_view, cinema, town_streets, breakers, base, grandstand.

## Scripts
driven.cjs (the slope in a written ground file), after.cjs (surfaces, shade), fall.cjs (where a car would fall), full.sh and rest.sh (the world written and read back), folder.js, shut.cjs; faults.js and faults2.js (39 breaks, all caught).
