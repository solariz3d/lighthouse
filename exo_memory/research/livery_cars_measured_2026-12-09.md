# Livery maker: the 14 T-180 cars measured on L (research agent 1 of 3, run by the librarian on L, 2026-12-09)

Ask: his 01:46 (briefs/t180_home_launcher.md). Measured read-only from `C:\Program Files (x86)\Steam\steamapps\common\assettocorsa\content\cars\`. The agent's own kn5 reader, scripts and per-car results are in `C:\consonance-scratch\lib-livery-1\` (`kn5uv.py`, `permesh.py`, `skinhdr.py`, `uv_<car>.json`).
- Every kn5 parsed to its exact end byte.
- UV stats: triangles drawn into a 1024² texture-space grid.
- "Mirrored" means a texel is covered from both sides of the centreline (more than 2 cm either side).
- Librarian's varied check: the folder split, 7 `ma` + 7 `ohyeah2389`, by `ls`; `uv_grx.json` consumed == total (30,426,062); `err_*.txt` are 0 bytes.

## Findings
- **The cars:** 7 `ma_t180_*` and 7 `ohyeah2389_t180_*`. No two share a body texture or UV layout. Lookup is per car; one exporter serves all of them.
- **The skin** replaces kn5 textures by exact file name; `ui_skin.json` is `{skinname, drivername, team, number?}`. Some skins add an `ext_config.ini` (CSP).
- **The body material** is `ksPerPixelMultiMap_damage_dirt`; the skin texture sits in `txDiffuse`. UV v runs from -1 to 0, so the tool must flip it.

| car | tex | texels/m p50 | world area on mirrored texels | main shell mirrored |
|---|---|---|---|---|
| augury | 4096 uncompressed | 300 | 1.9% | 1.7% |
| krysha | 4096 | 365 | 15.3% | 2.0% |
| typef | 4096 | 412 | 9.8% | 3.0% |
| grx | 4096 DXT5, 13 mips | 488 | 35.7% | **24.8%** |
| hangul (2 textures) | 4096 (PNG named .dds) | 606-640 | under 1% | under 2% |
| gigerbon | 2048 | 286 | 13.5% | 1.3% |
| typee | 2048 | 247 | 11.6% | 1.2% |
| mach6 | 4096 DXT5 | 533 | 0% | 0% |

- **Where the mirroring is:** in left/right copied parts (arms, turbines, wings, 88-100% each). The main shells are uniquely mapped except grx.
- **Islands:** those of 256 texels or more hold 97-100% of the surface on every car. 24-56% of each texture is used.
- **Out of scope without a new unwrap:**
  - gladiator: 20,956 of 21,068 body triangles have zero UV area.
  - corsair, demo and talon: flat-colour placeholder materials.
- **The ohyeah2389 cars** mostly paint with flat 16×16 textures. fumee's body has proper unique UVs and could take a larger texture (inferred, untested).
- **Detail:** about 250-650 texels/m, roughly 2-4 mm per texel.
- **No template, PSD or licence file** in any car folder. ui_car.json names "Mad Agus and ohyeah2389". Licence terms remain plan open question 1.

## What it means
- Paintable as authored: 9 of the 14.
- The mirrored-paint preview is essential: grx's shell, and every car's side parts.
- Output: match each author's format, either uncompressed 32-bit (64 MB at 4096) or DXT5 with mips (grx).
