# World scale for speed: props, environment and road texture at 400-900 km/h

Pane O (seat 8bcb0f46, machine L), 2026-12-14. RESEARCH ONLY, no build. The order is stage 5 (10:14:45Z) plus addendum 1 (10:15:50Z, part (e)). His words are in `exo_memory/loop/plan_world_in_builder_2026-12-14.md`: 04:13 at :29-33 and 04:15 at :35-37.

**How this was read.** Every cited claim carries the URL I read it from. I fetched each page as text: with curl and tag-stripping; with `pdftotext` for PDFs; with `action=raw` for Wikipedia. Then I pulled the quoted lines by keyword. The reader is `C:\consonance-scratch\o-l365-scale\rd.sh`, and its text copies are kept beside it. A search snippet alone was never cited.

**What I could not read:**
- These pages block a plain fetch or render in JavaScript: the Coventry GFOV paper; the Formula Fusion interview on unrealengine.com; TxDOT's lighting manual; the FHWA lighting handbook; the National Academies human-factors chapter.
- These are PDFs with no text layer: the LA street-tree PDF; the Oakland street-tree PDF.

None of them is cited.

**Kinds of statement.**
- `calc:` is my arithmetic, with the inputs named.
- `inferred:` is a reading of the sources, not a finding in them.
- B measures the community tracks' props and road tiling (p-l365-scale-B). This file does not repeat that work. It gives the real-world side and the reasons.

---

## (a) How speed of self-motion is perceived

**Edge rate is the stronger cue; global optic flow rate adds to it.**
> "Results indicated that edge rate and global optical flow rate had additive effects on magnitude judgments, with edge rate accounting for a larger portion of the variance."

> "Evidence indicates that the effectiveness of global optical flow rate varied with the control of flatness cues."

Edge counting was blocked by a second task, and "the presence of this task did not reduce the effect of edge rate".
Source: Larish & Flach 1990, https://corescholar.libraries.wright.edu/psychology/367

The two cues, as they apply to this world:
- **Edge rate** is how many edges pass per second: speed ÷ the spacing of the things that pass. Posts, lamps, trees, kerb blocks, road marks and texture features all count.
- **Global optic flow rate** is speed ÷ eye height, in eye-heights per second.

inferred: neither cue measures speed directly. Edge rate gives speed relative to the spacing of the world. Optic flow rate gives speed relative to the eye's height above it.
- If the whole world is built k times too big, at the same speed, both cues fall by k: posts k times further apart, everything k times further from the eye.
- So 900 km/h through a world built 2× too big gives the eye the same two numbers as 450 km/h through a true-scale world.

That is the mechanism under his 04:13: "the environment is way too big and it takes away from the actual speed cars are going". The paper gives the mechanism, not that sentence.

**Speed underestimation in simulators.**
- > "converging evidence shows that the attenuation or absence of the engine sound leads drivers to underestimate speed"
- > "This study confirmed previous findings that speed underestimation is particularly evident at high speeds and when the auditory feedback is absent."
- > "Wang and Wang (2012) showed serious underestimation of speed at 120 km/h"
- > "Because speed perception relies heavily on visual cues (optic flow), it is fundamental to evaluate how many of these cues are available in each driving scenario."
- The lateral stream is named as the better cue: drivers at night "focus more on the lateral visual stream ... which is a better visual cue for estimating driving speed".

Source: Frontiers in Psychology 2024, https://www.frontiersin.org/articles/10.3389/fpsyg.2024.1391271/full

inferred: a game screen already starts with underestimation:
- no vestibular cue;
- often a narrow field of view;
- usually a quiet engine at 400-900 km/h.

An oversized world stacks a second underestimation on top of the one the medium already has.

**Field of view.**
- The Coventry paper on geometric field of view and perceived speed would not load (portal blocked).
- No figure on the size of the effect was found in a read source.

**Eye height** (the h in the optic flow rate).
- The AASHTO design eye height is 1.08 m: "The eye height and object height used for determining the sight distance in the AASHTO Green Book is 1.08 m and 0…"
- The Canadian guide uses 1.05 m: "measured from an eye height of 1.05 m".

Source: TAC, https://www.tac-atc.ca/wp-content/uploads/ho.pdf

