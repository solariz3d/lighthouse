# Plan: three hub themes, and the seam in the world that lets them be picked (L343, pane P, machine L, 2026-12-12)

His 02:38 (brief `briefs/t180_home_launcher.md` :376-384): *"instead of building this we should work on the reflection point design now. Perhaps if people dont like it, we can always have different themes, the OG one we have no fleshed out fur[ther], and then the reflection point, perhaps even the speed racereqsue garage with their own set pieces, three themes for the hub itself"*.

This is a plan only; no code was written. Every anchor is on builder main **f771313** (`app/home/world/world.js`, 572 lines). The prior art was read whole:
- `research/reflection_point_hub_2026-12-12.md` (E, L339)
- `research/t180_garage_research_2026-12-10.md` (A)
- `research/speed_racer_ui_direction_2026-12-09.md`
- the compile findings in `handback/p-l327-gpucost-E`, `p-l334-tiershots-E` and `p-l335-stall-O` (all 2026-12-12).
- E's L341 has no hand-back yet, so nothing of it is used here.

## The answer first

**Split, but not yet.** Make the cut as one pure refactor, after train 2 lands and before the Reflection Point enters the product. Meanwhile, A designs the Reflection Point in scratch against a world copy, as E's L339 bench did, touching no product file.

Why not now:
- `world.js` has four seats' work in flight against it:
  - B's ring light, on `b-l326-ringlight` (13 lines);
  - O's stall fix, on `o-l335-stall` (23 lines, at :363-390 and :515-536);
  - C's L338 light rows, in scratch, with world.js among the files C holds;
  - the reversed-arrows fix his 02:38 found, at :505.
- Moving 174 lines out of the file under all four would turn train 2 into a hand merge of every one of them.

Why at all: the three themes differ in exactly the parts of `world.js` that are written today as one ring. A second theme written into the same file would be a fork inside a file, with `if (theme === …)` through every function.

## 1. What is shared and what each theme owns

