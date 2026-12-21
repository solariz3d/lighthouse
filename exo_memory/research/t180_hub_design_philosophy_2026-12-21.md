# The T-180 hub's design philosophy, from his words (refresher, 2026-12-21 L)

Asked by him, 01:25 L: "research the original design philosophy of the t-180 hub showroom as a refresher for how to design the hub, and the world around it."
Sweep: one Explore read of the hub brief (751 lines) and the showroom plans and research. The librarian spot-checked these against the file: B:68, :198, :220, :231, :236, :248, :258, :304, :333, :340, :349, :368, :372, :398, :419, :580, :588, :599, :604, :609, :612-639, :684, :690, :727-729. B = `briefs/t180_home_launcher.md`. Every quote is his. The readings under each are the librarian's.

## The eight principles, in the order he laid them down

1. **One program, and the world is the screen.** He wanted "a home for t-180s" (12-03 13:26, B:6), then "it all needs to feel seemless" (12-09 02:56, B:91). Then: "the background layer of the whole drive screen, is the world… it is the main window" (07:13, B:220). The UI is a mode that floats over a world it does not own (07:20, B:223).
2. **A world you move through, not a list.** "Like an interactable menu where its not just a list, but a whole world where you scroll to pick the car" (02:48, B:68, after NFS Underground 2). The camera flies and the cars stay put (12-12 01:05, B:349). The cars stand in a symmetrical ring (12-09 13:45, B:248). Every bay has its own fixtures, "only one is on at a time" (13:48, B:258). The glide takes "half second", with a speed FOV kick (13:51-13:52, B:261-264), later made calmer (B:674).
3. **The garage is the one real place, made in Blender.** "we can also make a real scene in a real garage with real blender design… The garage will have currated spots for each t-180" (02:48, B:68). Then: "we also make the garage theme a real place, the rest of the themes are just like, the skybox with the added ground" (03:00, B:103). **So tonight's Blender lap is the plan of 12-09 02:48, nine days later.**
4. **Light has to make sense in the world.** "subtle environmental details in the world to make the lighting make sense in the environment instead of it being a background where the light doesnt do anything" (11:09, B:231). He wanted it grounded the way GT's Scapes are, "but more abstract" for the ether (12-12 01:03, B:340). For the Showroom: "natural light coming from the sun, sun shafts and beams… but as you move around, there is also the dedicated lights for each bay" (12-13 07:41, B:588). Then "day and night cycle for showroom depending on users time" (12-14 00:32, B:613).
5. **The Showroom's look: solarpunk and brutalism, real, not cartoon.** "an eco, solarpunk-brutalist open car park sky scraper, windows on all sides, but still has heavy brutalism structure"; the Louvred Canopy's greenery "looks way too cartoonish" (12-13 19:26, B:599). In the same line, every part of the bay was opened for redesign: "the lights, the platform… the model of the turntable itself, and the floor underneath that". "open car park is my fav" (23:01, B:604). "i almost want to see our the windows and see a sky" (23:14, B:609).
6. **The outside is made for the views that see it.** "not crazy detail since no one will rlly explore out there, but from the windows it should look INSANE. GO ALL IN FROM THE PERSPECTIVES OF THE IDLE CAMERAS" (12-14 01:06, B:616). It became "a solarpunk-brutalism racing city" (01:10, B:619) on a high desert base: "use the high desert as the base, then slowly add more of the other elements on top of it" (02:20, B:639). Then "solarpunk and realistic", with 1-2 km² densely packed around the hub (04:13, B:684).
7. **Size it to the car, at speed.** "the props need to have awareness of how it would look going by it at over 400-900kmh" (B:684). "use the cars as the real life reference to size" (04:39, `loop/plan_world_in_builder_2026-12-14.md`:49). Textures get denser, because at speed "it would look like a more dense and detailed design" (B:690).
8. **Insane fidelity, never at the frame's cost.** "since its not a game, we can afford to go a little insane with the fidelity, the goal though is to have the framerate locked to the users refresh rate" (12-12 00:52, B:304). It must be instant: "all of it needs to happen instananiously" (12-09 11:12, B:236). He doesn't want the GPU maxed (B:354), and every setting must look good (B:572). He stayed on the current stack and asked to "crank it up 20493 notches" (12-12 00:59, B:333).

## What he turned down (a guide to his taste)
- Vibe-coded, goofy-AI looks: the first mock (B:46), and MONUMENT (B:436).
- Clutter, and a window inside the window (B:231).
- Cartoon greenery (B:599). Oversized grass and trees (B:684).
- Darks that don't read as dark (B:680).
- Mirror copies of the car (B:467).
- The "brain rot roblox" glide (B:657).
- A ramp too steep to drive (B:612).
- The Motion concept (01:1x tonight).

## Guards
- **Other owners' work is mood only.** That covers Speed Racer's Racer Motors and Royalton (B:727-729: "no royalton is SPEED RACER", marked for research, no build) and Acceleracers (B:367).
- **Authors' car models never go into a released track** (B:628).
- **"T-180 HUB" is a working name** (B:30).
- **The Reflection Point is his "void of light"** (B:398) and stays as it is (01:15 tonight).

## What this asks of the Blender kit (librarian's reading; folded into the map)
- **Model the light's sources, then bake from them.** That means the sun openings, the shaft paths and the bay fixtures as real objects (principle 4). A Cycles bake lit by sources you can see is exactly his 11:09 ask.
- **Model all of the bay fixtures, and light only one.** Each set is real geometry, dark when off (13:48). The bake keeps the bay light as its own layer, so it can move to the chosen bay.
- **Aim the art at the idle cameras.** Their shots are where the windows and the outside get looked at (01:06). Spend detail where those shots look, and stay cheap everywhere else.
- **Use real materials: concrete, glass, steel, real planting.** The kit's look is his 19:26 line. CC0 scanned plants, not stylised ones.
- **Bake several times of day.** His clock blends between them (00:32).
- **Build to the sizes.js car ruler (5.60 × 2.36 × 1.27 m).** The textures also get checked at speed for density (04:13, and the 04:1x track-texture line).
- **One tension to put to him.** On 12-09 02:48 he pictured "currated spots for each t-180", placed by hand. Since 13:45 the ring has been generated from N (ringlayout.js), and the room grows with N. The modular kit keeps the ring. Hand-placed spots would mean the room stops growing. **His call.**
