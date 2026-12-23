# Shapes for a desert nuclear plant and its power lines: what every shape builder here must know

Goal: photoreal set pieces for a real-time three.js world (a red canyon desert). You write ONE Blender Python script and make its .glb. It is judged by its picture.

## Where
- Worktree: C:/consonance-scratch/o-d760-power (branch o-d760-power). Touch ONLY the files your job names. Do not commit, push, or edit anything else. Other helpers work in the same tree.
- Read first: `tools/blender/hubkit.py` (whole; the shared part-makers, masks, far copies, export), `tools/blender/kit/tank.py` (a finished example), `app/home/world/kit/README.md`.
- Build and check with: `bash C:/consonance-scratch/o-d760-power-ev/build.sh <area> <script>` (packs the .glb, writes its manifest row, prints sizes). It holds a lock, so two helpers never build at once.
- Blender: "C:/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe" -b --factory-startup -P <script> -- <args>. Always headless, no window.
- Your test pictures, .blend files, anything temporary: G:/consonance-temp/d760/power/<your piece>/ and nowhere else. Never in the repo.
- The shell trims long output; read files with the Read tool.

## Frame and files
- Blender metres, +Z up, origin at ground centre of each piece (z 0 = the floor it stands on). The file is +Y up: Blender (x, y, z) -> file (x, z, -y).
- One .glb per script, holding several named nodes. Every node `foo` that is seen from far gets a `foo_far` (hk.far_copy or by hand; 5 to 15 % of the triangles).
- No pictures in the .glb. A part's MATERIAL NAME picks its surface; the name list is in your job. Names may be new words: I map them to scanned surfaces in code.
- UV0 in metres, v up (hubkit's makers do it). COLOR_0 = masks: R open sky (occlusion), G worn edge, B stain. Always `hk.shade` then `hk.bake_masks(ob, stains=...)`.
  Masks live on vertices, so big faces need rows about every 0.35 to 0.6 m near eye level (coarser high up) or the occlusion and stains will not show.
- Bevel what is machine-made (0.01 to 0.04 m). Nothing cast, stacked or worn is dead true: use hk.roughen and small random tilts. Use random.Random(seed): same output every run.
- Pass 1: shapes in grey at true size. Pass 2: edges, joints, thickness, how it is held up. Pass 3: dents, sag, leaning, dirt places, small things. Take pictures after each, LOOK at them large with the Read tool, and change what is weakest. Three rounds at least.
- For pictures: write a small `*_still.py` next to nothing in the repo (keep it in your G: folder): import the .glb, give materials plain colours of about the right value multiplied by the R mask,
  sun 22 degrees high, Cycles GPU 48 to 64 samples, 1280x720, a car-sized box (5.7 x 2.36 x 1.0 m) in one view for scale. Renders of seconds, not minutes.

## Rules
- The repo is public: no names of real makers, films, places or peoples in code, node names or comments; no lap ids or room paths; plain comments in the style of tank.py (say why, short).
- Own design only. No symbols, letters or logos on anything.
- No installs, no downloads, no other process closed. The user's games and other seats' runs may be on the machine: if you start a Blender, wait for it.
- Hand back in under 25 lines: node names with triangles and size in metres, material names used, file bytes, the path of your best 2 pictures, what is weakest.

## The place
A desert nuclear plant, own design, proud raw concrete: three domed concrete halls, three turbine halls, nine LOW round fan towers with thin steam, wide reservoirs in front that mirror it all,
spillways, pipe racks, a switchyard, stacks, a lamp-lit fence. NO tall cooling towers. Seen by a fast car at 2 to 5 m, from 300 m, from 3 km and from the air. Low sun rakes it from the side.
Real sizes: G:/consonance-temp/d760/refs.md, "## 3. Desert nuclear power plant" (lines 137 to 197). Read it; download nothing it links to.
At 3 km it is given away by its silhouette; at 300 m by bands, ribs and rows; at 5 m by formwork lines, patches in another grey, rust weeps, salt bloom, bollards, bolts.
The code places your nodes by the sizes in your job: KEEP the outer sizes, the origin, the front direction and the node names. Front = the file's +z (Blender -y).
Surface names (material names) that exist: concrete steel painted asphalt gravel sand clay timber. New words are welcome where a part wants its own colour (say which, and what colour): glass, copper, dark, louvre, white, yellow, lampglass, insulator.
Budget: about 33 bytes a triangle in the file. Yours is in your job, far versions included. Repeated small parts inside one piece cost every time: spend triangles where a car passes, not on roofs.
Speed: bake_masks casts 96 rays a vertex, so build pieces with few rays (rays=24) while shaping and full rays once at the end. Keep a whole script run near a minute if you can.
