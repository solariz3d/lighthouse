# Apron infographic, pane O (machine L, Opus 5.5): built, all five panels

## Answer first

- **The PNG:** `handback/p-apron-infographic-O_2026-12-02_evidence/apron_infographic.png`, **UNTRACKED**.
  - 1600 × 2000, 339,496 B (checked: the PNG header). The page itself is 1,856 px tall, so nothing is cut.
  - Five panels, top to bottom: the title; what it is for; how it is shaped; from a real lap; what you can tweak.
  - The two moment pictures beside it (`moment_H3_460.png`, `moment_L2_632.png`) are also untracked.
- **Public-safe (checked: the page's text, `o_infographic.js` and `lap.json`, scanned for his track name, other track names, lap ids, room
  paths, room and seat words, "the user", "his"):** none in the picture. The only hits are in the script's own comments and console
  lines. The product is named "T-180 Track Builder", and the track is "a banked test track".
- **For the librarian to look at before he does.** One call to make: the moment pictures use the builder's Skyline look (light sky) so
  they read on the dark sheet. The same views in his default look are dark on dark.

## Where each panel's numbers come from

1. **Title and "What it is for":** the packet's words, in product voice. No numbers.
2. **"How it is shaped":** the builder's own export geometry, cut at s 1000 of a copy of the track (27,746 B, sha256 b3864661…) on 1293bee,
   the fix (`o_section.js` → `section_1000.json`).
   - **The drawn points measure:** bank 27.16°, the high apron 0° to level, the low apron 54.30° below level, each plank 2.248 m.
   - **C's values on the fix at s 1000** (`handback/p-l279-control-C_2026-12-02.md`, its `s_tip.json`): 27.16, 0, 54.32 and 2.248.
   - **"42.7°" on both sides is C's measured break, 42.66°** (C6: 42.6599 low, 42.6600 high).
     - The drawn lines measure 42.67° and 42.64° from the mesh's last road segment. That difference cannot be seen.
     - The labels carry C's value so the two sides read the same, as they are.
   - "31 m across" is the road's width; "3 m deep" is the track's underside setting.
3. **"From a real lap":** pane C's replay read (`handback/p-l279-replay-C_2026-12-02.md` §10, `wheelpos.json`).
   - **H3, frame 460** (13.80 s): high side, bank 9.79°, 404.3 km/h, FL and RL over the apron, FL 0.356 m above it.
     - Caption: "10° of bank, 404 km/h … 0.36 m".
     - "as on the road": C's road-side wheels in that crossing ride 0.37–0.39 m.
   - **L2, frame 632** (18.96 s): low side, bank 33.73°, 673 km/h, FR and RR over the apron, FR 0.263 m above it.
     - Caption: "34° of bank, 673 km/h … 0.26 m".
     - "falls about 64° below level": the rule C read from the triangles, bank + 30° between 30° and 60° of bank (C §3: 63.4 at
       33.37). At 33.73° that is 63.7°. inferred: the rule's value at this frame, not a measured triangle.
   - **The lead's "5,644 wheel-frames, no wheel under the road, the apron or the hull":** C §0/§3 (checked frames 96–1410).
   - **The dots** are the four wheel centres from the replay, projected onto the builder's own 3D view (`o_moments.js`).
     - The projection is the preview's own camera maths: lookAt and a perspective with a vertical fov (`app/camera/math.js`), taken
       from the pose the preview reports (`t180:view`).
     - Amber marks a wheel C counts over the apron; white, one on the road.
     - The pictures say "Drawn from replay data … not game screenshots".
4. **"What you can tweak":** the build's own limits (`src/core/document.js` at 1293bee):
   - width 0–10 m (`APRON_MAX_M`), absent meaning the exporter's 2.0 m default, 0 meaning no apron;
   - slope 0–30° (`APRON_SLOPE_MIN/MAX_DEG`);
   - underside depth 1.2–3 m (`UNDERSIDE_MIN/MAX_M`).

## The axes, checked before drawing (the chair's ask; `o_framecheck.js` → `framecheck.json`, through the builder's own export geometry)

- **The start:** the document starts at [0,0,0] with heading 0. The builder's path at s 0 is [0,0,0] with T [0,0,1], so +z runs down the
  start straight. C's grid road point (−0.03, 0, 43.04) lies on the builder's road surface: the surface straight below it is at y 0.0001.
- **Off the centre line:** C's road point under the car at H1, frame 349, is (14.57, 2.521, 153.614), on the cupped road near the left
  edge. The builder's road surface there is at y 2.521 (difference 0.000). Its normal is (−0.2921, 0.9563, −0.0081), C's to four
  decimals.
- **Every wheel of H2, H3, L1 and L2** (both frames each) sits over the builder's own surface. Where C counts a wheel over the apron, the
  builder's apron is under it, at C's height along the normal: H3 FL 0.357 (C 0.356), L1 RR 0.304 (0.304), L2 FR 0.263 (0.263).
  - L3's wheels sit over the near-vertical skirt, which a straight-down probe cannot meet, so L3 is not drawn.
- **So the replay's world is the builder's own world, axes and origin alike.** That is checked, no longer inferred.

## How the pictures were made (checked)

- **The builder's own preview, headless:**
  - the real `app/index.html` from the 1293bee worktree, his track's copy opened through File ▸ Open with the native side stood in;
  - the shared launcher (headless, `--mute-audio`), never focused;
  - `document.title` held at `zz-headless-test`;
  - the apron waited for (the HUD's "building the apron…" seen and cleared);
  - 0 page errors (`moments_run.json`).
- **The one served change, as at L279:** `app/camera/cameras.js` exposes its rig so the view can be set with the rig's own `lookFrom`.
  Nothing in either tree changed.
- **Through heavy-run,** each with the game guard (the tasklist checked first; none of the five ran).
- **Leftovers:** before and after, proxies UNCALIBRATED (count null), orphanBrowsers [], only the room's `head-watch.js`.
- **The infographic page** is HTML with inline SVG, screenshotted by the same launcher.
- **The look:**
  - dark ground, one accent (amber) used only for the apron and its numbers, Bahnschrift at distinct sizes;
  - no gradients, glass, glow or emoji (`research/ai_slop_ui_survey_2026-10-29.md` §1).

## Corrections and hygiene

- **An exclusive hold that parked the room.** My first moments run asked heavy-run for an exclusive hold. While it waited on P's whole
  suite in slot 1, that hold would have parked every other seat. I stopped it after about 7 minutes, before it ran anything, and re-ran in
  the free slot 2 (another tree). The stale hold was taken over at once.
- **A missed canvas:** the 3D canvas holds a `webgl2` context, so my first canvas test (`getContext('webgl')`) found none. Fixed.
- **Layout fixes before the final:** the moment poses first sat below the banked road; the clip took in the left panel; the labels
  overlapped; the page ran to 2,190 px.
- **The librarian's carry (237e1906)** tracked my interim draft and a copy of three scratch files (`scratch_l284/`). I briefly deleted
  that draft locally and restored it from git. Nothing of the librarian's was changed.

## Machine

- The builder worktree `C:\Consonance\t180-wt-o-l279-fix` (1293bee) is kept.
- No process of mine is running, and no hold of mine stands.
