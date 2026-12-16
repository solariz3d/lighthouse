# Brief: F7 free camera (noclip) in the hub (librarian, D, 2026-12-15 23:0x)

HIS, 23:01 D, word for word: "i think it looks good for a basic foundation, but tbh its hard to see from inside the showroom, i wonder if we could make a dev tool, f7 does like camera noclip"

TIER: check it — seen at once: yes; cheap to undo: yes (camera behaviour and key handling; no stored data, no export).

## What it is
F7 in the hub toggles a free-flying camera that passes through walls, so he can fly out of the showroom and look at the desert. F7 again returns the camera exactly to where the hub had it. Not in menus or docs; it is his dev tool. Available in the installed build (no flag to set).

## Where it starts (t180 main 4c023bd, checked 23:0x)
- No key binds F7 anywhere in `app/` (grep; the "F7" hits are review-finding labels in `home/drive/session.js`).
- The builder already has a free camera: `app/camera/cameras.js:11,18-20` (`free` mode: `rig.free.move(fwd,right,up)`, `rig.free.look(dYaw,dPitch)`, wheel dolly). Reuse its maths; do not fork a second one.
- The preview's pointer-lock look and held-key handling, including the lost-key-up guard: `app/preview/preview.js:102,291-315,366-401`. Follow that pattern for WASD and mouse look.
- The hub camera: `app/home/world/world.js:219` (made from the theme's `lens`, far 12000 since D724). Each frame its pose is set by the orbit and the idle cameras (`world.js:370-392`, `idlecam.js`). The free pose must win over both while on, and hand back without a jump when off.
- The hub's arrow keys glide cars (`world.js:463-471`). While flying, the movement keys must not change cars or reach the hub's other keys.

## Controls (the default, his to change)
WASD to move, Space or E up, Ctrl or Q down, Shift to go faster, mouse to look (pointer lock while flying), wheel for speed. Esc or F7 exits.

## Must not break
- The orbit, the idle cameras and the car glides, with F7 off (their existing tests).
- The car-change stutter bar: F7 off changes nothing per frame.
- F7 in WebView2 may be a browser accelerator (Chromium's caret browsing). Check it does nothing else when pressed, and preventDefault it if needed.

## Tests (check it: only what can't be seen by looking)
- F7 off returns the exact pose the hub had (position and direction), with the orbit at rest and mid-orbit.
- While flying, the arrow keys and WASD do not change the chosen car.
- A lost key-up does not leave the camera drifting (the preview's guard).
Run the touched files' tests. No full suite at hand-back; the landing pane runs it.

## Out of scope
A HUD, saved positions, flying in the builder's preview (it has its own free camera), any change to the desert.
