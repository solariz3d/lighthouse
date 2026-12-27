# How the paint lies on each T-180 and proto, measured on the v0.13 cars (librarian, D, 2026-12-27)

Asked by him 12-27, 09:16: "need to research how the uvs are mapped onto the cars". Replaces the car table of `livery_cars_measured_2026-12-09.md` (older cars).
**How:** the app's own reader (`app/home/world/kn5car.js`) over the largest model file of each of his 18 installed cars, read only; every shown triangle drawn into a 1024 square of its picture. Scripts and raw output: `C:/consonance-scratch/lib-caruv/`.
- *Mirrored*: share of that picture's surface whose paint also lands on the other side of the car (over 2 cm from the middle on both sides).
- *No layout*: share of the surface whose triangles have no area in the picture; one colour only.
- *Detail*: picture points per metre of car, the middle value.

| car | picture(s) of the body | size in the model | m² | mirrored | no layout | points/m |
|---|---|---|---|---|---|---|
| ma_t180_augury | augury_ao | 4096 | 25.0 | 2% | 0 | 300 |
| ma_t180_gigerbon | gigerbon_skin | 2048 | 22.4 | 13% | 0 | 286 |
| ma_t180_grx | grx | 4096 DXT5 | 25.1 | **35%** | 0 | 488 |
| ma_t180_hangul | hangul1, hangul2 | not DDS inside | 18.7, 15.3 | 1%, 0 | 0 | not read |
| ma_t180_krysha | matry_skin (in the detail slot) | 4096 | 33.1 | 14% | 0 | 479 |
| ma_t180_typee | typec_skin | 2048 | 26.2 | 11% | 0 | 247 |
| ma_t180_typef | godelian | 4096 | 38.0 | 9% | 0 | 413 |
| ohyeah2389_t180_mach6 | Mach6_Body_Diffuse | 4096 DX10 | 30.1 | 0 | 0 | 533 |
| ma_proto_typer | type_r_1, type_r_2 (in the detail slot) | 4096 | 29.6, 10.1 | 0 | 0 | 366, 842 |
| ma_proto_uniron | uniron_body | 4096 | 31.1 | 4% | 0 | 470 |
| ohyeah2389_proto_mach4 | Mach_4_Livery | 4096 DXT5 | 19.3 | 0 | 0 | 719 |
| ohyeah2389_s125 | s125_1, s125_2 | **16** | 19.0, 16.0 | 0 | 0 | 2 |
| ohyeah2389_t180_fumee | fumee_bodypaint, _2 | **16** | 21.7, 4.8 | 0 | 0, 1% | 2, 4 |
| ohyeah2389_t180_typea | fumee_bodypaint, _2 | **16** | 21.7, 20.1 | 0 | 0, 3% | 2, 3 |
| ohyeah2389_t180_corsair | paint_corsair_top, _bottom | 16 | 16.7, 13.3 | 52%, 55% | 28%, 35% | 3, 1 |
| ohyeah2389_t180_gladiator | color_gladiator | 16 | 20.6 | **98%** | 1% | 3 |
| ohyeah2389_t180_demo | color_blue… | 16 | 11.0 | not measured | 47% | 2 |
| ohyeah2389_t180_talon | color_gray_V050… | 16 | 33.0 | – | **100%** | 0 |

## What it says
1. **Fourteen of the 18 bodies have a layout that can take a design:** eleven as they are, and three (s125, fumee, typea) whose picture is one flat colour at 16 points, but whose layout is whole and unmirrored. A skin with a larger picture of the same name should make them paintable.
   - Seen in the makers' own skins: a picture of another size than the model's is used (one augury skin is 2048 where the model holds 4096). Larger than the model's: not tried in the game. **One look in the game settles it.**
   - `fumee_bodypaint` is the name in two cars; each car's skin folder is its own.
2. **Four can take colour and finish only:** talon (no layout), corsair and demo (a third to a half without), gladiator (98% mirrored: a design would show on both sides).
3. **grx is the one good body where a third of the paint shows on the other side too.** Elsewhere it is 0 to 14%.
4. **Two cars wear their paint in the detail slot, not the base one** (typer, krysha). A painter that looks only for the base picture paints the shade map.
5. Wheels, tyres and most metal parts are mirrored or tiled on every car: finish and colour only.

## Checked against, and not
- The grx's 35% agrees with 35.7% measured on L on 12-09 by another reader.
- Pictures that tile, and 16-point pictures other than the bodies above, were not laid out. Not looked at: the lower-detail models, and whether a design crosses from one picture to the next at a seam (typer, hangul, s125, fumee, typea have two).

## Colour and finish of the other parts
The patch's own paint file, `extension/config/cars/common/materials_carpaint.ini` in his game: ready kinds solid, metallic, chrome, pearl, matte, old, chameleon, metal, rainbow. Skins already use it through an `ext_config.ini` in the skin's folder, by material name (`ma_t180_grx/skins/grx_silver`, `ohyeah2389_t180_gladiator/skins/painkiller`). It holds no key for the paint's own colour that I found: colour goes by the picture (a small flat one, as grx_silver's `gold.dds`).
