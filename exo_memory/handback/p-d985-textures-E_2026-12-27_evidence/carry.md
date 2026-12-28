# E's carry (2026-12-27): D985 textures handed on
- **Mine:** `e-d985-textures` 47e39db7 in `C:/consonance-scratch/e-d797-seams`; records `e-d985-textures-rec`. Not pushed. The engine (`src/layers/`) is mine too and Paint and Papa's placing stand on it.
- **Where things are:** the page `app/texmaker/`, the file `src/texmaker/keep.js` (a PNG, layers in chunk `tlLR`), kept by `src-tauri/src/textures.rs`; the builder's side `app/texmaker/worn.js`, called from `app/core/textures.js`.
- **To look at it:** bench app-page, page `app/home/index.html?demo=ok&world=50`, `click .tab[data-tab=textures]; until .texmaker[data-ready]`. Chords by `hold Control+s 40`; on the canvas `press` or `drag`, for `click` sends it no pointer. The demo keeps textures in memory.
- **Tests:** whole pictures only through `test/same.js`. Faults: `faults.js` beside this file; a risky one under `capped.ps1`.
- **Left for a later piece:** text (a .ttf with its licence), gradients by hand, another size than 1024, a texture that travels with a shared track.
