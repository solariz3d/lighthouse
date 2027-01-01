# The sliding shadow on far rock in Assetto: cause and cure (researcher 3, 2027-01-01)

Marks: CHECKED = I opened the file, or computed it from the map's own files or today's pictures. INFERRED = my reckoning. GUESS = nobody has tried it. Nothing was run in the game for this page.

## 1. The answer
1. **The floor we hold far rock to is too low for the light the game really works in.** `light.js` writes 0.68 as "full sun", reckoning that the patch squares our byte; in linear colour it raises it to about the 4.4th power, so 0.68 comes out as about 0.28 of the sun, and every wall at the floor goes dark where the far ring ends.
2. **The cure is one number: `FAR_SUN` from 0.68 to 0.84, no frame cost, and it can be tried today by changing bytes in a copy of the map, with no new write of the world.**
3. The factor of 3 is a real second fault (near copies of the finest canyon tiles), but it did not cause what was photographed: the three walls measured carry the floor at every distance.

## 2. What we already had
- `loop/result_far_shadows_2027-01-01.md`: the measurement. `research/far_shadows_in_assetto_2027-01-01.md`: the ring, the fallback formula, five cures.
- **Two corrections.** (a) Its "likely source" (copies chosen by written distances) is not it for w021, w034 and w042, see 3b; that is also why `LAND = 1` changed nothing. (b) The ring is not 1,500 m round the camera: it is a square box seen from the sun, see 3c.
- Exporter read at `C:/consonance-scratch/r-d990-land` (8f322f8c, the same as origin/main). The checkout in Downloads is older and has no `worldcarry.js`. The open canyon branch (`b-d1007-land`) does not touch `light.js`, `vao.js` or `worldland.js`.

## 3. What is new

**a. From our share to the game's sunlight, line by line.** CHECKED.
1. `src/export/worldland.js:91`, `stepsOf`: each copy gets `far` 1, 0.5 or 0, from written distances.
2. `src/export/worldlook.js:171`, `shade`: `far` 1 gives `max(sky, FAR_SUN)`, 0.5 half of each, 0 the sky alone. A mesh that is not land gets `far` 1 if it comes in at 900 m or later (`FAR_FROM`, `:21`).
3. `src/export/look/light.js:14, 24`: `FAR_SUN = 0.68`, because 3 x 0.68 - 1 is just over 1.
4. `src/export/look/vao.js:9`: the byte is 255 x the square root ("the patch squares it again"). 0.68 becomes 210.
5. `src/export/worldcarry.js:63`: that byte goes into the piece's points, at byte 32 of 44.
6. The patch, `recreated/include_new/ext_vao/_include_vs.fx:14`: `pow(byte * mult + add, GAMMA_VAO_EXP(extVAOExp))`; `base/_gamma.fx`: `GAMMA_VAO_EXP(X)` is **2.2 x X in linear colour**, X otherwise.
7. `base/_include_ps.fx:134`: fallback sun = `saturate(min(VAO, SSAO) * 3 - 1)`. `ext_shadows/_include_ps.fx:464-465`: outside all rings the sun is that fallback and nothing else; `:500-502`: near the last ring's edge it blends to it.

With exponent 2, byte 210 gives full sun. With 2 x 2.2 = 4.4 it gives 0.425, and 3 x 0.425 - 1 = **0.28**. Our own look reckons in linear colour (`look/rules.js:5`; `air/style.js:276` asks for it), and `vao.js` was never told. (Shader copy: `Z:/consonance/a-d990/ref/shaders/acc-shaders-master`; source https://gitlab.com/ac-custom-shaders-patch/public/acc-shaders .)

**b. The bytes the map carries.** CHECKED, read from `Z:/consonance/lib-tour-0101/t180b_tour_shade/extension/carry`.
- Round the middles of w021, w034 and w042 the same copy is shown from 600 to 3,200 m. Its median byte is 210, and every point is "full sun" by exponent 2. So nothing changes copy there.
- By exponent 4.4, 74, 99 and 97 % of those points get less than half the sun.
- All land shown past 1,500 m: 57 to 80 % of its points under half the sun by 4.4, against 0 to 8 % by 2. Hence "lots of that around multiple locations".
- w021 at 9:30, redness of the wall (red less blue): 79 inside the ring, 40 outside, 26 in full shade (the afternoon row, so not the same hour). (40 - 26) / (79 - 26) = 0.26, near the 0.28 foretold. INFERRED from a rough measure.

**c. Where the edge lies.** The shader asks whether a point is inside the ring's box as the sun sees it (`:328`, `:456`). With the sun straight overhead at 12 (the visit's own line) and 15 degrees an hour east to west (my assumption), a box 1,500 m each way ends at:

