# The shadows by the river, third time: prove the cause first (librarian, D, 2026-12-25 14:1x)

**HIS, 14:04, in the hub on 1e42c2bf:** "same shadow bug with the light poles as before its just less pronounced"
No new picture from him. Taken as the shot "down the lane of the farms", where his 13:20 picture was made; inferred, not said by him.

**Seen, in my own redraw** (`C:/consonance-scratch/lib-from-L-1225/lamps/stills2/his_his.jpg`, enlarged):
1. Black lines a pixel wide, with white specks at their ends, at every step of the near bank: the old saw edge, thinner.
2. A dark block with straight cut edges on the water at the foot of the rock heap by the lamp. Not looked at before.
3. Lamp shadows drawn across the brown slab as though it were not there. `castMat` moves them toward the eye by 1.2 % of the distance, which may be why (by reading).

**Mine, wrong:** I passed the build knowing of 1 and called it hair-thin. Two tries changed how the two sheets meet; neither proved what draws the line.

**The way:** two sheets (land, water) each darken what is there, so wherever both land on one pixel it is darkened twice.
- First three pictures of that eye: land's sheet alone, water's sheet alone, both. That names the cause of 1 and 2.
- If it is the doubling: one shadow, worked out once for each pixel, in the land's and the water's own shading, instead of sheets laid over them. No edge to meet, so no line to show.
- Then the same eye again, and the next lamps along the river.
Mine, `lib-lamp-shadows`, by the scratch copy that holds `lib-intro-covers`. It needs his hub closed for about ten minutes in all, after Echo's timing.
TIER: just do it. seen at once: yes; cheap to undo: yes
**Wrong if** any line, step or cut block is left in that shot enlarged four times.

## 14:0x, his picture: what he means is the lamps' shadows ON the water
**HIS,** the name of his picture (`C:/Users/nname/Pictures/Screenshots/closer but shadows dont look like that on water.png`; the shot "down the lane of the farms", 8.9 s): "closer but shadows dont look like that on water"
- Circled: a long dark smear and a fan of thin lines lying on the river. **Mine, wrong:** my first mend laid them on the surface; this file's first guess (the bank's lines) was not what he meant.
- The real thing, looked up: clear water shows a shadow on the bed only; a surface shows one only where the water is cloudy, and mirrors the sky besides (atoptics.co.uk/fz426.htm; naturalnavigator.com, "the meaning of shadows on water"). Read as search extracts; no photograph opened.
- **Mended:** `lib-lamp-shadows`, on top of `lib-intro-covers`: the casts lie on the bed again and are drawn BEFORE the river (order 0.45, the river 0.5), so the water covers them; it is part see-through at its edges. The first fault was that they were drawn after it. `waterOver` is out.
- Tests: hub-loop-bridge 6 of 6; roadside-index 7 of 8, the red the same 48 as before.
- **Not seen running.** One picture of this shot at 8.9 s and one at 1.8 s, his hub closed. **Wrong if** any streak lies on the deep water, or a shadow bends oddly at the bank.
- Still open, and not in it: the bank's thin black lines and the cut block of shadow (1 and 2 above).

## 15:07: both mended and seen; `lib-lamp-shadows` 8c9525cf is ready to join
- **The streaks:** gone from his shot at his moment, `C:/consonance-scratch/lib-from-L-1225/lamps/river_before_after.png`.
- **The bank's black lines:** cause proven by leaving one sheet out: two sheets met there, each cut off pixel by pixel. Now one sheet, cut on the water's line (`bridgeshade.js`); 14 pieces hold the same ground, every inner edge shared by two triangles. Seen clean, enlarged four times, in his 13:18 light: `bank_before_after.png`.
- Tests: 35 of 36 in hub-loop-bridge, roadside-index, roadside-bridge; the red is the old one, 48 over, 13 draws far by night.
- **Not seen:** any of it moving; other bridges; night. Faint curved lines at the far bank, left in that shot, not explained. The cut block of shadow by the lamp's rock: not seen in the new pictures, not looked for by itself. Lamp shadows across the brown slab: not mended.
