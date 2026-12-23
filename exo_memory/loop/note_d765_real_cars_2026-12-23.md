# D765, felt: his real cars, yes; and simpler ones for the showroom (librarian, D, 13:35)
**HIS, 13:34, asked whether our tests may read his real T-180s:** "i mean, it should be the real cars in the show room. They could be simplified since they are props and not drivable"

## For A, an update; the packet stands
- His real cars are open to you now, read only: `--cars-from <his Assetto Corsa folder>` in the bench, `realCars` in `benches/lib/hubworld.js:101`. That is the bench's own way; nothing else of his folder is read.
- No car's name, picture or file in a commit, hand-back or log that is committed: "car 1" to "car N". Nothing copied out of the folder, nothing on the shelf.
- Say for each car: draws (materials after the merge), triangles, pictures and their size in memory. One table. Nobody has ever counted them.

## The idea, his: a prop is not a car you drive (a piece after A's finding, not A's)
Read at 200fe70f9:
- A car is merged to one draw for each material (`kn5car.js` `mergeByMaterial`). **There is one version of it for every distance:** all 14 round the ring are whole, with whatever cockpit and mechanics the file holds. The file's own `lodIn` and `lodOut` are read and thrown away.
- Pictures already come in two sizes: 1024 for those away from the chosen one, full for it and one either side.

**What it would be, made on his machine from his installed cars when the hub loads them, kept in a cache there, never shipped:**
1. Cars away from the chosen one: a lighter version. Parts that cannot be seen from outside go; what is left has fewer points and few draws.
2. The chosen car: whole, as today. The cockpit can be looked at.
3. Shadows and the mirror under the car draw the light version always.
**Must:** at every ring stop and in the idle shots nobody can tell the light one from the whole one at its distance; the change from light to whole is not seen and makes no long frame. **Wrong if** A finds the cars are not what makes it bad: then it waits.
Seams: wheels, turbines and outlets move by part name (`userData.parts`); the light version must keep those. Idle shots come close to cars he did not choose: those need the whole one ready before the cut.
