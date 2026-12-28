# Packet D985, Textures, overhauled: pane E: HUB

LAP: D765 — Textures, overhauled (graph D985)
INQUIRY: the hub's pages and the opponents, last of his one to five; small finds go on its list, nobody is rung for them
TIER: prove it (stored data) — seen at once: no; cheap to undo: no
SPLIT: Echo the layer engine, then Textures; Papa where you see it is where it goes, then the Content page; Oscar the Paint mock, then the Paint mode; Bravo saving a skin, then the opponents, then the Sideways intro; Charlie the join; Alpha what the game needs and the visit made ready; Harmonia the landing

## His words
- 27 December, 09:16: "Track texture maker needs a complete overhaul too."
- 9 December, 07:20: "when we get the livery editor, it brings all the drive and hub UI away and brings in the new photoshopesque ui and features, but the overall screen should be less cluttered to see the work you are doing to the cars. Same for the track texture maker when the time comes, the drive and hub ui ascend and change into a new mode."

READ FIRST: his words above, with their place in `C:/Users/nname/Desktop/lighthouse/exo_memory/briefs/t180_home_launcher.md` (lines 45, 81, 107, 223, 358); `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_pages_and_opponents_2026-12-27.md` whole; `DESIGN.md` in your code checkout; the hand-backs before yours: `C:/consonance-scratch/e-d797-seams-rec/exo_memory/handback/p-d985-engine-E_2026-12-27.md`; the research `C:/Users/nname/Desktop/lighthouse/exo_memory/research/livery_editors_ux_2026-12-09.md`, `C:/Users/nname/Desktop/lighthouse/exo_memory/research/webgpu_loading_without_stops_2026-12-23.md`. Name in the hand-back what you opened.

## Known
- Today it is a form with number boxes and a 256-point swatch, and it keeps ONE texture as text in the page's storage (`app/home/textures/mode.js`, key `t180.hub.textures.text`). Tracks keep the same text in their slots (`src/texture/set.js`).
- Elsewhere blur layers break at the repeating edge: https://bugs.kde.org/show_bug.cgi?id=434938. Ours must wrap.

## What must come out
1. **First the check that can fail:** the kept text, and every track that holds one, opens and gives the same bytes as today.
2. **The way of working people know from Photoshop,** none of its code, icons or names: tools left, layers right, history, masks, blend modes, levels, hue, blur, zoom and pan, the usual shortcuts.
3. **What a road needs:** painted across the edge and seen tiled; seen live on a piece of road at speed, not only flat.
4. **Many textures in a list,** each a file; "Use on this track" puts one in the slot. The eight made layers stay, as one kind of layer.
5. The tools come and go as in Paint's mock. Old beside new on one sheet.
**Wrong if** a kept texture opens changed, or it is the old form in new colours.

## How to work
- **Yours:** `app/texmaker/`, `src/texmaker/`, `app/home/textures/`, and its line in the track's slots.
- Code: a new branch `e-d985-textures` on Charlie's join of the stores and spawns as it stands, 9d3747d8, with `e-d985-engine` joined in, in `C:/consonance-scratch/e-d797-seams`; what lies there now is committed first and stays as a branch. Records: `C:/consonance-scratch/e-d797-seams-rec`, going on in your branch there.
- **Assetto is not opened, for any reason,** and no AI car drives: that waits for his word. His game, cars, skins and settings are read, never written, by us or by a test.
- No real brand, no maker's or car's name in code, commits or changelog. A licence row for each picture, sound or letter taken in. No new dependency without a word from the chair.
- A new kind of file or a new top folder that the graph's list (`allow`, your node) lacks: look before you make it, and say so on the board then.
- The check that can fail comes first; one check for each fault, run once. The suite is the landing's.
- Pictures by the bench `world/map-stills`; one that does not fit is widened, no loose script. Hidden, muted, BelowNormal, through `C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js` with `--on C:/consonance-scratch/one-hidden-hub`. Frame times are taken once, at the join: count triangles and draws here. In a timing hold no shell runs.
- Nothing opens on his screen, a help page in the browser neither (`git x --help` opens one; `git x -h` does not). While acs.exe runs: no hidden hub, browser or Blender, nothing over 3 GB; code and small runs go on.
- Push nothing. T-180 is public: no lap ids, room paths or his words in code or commits.
- One look, at the view he will have. You may refuse or change this brief: say why, with what you saw. Aim: about two and a half hours; a road texture made by hand within the first.

## Hand-back
`exo_memory/handback/p-d985-textures-E_2026-12-27.md` in your records checkout, headed HUB, ten lines at most: `VERDICT:` first (GREEN means the branch can be joined; what missed is taken out and named); the pictures' paths; branch and commit; what a later piece must know; the half for the game, or its row in OWED; what is weakest; changelog and MAP.md lines are in the branch; `BASE: C:/consonance-scratch/e-d797-seams <the graph's base sha>`.

BASE: C:/consonance-scratch/e-d797-seams 9d3747d8
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_pages_and_opponents_2026-12-27.md · C:/Users/nname/Desktop/lighthouse/exo_memory/research/car_paint_layout_v013_2026-12-27.md
NEXT: E hand_on exo_memory/handback/p-d985-textures-E_2026-12-27.md when the old texts give the same bytes and one road texture was made by hand from nothing
