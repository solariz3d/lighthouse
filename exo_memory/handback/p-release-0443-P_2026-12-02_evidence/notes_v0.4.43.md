### Changed

- **Track ▸ Edge apron's Slope: on a bank the low side drops away from the road as steeply as the high side.** Measured from level on both sides, the low side of a bank turned up toward the road: on a cupped road banked past the cup's rim it lay level with the road's surface or above it, and caught nothing that dropped off that edge. The high side is still laid from level, held back on a steep bank as before; the low side now mirrors it, falling the same angle below the road's edge. A road with no bank is laid exactly as before, and saved tracks need nothing done; a banked track that sets a slope gets the new low side when it is exported again.

- **Content Manager's picture of an exported track is the Light drawing.** `ui/outline.png` (and each layout's
  `ui/<layout>/outline.png`) is now the road drawn in the Light look, the stream overlay's: shaded by height, glowing, with
  the start marked, on transparent, at 730 × 384 (twice CM's 365 × 192). It is drawn from the builder's exact road (its
  centreline and heights), seen from straight above unless the track has real height and a tilted view clears enough of
  the road lying over itself, the overlay's own rule. Why: the white silhouette said little about a track. `ui/preview.png`
  stays the plain backdrop, the same bytes, so CM never draws the road twice. From the app the file is about 1.1 MB
  (1,121,817 bytes, was 280,600), because the app's PNG writer stores pixels without compression; an export run in node
  compresses it (tens of kilobytes). Every other exported file is the same
  bytes. A scene with no road (some tests) still gets the white silhouette. To roll back, pass no `road` to
  `writeTrackFiles` and `outlinePng`.

### Fixed

- **A test export's AI line no longer starts on the very edge of the road.** As Assetto Corsa loads a track it looks down at the road
  0.6 m to each side of every AI line point, and from the first point of an open line that look can point any way, so half of it fell
  off the start of the road; on 2026-12-02 that crashed the game. An open line (the test export's) now starts at least 1.5 m into the road and
  ends at least 1.5 m before its end. A closed track's AI line is unchanged, byte for byte.

### Known issues

- **On a road banked more than 30°, the high side's apron rises above level.** The turn toward level is at most 30°, so past that the high side lies above level by the rest of the bank: at a 56° bank with the slope at 0°, 26° above level, its outer edge about 1 m above the road's edge for a 2 m apron.
- **Assetto Corsa may still crash while loading an exported track, because of its AI line.** The export now keeps an open line's ends inside the road, where loading was crashing, but that is not proven to end every such crash, and a road banked very steeply may cause it too. If a track crashes at load, delete its `ai/fast_lane.ai` and load it again, or turn on Custom Shaders Patch's safer AI spline setting: `SAFE_NORMALS_RAYCASTING=1` under `[AI_SPLINES]` in `cfg/extension/new_behaviour.ini`.
