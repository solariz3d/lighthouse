'use strict';
// D765, pass 1: writes the packets and the graph. Run once, in the lighthouse checkout.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOM = 'C:/Users/nname/Desktop/lighthouse', D = '2026-12-23', T180 = 'C:/Users/nname/Downloads/t180-fresh';
const TSHA = '200fe70f9b453df1319e4433bb0708c7b2e143dc', LSHA = cp.execSync('git rev-parse HEAD', { cwd: ROOM }).toString().trim();
const S = 'C:/consonance-scratch', loop = path.join(ROOM, 'exo_memory/loop');
const CHECK = 'TIER: check it — seen at once: no; cheap to undo: yes';
const SPLIT = 'SPLIT: E measures D alone, then makes the power lines a place of their own; C the one list and its two readers; B counts the farms; A the lake\'s sheet; P the stars, then the before-and-after page; O the even step and the shader store. Harmonia lands what is green. In the next pass: the plant (C) and the farms (B) made of C\'s lists.';
const WORDS = `- 12-23 12:29: "after u figure that out, we need to get back onto the hub world work we had planned, bring that up in a comphrensive list"
- 12-23 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 12-22 22:53: "the map looks rlly good, but needs to be optimized while remianing good looking while also getting even better as its optimized"
All in \`loop/start_hub_pack_1_2026-12-23-D.md\`. And 04:14, on an earlier lap: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.`;
const READ = `## READ FIRST (paths under \`exo_memory/\`)
1. His words above, and \`loop/start_hub_pack_1_2026-12-23-D.md\`, your piece and "Seams".
2. \`loop/map_few_masters_many_copies_2026-12-23-L.md\`: the rule, the traps, M1 to M4.
3. \`research/frame_rate_standards_and_beyond_2026-12-23.md\`, sections 1, 2 and 5.
4. \`handback/p-l404-palms-C_2026-12-23.md\`: "What the pack should make" and "What the next builder needs". Its patch is in the evidence folder.
5. \`loop/sheet_world_cost_2_2026-12-23.md\`: the three lanes, and "The one command for D".
6. Sky and lake: \`loop/handoff_lighthouse_2026-12-22-D.md:26-28\`, picture \`loop/hub_faults_2026-12-22/lake_through_canyon.jpg\`.
7. Even step: \`loop/framerate_swarm_2026-12-23/5_smooth_not_just_fast.md\`, items 1 and 2.
Read whole what your piece rests on; skim the rest. The hand-back names which of these you opened. Before a new rig: \`node consonance/benches/bench.js find "<what for>"\`.`;
const how = (p, id, code) => `## How to work
${code ? `- **The game's code:** a new worktree \`${S}/${p}-d765-${id}\`, branch \`${p}-d765-${id}\`, from \`${T180}\` at ${TSHA.slice(0, 9)}. That checkout itself stands at an old commit: never build in it or change it.
` : ''}- **The room's side** (the hand-back, your line in \`exo_memory/map/${p.toUpperCase()}.md\`): worktree \`${S}/${p}-d765-${id}-rec\`, branch \`${p}-d765-${id}-rec\`, from \`${ROOM}\` at ${LSHA.slice(0, 9)}.
- Commit by named path. Everything is committed or removed before you hand on: a file git was never told about turns the gate red. Pictures, records and browser profiles go to \`${S}/${p}-d765-out/\`, never into a worktree, except a few small .jpg.
- **Benches before scripts** (\`bench.js show map-stills\`, \`show frame-times\`). On D set \`CONSONANCE_PUPPETEER=${S}/.tools/node_modules/puppeteer-core\` in the command itself.
- **Heavy runs** (a browser, a build, more than three test files) go through \`node ${ROOM}/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>\`. Without \`--run\` it runs nothing and says nothing. Two slots for all of you: short runs, side by side where they do not touch each other. No run without an end of its own at 6 minutes.
- **The machine alone is E's.** While E holds it, run nothing heavy: read, write, build. Nobody else takes a frame time; count draws, bytes and shares.
- Browsers are headless, muted, titled \`zz-headless-test\`. No window on his screen. Never close \`t180-track-builder.exe\` or \`acs.exe\`; if his game runs, take no frame time. His cars, tracks, saves and AC folder are not opened: use \`cars:30\`.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, car or picture. Push nothing, install nothing.
- A new file gets its line in a \`## MAP.md lines for Harmonia\` section of the hand-back, and the changelog line goes in the hand-back too: neither file is edited on your branch.
- Another part's file is asked for on the board, never edited. You may refuse or change this brief: say why, with what you saw.
- What misses its must is taken out of the branch and named. GREEN means: this can be merged as it stands.`;
const N = [];
const node = (o) => { N.push(o); };

