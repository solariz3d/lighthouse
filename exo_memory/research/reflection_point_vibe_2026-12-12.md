# The Reflection Point's vibe: what trip reports see and feel, and how speed is seen, for a realm of LIGHT (L344 P, machine L, 2026-12-12)

Research only; nothing in the product was touched. It is written for A's L337 build.

**His ruling comes first, and everything is weighted to it** (brief `exo_memory/briefs/t180_home_launcher.md` :398, 02:51): *"a void of light and wispy elegant silky flowing streaks and abstract shapes of an infinite realm, the racing ether, the seat of the racing gods beyond time"*. It is LIGHT, not a dark void. That overrides the "colour on black" reading in E's L339 §4-§6.

**His ask** (:402, 02:52): *"research trip reports of DMT and even high doses of acid to get an idea for the type of abstract design and vibe i want, mixed with the energy of racing and the love of the drive"*.

**What this extends.** E's `research/reflection_point_hub_2026-12-12.md` §4 (:218-271) already cites Lawrence 2022, Michael 2021, Timmermann 2018, Bressloff 2001, QRI, the Greys and Amaringo. None of those is repeated here; the sources below are new to the room.

**Drivers.** By his 02:55 ruling ("not as research ... as invoking them here, in the room") this file has no drivers' words. A racing reader returned one driver's own account of a qualifying lap before the ruling. It is left out, and not reused.

**Labels.**
- Quotes are verbatim, read through fetch agents that returned exact extracts. The agents were told to drop anything their tool gave only as a summary, and they did.
- `inferred:` marks my reasoning and names what would check it.
- **Cost classes** refer to E's measured table (`reflection_point_hub_2026-12-12.md` :138-152), taken on L at 1707×1040 ×1.5 and 240 Hz on the ~50 % High baseline (46.7 % GPU):
  - **~0**: rows 3, 7, 10 (static shards, screen fracture, folded sky);
  - **cut**: rows 2, 5, 8, 9 (+4.6 to +8.4 % each: the quarter-resolution floor, 24 versions, bloom, god rays);
  - **no**: rows 1, 4, 6, 11 (+8.7 to +39.8 %).
  - The bar leaves about 3 % at rest.

---

## 1. What is SEEN and FELT: first-person trip reports, DMT and high-dose LSD

### 1a. The sources read

- **Albert Hofmann, *LSD: My Problem Child*.** The full text was read at https://www.cs.cmu.edu/afs/cs.cmu.edu/user/ehn/Web/release/problem-child.html. It includes his April 1943 accounts and three first-person reports he reprints:
  - his own 1961 self-experiment, "Polyp from the Deep", 0.150 mg;
  - "LSD Experience of a Painter";
  - "A Joyous Song of Being", which the book attributes to a 25-year-old advertising agent, via John Cashman's *The LSD Story*.
  - The last chapter, "LSD Experience and Reality", was not reached.
- **Gabriel D. Roberts interviewing Rick Strassman, Vice, 2014-04-02,** https://www.vice.com/en/article/bn5je3/blasting-off-with-dr-dmt. These are Strassman's reports of his volunteers' words.
- **Graham St. John, "The DMT Trip and the Mysteries of Hyperspace Travel", Chacruna, 2017-03-09,** https://chacruna.net/?p=1360. It quotes Terence McKenna, Devin James Fry, an Erowid user and a Strassman volunteer; each line below names who said it.
- **Pascal Michael, David Luke and Oliver Robinson, "An encounter with the self: A thematic and content analysis of the DMT experience from a naturalistic field study", Frontiers in Psychology 14, 2023-03-27,** https://www.frontiersin.org/articles/10.3389/fpsyg.2023.1083356. It draws on 36 post-DMT interviews. Only the abstract, introduction and methods were verbatim, so no participant quotes are used.

### 1b. Each element: the words, the technique, the cost

