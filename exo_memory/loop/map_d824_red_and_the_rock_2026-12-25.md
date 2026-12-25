# Bridge 6: its two reds, the rock it stands on, the room for it (librarian, D, 2026-12-25 10:2x)

Read: `handback/p-d824-landing-R_2026-12-25.md` (on origin), `handback/p-d824-notch-C_2026-12-25.md`.

## The reds are of the order, not of the bridge
1. `graph_D824.json` lines 14-17 allow `*.glb` in the asset folder and leave out its `manifest.json`, which every asset folder has. Mend: `app/home/world/assets/rim_bridges/*.json` in the allow-list.
2. The packet asked for the `MAP.md` lines in the hand-back; the gate wants them in the commit. Mend: Charlie commits the five lines on `c-d824-notch`.
3. **So it does not come back:** the next packet for a model names the whole asset folder, and asks for the `MAP.md` lines in the commit.

Both are done in the pass that lands it, after his yes. Nothing to land before.

## It cannot stand yet: the rock is a piece of its own
By Charlie's reading of the ground (every 3 m): up to 17 m of rock is MISSING under the left of the north foot; the north end is mostly air; the south end's wall is too far back. The south foot and columns only want a cut. So the land has to be built out as well as cut, and it hangs on his word on tunnel or open cut. After both his words: one piece, the land's own dig, with `way.js` SEATS as its figures.

## The room for models
`tools/hub-assets.cjs:19`: 90 MB for all, a limit we set ourselves; with this bridge 89.91 is used. Bridge 9 does not fit.
My call: raise it to 104 MB, the figure the same file gives for one garage, in the lap that brings the next model, for files and video memory both. What would change my mind: a frame time or an opening on L that gets worse for it.