| SHARED (one copy, every theme) | OWNED (each theme its own) |
|---|---|
| the cars: reading, parsing, textures, materials, the cache, skins, small-then-sharp | the environment: sky, floor, fog, set pieces, its baked light |
| the car records ("slots" as data: car, placed model, skin, sharp, angle, its turn group) | **where** each car stands (the OG: the ring; the Reflection Point: one fragment per car; the Garage: its bays) |
| the camera object, its aspect and pixel ratio (`pixels.js`) | the camera's **flight** between cars (the OG: the glide; the Reflection Point: through the fractal; the Garage: its own) |
| input: ←/→, the hub's choice, right-drag turn and fling, retarget-never-queue | the lights: the live ones on the chosen car, and how they go out and come on |
| the renderer, the scene pass and its attachments, compile before draw | the post chain after the scene pass (the OG: SSR; the Reflection Point: E's fracture, fold and glow rows) |
| the loading screen, the intro, race mode, the `W` measuring surface, the events (`world-ready` …) | how the colour look (`<html data-theme>`) reaches the 3D world, if it does at all |

**Slots are records, not places.** The Reflection Point has no ring: E's §2 measured that its "versions" replace the ring's other cars, and are not added to them. So the shared slot is the car and its state, and the theme says where it stands, or whether it is drawn at all.

## 2. How world.js splits along that seam today (f771313)

The OG-owned ranges below total **174 of 572 lines**.
- checked: the sum of the ranges in this section, by node.
- The rest stays shared, or is shared code with an OG constant inside it. Those are listed under "has to move".

**OG-owned: these go to `themes/og.js` as they are**
- `:53-70` `GLIDE`: the flight's constants.
- `:72` `STANDBY_GLOW`: the fixtures.
- `:80` `LOOKS_FALLBACK`.
- `:125-133` `groundTexture`: the floor grid.
- `:195-197` `looks.json` and `lookOf`.
- `:208-219` the look pictures, `loadLook`.
- `:224` the ring radius and the ground radius.
- `:227-285`:
  - the environment, `envOf`, the env and background nodes;
  - the floor light shader (`:234-249`, written on the ring's own `step` and `rr`);
  - the fixtures' materials;
  - the deck, `deckFor`;
  - the merged housings;
  - `setGlow`.
- `:376-381` the one light rig, eight `RectAreaLight`s from `buildSlot`'s areas.
- `:395-424` `setLit`, `setPower`, the glide's state, `placeCamera`, `go`.
- `:428-442`, inside `tick`: the glide's step, the FOV spring, the lights' down and up.
- `:480-489` `setLook` and its observer.
- `:533-541` `looksWarm`.
- The whole of `ringlayout.js` (60 lines) is the OG's layout and fixtures.

**Shared: these stay in `world.js`, or a `core.js` beside it**
- `:38-51` imports.
- `:71` `TURN` and `:73-79` `NEAR`, `SHARP`, `SMALL_SIDE`, `SMALL`.
- `:82-123` car textures and `pbrFor`.
- `:135-193` the element, `connect`, `show`, `dispose`, the scan.
- `:199-206` the renderer.
- `:222-223, 225-226` the cars and the scene.
- `:287-374` the worker, the cache, `buildModel`, `wear`, `place`.
- `:382-394` `chosen`, `isNear`, `sharpen`.
- `:404` the camera.
- `:426-427, 443-454` the turn and the pointer input.
- `:456-478` the scene pass, `size`, `render`, `compileInPass`.
- `:491-531` the hub's choice, the keys, the preload, compile, first frame, the loop.
- `:542-567` the streamed rest and `W`.

**Has to move: shared code that holds an OG choice today.** These are the real work of the cut.
1. **`:351` the car's height** is `-lo[1] + H`, the OG turntable's height (`ringlayout.js:11`). The theme gives the stand height; a car rising out of the Reflection Point's floor stands at 0.
2. **`:270` and `:276` the slot loop** places each slot with `frameAt(slotPhi(i, N), N)`, builds the OG's fixtures (`:271`, `:274-275`) and a deck (`:273`).
   - Split it: the core makes the record and its turn group.
   - The theme gives the frame and dresses the slot (deck, fixtures, emitters), or does not.
3. **`:253` `dark`**, the fixtures' material, is also the shared fallback for a car mesh with no material (`:371`, `:551`). Make the shared fallback its own.
4. **`:257-264` the deck's `mrtNode`** writes the `refl` attachment the scene pass declares at `:459-460`. E's L339 found that the deck fails to compile outside the main pass ("structures must have at least one member").
   - Keep the scene pass's attachments shared and fixed, and make every theme's floor write them.
   - Or let the theme declare its own pass. Decide this when the Reflection Point's floor is first built; it is the one open interface question.
5. **`:465` the output node** is the OG's SSR mix. The theme returns the post chain; the core renders `pp`.
6. **`:418`, `:422`, `:434`, `:441-442`, the lights inside the glide.** The flight and the lights are one theme's choreography; the core only says "go to i" and "arrived".
7. **`:562` `W.setLook` and `W.moving`** read OG state. `W` keeps its names, because harnesses use them (E's benches, the intro's `whole()` reading `W.restDone` and `W.sharpDone`). The theme fills them in.

**The interface this implies** (a sketch, for packet 1 to settle):
- `theme.build({ THREE, renderer, scene, camera, cars, N, look })` returns `{ frameOf(i), standHeight, dress(slot), post(scenePass), flight: { go(i, from), tick(dt) → { pose, fov, arrived } }, lights: { depart(i), arrive(i) }, setLook(k), warm(), dispose(), measures }`.
- The retarget-never-queue rule and reduced motion (a cut, not a flight, `:418`) are the core's contract: every flight must honour them.

## 3. Where the pick lives, and what a switch costs

**Name it apart from "theme".** "Theme" already means the colour look:
- `t180.settings.theme`, shared with the builder (`app/settings.js:19-20`, `boot.js:8-15`), worn as `<html data-theme>`;
- read by the world at `:196`;
- named in Settings ▸ The hub as "the builder's Settings ▸ Theme" (`settings/page.js:85`).

A second setting called theme would give him two "Theme" pickers. Suggested:
- **"World"**, with Showroom (the OG), Reflection Point and Garage. The label is his to choose.
- Stored in the hub's own store, `t180.home.v1`, beside `fx` (`controller.js:45`, `:178` `persist`), with a setter like `setFx`.
- Shown as one row in Settings ▸ The hub (`settings/page.js:80-86`, next to Racing FX).
- An unknown or unreadable value falls back to Showroom.

**The colour look and the other two worlds: his question.** In the OG the look picks the sky and the light's accent (`looks.json`, `bake/<look>_*`). The Reflection Point's pieces each have their own palette (E §5: "black, one hue, and gold"), and a baked garage has its own light.
- The plan's lean: the look keeps dressing the hub's 2D chrome in every world, and only the Showroom takes it into the 3D.

**A switch is a reload of the world, not a hot swap.** Reasons:
- **Every car's pipelines rebuild anyway.** A car material's pipeline is keyed by its shape, including the lights in the scene: "physical, 8 lights, frag 32,754" (`p-l335-stall-O` :15, :48). A theme with a different light set therefore recompiles every car shape.
- **The cost of compiling at draw time.** One pipeline compiled at draw time was a 516-542 ms frame. The open compiles 16 pipelines (`p-l335-stall-O` :18, :42).
- **So a switch is the open again:** compile everything before the first frame, under a cover. That is what the open already does, and O's loading screen (`o-l329-loading`) and my L330 intro ("covers the whole load") already cover it. Hot swap would buy only the car reads, at the price of keeping two worlds' resources alive at once.
- **What a reload costs** (inferred, from the open's figures):
  - his cold open's first frame was 3,892 ms (`research/t180_garage_research` §0);
  - my L330 bench, 7 cars from page start: ready at 2.8-3.7 s, the whole load done at 3.4-4.6 s (`handback/p-l330-intro-P` §bench).
  - The car cache lives inside the element (`:301`), so a reload reads the cars again.
- **The cheaper reload.** If he finds the switch slow, the lever is to keep the parsed cars, in CPU memory, across the reload. That saves the reads, not the compiles. This is packet 2's option, not its default.
- **The switch is rare.** It is a setting, not a key, so reload is the honest first build.

**GPU memory.** One world is resident at a time; a world not worn holds nothing.
- **The OG already holds a lot.** It warms every look after the open (`:533-541`): 21 baked pictures, 7 looks × (4096×2048 sky + two 1024² tiles).
  - checked: the PNG headers, by node → 280.0 MiB as RGBA8 with no mips, 373.3 with mips.
  - inferred: they are on the GPU uncompressed, because `initTexture` uploads the decoded PNG. Their PMREMs come on top.
  - So switching away from the Showroom must dispose them. Dispose is `:146-149` plus a theme's own `dispose()`.
- **A garage needs about 104 MiB.** A's garage research sizes a CC0 garage's props at about **104 MiB as BC7**, and 272-367 MiB uncompressed (`t180_garage_research` §3). So it must ship as BC DDS through `ddstex.js`, never as PNG.
- **The Reflection Point is mostly shader work** (E §2: the fold, the fracture, the static shards), so its memory is small. inferred: not measured.

**Compile time per world.** The open's `compile` step was 173 ms on his machine (garage research §0). A world adds its own environment pipelines on top of the cars' shapes. Measure it per world at its first build, with O's pipeline-key log (`o-l335-stall`, `bench/dbg2.cjs`), and require the first glide to compile 0 pipelines in sync, as O's bar does.

## 4. What the prior art says to each world

**Showroom, the OG.** "No[t] fleshed out further." It gets the train-2 fixes (arrows, ring light, stall) and the tiers, and then it is frozen as the first theme. It is also the reference the cut must reproduce exactly.

**Reflection Point.** E's §6 grammar defines it:
- **The invariants, identical in every piece:**
  - the ripple floor, reflecting a static cube;
  - the car's mirrored copy under it;
  - the gold at depth;
  - one live key light from above.
- **One idea per car's piece:** fracture, mirror, fractal, growth, monument.
- **The flight skims the floor through the dark.**
- **Costs from E's §2:**
  - the bar leaves about 3 % GPU at 240 Hz;
  - live mirrors, live shards and more than about 24 versions do not fit;
  - the versions replace the ring's other cars.
- **For the seam:** the Reflection Point draws the chosen car and its versions, not N cars on a ring. Its `frameOf(i)` puts the other cars where the camera will not see them, or does not place them (`dress` returns hidden). The shared streaming still reads them, so a flight lands on a car that is ready.

**Garage.** Two notes, and they pull against each other:
- **A's garage research (12-10)** recommends the garage as a **look of the ring**: a hall built round `ringRadius(N)`, about 100 m across at 18 cars, "a hangar, not a garage". It would keep the glide and the per-slot fixtures. Under that reading the garage is an OG variant, and needs no third flight.
- **His 02:38 asks for the garage "with their own set pieces"**, Speed Racer-esque. Under that reading each car gets a bay with its own set piece, and the hall is not a ring. That is the "what would change my mind" case of A's research: K bays keyed by a `spot` index, at most K cars.
- **The Speed Racer research is a 2D UI direction**: flat layers, a capped palette, gloss only on the car, 12° parallelograms, "no Mach 5 silhouette". For a 3D garage it gives:
  - the palette (ink #0F1222, Chrome Yellow #FFC21A, fuchsia #FF2D87, racing blue #1E6BFF, capped saturation);
  - gloss on the cars only;
  - checker strips only at start/finish;
  - and the guard: no marks, no stills, no car shapes of theirs.
- **"T-180" itself is flagged there** as a name from the film, with its trademark status not found. That is a standing flag, not this plan's.
- **Either reading needs a new dependency.** three's `GLTFLoader.js` must be vendored to read a Blender scene (garage research §2), and that needs his yes.

## 5. The order to build it, as packets disjoint by file

0. **Now, no product file: A, the Reflection Point design in scratch.** Files: `C:\consonance-scratch\a-l3xx\…` only.
   - One piece and the shared grammar, measured at 240 Hz against the ~50 % bar (E §6's falsifier: two pieces side by side read as one place).
   - Write it as a function with the §2 interface's shape (`build`, `frameOf`, `flight`, `post`, `dispose`), so porting it is a move, not a rewrite.
   - Runs in parallel with train 2.
1. **After train 2 lands: the cut, a pure refactor.** Files: `app/home/world/world.js`, new `app/home/world/themes/og.js`, `app/home/world/ringlayout.js` (it moves under `themes/` or stays and is imported only by og.js), and `MAP.md`.
   - **No behaviour change.** `connect()` takes `world` and defaults to `'og'`.
   - TIER: prove it (rendering, the open, and the compile gate).
   - **Proof:**
     - OG frames at the rest view and mid-glide are pixel-equal before and after, using E's tier-shot harness;
     - the `W` surface tests are unchanged;
     - the first glide compiles 0 pipelines in sync (O's bench);
     - the full JS set is green.
2. **The pick.** Files: `app/home/controller.js` (`state.world`, `setWorld`, persist), `app/home/settings/page.js` (the row), `app/home/page.js` (dispose and re-create the world on a change, under the loading screen), `app/home/world/entry.js` (pass `world` through), and their tests.
   - Disjoint from packet 1 except through `connect`'s new argument, which packet 1 already accepts.
   - TIER: check it, plus the reload's dispose: the GPU memory after a switch is back to one world's (`W.stats()` and the browser's GPU memory) — prove that row.
3. **The Reflection Point in the product.** Files: `app/home/world/themes/reflection.js` and its assets only.
   - Packet 0's scratch, ported.
   - It must not edit the core beyond adding a hook. If it has to, the seam is in the wrong place (see the falsifier).
4. **The Garage, last.** Files: `app/home/world/themes/garage.js`, its assets, and the vendored `GLTFLoader.js` (his yes first). Before it starts, he picks one:
   - the hangar ring (A's research);
   - or bays with set pieces (his 02:38).

Packets 1 and 2 can run in parallel once train 2 is on main. Packets 3 and 4 wait for 1.

## 6. Falsifier, and the unwelcome outcomes

**Falsifier for the seam.** Registered now. It is wrong if:
- A's first Reflection Point piece cannot be written against packet 1's interface without editing `world.js`'s shared code beyond adding one hook; or
- after packet 1, any OG frame differs from f771313's, or any timing row's p95 moves by more than its own run-to-run spread.

**Unwelcome, said in advance:**
- **The shared part may be thin.** Once the Reflection Point replaces the layout, the flight, the lights, the floor and the post, "shared" is the cars, input and the renderer: about two thirds of today's lines, but none of what anyone sees. Then a theme is most of a world, and three themes are three worlds to keep at the bar. Three times the upkeep of one, kept up by the same few seats.
- **A reload on every switch may be too slow for a picker he flips often.** Then packet 2 owes the kept-cars reload, and the pipelines are still paid each time.
- **The Garage as he describes it** (bays and set pieces) and as A researched it (a ring-sized hangar) are different builds. A plan that leaves that open leaves the third theme unsized.

Pane P, machine L.