| # | what was seen or felt (verbatim; who, where) | the technique, in three.js r187 WebGPU / TSL | cost class |
|---|---|---|---|
| 1 | **Light as the ground of the place.** "entered into a blissful yellow-white light and merged with it" (Strassman's volunteer Chris, Vice) | The sky is an HDR emissive field well above 1, **yellow-white** rather than blue-white, and tone-mapped to a near-white that keeps a warm cast. It is the background node and the environment at once, so the car is lit by the same light it stands in. | **~0** (row 10's class: an ALU sky) |
| 2 | **White light with a shimmer, and the self gone.** "Suddenly there was white light and the shimmering beauty of unity." / "There was no time, no place, no me." ("A Joyous Song of Being", in Hofmann) | The shimmer is a very slow, low-amplitude noise on the sky's luminance (`mx_noise_float` on direction plus time, ±3-5 %). "No time": every animation runs off one time uniform, slowed to 0.1-0.3× (E §4). "No me": the hub's 2D chrome fades during the flight and returns on arrival. | **~0** |
| 3 | **Colour flooding, folding over itself, in rhythm.** "the radiant colors flooded the room, folding over on top of one another in rhythm with the music." (same report) | **This is his "silky flowing streaks".** Long ribbons, few in number: instanced strips with soft alpha edges and additive emission. They are bent by vertex noise and scrolled along their length, with layers crossing and folding. Their colour is thin and saturated against the white. "In rhythm" leaves a hook for the hub's music, if it plays. | inferred: **~0-cut**. The triangles are few; the cost is additive **overdraw** on a full-resolution frame. Measure a dozen full-screen ribbons with E's harness |
| 4 | **Waves of light running through the body.** "The environment of the room transforms itself into phosphorescent waves, running hither from the feet even through my body." (Hofmann's own 1961 self-experiment) | The floor's emission carries slow radial waves travelling toward the car: `sin(k·dist − ω·t)` over its luminance. As a wave reaches the car, the car's key light lifts a touch (one uniform), so the light seems to pass through it. | **~0** |
| 5 | **Points of light, each one dancing.** "on all of these drops, on every single one of them, the light danced...." (same) | A field of a few thousand light points (instanced quads, two triangles each), each twinkling on its own phase. This is E §3's Kusama form, but bright on bright: gold and white sparks, not dots on black. | **~0-1 %** (inferred from rows 5-6: the cost is triangles) |
| 6 | **The rainbow after the storm.** "very much resembled the rainbow that follows the storm." (same) | The spectrum appears only at edges and thin places: a ribbon's rim, a crystal's edge, the arrival's bloom. It is a hue ramp keyed to fresnel or to ribbon width, never a rainbow sky. | **~0** |
| 7 | **Milky, transparent crystal columns, like a forest.** "Bluish, yellowish, milky, and clearly transparent crystal columns surrounded me like trees in an open forest." ("LSD Experience of a Painter", in Hofmann) | Static columns or shards standing round the car's piece: `MeshPhysicalMaterial` with `iridescence`, a high sheen, and a fresnel emissive for the "milky". **No `transmission`**: a refraction pass is a second scene render. The "transparent" is faked with low opacity plus the environment reflection. This is row 3's static shards, made translucent. | **~0** (row 3) |
| 8 | **Glowing like gems, with happiness.** "it glowed like diamonds and gems of all colors, and an overwhelming feeling of happiness welled up in me." (same) | Sparkle: a tiny RGB split on the brightest highlights only (row 7's mechanism, masked by luminance), so edges flash prismatic. The happiness is the palette: warm, high-key, nothing threatening. | **~0** (row 7) |
| 9 | **A stream of shapes, kaleidoscopic colour.** "an uninterrupted stream of fantastic pictures, extraordinary shapes with intense, kaleidoscopic play of colors." (Hofmann's report to Stoll, 16 April 1943) | Row 10's folded sky, turning slowly, **in a light key**: a pale ivory ground with thin saturated fold lines, not neon on black. | **~0** (row 10) |
| 10 | **The field wavering, as in a curved mirror.** "Everything in my field of vision wavered and was distorted as if seen in a curved mirror." (Hofmann, 19 April 1943) | A gentle screen-space warp of the **background only** (masked off the car by depth): the realm bends, and the car stays true. It is the "mirror" verb (E §0) without a reflection pass. | **~0** (row 7's class: one pass, a few taps) |
| 11 | **Nothing still.** "They were in continuous motion, animated, as if driven by an inner restlessness." (Hofmann, 19 April 1943) | Every set piece breathes: slow vertex displacement (E §4's self-transforming geometry), never fast. | **~0** |
| 12 | **The colours race together into a mandala.** "these colors begin racing together, and it forms this mandala" / "And the chrysanthemum forms and you watch it for like 15 seconds." (McKenna, quoted in Chacruna) | **The arrival.** The flight's streaks converge round the car and close into a slowly turning radial bloom: a polar-coordinate ribbon shader on a disc around and behind the car. It is the place opening its flower at the car. It then relaxes to the resting field. | **~0** (one shader on one disc) |
| 13 | **A place lit by no lamp, iridescent, with high sheens.** "It's softly lit, indirectly lit" / "very brightly colored, very iridescent with deep sheens and very high reflective surfaces" (McKenna, the dome, quoted in Chacruna) | **No visible light sources.** Everything is lit by the environment alone, with high `environmentIntensity` and no shadow maps. The set pieces take iridescence and sheen, and the car's clearcoat mirrors the bright field. The one live light is the car's key (E §6). | **~0** (an environment is a texture fetch) |
| 14 | **A river of mandalas.** "It's like seeing the source code of the universe: a river of vibrating mandalas, geometric shapes shifting and moving." (Devin James Fry, quoted in Chacruna) | **The flight is a river.** The camera travels along a stream of ribbons and folded forms that flow with it, past slit-scan walls of light (E §3's Star Gate), here bright on bright. | **~0** (scrolling emissive planes, during the flight only) |
| 15 | **Flowing, pulsing, immersive.** "interior flowing" and "vivid geometric patterns which may be 2D and pulsating" (Meyer 1992, cited by Michael et al. 2023); "entry to an immersive space" (their methods) | Flat, 2D-feeling pattern layers that pulse slowly (E §5's stillness, with a heartbeat), laid over a deep space, so the place reads both near and infinite. | **~0** |
| 16 | **Time stretched.** "over-estimation of time" (Boszormenyi and Szara 1958, cited by Michael et al. 2023) | The flight's ease holds its slow end longer than its fast middle, so arrival lingers. inferred: about 60 % of the flight's time spent in its last 30 % of distance. That proportion is A's to tune against his eye. | **~0** |
| 17 | **What it feels like, together.** "shock and awe, dread and bliss, fear and love" (St. John's own summary, Chacruna); "It was the most beautiful thing I've ever seen" (Strassman's volunteer Marsha, quoted in Chacruna); "I was taken to another world, another place, another time." (Hofmann, 19 April 1943) | **His ruling keeps the awe, the bliss and the love, and drops the dread.** The register is reverent and warm: vast scale (E §5's one colossal form), slow, bright, nothing that threatens. The flight is the only "shock", and it resolves into beauty at arrival. | design, not cost |

**Read, and deliberately not used:** two reports run against his ruling.
- An Erowid user's "vacuous, gravity-like suction experiences" (in Chacruna).
- Strassman's "helped 60 patients enter the void" (Vice).

Both read as dark or fearful voids. His 02:51 asks for the opposite.

### 1c. The one hard problem a light realm creates (inferred; A should measure it first)

**A car against a bright ground.** On E's ring world the car was the bright thing in a dark room. In a field of light it can wash out, or go flat and grey under a tone curve.

What helps:
- **Value contrast at the car alone:** a soft pool of slightly *lower* light under and behind it. This inverts the OG's lit pool: *the car stands in a pocket of shade in a world of light* (~0).
- **The clearcoat reflecting the bright field**, so the paint carries the realm's light on its curves. Elements 1 and 13 give this for free.
- **The tone curve.** ACES drives bright saturated hues toward white, so the realm's thin colours would vanish. Three's Neutral tone mapping keeps hue in highlights. E's §2 baseline already runs Neutral, which is the right default here. Check it on a white-key frame.

**Bloom.** In a dark world bloom was optional (row 8, a "cut"). In a light world, light bleeding over edges is much of what makes it read as *light* rather than as a pale picture.
- inferred: plan to pay row 8's +6.4 %, and find it from the ring's removal (E §2: −0.39 ms at High with the other cars hidden), not from the ~3 % headroom.

---

## 2. Racing's altered state, and how speed is seen

### 2a. The state, in the flow literature

**Mancin P, Ionel MS, Cerea S, Riva EFM, Rapisarda M, Ghisi M, *Frontiers in Sports and Active Living* 7, 2025-06-13,** https://www.frontiersin.org/articles/10.3389/fspor.2025.1501123/full. A questionnaire study of 75 Italian motorcycle racers: Dispositional Flow Scale-2, Sport Motivation Scale and Brief Sensation Seeking Scale. No first-person participant quotes were read; its definitions of flow's dimensions were:

| dimension (verbatim definition) | what it gives the Reflection Point | technique | cost |
|---|---|---|---|
| "transformation of time (i.e., experiencing time as going faster or slower than usual)" | **The racing ether is outside time, and that is the racer's own state, not only the mystic's.** The same time uniform as §1's element 2: fast in the flight, near-still at rest. The two states the realm holds are flow's two clocks. | one uniform | ~0 |
| "action-awareness merging (i.e., feeling at one with the task performed)" | **The realm moves *with* the car, not past it.** At rest the streaks flow along the car's lines (a flow field bent round its bounding capsule), so the place and the machine move as one thing. | ribbon paths offset by a capsule SDF around the car | ~0 |
| "loss of consciousness (i.e., decreased sense of self- and social evaluation)" | **No chrome in the flight.** The UI recedes while moving (as §1's element 2), so the moment is only the place and the car. | CSS, not GPU | 0 |

**"The love of the drive"** (his 02:52) has no source here beyond his own words. It is design: the realm is the car's *seat*, and everything in it turns toward the car (element 12's bloom, the flow field above, the key light from above).

### 2b. How speed is SEEN: motion streaks

**Apthorp D, Schwarzkopf DS, Kaul C, Bahrami B, Alais D, Rees G, "Direct evidence for encoding of motion streaks in human visual cortex", *Proc. R. Soc. B* 280(1752):20122339, 2013-02-07,** https://pmc.ncbi.nlm.nih.gov/articles/PMC3574303. Verbatim:
- "Temporal integration in the visual system causes fast-moving objects to generate static, oriented traces ('motion streaks')"
- "faster motion raised human perceptual thresholds for static orientations parallel to the direction of motion"
- "These experiments show that motion streaks are present in the human visual system for faster motion."
- "Faster dots drifted at 13.02° s−1, whereas slow dots drifted at 1.63° s−1."

**What it gives.** This is the finding that ties his "silky flowing streaks" to "the energy of racing": **a streak is the eye's own code for speed.** The visual cortex itself lays down oriented traces along the direction of fast motion.

So the realm's streaks should be **two things at once**:
- **at rest**, long slow silk (§1's element 3), drifting under the streak threshold;
- **in the flight**, the same ribbons and points **stretched along their screen-space velocity**, so the speed is seen the way the eye codes it.
  - A dot crossing at the slow rate (1.63°/s) stays a dot.
  - At the fast rate (13.02°/s) it becomes a line.
  - inferred: map stretch length to angular speed with a threshold between those two figures, and tune by eye.

**Technique.**
- Velocity-stretched points and ribbons: the vertex shader takes each instance's previous screen position from a uniform-driven path and elongates the quad along the delta. **~0**, because the geometry already exists.
- A radial blur of the background only, during the flight only: row 9's mechanism, **+5.9 % for under 1.6 s** (the glide's T_MAX). At rest it costs nothing.

**Not read, so not cited.** The pages either refused or were unreadable:
- Geisler 1999, *Nature* 400:65-69: a login redirect.
- Two SWOV papers on driving speed and the useful field of view: a bot challenge.
- An NSF-hosted driving field-of-view PDF and a city road-safety PDF: binary.

**The narrowing field at speed has no citation in this file.** If A wants it, the existing glide already widens the FOV from 30° to 40° with speed (`world.js` GLIDE, f771313 :62-63). A matching vignette that tightens with speed is ~0; whether it reads as *narrowing* is for his eye.

---

## 3. The mood brief: one page for A to design from

**Name the place to yourself as: a realm of light, where the racing gods are at rest and the car is the one thing that has weight.**

**Ground.**
- Light, not dark. A warm **yellow-white** field, HDR, with no visible lamp (1, 13).
- Its brightest point is **gold, at depth, ahead, below the horizon** (E §6's invariant, now the sun of the place rather than a glow in the dark).
- It shimmers very slightly, always (2).

**The streaks**, his "wispy elegant silky flowing streaks".
- A few long ribbons, soft-edged, folding over one another (3).
- Colour lives *in the streaks*: thin, saturated, prismatic at their edges (6), against the white.
- At rest they drift below the speed threshold. In the flight they stretch into speed lines along the motion, the eye's own code for speed (§2b).
- At rest they bend round the car, so place and machine move as one (§2a).

**Shapes.**
- Milky, translucent, iridescent forms: crystal columns like an open forest (7), static, breathing slowly (11).
- One colossal vertical far off for scale (E §5).
- The sky folded into a slow pale kaleidoscope (9).
- Sparks of light, each dancing (5).
- Gem flashes on the brightest edges (8).

**Motion.**
- Everything slow, on one time uniform at 0.1-0.3× (2, §2a). Nothing ticks.
- Waves of light roll through the floor toward the car (4).
- The background may waver as in a curved mirror; the car never does (10).
- **The flight is the only fast thing:** a river of light (14) with the streaks stretched into speed.
- **The arrival:** the streaks race together and open into a turning bloom round the car (12), with the arrival held long (16).
- The light never flashes. Rise to bright on a curve of at least ~300 ms, never on a cut. The garage research's lesson 7, GT7's white flash at a camera switch, is the warning.

**The car.**
- It keeps its truth: no warp, no fracture on it (E §4).
- It stands in a soft pocket of shade (§1c) with its own key from above, its clearcoat full of the realm.
- It is the thing the whole place turns toward.

**Feeling.**
- Awe, bliss, love, timelessness: "no time, no place, no me".
- **No dread** (§1b's two unused reports): reverent, warm, vast, welcoming. Built for the car, as if it was waiting.
- During the flight the hub's chrome recedes (2, §2a).

**Budget, against E's bar** (~3 % headroom at rest at 240 Hz):
- **~0:**
  - the sky, the shimmer and the floor's waves;
  - the static crystals, the fold and the gem flashes;
  - the warp, the arrival bloom, the stretch of the points;
  - the slit-scan flight walls.
- **Measure first:** the ribbons' additive overdraw at full resolution.
- **Pay for it with the ring's removal:**
  - bloom, which a light world probably needs (+6.4 %);
  - the flight's radial blur, during the flight only (+5.9 %).
- **Don't:**
  - a live mirror floor (row 1);
  - a raymarched fractal at full resolution (row 11);
  - all of E's effects at once (row 12).

**Falsifier for this brief** (registered before A builds). It is wrong if A's first piece, shown to him with the light-void palette, reads to him as either:
- "dark" (the light isn't the ground); or
- "a white screen with a car on it" (the streaks and forms are too faint to make a *place*).

Either way the balance of light to form is wrong. The fix is in the streaks' density and the forms' contrast, not in darkening the void.

**Unwelcome, said now:** the light version may cost *more* than E's dark measurements say.
- Bloom moves from optional to nearly required.
- Additive streaks on a bright frame need more of them, or brighter ones, to read at all.
- So the ~3 % headroom is already spent on light-bleed. The pieces' own ideas then need the cuts E names (the ring gone, TAAU).

---

## Sources

**Read:**
- https://www.cs.cmu.edu/afs/cs.cmu.edu/user/ehn/Web/release/problem-child.html (Hofmann; the last chapter not reached)
- https://www.vice.com/en/article/bn5je3/blasting-off-with-dr-dmt
- https://chacruna.net/?p=1360
- https://www.frontiersin.org/articles/10.3389/fpsyg.2023.1083356 (abstract, introduction and methods verbatim; results not used)
- https://www.frontiersin.org/articles/10.3389/fspor.2025.1501123/full (the introduction's definitions verbatim; no participant quotes used)
- https://pmc.ncbi.nlm.nih.gov/articles/PMC3574303 (the abstract and methods verbatim)
- the room's own: E's `research/reflection_point_hub_2026-12-12.md` (:121-196, :218-271, :304-342), A's `research/t180_garage_research_2026-12-10.md` §1 lesson 7, the brief :390-404, and `world.js` at f771313.

**Not read, so not cited:**
- alibi.com's Strassman interview (connection refused);
- erowid.org experience reports (403) and its taz4 mirror (no DNS);
- PubMed 28025814 (a cookie wall);
- nature.com/articles/21886 (a login redirect);
- swov.nl (a bot challenge);
- par.nsf.gov 10503733 and the Santa Barbara road-safety PDF (unreadable binary);
- a Substack DMT post (not fetched).

Pane P, machine L.
