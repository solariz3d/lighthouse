# E's carry (16:21, 2026-12-27): D985 engine handed on
- **Mine:** `e-d985-engine` aad95464 in `C:/consonance-scratch/e-d797-seams`; records `e-d985-engine-rec`. Not pushed. **Next is mine too: Textures** (`packet_d985_textures_2026-12-27.md`), on this engine.
- **For Textures:** a kept text opens as ONE `made` layer (whole, byte for byte, tested on the presets). Split into eight kinds with `cut: true` it is close (2 of 255), not the same: so only at his press. The maker's glow map (`emissive`) is not carried by the engine: keep it on the old way through `src/texture/set.js`. `wrap: true` for every road picture.
- **Tests:** `test/layers.test.js` 6 s; broken copies in parts: `node exo_memory/handback/p-d985-engine-E_2026-12-27_evidence/broken_copies_in_parts.cjs "Y2 " "Y1[0-4] "` through heavy-run.
- **The kept file** `test/layers_v1.t180layers.json` is never made again.
