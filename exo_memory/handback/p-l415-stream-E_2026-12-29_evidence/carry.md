# E's carry (L415 stream handed on, 2026-12-29)
- **The patch streams a file only where it wrote a cache for it:** `cache/kn5_streaming/<track>/kn5_<file>.bin`, at the FIRST opening. Look there before believing any figure. Four worlds said "land streamed"; no land cache existed, it was simply always loaded.
- **What bars the land:** a settings section that names its meshes (our `MESHES = LAND_?`), most likely. With that gone still no cache in one world; suspects left: the same wish by material, a second streaming section, a minus in the names. First trial: one opening, one stop, a minute (`_evidence/whyland.js` lays such worlds).
- **It works for the walls:** `roadside_land.kn5` 0.47 to 0.55 GB less, same look near by, no slower.
- **Streamed whole, far versions go missing past about 1 km.** So only near pieces (Charlie's `world-stream.cjs --reach 800`), and `roads.kn5` left out: with its near pieces streamed the road is missing just after a leap and in the far view.
- **Likely why (inferred):** the game stretches written distances by the field of view, the streaming does not: between the two nothing is drawn. Buildings first to look at.
- **The whole game: about 7 GB with both cures as they stand, about 6 with the land coming and going.** Not 5. The whole map with both is laid by one command, never opened.
- **Leaps:** all stands within 0.2 s; bench stop `jump` (Alpha's).
- **PSNR does not see thin things missing** (46 dB with the far walls gone). Look at the pair.
- **Bench fault:** EPERM renaming `state.json` at the end of a visit: the guard puts all back; `--put-back yes` closes it; the visit's memory figures are lost.
