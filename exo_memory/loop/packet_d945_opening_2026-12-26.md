# Packet D945, node opening: pane C: the builder's desert stands under his road at once

LAP: D765 — opening (graph D945)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Charlie the C: drive (D938), then the builder's desert at once under his road (D945), then the player's own cars on the tables in Assetto (D942); Echo the Sports-125 (D931) and the shots' table (D935) as soon as the machine is free, and between them where roads meet in the Assetto world (D943); Alpha what the world costs in Assetto (D940), then the wind, the palms and the green (D934); Bravo the frames after the hub shows (D926), then the hub's return from a lost graphics device (D944), then the hub's skin list (D944), then the loader that loads only what shows (D936); Oscar the light of the world in Assetto (D939), the sand's gain (D937) when the game is closed; Papa how the other places meet their roads (D941), and between them the Assetto world made lighter (D940) as soon as its limit is named, Harmonia the timing and the landings

## His words
26 December, 16:12: "it takes too long to load the world in the track builder"
And the same minute: "i just realized it needs to load in good when flying around for the track builder version as well to build the track where you can see the props and environment"

## Where it stands
C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_builder_flies_and_needs_all_2026-12-26.md, its second part ("Added 16:15"); the first part is Bravo's, in D936. Checked there: the builder has its own renderer, builds the desert, its shaders and every place a second time, though the hub has them standing. Not measured: today's seconds.

## What must come out
1. **First, on the board, one line: the split of the opening in seconds,** from the hub and opened straight: first picture, land, roads, shaders, places. In a hidden run of the installed code; his machine is busy, so say so beside the figures.
2. **Then what he sees:** from the hub into a desert track, land under his road at once, usable, the near places in a few seconds. Opened straight: land first, plain and whole, the road on it; shaders, plants and places after.
3. **Which way is yours to choose.** Look first at taking over the hub's world on its own graphics device, for it is likely worth the most; it is the librarian's idea and untried. If a short trial says it cannot be soon, give what the next ways give (what is worked out is kept and shared; land first), and write in the hand-back what stopped the first.
4. **The builder tells the loader where he looks and heads,** by the call below.
**Wrong if** he waits more than a moment for land under his road after the hub; or the hub hitches for it; or the card's memory runs out with both; or a place never comes.

## Where Bravo's loader and the builder's view meet (fixed; a change goes on the board first)
- `desert.areas.need({ eye, heading, speed, road })`: `eye` and `heading` are `{x,y,z}` in the world's metres, `speed` metres a second, `road` a list of `{x,z}` along the road being drawn, or null. The builder calls it as he flies and draws, as often as it likes; it returns nothing and costs next to nothing.
- Once it has been called, the loader orders ALL places by it, leaves none out and never reads `shows.json`. `come()` still ends when every place's far version stands, so `whole` comes true.
- Bravo (D936) owns `areas/index.js`, `areas/arrive.js`, `outside/desert.js` and, with D944, `home/page.js`. Charlie (D945) owns `app/preview/worldview.js` and the rest of `app/preview/`, and makes the call, guarded until the loader has it. Each asks the other on the board for a line in the other's files.

READ FIRST: exo_memory/research/webgpu_loading_without_stops_2026-12-23.md, then C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_builder_flies_and_needs_all_2026-12-26.md, then WebGPU's own text on one device drawing to several canvases, and what three's renderer in the vendored file keeps for itself.

## How to work
- First D938 to its hand-on; D942 waits behind this. Then in `C:/consonance-scratch/c-d799-roads`: `git switch -c c-d945-builder 207af4bd` (Bravo's D926, which is in the next build). Your `c-d930-poles` stays as it is.
- Two that touch the same ground, to read and not to join: Oscar's `o-d914-back` 666081ec keeps the hub's world while the game runs; Bravo's `b-d944-return` brings it back when the device is lost. A shared device that is lost takes both views: say how yours behaves.
- **While his hub or his game is open, one hidden hub of ours at a time:** every run that opens a hub or the builder's desert says `--on C:/consonance-scratch/one-hidden-hub`, with the `heavy-run.js` in `C:/consonance-scratch/a-d809-shade-rec`; an older copy ignores it silently. Never load the card on purpose.
- Look once, as he would: from the hub into a desert track, beside today's builder on the same track.
- Runs hidden, muted, BelowNormal, through heavy-run. **His builder or his game open stops nothing: runs go on hidden and at low priority; only a frame-time figure and an install wait for it. First thing to see within 15 minutes.** Look for a timing's hold before a run; reading, writing and small tests never wait. No helpers, no new worktree. Push nothing, put nothing on his machine; his tracks and saves are read only, so open a copy.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d945-opening-C_2026-12-26.md` in `C:/consonance-scratch/c-d799-roads-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/c-d799-roads 207af4bd67f7b203894a0f624421b92d0743f64a

BASE: C:/consonance-scratch/c-d799-roads 207af4bd67f7b203894a0f624421b92d0743f64a
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_builder_flies_and_needs_all_2026-12-26.md
NEXT: C hand_on exo_memory/handback/p-d945-opening-C_2026-12-26.md when a desert track opened from the hub has land under its road at once