| wall | 12:00 | 9:30 | 13:28 |
|---|---|---|---|
| w021 | 1,506 (seen: between 1,400 and 1,550) | 1,898 (between 1,900 and 1,700) | no sun on it |
| w034 | 1,553 (fades 1,400 to 1,700) | 1,957 (half at 1,900) | no sun on it |
| w042 | 1,655 (little sun) | 2,086 (between 2,600 and 2,100) | 1,786 (half at 1,700, dark at 1,900) |

With the ring at 2,000 m, w042 at 13:28 ends at 2,381: lit at 2,100, as seen. So the belt is the ring's edge, it moves with the camera and with the hour, and the lower the sun the farther off it lies along the sun's way.

**d. One thing does not fit.** w042 in the afternoon is lit at 2,600 and 3,200 m, the same in all three ring settings, where I foretell about 0.28. Those two eyes stood 65 and 97 m up, the others about 8 m. GUESS: the patch makes the far ring larger with height.

**e. "Ring off: no belt" does not show our byte is good.** With the ring off the shader's numbers for it may be nought, and then a point counts as inside and lit. INFERRED from `:428, :456, :174`; the numbers are set in the closed part.

**f. Screen-space shade** also enters that `min`. SSAO variants are off in his settings (CHECKED: shipped `extra_fx.ini` has ASSAO and HBAO at 0, his own file turns neither on). A profile that turns HBAO on could darken far rock again.

**g. No setting from a track found.** The documented keys have `CAST_SHADOWS` and `DISTANT_SHADOWS`, nothing for the fallback, the exponent or the ring's distance (https://docs.acstuff.club/configs/shader-replacements). The wiki's page on vertex shade names no exponent either (https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki/Tracks-%E2%80%93-Vertex-AO).

**h. Frame time, from today's visit.** CHECKED, mean of 30 stops each, card ms: ring 1,500 2.47; ring 2,000 2.55; ring off 2.53. One run each and in order, so these differences are noise-sized. Changing bytes cannot cost a frame.

