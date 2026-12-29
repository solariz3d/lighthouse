# Update for D988: why the chrome goes, and what lighter cars must leave to Paint (librarian, D, 2026-12-28 09:45)
For Charlie (`faults`, point 1) and Echo (`even`, point 3). No packet line is replaced.

**HIS, 09:38:** "but would that effect the paint mode since it is applying new skin? Also, fix the bug where i sent L, about the black and chrome"

## The chrome: read in the code at 04bf27fc, not run
- Paint shows a finish by setting the material (`world/painting.js` FINISH, `finish()`), and saves it for the game only, as `ext_config.ini` in the skin's folder (`src/paint/skin/finish.js` `iniFor`).
- **The hub never reads that file.** `wear` in `world/world.js` takes the skin's pictures, and the shine from the model's own numbers (`pbrFor`). No file under `app/home` reads `ext_config.ini`. So leaving Paint puts the chrome's pale colour on an unshiny part.
- His saved skin holds it rightly: one `Material_CarPaint_Chrome` list of 18 materials, one Metallic, one Pearl (`Z:/consonance/lib-1228/chrome/chrome/black_and_chrome/ext_config.ini`; his two pictures lie beside the folder). Nothing is lost on his disk.
- So it should also be wrong after a new start, on every car, and for every finish, not chrome alone. inferred.
- **My lean:** a reader beside `iniFor`, in `finish.js`, the one place that knows both ways; its kinds to the same numbers as Paint's FINISH, so Paint and hub cannot differ; put on in the skin's read, full and small, and carried to the far copy, the mirror and the idle shots. The reader and its test can be made now: Echo does not hold `src/paint`. The line in `world.js` comes after Echo's branch.
- A skin by another maker may have such a file too, with more in it than we write: what is not known is left as it is, never an error.
- Also there: small dark dashes along some edges in the Paint picture.

## Lighter cars must leave to Paint
- **The car in Paint wears its full pictures and its whole body.** Paint reads the files from the disk (`read: wholeFile`) and saves from those: a packed copy on the card must never reach a saved skin.
- Pictures packed by us: Paint's ground is the picture on the card (`painting.js`, `map`), so his paint is matched by eye on it: full there, or no difference to be seen.
- Shells: Paint finds the parts by `mesh.userData.mat`; joined or left out parts belong on the cars he is not at.
- **After a save every lighter copy of that skin is made anew,** or the old paint shows from afar.
- One look: paint, save, leave, step away until the light copy is worn, come back.
