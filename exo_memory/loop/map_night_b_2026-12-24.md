# Map: the night, look B (librarian, L, 2026-12-24 02:20; from "mix" to B at his word 02:19)

## READ FIRST
1. **His words.** 12-24 01:48: "the lighting at day looks rlly good, but nighttime is lack luster, not BAD, but not as good". 02:18, on the page: "A looks good, but i also like how B is a tad bit darker, maybe a mix between the two". **02:19, the last word: "nah b is better"**. 12-14 04:02 (`briefs/t180_home_launcher.md:680`): "i actually dont like the post processing effect it makes the dark not rlly dark, i dont like that".
2. **What he saw:** https://claude.ai/artifact/XejKmAaK6AHF1ad68aebt2 ; pictures `C:/consonance-scratch/lib-night-out/a`, `b`, `now`.
3. **The start:** `C:/consonance-scratch/lib-night-out/look_b.patch`, on 99f0265: exactly what he saw as B. A quick mock of mine. Leave `look_mix.patch` alone.
4. Night exteriors in film: a cool, directional moon as the one key, fill well under it, warm lamps already in the scene as the contrast (search summaries only, pages not opened: nofilmschool.com/tips-shooting-night-exteriors; studiobinder.com/blog/film-lighting-techniques).

## Why it was flat (read in `app/home/world/outside/sky.js` at 99f0265, and seen in the pictures)
`airNodes` `plain` added a brown glow to the night's horizon, brightness 0.058 with it. Sand under a full, high moon was 0.021, rock 0.009. All far land faded into something brighter than itself. By day haze is 0.64 and sand 0.49.

## Must do
**The night of look B, on the new land, in his hub.** *Test of it: his eye, the same five views beside the B he picked: as dark as that, or he says so.*
- The numbers of the patch as they are. What is added below may not make the picture brighter as a whole.
- **The hub's warm light on the sand** is one round formula in `lit` (`outside/desert.js`), switched on by the night's own number, `nK`. Make it the hub's own: it comes on with the ring of light inside (`uRing`), and it falls through the openings, not evenly.
- **The brown band behind the far ranges** in the valley view: `farBand` still mixes in a warm colour by night.
- **The flats** (view 5) are still plain: what the low view lacks is shape in the sand. By day the ripples do it. Look why the moon does not draw them before adding anything.
- **A thin moon and no moon:** set the clock to one. It is darker, and the hub, lamps and stars carry it; it must not turn brown or black. Not looked at by me.
- Dusk stays as he has it: he likes the day. Check one picture at 3 degrees.

## Seams
- `outside/sky.js` is free (chair, 01:55). `outside/desert.js`: P, O, E and B have lines there; mine are two, `clNight` and `lit`. `roadside/index.js` is P's: one number, `POWER`.
- The hub inside takes the same moon through `hub/sun.js` `applySky`: look once inside at night with cars.
- B's Ring pictures at night are with the old sky; they are taken again on this one.
- Speed: one `exp` more in `lit`. Nothing else is new.

## Absent
No figure for the frame with the patch. No picture of a thin moon, of the inside, of dusk. B is dark already: a thin moon is the first thing to look at.
