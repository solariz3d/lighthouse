# E's carry (D990 gap handed on, 2026-12-29)
- **The game draws a piece to 16 x its written `to`** from the seat and every driving camera (31 x from the free camera, his spectating boost), at fov 50 to 120; under 50 it grows as 50 / fov. WORLD_DETAIL and the far plane change nothing. **The patch has a streamed piece loaded to 1.6 x `to` only.** Between the two is the hole.
- **Cure:** `ac.overrideLODMultiplier(m)` in the TRACK's own script: m 0.094 inside, 0.048 outside (x fov / 50 under 50). Seen whole at hub, nuclear, far-off.
- **Everything streams, far versions too:** `MESHES = ?`, `MAX_BSPHERE_RADIUS = 100000`, `INCLUDE_MESHES_WITHOUT_FAR_PLANE_CLIPPING = 1`. Card 10.24 > 5.35 at the hub.
- **So today's map hardly ever draws a far version.** Distances written until now were never what he saw.
- **The card on D:** game alone 1.59, pictures 1.32, a mesh 1.22 x its file size, settings and scripts 0.74.
- **A lens of 20 or less** makes the patch load a wider ring (hub 7.56).
- **The ruler:** plates 1 km off, each written to vanish at another factor, read off one picture (`_evidence/lay.cjs`, `readrule2.cjs`). A bare world with it opens in 5 s.
- **Bench stop `view`:** the game's own cameras and the seat's lens. The bench's `facing` is the way the car's TAIL points.
- **Trial worlds:** `G:/t180-land-trial/t180b_e2_all`, `t180b_e3_seat`.