node({ id: 'measure', pane: 'E', tier: CHECK, title: 'what the hub costs on D, before anything is changed', code: false, allow: [], tests: [], gives: 'the sheet for D',
must: `The sheet's own command ("The one command for D"), on the base ${TSHA.slice(0, 9)}, at his window's size: the three lanes (script, the browser's drawing, the card) at the hub, outside and over the map.
1. **Twice, agreeing within the sheet's own error.** If they do not agree, say so and by how much; do not run until they do.
2. **Written beside the figures:** the power mode, the card's limit and clock (\`nvidia-smi --query-gpu=enforced.power.limit,clocks.gr --format=csv\`), the window's size and where you read it, the screen's rate.
3. One line on which lane is the longest at each place, since that decides what the pack can give.
Then the cars line (\`--beside cars:30 --beside-places hub,outside\`), which the same command already holds.

**Wrong if:** a planted 3 ms does not come out in its own lane.`,
checked: `The screen is 2560x1440 and **runs at 360 Hz today** (Win32_VideoController, 13:0x), not 144 as the swarm's report 5 has it. Power plan: Balanced. No heavy run and no hold at 12:49. The bench takes \`--window\`; \`--quiet yes\` is its own rule for the machine alone.`,
yours: `Only your sheet and hand-back: \`exo_memory/loop/sheet_world_cost_D_${D}.md\` may be written if the table does not fit the hand-back.
**When:** Harmonia is building and installing last night's hub now. Take the hold once that run is out of the slots and no hub process is up. Everyone else's heavy work waits on yours, so: the hold for the runs only, and a board line when it is off.`,
hb: 'the table for D with the two rounds side by side, the power and the card, the longest lane at each place, what is weakest' });

node({ id: 'lines', pane: 'E', from: ['measure'], tier: CHECK, title: 'the power lines are a place of their own, and what shows nothing is not drawn', code: true,
allow: ['app/home/world/areas/lines/*.js', 'app/home/world/areas/nuclear/index.js', 'app/home/world/areas/index.js', 'app/home/world/areas/plan.js', 'app/test/hub-areas.test.js', 'app/test/hub-power.test.js'], tests: ['app/test/hub-areas.test.js', 'app/test/hub-power.test.js'], gives: 'the lines out of the plant',
must: `1. **The power lines of the whole map are no longer built by the nuclear plant's code.** They come in by themselves, are switched off by themselves, and a fault in one does not take the other down. The plant's own line still meets its pylons.
2. **The 34 draws that put nothing on the screen from over the map are gone:** the fence's chain-link has faded out by 900 m and is still drawn, twice, in 17 tiles. Count it before and after.
3. The picture is the same: \`map-stills --same\` against the base at the plant's and the lines' fixed cameras and in flight, noon and night.

**Wrong if:** the plant's draws over the map do not fall by the 55 that are the lines', or a fence is missing anywhere nearer than 900 m.`,
checked: `\`areas/nuclear/index.js:96\` calls \`buildLines\`; the plant also takes six materials and \`WEAR\` from \`areas/lines/index.js\` (:9), so those stay importable. The fade is in \`meshMaterial\` in \`areas/lines/index.js\`. The count is C's (\`p-l404-palms-C\`): 514 draws, of them 55 the lines. Whether the loader's list of nine places can take a tenth, or the lines should be brought in beside it, was not looked at: yours to choose.`,
yours: `\`app/home/world/areas/lines/*.js\`, \`areas/nuclear/index.js\`, \`areas/index.js\`, \`areas/plan.js\` if you must, and the tests \`hub-areas\` and \`hub-power\`. The kit is C's: read it, do not edit it.`,
hb: 'the draws over the map before and after, how the lines come in now, the picture check, what is weakest' });