## 4. What to do, in order
1. **Try it on a copy, no new write. Small.** In a copy of `t180b_tour_shade`, for every land piece in `extension/carry/carry.list` (kind has 8) with byte 210 or more at offset 32 of a point, raise it to at least 234; leave lower bytes alone, those are near copies. A short script; the list's layout is at `worldcarry.js:105-110`. Then the visit in section 5. Tells in one opening whether cause and cure are right. **Wrong if** w021 and w034 at 9:30 still lose more than a quarter of their redness between 1,200 and 2,200 m.
2. **`FAR_SUN = 0.84`. Small.** `src/export/look/light.js:7-8, 14`, and the wrong comments there and in `vao.js:5`. By 4.4 that is 0.685, 3 x - 1 = 1.05; by 2 it is also full sun, so it holds in either colour mode. `test/export_look_light.test.js:12` asserts 3 x 0.68 - 1 >= 1, which is the mistake itself: it must reckon from the byte with the 4.4. Comes with the next written map (D1007's). **Side effect to look at:** most walls carry the floor near by too, so their shaded side gets about 1.6 times the sky light it has now; that is the 0.68 first meant. **Wrong if** canyon shade looks flat close up.
3. **Count in the stretch for the land. Medium.** `worldland.js:83-92`: give `stepsOf` the factor the land is shown at (`LAND`, which `worldcarry.js:89` already reads), and set `far` 1 where `to * shown + half > REACH`. The finest tiles (1.25 m) need one more step or their near soft dark is lost: a second copy from 199 m (written from 425, shown from 1,275), still in the near skin, held to the sun. `skin` must then go by distance, not by `i === 0`. Cures the 1,368 near pieces shown to 1,800 m (59 % of their points under the old floor) and the 189 half-held ones shown to 3,450 m. The extra copy may be thinner, so no frame cost expected; more on the disk. `test/export_worldland.test.js:41` asks only the unstretched case: add the stretched one. **Wrong if** a line of changed shade shows at about 1,275 m. **If the patch's own streaming is chosen instead (page 1, action 4)** the factor is 1.5: no extra copy, only the half-held ones go to 1.
4. **The same for what is not land. Small.** `worldlook.js:21, 171` and `worldpoints.js:48, 59`: those pieces are shown at 1.5 times, so `FAR_FROM` 900 should be a rule on where a piece goes out. Of 4,951 pieces that come in before 900 and are seen past 1,500, 29 % of the points get under half the sun. **Wrong if** buildings turn flat in the middle distance.
5. **Keep the ring at 1,500.** 2,000 only moves the edge, and it is the player's own setting.
6. **A sun mask by script: only if he still sees shade vanish** (rock in true shade turns lit past the ring; with the cure that is stronger than today, full sun in place of 0.28). Large; cost not known.

**Alternative to 2:** make `vao.js` `byteOf` the 4.4th root, so that every share comes out as meant. The floor's byte is the same 234, but all near soft dark gets much lighter (a share of 0.33 is 0.09 in the game today). Closer to the hub, and a large change of look: try it on a copy, his eye decides.

### Is the 3 wrong anywhere else?
| Where | Wrong? |
|---|---|
| `worldland.js:91` `far` | yes, action 3 |
| `worldland.js:91` `casts` | counts written metres; copies first shown at 5,850 m still cast. Waste at most, if the patch does not drop them itself. Not measured |
| `worldland.js:91` `off` (how much a copy may be thinned) | on the safe side: copies are about 3 times finer than the 2-dot rule asks. Possible triangles to win; not counted |
| `worldland.js:83` `UNDER_ROAD` | safe: roads are stretched by 1.5 to 2.5 and the land by 3, so the land is held closer than it needs to be |
| `worldlook.js` `FAR_FROM`, `worldpoints.js` | the 1.5 is missing, action 4 |
| `worldwrite.js:68` shadows of light far copies | written metres against `REACH`, same kind, 1.5; harmless or a little waste |
| `worldcarry.js:88-90` `heldAt` | right, it counts the stretch |

## 5. One short visit that shows it round the whole map
- 12 walls or more from `Z:/consonance/lib-tour-0101/shade.py` (90 stay in sight), spread over the map, at least four to a side, **each in the sun at the hour it is taken**: today w021 and w034 had none in the afternoon and told nothing there.
- Per wall 1,200, 2,200 and 3,000 m, every eye at the same low height (3d). At 9:30 a wall along the sun's way needs more than 1,900 m to be outside the box; 2,200 is outside for all three above.
- Two hours: 9:30 and one in the afternoon, the clock read back from the game.
- 12 x 3 x 2 = 72 stops. Today's 175 took 1,226 s, 7 s each: about 8 and a half minutes, and the loading (1.6 min to the first picture today) and the copying before it.
- **Cured if** redness at 2,200 m is at least three quarters of that at 1,200 m on every sunlit wall (today w021 0.50, w034 0.49). Haze alone took w042 from 40 to 33 between 2,100 and 3,200 m, so 3,000 m is for looking, not for the limit.
- Last, one drive at speed past several, for his eye.

## 6. Guesses, set apart
- The far ring grows with the camera's height (3d).
- A floor a little higher (0.86 to 0.9) if 0.84 leaves a faint edge; it lightens the shade more.

## 7. What I could not find out
- The exponent the patch really uses for a track (`extVAOExp`) is set in its closed part. The 2 is our own earlier comment, the 2.2 is in the public shader, and public code may differ from build 4302. The darkness seen fits 4.4 and does not fit 2 or 2.2. Action 1 settles it.
- Which weather style ran in today's visit: its record says none was named. I take it to have been in linear colour.
- Why w042 is lit at 2,600 m in the afternoon, beyond the guess.
