# Your own environment, the first step (B, L406, 2026-12-25, on L)

1. **Commit** 9f0334cbd25e05a325d092f2cb52f96692ace670 on `b-l406-own-environments`, off afe8e5bc (my environments 36303945 with Echo's loading c494cc95 merged in; Echo's later c5f8ce02 is not in it). Not in tonight's build. No push.
2. **What it does:** the list has Add environment for everybody. A `.glb` is picked, copied in, read, photographed and only then kept; its row can be renamed and removed (it asks, and counts the saved tracks in it). It stands under the track; a click on its ground begins the road. The Desert Hub row stays behind its mark.
3. **Pictures:** `C:/consonance-scratch/b-l406-out/own/2_brought_in.png` (the list), `4_road.png`, `5_near.png`. The scene is a valley made in code, not a file out of Blender.
4. checked: `node --test` on `core_environment`, `own-environment`, `own-environment-page`, `environments`, `preview-world`, `home-windows` → 54 pass, 0 fail. The page test uses the app's own page rules (CSP) with inline scripts let in, and a stand-in for the native side. `cargo test --lib environment` → 5 pass.
5. checked: `node C:/consonance-scratch/b-l406-out/oldnew.cjs` → three old tracks and one in the desert are written the same, letter for letter, before and after. A new track opens in the builder before this with its road whole; saved there, it keeps the world's word and loses the environment's name and sha.
6. **Not checked:** the real exe, its file dialog, a file Blender wrote (metres and up), a heavy file, a slow graphics card. The full suite is Harmonia's.
7. **One test amended** (`preview-world`, an app that answers nothing): the list now stands there with Add environment, its rule changed; that the desert is not on is asked as before.
8. **My fault:** at about 05:42 I started three browser tests while `t180-track-builder.exe` was open. My command printed the process and did not stop on it. The app was closed again when I looked; whether the tests disturbed it I do not know. The check stops the run from here on.
9. **On disk:** `C:/consonance-scratch/b-l406-target` (cargo, mine, to go when the pieces are done). Nothing left running.
10. **Next, by the chair's 05:42:** a file Blender itself wrote, then more than one piece.

BASE: C:/consonance-scratch/b-l406-starts 36303945
NEXT: harmonia joins it after tonight's build when he has seen it and the pieces are in