node({ id: 'list', pane: 'C', tier: 'TIER: prove it (export) — seen at once: no; cheap to undo: yes', title: 'the one list of what repeats, and its two readers', code: true,
allow: ['app/home/world/kit/*.js', 'app/home/world/kit/README.md', 'app/test/hub-green-list.test.js', 'app/test/hub-pack-list.test.js', 'app/test/hub-green-far.test.js', 'app/test/hub-green-thin.test.js', 'app/test/hub-lists.test.js'], tests: ['app/test/hub-pack-list.test.js', 'app/test/hub-green-list.test.js', 'app/test/hub-lists.test.js'], gives: 'the tool the plant and the farms are built with',
must: `One form for "where each repeated thing stands": which master, spot, turn, size and tone. Plain data with no three.js in it, so an export can read it later. And two readers for the hub:
1. **Drawn as one list** (your palms trial, made whole): one shape, one material, one draw, cut into a few lists by place, so plants nobody can see are not drawn. Each plant is asked how far it is, not the list's bound.
2. **Joined by surface,** for far versions: many copies of many things made into one piece a surface.

Each of these is a test, in \`app/test/hub-pack-list.test.js\`, seen red once:
- the same list gives the same spots twice, and both readers put a copy at the same spot, turn and size;
- **a tone never changes when copies are skipped;**
- a mirrored copy is refused unless its master is a mirrored one, since it would turn inside out;
- empty, one copy, a missing master and a number that is not finite: each answered or refused by name.

**Try it, do not land it:** your palms through the new list in a scratch copy: 45 draws to 3 or fewer over the plant, and the same picture by \`map-stills --same\`.

**Wrong if:** the plant or the farms cannot use it without changing the kit again. So look at what the plant's other things and the farms' \`near.js\` and \`plants.js\` hold before you settle the form.`,
checked: `Your patch (877ffd1, on 935f8ec) touches \`kit/{green,index,place,surface}.js\` and one line of \`areas/nuclear/index.js\`. **Leave that line out:** E is in that file this pass. The shade by copy number is at \`app/home/world/kit/surface.js\`, \`hash(instanceIndex.add(17))\`.`,
yours: `\`app/home/world/kit/*.js\`, the kit's README, \`app/test/hub-pack-list.test.js\` (new), \`app/test/hub-green-list.test.js\` (from your patch), and the kit's own tests \`hub-green-far\`, \`hub-green-thin\`, \`hub-lists\` where the change needs it. No place's file.`,
hb: 'the form, by an example of three rows; how a place calls each reader; the tests, each with what turned it red; the palms\' draws and picture; what is weakest' });

node({ id: 'farmcount', pane: 'B', tier: CHECK, title: 'the terraced farms counted, and how they come down by three quarters', code: false, allow: [], tests: [], gives: 'the plan the farms are built from',
must: `As C did for the plant (\`p-l404-palms-C\`, its table):
1. **Every draw the farms make from over the map, traced to the thing that makes it.** The rows add up to the whole; 275 on L.
2. Which of them put nothing on the screen.
3. **For each thing, what it becomes:** one list, joined by surface in a far version, or left alone and why. With the draws it would leave, so the sum can be held against 69 or fewer. If it cannot get there, say what stands in the way.
4. What C's list has to be able to do for the farms. **Tell C early, on the board and in a file:** C is settling the form now.

**Wrong if:** the rows do not add up, or the plan needs something plainer than he sees today.`,
checked: `"The farms" are \`app/home/world/areas/farms/\` (index, near, plants, leaves, lines, night), not the solar farm. The 275 is from \`sheet_world_cost_${D}.md:36\`, on L. They have crowds of their own in \`near.js\`, not the kit's.`,
yours: `Only the hand-back and its evidence folder. Read \`app/home/world/areas/farms/**\` in a checkout at ${TSHA.slice(0, 9)}; change nothing in it. The building is yours in the next pass.`,
hb: 'the table, the draws that show nothing, the plan with its sum, what C\'s list needs' });

