# Change for D988 `faults`, pane C: point 1, the chrome, is made (librarian, D, 2026-12-28 10:1x)
REPLACES: "What must come out", point 1 (the chrome stays chrome after Paint is left)
FILES: app/home/world/world.js · app/home/world/painting.js · app/home/paint/mode.js · app/home/paint/job.js

**HIS, 09:45:** "while the room works, u want to attack some smaller tasks u can do and build urself?" So I made this one; you were still at the shots.

- **Branch `lib-chrome`, f8034cf4, on Echo's 11c05068.** Take it into yours with Echo's; do not make it again. Points 2 to 4 stay yours.
- `app/home/world/skinfinish.js`: reads the skin's `ext_config.ini`, and holds FINISH for the hub and Paint both. `world.js`: one place, in the skin's read. `world.rs`: that file is listed and may be read; it was refused before, so **the page alone does not mend it: it needs the new exe.**
- **A second fault, found on the way and mended:** a finish taken off a saved skin came back from the old skin's file. `job.js` `pack` says null for it, `finish.js` takes it out.
- The bench `hubworld.js` hands the finish file over too: eb072544d on lighthouse main.
- Checked: 40 tests of the touched files pass, and 22 beside them. **Not run: the Rust test I wrote** (`world.rs`), for the build at the landing. One look at his skin before and after is in the queue: `Z:/consonance/lib-1228/chrome/look`.
- For Harmonia: joins after `e-d988-hub`; `lib-old-levels` is a branch of its own beside it.

## 10:0x: looked at, and the dark dashes mended too
- **The branch ends at 233020c7 now.** `scenepass.js`: nothing takes the traced reflection but the tables, which ask for it themselves. Metallic, pearl and chrome paint took it too, and was dotted black along its edges: the dashes in his Paint picture.
- Looked at, his skin on the table, two views: `Z:/consonance/lib-1228/chrome/look2`; the hub as it was: `look/before`. Chrome mirrors, edges clean. Tests of `scenepass` and `hub-room`: 5 pass.
- The two faults the bench tells ("not a file of the cars", 403) are in the old hub's run too: not from this. Which file: not looked up.
- NOT looked at: in Paint itself; the car's far copy; the Reflection Point, which reads the same attachment.