No read source gave a racing-car eye height: not found.

calc, the flow rate at a 1.08 m eye:

| speed | eye-heights per second |
|---|---|
| 400 km/h | 103 |
| 650 km/h | 167 |
| 900 km/h | 231 |

inferred: a lower camera raises this figure. That is why the low bumper camera reads faster (see (c)).

---

## (b) Real sizes and spacings (read)

**Grass**
- Lawn mowing heights by species run from ½ in to 3 in, about 1.3-7.6 cm. They are mown when the grass reaches up to 4½ in, about 11 cm.
  Source: UC ANR, https://ucanr.edu/node/125744/printable/print
- A road verge left to grow, in one London borough's policy: "Grass is allowed to grow to an average uniform height of 300mm."
  Source: https://brent.gov.uk/environment/trees-hedges-grass-and-overgrown-gardens/grass

**Shrubs**
- Not found in a read source. A height range for roadside shrubs is still owed.

**Trees**
- A tree is "a woody perennial plant which can attain a stature of 6 metres or more on a single stem" (Alan Mitchell's definition).
  Source: https://en.wikipedia.org/wiki/Tree (read raw)
- Street-tree classes from a South Australian road agency's species table:
  - "Large Trees (Height 12+ metres)";
  - "Medium Trees (Height 8 to 12 metres)";
  - "Small Trees (Height 5 to 8 metres)";
  - canopy spans per species of about 3-10 m, and spacings of about 6-12 m.

  Source: https://www.dit.sa.gov.au/?a=1412052 (PDF)

**Lamp posts**
- Not found in a read source. TxDOT's and FHWA's pages would not render.
- Search snippets alone, not cited: 40 ft (12 m) poles at 220 ft (67 m) on freeways, and "pedestrian-scale" lighting under 25 ft (7.6 m).
- Owed: one readable lighting standard.

**Barriers (W-beam guardrail)**
- > "a standard wood post W-beam guardrail system installed to a 762-mm (30-in.) top mounting height"
- The newer system is 787 mm.

Source: MwRSF, https://mwrsf.unl.edu/q&a/attachments/3db3e4edc03cdf94152d1084e7415673.pdf

**Fence posts**
- Line posts are "usually 3 to 6 meters (10 to 20 feet) apart".
- Braced posts are "every 50 to 300 meters".

Source: https://en.wikipedia.org/wiki/Agricultural_fencing (read raw)

**Building floors**
- "residential towers may have 3.1 m (10 ft 2 in) floor height for apartments, while a commercial building may have floor height of 3.9 m".
  Source: https://en.wikipedia.org/wiki/Storey (read raw)

**Windows**
- Not found in a read source.

**People**
- No single modern world mean was found in what I read.
- The article quotes population means of 166-183 cm, for example "176 cm … for males and 166 cm for females".
  Source: https://en.wikipedia.org/wiki/Human_height (read raw)

**Cars**
- Formula One maximum width: "reduced to 2000 mm in 1994".
  Source: https://en.wikipedia.org/wiki/Formula_One_car (read raw)
- AASHTO's design figures behind its eye height: average vehicle heights "decreased to 1.30 m" with eye heights "to 1.08 m". This is a search snippet, not cited as read. The 1.08 m above is the read figure.

---

## (c) How the fastest games and films scale their worlds (mood and facts only)

**Film**, from a cinematographer's read account. Source: Neil Oseman, https://neiloseman.com/?p=6289
- > "Parallax is incredibly important when shooting action – the concept that objects closer to the camera seem to move faster than those further away."
- > "If there had been bushes or poles in the foreground, zipping past close to camera all the time, the side-on tracking shots would have been much more effective."
- The weak shots had "little except the occasional telegraph pole passing close to them".
- The car-mounted shots "look better, because we are close to the surface of the road, which therefore appears to zip by very quickly".
- The counter-case: a long-lens pan "completely eliminates parallax". That reads as speed by a different means: the background streaks behind a held subject.

**Motion blur in games.**
> "Many modern video games feature motion blur, especially vehicle simulation games"

> "a video game with a frame rate of 25–30 frames per second will seem staggered, while natural motion filmed at the same frame rate appears rather more continuous."

Source: https://en.wikipedia.org/wiki/Motion_blur (read raw)

**Games, specific studios (Wipeout, F-Zero, Formula Fusion): not found in a read source.**
- The Formula Fusion developer interview, which a snippet says names streetlights, poles and fences as speed context, is JavaScript-rendered and would not load as text. It is not cited.
- No developer postmortem on trackside scale was read.

inferred, the mood across what was read:
- small, slim, near, frequent things sell speed;
- big, far, sparse things kill it;
- the road surface is the nearest texture of all.

That matches (a): near means a high flow rate, and frequent means a high edge rate.

---

## (d) A proposed scale sheet, and the test strip

### The scale sheet

The proposal:
- Build true size: the figures in (b), not "game size".
- Choose spacing on purpose, by the edge rate it gives at speed.

calc, for edge rate = speed ÷ spacing:

| object (true size, source in (b)) | spacing | at 400 km/h | at 650 km/h | at 900 km/h |
|---|---|---|---|---|
| fence line posts, about 1.2 m tall (inferred) | 3 m | 37 /s | 60 /s | 83 /s |
| lamp posts | 40 m (proposal) | 2.8 /s | 4.5 /s | 6.3 /s |
| street trees, small 5-8 m, medium 8-12 m | 6-12 m (DIT) | 9-19 /s | 15-30 /s | 21-42 /s |
| guardrail posts, 0.76-0.79 m rail | not read (owed) | | | |

The rows:
- **Grass**, at true height: 1.3-11 cm mown, up to 30 cm verge. A blade 30 cm tall in a game is already a long verge.
- **Shrubs:** owed.
- **Trees**, by class: small 5-8 m, medium 8-12 m, large 12 m and up (DIT).
- **Guardrail:** a top height of 0.76-0.79 m (MwRSF).
- **Fence:** line posts 3-6 m apart.
- **Building floors:** 3.1 m residential, 3.9 m commercial (Storey).
- **People:** about 1.66-1.83 m.
- **Car width:** 2.0 m at most for Formula One.
- **Lamp posts:** owed (no standard was readable).

**The frame-rate ceiling.** At 60 fps the car moves:

| speed | per frame at 60 fps |
|---|---|
| 400 km/h | 1.85 m |
| 650 km/h | 3.01 m |
| 900 km/h | 4.17 m |

inferred: a row of identical objects spaced under twice the per-frame travel (8.3 m at 900 km/h and 60 fps) is above the strobe limit. It can stand still or run backwards, the wagon-wheel effect ((e) below). At 900 km/h, 3 m fence posts flicker rather than stream.

Therefore:
- keep true-scale frequent props;
- break their exact period: jitter the spacing ±20 % (a proposal, untested);
- or rely on motion blur.

The sheet is true size plus deliberate spacing. It is not "make things smaller".

### The test strip (spec for his eye; nothing built)

**Scene.**
- One straight, 2.5 km, flat and level.
- His track width.
- The camera at the car's driving eye. Plus one low bumper camera at about 0.5 m: a proposal, the film counterpart in (c).

**Layout.** Five 500 m blocks in one run, so one clip compares them:
1. true scale, from the sheet, spacing jittered;
2. everything 2×;
3. true scale again;
4. everything 3×;
5. true-scale props on a 2× road texture (the (e) case).

Each block has the same props on both sides:
- grass verge;
- 3 m-post fence;
- street trees of the three classes at 6-12 m;
- lamp posts at 40 m;
- a guardrail;
- one three-storey façade (3.1 m floors) set back 20 m;
- one standing person.

**Filmed.**
- 400, 650 and 900 km/h at 60 fps; plus 900 km/h at 144 fps, for the strobe question.
- calc, a 2.5 km run takes 22.5 s, 13.8 s and 10.0 s. 2 km at 900 km/h is 8.0 s, as the order says.
- Stills at block centres.
- Clips are named by speed and block. No timing figures: it is a look pass.

**His call.** Which block "feels like the number on the speedo" at each speed, and whether the true-scale block strobes at 900 km/h.

**Falsifier.** If he picks the 2× or 3× block as the truest at 900 km/h, then true scale is not the answer for this game, and the sheet's sizes change.

---

## (e) Road-surface texture scale at speed

**Texel density.**
- One vendor guide gives example densities:
  > "First person (games from the first person perspective): e.g. 10.24 Third person … e.g. 5.12 Top Down … e.g. 2.56 or smaller."
  These are pixels per cm, so 1,024 and 512 px/m.
  Source: Maxon, https://help.maxon.net/c4d/en-us/Content/html/Texel_Density.html
- No official standard was found in a read source.

**Tiling period.**
- No read source gives a road tiling period. B is measuring the community tracks' road tiling (p-l365-scale-B).
- inferred: his "scaled too large" is a road whose aggregate, cracks and patches are drawn at 2-5× real size.
  - By (a), that lowers the road's edge rate by the same factor, on the surface nearest the eye. The nearest surface carries the highest flow rate in the scene.
  - So an oversized road texture costs more perceived speed than an oversized tree far off.

**What reads as depth.** Not found as a finding in a read source. inferred, from (a) and the mip-mapping and anisotropy notes below:
- fine true-scale grain gives the surface its texture gradient, because detail shrinks with distance;
- a few larger, non-repeating marks (patches, seams, repairs) give countable edges;
- one tile of "big detail" gives neither.

**The counterweight: strobe.**
- calc: at 900 km/h and 60 fps the road moves 4.17 m a frame.
- Temporal aliasing is the wagon-wheel effect: "a result of temporal aliasing". If the next spoke lands just short of the last one's place, "a viewer will perceive the wheel to be rotating backwards".
  Source: https://en.wikipedia.org/wiki/Wagon-wheel_effect (read raw)
- inferred: a repeating road feature with a period under twice the per-frame travel (8.3 m at 900 km/h, 3.7 m at 400 km/h, both at 60 fps) can strobe the same way.
  - Exposed: transverse marks, joints, regular patches.
  - Safe: random grain, which has no period to alias.
- The rule follows: keep the fine detail random, and keep any regular transverse marks spaced over about 8.3 m at 900 km/h and 60 fps, or jittered.

**What each filter does to "dense".**

- **Mip-mapping** (source: https://en.wikipedia.org/wiki/Mipmap, read raw):
  - each level is "a factor of two smaller than the previous";
  - mips "reduce aliasing artifacts", including "Moiré patterns that occur at large viewing distances", "at the cost of 33% more memory";
  - inferred: past a few metres down the road, fine dense detail is averaged into a flat tone. Dense detail lives only near the car.
- **Anisotropic filtering** (source: https://en.wikipedia.org/wiki/Anisotropic_filtering, read raw):
  - "improves the appearance of textures, especially on surfaces viewed at sharp angles";
  - "counteracting the blur introduced by mipmapping";
  - when "rendering a horizontal plane at an oblique angle to the camera", plain minification gives "insufficient horizontal resolution";
  - inferred: a road seen from a 1 m eye is that oblique plane. High anisotropy keeps the dense detail readable further ahead, so it is the setting that lets a dense texture pay off.
- **Motion blur** (source: https://en.wikipedia.org/wiki/Motion_blur, read raw):
  - "In computer animation this effect must be simulated";
  - inferred: blur smears detail along the direction of travel. Fine grain near the car becomes streaks, which read as speed. Detail that runs across the road blurs out first. Detail that runs along it (lane lines, longitudinal cracks, seams) survives.

**The proposal, untested.** A road texture at true aggregate scale (about 1,024 px/m near the car). A second, larger layer of non-periodic marks whose regular parts are spaced over 8.3 m. Anisotropic filtering high, and motion blur on. Block 5 of the test strip shows the 2× road against the true one.

---

**Owed, for a second pass:** lamp-post height and spacing from a readable lighting standard; shrub heights; window sizes; guardrail post spacing; a racing-car eye height; one game studio's own statement on trackside scale.

---

## (f) The car as the ruler (his 04:39, plan :47-49)

Read the same way as (a)-(e), one pass. `calc:` is my arithmetic. `inferred:` is a reading, not a finding.

**Why the car works as the ruler.** The depth-perception literature names it.
> "people are generally familiar with the size of an average automobile. This prior knowledge can be combined with information about the angle it subtends on the retina to determine the absolute depth of an automobile in a scene."

Source: https://en.wikipedia.org/wiki/Depth_perception (read raw, "Familiar size")

Relative size, from the same page: "If two objects are known to be the same size (for example, two trees) … relative size cues can provide information about the relative depth".

inferred: every object of known size next to the track is a second ruler. If it is built wrong, the eye's two rulers disagree, and the world reads as too big or the car as too small.

**The reference car (read).**

| car | length | width | height | source |
|---|---|---|---|---|
| Bugatti Chiron | 4,544 mm | 2,038 mm | 1,212 mm | https://en.wikipedia.org/wiki/Bugatti_Chiron |
| Rimac Nevera | 4,750 mm | 1,986 mm | 1,208 mm | https://en.wikipedia.org/wiki/Rimac_Nevera |
| Koenigsegg Jesko (Attack / Absolut) | 4,626 / 4,845 mm | 2,030 mm | 1,210 mm | https://en.wikipedia.org/wiki/Koenigsegg_Jesko |

All three are read raw from their infoboxes. The order's 4.5-4.8 m and 1.1-1.2 m hold, and every height read is 1.21 m.

The ruler used below: **L = 4.6 m, H = 1.21 m, W = 2.03 m**. calc: the three cars' lengths are 0.99-1.05 L.

**Which objects a driver judges size and speed against.**
- The read sources name:
  - posts and bushes passing close: Oseman, (c);
  - edges passing in general: Larish & Flach, (a);
  - the lateral stream: Frontiers, (a);
  - the automobile itself: familiar size, above.
- No read source ranks kerbs, signs or doors as speed cues: not found.

inferred: they are in the table because each has a size every driver knows, and each sits beside the track.

**The table: real size as a ratio to the car.**

| object | real size (read) | ratio to the car (calc) | source |
|---|---|---|---|
| lane line, dash and gap (Canadian two-lane use) | 3 m dash, 7 m gap | dash 0.65 L, gap 1.52 L, cycle 2.17 L | https://en.wikipedia.org/wiki/Road_surface_marking |
| lane width (German Autobahn) | 3.75 m | 1.85 W | https://en.wikipedia.org/wiki/Lane |
| kerb face (street) | 6 in (152 mm) is the height past which it "may prevent the full opening of car doors" | 0.13 H | https://en.wikipedia.org/wiki/Curb |
| barrier kerb | 14 in (356 mm), "much higher than standard curb" | 0.29 H | https://en.wikipedia.org/wiki/Curb |
| race-track kerb (rumble kerb) | not found in a read source | | |
| guardrail (W-beam), top of rail | 762-787 mm | 0.63-0.65 H | MwRSF, (b) |
| stop sign, across | 750 mm (UK and NZ, smallest); 30 in (762 mm, US) | 0.62-0.63 H | https://en.wikipedia.org/wiki/Stop_sign |
| fence line posts, spacing | 3-6 m | 0.65-1.30 L | Agricultural fencing, (b) |
| person | 166-183 cm (population means quoted) | 1.37-1.51 H | Human height, (b) |
| door (US residential exterior) | 36 × 80 in (914 × 2,032 mm) | 1.68 H tall, 0.20 L wide | https://en.wikipedia.org/wiki/Door |
| storey | 3.1 m residential, 3.9 m commercial | 2.56-3.22 H | Storey, (b) |
| trees: small, medium, large | 5-8 m, 8-12 m, 12 m and up | 4.1-6.6 H, 6.6-9.9 H, 9.9 H and up | DIT SA, (b) |
| grass: mown, and a verge left to grow | 1.3-11 cm; up to 30 cm | 0.01-0.09 H; up to 0.25 H | UC ANR and Brent, (b) |

**How to use it (inferred, for the builder).** Model every prop in car units:
- a person stands about 1.4 car-heights;
- a door is 1.7 car-heights;
- a storey is 2.6-3.2 car-heights;
- a small tree is 4-7 car-heights;
- grass is under a tenth of a car-height when mown, and a quarter when left long;
- the guardrail is about two-thirds of the car's height.

His named failures, "grass being way too big, trees being wayy to massive", become checkable numbers: grass over 0.25 H, or a small tree over 6.6 H, is oversized. B's measured props (p-l365-scale-B) can be read against these columns.

**Not found:** race-kerb width and height, sign-post heights, window sizes.