node({ id: 'lake', pane: 'A', tier: CHECK, title: 'the lake ends at its own shore', code: true,
allow: ['app/home/world/outside/landdraw.js', 'app/test/hub-lake.test.js', 'app/test/hub-land.test.js'], tests: ['app/test/hub-lake.test.js', 'app/test/hub-land.test.js'], gives: 'the sheet for the stars to stand in',
must: `He found it (12-22 22:58, the picture in READ FIRST 6): the dam's lake shows through the rock on the other side of a canyon wall.
1. **No lake is drawn past its own shore, anywhere along it.** The sheet is cut to the ground that is really joined to the lake. A test over the whole shore, not that one spot, red on today's sheet first: \`app/test/hub-lake.test.js\`.
2. No gap at the shore: the water still runs in under the rock everywhere it touches it, seen from close and from the air.
3. The same picture's thin rock spikes by the shore: look, and say what they are. Fix them only if it is the same cause.

**Wrong if:** from any place in the canyon there is water where no water can have run, or a strip of bare ground shows between water and rock.`,
checked: `\`outside/landdraw.js:87\` \`drawLake\` lays the sheet \`a.w + 230\` m either side of each arm, and leaves the rock to hide it; the surface is at \`lake.level\`. \`outside/desert.js:141\` calls it and clips it at the dam's face. The cause was read in the code by the librarian and not run.`,
yours: `\`app/home/world/outside/landdraw.js\`, \`app/test/hub-lake.test.js\` (new), \`app/test/hub-land.test.js\` if the change needs it. \`outside/desert.js\` is P's this pass: if \`drawLake\` needs the land handed to it there, give P the one line on the board.`,
hb: 'what the test walks and what it found on the old sheet, the sheet\'s triangles before and after, the spot in his picture before and after, what the spikes are, what is weakest' });

node({ id: 'stars', pane: 'P', tier: CHECK, title: 'the real night sky over the hub', code: true,
allow: ['app/home/world/outside/desert.js', 'app/home/world/outside/sky.js', 'app/home/world/outside/stars*.js', 'app/home/world/assets/sky/*.*', 'tools/hub-stars.cjs', 'app/test/hub-stars.test.js', 'app/test/world-desert.test.js', 'app/test/hub-assets.test.js', 'README.md'], tests: ['app/test/hub-stars.test.js', 'app/test/world-desert.test.js'], gives: 'the night sky',
must: `His, 12-22 23:00: "we could just use real star scans of the sky as the sky box if we make it looks good".
1. **First the licence:** the terms and the credit line of each source, read on its own page, before a byte of it is used. The credit stands where the terms ask for it. If the terms do not allow it in a public repository, take another catalogue and say which.
2. **The bright stars are real ones, from a catalogue,** in their places, brightness and colour, drawn as points that stay sharp at 2560x1440. **The Milky Way is a small picture.**
3. **They turn with the hub's own clock** and do not swim when the camera turns.
4. **The water holds a softened copy,** not the hard white dots in columns he saw.
5. By day nothing changes, and the night costs no more draws than a few. Say the files' size.

**Wrong if:** close up at his window's size the stars are soft blobs or square cells, or they slide against the sky as the camera turns.
One test, \`app/test/hub-stars.test.js\`: a few named stars stand where the sky has them at a set time and place, and have moved rightly six hours on.`,
checked: `Today each star is a random square cell: \`outside/desert.js\` \`skyOf\` (:72), the lines with \`floor(d.mul(820)\`; the Milky Way is one band of noise under it. The water mirrors the same \`skyOf\` (:136), so do the areas' pools and the windows. The librarian's lean for the source: NASA's Deep Star Maps 2020, https://science.nasa.gov/svs/deep-star-maps-2020. Its terms were **not** fully checked.`,
yours: `\`app/home/world/outside/desert.js\`, \`outside/sky.js\`, new \`outside/stars*.js\`, new files in \`app/home/world/assets/sky/\`, \`tools/hub-stars.cjs\` (what made them, so they can be made again), \`app/test/hub-stars.test.js\` (new), \`world-desert\` and \`hub-assets\` tests where the change needs it, and the credit in \`README.md\`. A may give you one line for \`drawLake\`; O may ask for one at the beat (:278).
Your next step after this one is the page he looks at: keep the cameras you use.`,
hb: 'each source with its terms and credit line, the files and their size, stills at 2560x1440 of sky and water before and after, the draws, what is weakest' });

