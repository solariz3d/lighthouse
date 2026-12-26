# Tyre marks in dirt and sand that are not black rubber (Assetto)

His, 17:16: "is there a way to leave different type of decal on the dirt when your spinning through it than the black asphalt marks?"

**What he will see:** he spins on a dirt road or in the sand and leaves a dug, earth-coloured track; on tar the marks stay black.

READ FIRST: this file; `src/export/desertground.js` (Papa's); the CSP wiki "Tracks – Surface tweaks".

Checked:
- CSP's own marks do this already: `extension/config/skidmarks_fx.ini` says it "adds dirt tracks"; it is on by default and his settings leave it on.
- CSP takes a surface's kind from `_EXT_SURFACE_TYPE` (EXTRATURF, GRASS, GRAVEL, KERB, OLD, SAND, ICE, SNOW), "overrides guessing based on WAV"; `_EXT_SURFACE_TYPE_MODIFIER` = LOOSE, REGULAR, FIRM (wiki).
- In his installed world the roads' driven faces are all `1ROAD_...`: no driven mesh is named as dirt. The open land is `1SAND_LAND`.
- The next world's open land is `1DESERT_` (a9cef1d7): WAV sand.wav, DIRT_ADDITIVE 1, no `_EXT_SURFACE_TYPE`.

Inferred, not checked: the marks follow the surface's kind, so the dirt roads leave black because they are ROAD. The wiki does not mention marks.

Suggested shape: a second surface beside DESERT for the dirt roads (their own key, `_EXT_SURFACE_TYPE=GRAVEL`, dust on, the grip and damping they have today so the feel does not move), the driven faces of dirt split from tar by the road's kind; `_EXT_SURFACE_TYPE=SAND` on DESERT. Track `[DIRT]` colours set to our red (dirt on the tyres; the wiki does not say it colours the marks).
Look out: `_EXT_SURFACE_TYPE` may bring SurfacesFX's own physics where a player has that on (it is off here by default); surfaces that go online must match the server's.

When: the world after the one being written now (started 17:13). Do not stop that one.

Wrong if: he spins on dirt and the mark is black; or a mark on tar turns brown; or the dirt roads grip differently from before.
