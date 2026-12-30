# Which pieces wear a wrong paint under our own way (A, 2026-12-29, after Echo's look2)

Read from files only; the game was not opened and no code was changed. The mend waits for the chair's word.

**Found: seven paints, one cause that fits.** Every model has its own colour sheet, but the paints' names are shared.
- checked: `node same_name.cjs G:/t180-land-trial/t180b_swift` → 675 names, 40 of them with more than one make.
- checked: `node touched.cjs <that> <ext_config.ini>` → the settings touch 7 of the 40: `look_glow` (48 makes) and `look_window_15, 20, 46, 100, 110, 150`. All seven go through `[Material_DistantEmissive]`, which swaps the shader (`SHADER_REPLACEMENT_0_DISTANTEMISSIVE`, `materials_track.ini:404`). Echo's log says `[SHADER_REPLACEMENT_0]`.
- The window that is pale in ours: `look_window_100` is 72,56,40 in nuclear's own sheet and 184,168,160 in `place_lines`', the first model with that name (`any_sheet.cjs`).
- The hub's strips: `look_glow` is 240,232,208 in the hub's own sheet, and a dull brown in many others' (`any_sheet.cjs`).
- inferred: for these seven the script's mesh gets the swapped paint of another model with that name. WHICH model is not known: for `look_glow` the first and the last in load order would both be black, and the picture shows brown.

**Refuted on the way:** that every shared name goes wrong. Then nuclear's asphalt would be red or black (`whose_sheet.cjs`), and it is not.

**The holes in the shadow are not the CAST_SHADOWS mend of 3ab648c2.** checked: `node nuc.cjs` on `place_nuclear.kn5` → the settings take the shade off none of its 20 paints. The holes stand in rows as the windows do, and `look_window_100` throws a shade in the model (21 of 21). inferred: the same seven paints.

**NOT explained: the shade roofs and basins that are all blue.** The basins may be `look_water_63_89_89`, which goes through `[Material_Water]`; the roofs' paint is not known. Both look like a reflection that differs, not like a sheet.

**The mend I would make:** when the pieces are taken out, give these paints a name of their own in each model and name them all in the settings. Then no name stands for two paints, whichever the game picks. A test without the game: after the writing, no paint the settings swap has two makes. Then one short look at hub and nuclear, with the sun low.

**My miss:** the fault was in run3 and run4 already. I opened the canyon's pictures there and not the hub's or nuclear's.