node({ id: 'step', pane: 'O', tier: CHECK, title: 'an even step, one clock, and room for the shaders', code: true,
allow: ['app/home/world/loop.js', 'app/home/world/world.js', 'app/home/world/themes/og.js', 'app/test/world-loop.test.js', 'src-tauri/tauri.conf.json'], tests: ['app/test/world-loop.test.js', 'app/test/world-still.test.js'], gives: 'the pace',
must: `Three small things, each kept only if its own first test passes:
1. **One clock.** The world moves by the callback's time, water and steam by \`performance.now()\` inside three. Make them the same time. Test: over a stretch of uneven frames the two move by the same amount.
2. **The even step.** When frames cannot make every refresh, draw on every second or third one, always, and change that rarely. Report 5, item 1. Its test: a steady run in \`--rate paced\`, and it is dropped if over 1 % of the frames still miss their step.
3. **The shader store.** \`--gpu-disk-cache-size-kb=262144\`: the opening bench twice in one profile folder. It is dropped if the second opening still compiles about 91 shaders of \`compile\`. If it holds, one line in \`src-tauri/tauri.conf.json\` with the shell's own defaults repeated, read from the documentation of the version we ship.

**Wrong if:** the screen makes every refresh and the new step holds it back, or the step flips to and fro in the turn of the ring.`,
checked: `- **The lost beats at \`desert.js:271\` are already mended** (yours, df5909e: it counts frames now, :278). The start note still lists it; there is nothing to do.
- **D's screen runs at 360 Hz today**, not 144: a step is 2.8 ms, every second one 5.6 (180 a second), every third 8.3 (120). Read the screen's step from the callbacks, never write one in.
- \`loop.js\` \`step(t)\` draws on every callback. three takes its own time at \`app/vendor/three/build/three.webgpu.js:16622\`; try to hand it ours from \`world.js\` before thinking of a patch there, and ask me first if it needs one.
- No \`additionalBrowserArgs\` stands in \`src-tauri\` today.`,
yours: `\`app/home/world/loop.js\`, \`world.js\`, \`themes/og.js\` if the clock needs it, \`app/test/world-loop.test.js\`, \`src-tauri/tauri.conf.json\` (that one setting). \`outside/desert.js\` is P's.
Both benches time frames, so ask E on the board for a turn in the hold, or run right after E's is off. Build first.`,
hb: 'for each of the three: kept or dropped, and the figure that decided it; what he would notice; what was not tried in the installed web view; what is weakest' });

