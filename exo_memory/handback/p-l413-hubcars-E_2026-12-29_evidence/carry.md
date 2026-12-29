# E's carry (L413 hubcars handed on, 2026-12-29)
- **Hub branch `e-l413-paint` eb2c6bf8:** `app/home/world/skinpieces.js` puts a skin's single-part colours on the hub's cars. A car is cut only as its skin asks: 16 draws plain, 20 with four parts.
- **eb2c6bf8 never lands without Alpha's 87c6cf63.** Taking the points off a lent shape and disposing of it still frees them: three frees what it drew and no longer finds (`three.webgpu.js`:7186). Tell the mesh and dispose of the index, never the shape. `rock.js`:73 has the old form still, harmless with the mend.
- **app-page logs the page's errors only,** no warnings: 0 lines is no proof that the card had no fault.
- **The rule that holds it:** another set of pieces stands ANOTHER group, never the same one cut again; `rock.js`, `farcars.js`, `turbine.js` and the Reflection Point keep the meshes of the group they know. `sl.set.materials` is always the plain ground; `sl.stood` is the hub's own last car, freed only when another of its own is stood.
- **Not seen by me:** a skin from Paint's own worker, one with a small picture, the other bay in a picture, the engine running, the Reflection Point. First stop of the next look: the skin changed WHILE the engine runs.
- **The chrome of 28 December** was an old hub without the finish reader (f8034cf4), not a fault of main. Ask first which build he saw it in: `git merge-base --is-ancestor <mend> <his build>`.
- **On the list:** the opening film shows no finish and no single-part colours (`intro/keep.js`).
- **Hidden hub on L:** `C:/consonance-scratch/e-l413-out/hub.sh`; it ends itself when the game opens. A check-it piece has two runs: plan every look into them before the first.
