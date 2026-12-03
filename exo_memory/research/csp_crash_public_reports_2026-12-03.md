# Public reports that could explain the CSP crash in the AI runs (2026-12-03, L)

Filed by the librarian. **This is a reader subagent's report (Opus 5.5, web only), not the librarian's own reading.** Searches were
generic: product names and log strings only. Open a URL before leaning on its line. The crash itself is read in
`handback/p-l286-crash-read-C_2026-12-03.md`.

## The answer
- **No public explanation of `KN5MMF_BS`, and no report that matches this crash.** No reachable page holds either log string.
- **The nearest leads are fixes listed for CSP releases after v0.2.11,** from a third-party archive of the changelogs
  (https://c1xtz.github.io/csp-logs/0-3-0, "unaffiliated with Custom Shaders Patch"; a merged list, so which preview each line first
  shipped in is not known). All READ there:
  - "rare crash related to caching for car physics scripts, fixes for some crashes related to custom physics"
  - "Caused by missing cache subfolder `meshes_metadata`;" (under "No more crashes:")
  - "occasional crash happening at the start of a race with multiple AI cars fixed"
  - "the AI-related crash with unusual AI splines fixed"
  - "Crash related to asynchonous textures… fixed"
  - "custom DWrite fonts no longer crash when pointing to a non-existent directory"
- READ, https://acstuff.club/patch/ : 0.3.1 is "latest version (untested)" and 0.2.11 is "recommended". 0.3.0 is dated 2026-10-28.

## Other things read
- A crash ending in `Sim::renderScene` and `Game::onIdle`, CSP version not stated, still open: "It still crashes sometimes."
  https://github.com/ac-custom-shaders-patch/acc-extension-config/issues/329
- CSP's docs on car physics scripts: "if data is unpacked, it would reload live if script has been edited".
  https://cup.acstuff.club/docs/csp/cars/physics-scripts
- The nearest documented cache switches, "Cache AC memory layout" and "Cache AC data to speed up loading": turning them off fixed
  start-up errors for some users, on Linux/Proton only. https://github.com/ac-custom-shaders-patch/acc-extension-config/issues/430

## Learning more from a crash report
- READ, all in releases after 0.2.11 (same archive): "developer option to produce detailed crash reports (taking more space)";
  "rendering debug: new option forcing informative crashes on D3D11 errors"; "crash reports include CSP log and information about Lua
  scripts running on other threads"; "Crash reports can be uploaded for further analysis".
- Nothing found for 0.2.11 itself.

## The reader's ranking (inferred, the reader's)
1. Fresh caches and the KN5 cache write. Cheapest test: the same race twice without clearing the caches.
2. The copied scripted car (scripts newer than its model, unpacked data). Cheapest test: the copy and the installed car each for 90 s
   or more with warm caches.
3. The blank track material. 4. The direct launch. 5. The telemetry app.
- An alternative, if a CSP upgrade is acceptable: repeat the crashing run unchanged on 0.3.0 or 0.3.1.

## Searches run, and not read
- `"KN5MMF" Custom Shaders Patch`; `"Failed to move updated cache file" Assetto Corsa CSP`; `"Cache AC data to speed up loading" kn5
  CSP crash`. Most searches were weak. The official changelog is not public; GTPlanet returned 403.