node({ id: 'page', pane: 'P', from: ['stars', 'lake', 'step'], tier: CHECK, title: 'the lake and the stars, before and after, on one page for him', code: false,
allow: ['exo_memory/handback/p-d765-page-P_2026-12-23_evidence/*.html', 'exo_memory/handback/p-d765-page-P_2026-12-23_evidence/*.jpg'], tests: [], gives: 'what he says yes or no to',
must: `He sees this before the lake and the stars land.
1. The three branches (\`a-d765-lake\`, \`p-d765-stars\`, \`o-d765-step\`) merged in a scratch checkout, \`${S}/p-d765-joined\`. It does not land; it shows that they fit. Name any conflict and how it goes together, for Harmonia.
2. **One page, before beside after, the same fixed cameras,** at 2560x1440: the spot in his picture of the lake; the shore from the air; the night sky straight up and low over the canyon; the stars in the water. By day one picture that shows nothing else moved. Few and large, not many.
3. Under each pair one plain sentence: what changed. No figures he did not ask for.

**Wrong if:** a pair's cameras differ, or the page needs anything but a double-click to open.`,
checked: `The hub before is ${TSHA.slice(0, 9)}, the one he has installed today. \`map-stills --against\` lays two passes side by side; whether it has a camera for his spot or for the sky was not looked at. If not, a new one is set beside the others for your run, not moved.`,
yours: `The page and its pictures, in \`exo_memory/handback/p-d765-page-P_${D}_evidence/\`: \`page.html\` and .jpg, together under 15 MB.`,
hb: 'the page\'s full path, how the three branches go together, the tests that read the joined files with their count, anything on the page you would not be happy to show him' });

const pk = (n) => `exo_memory/loop/packet_d765_${n.id}_${D}.md`, hbOf = (n) => `exo_memory/handback/p-d765-${n.id}-${n.pane}_${D}.md`;
for (const n of N) { const p = n.pane.toLowerCase(), wt = n.code ? `${S}/${p}-d765-${n.id} ${TSHA}` : `${S}/${p}-d765-${n.id}-rec ${LSHA}`, next = N.filter((m) => (m.from || []).includes(n.id)).map((m) => `${m.id} (${m.pane})`);
  const after = next.length ? `the app sends ${next.join(', ')}${next[0].startsWith('page') ? ' when the lake, the stars and the step are all in' : ''}` : 'the app rings Harmonia when the pass is in';
  const t = `# Packet D765, node ${n.id}: pane ${n.pane}: ${n.title}

LAP: D765 — ${n.id}: ${n.title}
${n.tier}
${SPLIT}

## His words
${WORDS}

## What must come out
${n.must}

## What was looked at (T-180 at ${TSHA.slice(0, 9)}; check it yourself)
${n.checked}

${READ}

## Yours
${n.yours}

${how(p, n.id, n.code)}

## Hand-back
\`${hbOf(n)}\`, written in your \`-rec\` worktree. First line \`VERDICT: GREEN\`, \`VERDICT: HOLD\` or \`VERDICT: RED\`; then \`BRIEF: held\` or \`BRIEF: wrong: <what, and the path>\`; then ${n.hb}. The first block at most 15 lines, the whole at most 5000 bytes. It carries this line and no other BASE line:
    BASE: ${wt}

BASE: ${wt}
SOURCES: exo_memory/loop/start_hub_pack_1_${D}.md; exo_memory/handback/p-l404-palms-C_${D}.md; exo_memory/loop/sheet_world_cost_2_${D}.md
NEXT: ${n.pane} hand_on ${hbOf(n)} when ${n.gives} is in; ${after}
`;
  fs.writeFileSync(path.join(ROOM, pk(n)), t); }

