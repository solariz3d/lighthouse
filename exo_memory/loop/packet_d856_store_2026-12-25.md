# Packet D856, node store: pane E: the hub's shaders kept from one opening to the next

LAP: D765 — store (graph D856)
TIER: prove it (install) — seen at once: no; cheap to undo: yes
SPLIT: Alpha what he sees first (D858); Bravo the page (D852); Charlie the air (D857); Echo the shader store (D856); Harmonia lands D849; Oscar and Papa in reserve

## His words
08:37: "it needs to be under like 5-10 seconds"; 13:53: "the load times, it needs to be faster" (C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_hub_opens_and_menu_2026-12-25.md:3-4).

## Where it stands
11.3 s after an install, 9.7 s a plain second opening, about a second more from his click. **You found the lever: the browser's shader store holds 6 MB, the hub's own shaders are about 21, all of them 112, and with nothing thrown out the same opening showed at 6.8 s.** You call the two switches a test's, not fit for the program. The research says "for a test only" too (C:/Users/nname/Desktop/lighthouse/exo_memory/research/webgpu_loading_without_stops_2026-12-23.md:45) and gives no reason. So it is not decided yet, and it is the one thing found that meets his mark. Decide it with figures.

## What must come out
1. **The large store in the real program, tried:** `--gpu-disk-cache-size-kb` with `--in-process-gpu`, given to the program's own WebView2 as it starts. First Microsoft's page on browser arguments for WebView2, and what is written on running the drawing inside the browser's process. Then the program itself, built aside and never installed:
   - the opening after an install, a second and a third;
   - the frame at the hub, middle and slowest 5 %, against the program without the switches. **It may not cost frames:** 360 a second is his other mark;
   - what happens when the graphics fault: today the drawing process dies alone and comes back. Bring it about (`chrome://gpucrash` or what does the same) and see what he would see;
   - memory, and the store's size on disk after an hour's use. Give it a ceiling.
2. **A way back that needs nobody:** if a start with the switches does not reach the hub, the next start goes without them, by itself, and says so in the log. A test shows it. A browser that no longer knows the switches must only be slower, never broken.
3. **One set of shaders for the room's reflection and the scene,** by your own reading some 60 built twice, about 1.9 s. This helps whatever comes of 1. The picture stays the same.
4. **If 1 is no good,** say why in a line with its figure, and what else would keep the hub's 21 MB: a store of our own, smaller shaders, the hub's kept apart from the places'.
**Wrong if** the program once fails to open, or the frame at the hub is slower with the switches than without, and it is handed on as green all the same.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/research/webgpu_loading_without_stops_2026-12-23.md, part 1; C:/consonance-scratch/e-d797-seams-rec/exo_memory/handback/p-d854-rest-E_2026-12-25.md.

## Yours
`src-tauri/src/*.rs` where the window is made, `src-tauri/tauri.conf.json`, `world.js`, the reflection's capture in `hub/*.js`, their tests. Not yours: the paint (Charlie), `themes/og.js` and `kit/index.js` (Bravo), `roadside/ring/jets.js` (Alpha).

## How to work
- Code: `C:/consonance-scratch/e-d812-whole`: `git switch -c e-d856-store d42c375684963509abf1defccf85aadd49e8fb74`. Hand-back in `C:/consonance-scratch/e-d797-seams-rec`: `git switch -c e-d856-store-rec` from where it stands.
- **The program, not a browser, for 1:** from your scratch folder, with a data folder of its own so that nothing of his is read into it or written over: his settings, his saved choices, his kept desert and shaders stay untouched. One start at a time, muted, closed by its own process number, never by name; said on the board before the first. If his hub or his game opens, yours ends at once.
- **No timing hold until Harmonia's row says the next build is installed.** Write, read and build first.
- No helpers. No new worktree. Push nothing, install nothing.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d856-store-E_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; your ruling on the switches, first; openings and frames with and without; what a graphics fault looks like in each; the way back and its test; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/e-d812-whole d42c375684963509abf1defccf85aadd49e8fb74

BASE: C:/consonance-scratch/e-d812-whole d42c375684963509abf1defccf85aadd49e8fb74
SOURCES: C:/consonance-scratch/e-d797-seams-rec/exo_memory/handback/p-d854-rest-E_2026-12-25.md, C:/Users/nname/Desktop/lighthouse/exo_memory/research/webgpu_loading_without_stops_2026-12-23.md, C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_hub_opens_and_menu_2026-12-25.md
NEXT: E hand_on exo_memory/handback/p-d856-store-E_2026-12-25.md when the program has been timed with and without the switches