fs.writeFileSync(path.join(loop, `packet_d765_land1_${D}.md`), `# Packet D765, first landing: Harmonia (R): what is green of pass 1

LAP: D765 — land1: the first half of the pack, on main and on D
MID-LAP LANDING: the plant's and the farms' builders (C, B) need the list and the lines on main, because the next pass builds on both; and he needs something new to open before the lap's end.
When the app rings that D765's pass is in: ${N.length} nodes, ends at list, farmcount, lines and page.
TIER: prove it (push, install) — seen at once: no; cheap to undo: yes
SPLIT: none: one lander.

## His words
${WORDS}

## What lands
1. **On GREEN alone:** \`c-d765-list\`, \`e-d765-lines\`, \`o-d765-step\`.
2. **On GREEN and his yes to the page:** \`a-d765-lake\` and \`p-d765-stars\`. The start note: "he sees before and after on a page before it lands." The librarian puts the page to him. If no answer is on disk when you land, land 1 without them, say so, and keep both branches; they go up when he has said yes.
3. The \`-rec\` branches and the local commits on lighthouse main. MAP.md and changelog lines are in the hand-backs.
A red or held node: its record only.

## Checks
The tests that read the touched files, on the merged tree, with \`CONSONANCE_PUPPETEER\` named in the command; independent files side by side in the two slots. No full suite: that is once, at the lap's last landing. The credential scan. One \`map-stills --same\` of the merged tree against ${TSHA.slice(0, 9)} at the plant and in flight, where only the lake and the sky may differ.

## Install on D
Back up the exe he opens, install when no hub process runs, and check the file by its hash. No public release.

## READ FIRST (under \`exo_memory/\`)
1. The hand-backs the ring names.
2. \`loop/start_hub_pack_1_${D}.md\`, "Landing" and "Wrong if".
3. \`research/frame_rate_standards_and_beyond_${D}.md\`, section 5.

## Hand-back
\`exo_memory/handback/p-d765-land1-R_${D}.md\`: what is on main by commit, what waits and on what, the tests with their commands, the install and its check, what was removed and left. At most 3000 bytes.

SOURCES: exo_memory/loop/start_hub_pack_1_${D}.md
NEXT: Harmonia lands and rings the librarian with exo_memory/handback/p-d765-land1-R_${D}.md when the app rings that D765's pass is in
`);

const gate = ['lap', 'digest', 'private', 'scope', 'verdict'];
const g = { lap: 'D765', base: { [T180]: TSHA, [ROOM]: LSHA },
  nodes: N.map((n) => ({ id: n.id, pane: n.pane, packet: pk(n), handback: hbOf(n), allow: n.id === 'measure' ? [`exo_memory/loop/sheet_world_cost_D_${D}.md`] : n.allow, tests: n.tests })),
  edges: N.flatMap((n) => (n.from || []).map((f) => ({ from: f, to: n.id, gates: N.find((m) => m.id === f).tests.length ? [...gate, 'tests'] : gate }))), land_gates: gate };
fs.writeFileSync(path.join(loop, 'graph_D765.json'), JSON.stringify(g, null, 2) + '\n');

// checks: every test named exists at the base or is one this pass makes; no two nodes that run side by side own one file
const have = new Set(cp.execSync(`git ls-tree -r --name-only ${TSHA}`, { cwd: T180, maxBuffer: 1e9 }).toString().split('\n')), made = new Set(['app/test/hub-pack-list.test.js', 'app/test/hub-green-list.test.js', 'app/test/hub-lake.test.js', 'app/test/hub-stars.test.js']);
for (const n of g.nodes) for (const t of n.tests) if (!have.has(t) && !made.has(t)) throw new Error(`${n.id}: no test ${t}`);
for (const n of g.nodes) for (const t of n.tests) if (made.has(t) && !n.allow.includes(t)) throw new Error(`${n.id} makes ${t} but may not write it`);
const re = (s) => new RegExp('^' + s.replace(/[.]/g, '\\.').replace(/\*/g, '[^/]*') + '$'), files = [...have, ...made], own = {}; let clash = 0;
for (const n of g.nodes) for (const a of n.allow) for (const f of files) if (re(a).test(f)) { if (own[f] && own[f] !== n.id) { console.log('CLASH', f, own[f], n.id); clash++; } own[f] = n.id; }
const control = files.some((f) => re('app/home/world/kit/*.js').test(f)); console.log({ nodes: N.length, edges: g.edges.length, clash, globReaderWorks: control, LSHA });
