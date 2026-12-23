'use strict';
const fs = require('fs'), path = require('path');
const ROOM = 'C:/Consonance/lighthouse', D = '2026-12-23';
const T180 = 'C:/Users/zackn/Downloads/t180-track-builder', TSHA = '935f8ecd124454364f309146b9b4193fe658e934', LSHA = 'f1ecf329cd04511f8050dfe95a32b853c101157b';
const TIER = 'TIER: check it — seen at once: no; cheap to undo: yes';
const SPLIT = 'SPLIT: O still things and the mirror; B send only what changed; A the land, the beams and the cliffs; E the measuring run; C the palms as one list, which does not land; P the check that the pictures are the same, then O\'s, B\'s and A\'s work joined and looked at. Harmonia lands once, at the end.';
const WORDS = `- 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 05:25: "keep in mind, this is for ultra PCs like ours. Most users will be in the range of 144-240hz monitors. but it doesnt mean we cant push beyond that and make it for ourselves first."
- 12-22 22:53: "...optimized while remianing good looking while also getting even better as its optimized"
- 04:14, on the lap before: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.
All in \`loop/start_smooth_2_2026-12-23-L.md\` and \`loop/cut_l403_later_2026-12-23.md\`.`;
const READ = (own, extra = []) => `## READ FIRST (paths under \`exo_memory/\`)
1. His words above.
2. \`research/frame_rate_standards_and_beyond_2026-12-23.md\`, sections 1, 5 and 6.
3. \`loop/framerate_swarm_2026-12-23/9_critic_our_code.md\`: "What fell" and the table of ten. Then \`0_measured_still_things.md\` beside it.
4. The report your piece comes from, same folder: ${own}
${extra.map((e, i) => `${i + 5}. ${e}\n`).join('')}The hand-back names which of these you opened.`;
const EV = ['patch', 'txt', 'json', 'jpg', 'png', 'js'].map((x) => 'exo_memory/handback/p-l404-*_evidence/**/*.' + x);
const NODES = [], node = (n) => NODES.push(n);

const how = (n) => {
  const l = n.pane.toLowerCase(), t = [];
  if (n.t180) t.push(`- **The game's code:** a new worktree \`C:/consonance-scratch/${n.t180}\`, branch \`${n.t180}\`, from \`${T180}\` at ${TSHA.slice(0, 7)}${n.merge ? `; merge ${n.merge}` : ''}. Never build in the main checkout.`);
  if (n.t180note) t.push(n.t180note);
  t.push(`- **The room's side** (${n.bench ? 'the bench, ' : ''}the hand-back, your line in \`exo_memory/map/${n.pane}.md\`): worktree \`C:/consonance-scratch/${n.rec}\`, branch \`${n.rec}\`, from \`${ROOM}\` at ${LSHA.slice(0, 7)}${n.recMerge ? `; merge ${n.recMerge}` : ''}.`);
  t.push(`- Commit or remove everything before you hand on; a file git was never told about turns the gate red. Pictures, records and browser profiles go to \`C:/consonance-scratch/${l}-l404-out/\`, never into a worktree, except a few small .jpg.`);
  t.push(`- **New files:** a \`## MAP.md lines for Harmonia\` section in the hand-back, one line a file.${n.join ? ' Repeat the lines of the parts you merged.' : ' The changelog line goes in the hand-back too.'}`);
  t.push('- **Benches before scripts:** `node consonance/benches/bench.js show map-stills`, `show frame-times`. Both need `CONSONANCE_PUPPETEER` set to `C:\\Users\\zackn\\Downloads\\always_returning_L\\node_modules\\puppeteer-core`. Read there, write nothing there.');
  t.push('- **Browsers and more than three test files** go through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`: two slots for six of you, so keep runs short. Muted, titled `zz-headless-test`, no window on his screen. No run without an end of its own at 6 minutes.');
  t.push(n.time ? n.time : '- **The machine alone is E\'s** (the measuring run). In an ordinary slot count draws, bytes and script, in pairs, and read shares, not ms. Look at the board before a run; while the hold is on, run nothing.');
  t.push('- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker\'s name, logo, car or picture. His own cars are not opened; his tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.');
  t.push('- Up to 3 helpers, each with its own files. Another part\'s file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.');
  t.push(`- **Hand on by ${n.by}.** ${n.half || 'What missed its must is taken out of the branch and named. GREEN means: this branch can be merged as it stands.'} The machine goes off at 08:00.`);
  return t.join('\n');
};
const text = (n) => {
  const hb = `exo_memory/handback/p-l404-${n.id}-${n.pane}_${D}.md`;
  const bases = [n.t180 && `BASE: C:/consonance-scratch/${n.t180} ${TSHA}`, n.baseRec && `BASE: C:/consonance-scratch/${n.rec} ${LSHA}`].filter(Boolean);
  return `# Packet L404, node ${n.id}: pane ${n.pane}: ${n.title}

LAP: L404 — ${n.id}: ${n.title}
${TIER}
${SPLIT}

## His words
${WORDS}

## What must come out
${n.out}

## What was read in the code (T-180 at 935f8ec; check it yourself)
${n.facts}

${READ(n.report, n.read)}

## Yours
${n.own}

## How to work
${how(n)}

## Hand-back
\`${hb}\`: first line \`VERDICT: GREEN\`, \`VERDICT: HOLD\` or \`VERDICT: RED\`; then \`BRIEF: held\` or \`BRIEF: wrong: <what, and the path>\`; then ${n.hand} The first block at most 15 lines, the whole at most 6000 bytes.
It carries ${bases.length > 1 ? 'these lines' : 'this line'}, and no other BASE line:
${bases.map((b) => '    ' + b).join('\n')}

${bases.join('\n')}
SOURCES: exo_memory/loop/start_smooth_2_2026-12-23-L.md; ${n.src}
NEXT: ${n.pane} hand_on ${hb} ${n.next}
`;
};
const SW = 'exo_memory/loop/framerate_swarm_2026-12-23/';
const SAME = 'P is making the picture check now: a setting of `map-stills` that takes two checkouts at the same views with water and steam held at one moment, and ten points of one fast flight, and counts the pixels that differ. Its sha goes on the board, likely by 06:10. Run it **once, on your own places**; P runs the whole set on the joined branch. Until it is there, two views by eye will do.';

node({ id: 'still', pane: 'O', title: 'still things left alone, and the mirror\'s short list', t180: 'o-l404-still', rec: 'o-l404-rec', by: '06:35', report: '`1_script_per_frame.md`, item 1, and `4_pixels_and_passes.md`, item 1.', src: SW + '0_measured_still_things.md',
  out: `1. **Still things are not worked out again each frame.** The movers are found in flight, with the clock running a day, and only named groups that never moved are frozen. Not the scene's one switch: that freezes the movers too.
2. **The mirror walks only the cars and the lights.** The lights stay in, or shaders may be built anew.
3. **The places' own clock** no longer skips every second frame when a frame is under 4 ms.
4. **A thing added or moved later stands right:** a place that comes in, its near version, a car chosen or turned. One new test, \`app/test/world-still.test.js\`, shows it, and shows that a mover is never frozen.

**The must:** script in the drawing falls by at least 35, 30 and 15 % at the sheet's three places (hub, outside, over the map), in pairs. The trial had 46, 40 and 23.
**Pictures the same.** ${SAME}`,
  facts: `- The mirror's draw is wrapped at \`themes/og.js:112-116\`; its layer already limits what it draws, not what it walks.
- The clock: \`outside/desert.js:271\`, \`if (now - last < 4) return\`.
- Places are added at \`areas/index.js\` \`ready\` (it already works a thing out once on adding) and near versions in \`askNear\`.
- **Known movers:** the solar farm's \`world\` group and its ground follow the eye (\`areas/solarfarm/index.js:47\`, \`areas/solarfarm/ground.js:100\`); the cave's mirror and the light follow the sun (\`areas/cave/dig.js:109\`, \`hub/sun.js:145\`). There may be more.
- The librarian's trial, page only: \`${SW}still_trial.js\`. Copy it to your out folder and change the paths at its head: that is your pair.`,
  own: '`app/home/world/themes/og.js`, `outside/desert.js`, `areas/index.js`, `app/home/world/world.js`, one new file under `app/home/world/` if you want one, and the new test. B owns `areas/solarfarm/**`, `areas/solartower/**` and `hub/garden_wild.js`; A owns `outside/landdraw.js` and `hub/sun.js`: read them, name their groups, do not edit them.',
  hand: 'the three falls in % beside the trial\'s; the list of movers and how they were found; what is frozen, by name; what is weakest.',
  next: 'when the three falls are met and the movers move; the app sends free (P) when the other three are in',
  allow: ['app/home/world/*.js', 'app/home/world/themes/**/*.js', 'app/home/world/outside/desert.js', 'app/home/world/areas/index.js', 'app/test/world-*.test.js', 'app/test/hub-areas.test.js', 'scripts/**/*.js', 'scripts/**/*.json'], tests: ['app/test/world-still.test.js', 'app/test/world-reflect.test.js', 'app/test/world-desert.test.js', 'app/test/hub-areas.test.js'] });

node({ id: 'send', pane: 'B', title: 'send only what changed, and two long loads sliced', t180: 'b-l404-send', rec: 'b-l404-rec', by: '06:35', report: '`1_script_per_frame.md`, item 5, and `5_smooth_not_just_fast.md`, item 3.', src: SW + '1_script_per_frame.md',
  out: `1. **Data goes to the card only when it changed.** Today three sends every list marked \`DynamicDrawUsage\` again each frame, changed or not: 1,071 KB a frame at the hub, about 720 of it unchanged.
2. **The two long loads in the same files are cut in slices,** each waiting for a frame, so no single piece outlasts the room left in a frame.

**The musts:** bytes a frame at the hub fall by half or more. Plants do not lag behind a fast flight. No frame over 50 ms from these two while loading (83 to 96 today).
**Pictures the same.** ${SAME} Take the plants in flight, not after the camera has stopped: a lag heals itself once it stands.`,
  facts: `- The marks: \`hub/garden_wild.js:88,89,93\`, \`areas/solartower/field.js:66\`, \`areas/solarfarm/rows.js:57\`, \`areas/solarfarm/roadside.js:19\`, and \`kit/green.js:54\`, which the first two use.
- The code sets \`needsUpdate\` where it writes. Check that every writer does before a mark goes: a writer without it is the lag.
- The long loads: \`strew\` at \`areas/solartower/field.js:85\`; \`makeRows\` at \`areas/solarfarm/rows.js:14\` with \`noisePicture\` at \`areas/solarfarm/glass.js:20\`. \`ctx.breathe()\` waits for a frame, which is right; \`scheduler.yield()\` alone can go on before the browser draws.
- By reading, copies of 1,024 or fewer were thought to be sent again whatever the mark says. The critic says another cause (its "What fell", 6). About 190 KB; leave it, name it.`,
  own: '`app/home/world/hub/garden_wild.js`, `hub/garden_wild_grow.js`, `kit/green.js`, `areas/solartower/**`, `areas/solarfarm/**`, and the tests of those. O reads `areas/solarfarm/index.js:47` and does not edit it; keep that group\'s name. The marks in `themes/mirror.js` and `themes/smoke.js` are not in this piece.',
  hand: 'bytes a frame before and after, and how you counted; the longest frame from each of the two while loading, before and after; what still goes each frame and why; what is weakest.',
  next: 'when the bytes have halved and nothing lags; the app sends free (P) when the other three are in',
  allow: ['app/home/world/hub/garden_wild*.js', 'app/home/world/kit/green.js', 'app/home/world/areas/solartower/**/*.js', 'app/home/world/areas/solarfarm/**/*.js', 'app/test/hub-*.test.js', 'app/test/world-*.test.js', 'scripts/**/*.js', 'scripts/**/*.json'], tests: ['app/test/hub-wild.test.js', 'app/test/hub-solartower.test.js', 'app/test/hub-solarfarm.test.js', 'app/test/hub-green-far.test.js', 'app/test/hub-green-thin.test.js'] });

node({ id: 'order', pane: 'A', title: 'the land after the building, the beams\' early stop, the cliffs sliced', t180: 'a-l404-order', rec: 'a-l404-rec', by: '06:35', report: '`4_pixels_and_passes.md`, items 2 and 3, and `5_smooth_not_just_fast.md`, item 3.', src: SW + '4_pixels_and_passes.md',
  out: `1. **The land is drawn after the building,** so ground the building hides is not worked out. Order only; its shader is not in this piece.
2. **The sunbeams stop where the ray has left the room:** one way out before the 40 steps.
3. **The cliffs' long load is cut in slices.**

**The musts:** the card falls by 0.2 ms or more for the land, or that change is dropped. No ground sheet flickers. No frame over 50 ms from the cliffs while loading (83 to 96 today). The beams look the same from inside.
**The three stand alone:** one commit each, so one can be left out.
**Pictures the same.** ${SAME}`,
  facts: `- \`outside/landdraw.js:45\`: the land has \`renderOrder = -1\`, the roads -0.9 and up (:70). Why -1 is not written there. Several sheets lie on the land and count on the order, 0.3 to 5.
- The beams: \`inRoom\` and \`air\` at \`hub/sun.js:90-98\`; the march runs all its steps where \`len\` is 0.
- The cliffs: \`areas/cliffs/index.js:57-63\`, from \`makeShell\` to \`makeLip\`. The makers stand in \`areas/cave/rock.js:37,81,92\` and \`areas/cave/lip.js:21\`, and the cave uses them too: its rock must come out the same.`,
  own: '`app/home/world/outside/landdraw.js`, `hub/sun.js`, `areas/cliffs/**`, `areas/cave/rock.js`, `areas/cave/lip.js`, and the tests of those. `outside/desert.js` is O\'s.',
  time: '- **The machine alone is E\'s** (the measuring run), except for one turn of yours: the land\'s 0.2 ms and the beams are card time, and that needs it. Two rounds in pairs at the hub\'s own camera and outside, about two minutes; ask E on the board for the gap. The card\'s clock reads about a quarter low, so 0.15 on it is 0.2. Everything else in an ordinary slot; while the hold is on, run nothing.',
  hand: 'the card before and after for the land and for the beams, in pairs; the cliffs\' longest frame before and after; what was dropped; what is weakest.',
  next: 'when each of the three is met or dropped; the app sends free (P) when the other three are in',
  allow: ['app/home/world/outside/landdraw.js', 'app/home/world/hub/sun*.js', 'app/home/world/areas/cliffs/**/*.js', 'app/home/world/areas/cave/**/*.js', 'app/test/hub-*.test.js', 'app/test/world-*.test.js', 'scripts/**/*.js', 'scripts/**/*.json'], tests: ['app/test/hub-rock.test.js', 'app/test/hub-light.test.js', 'app/test/hub-land.test.js', 'app/test/hub-areas.test.js', 'app/test/world-daylight.test.js'] });

node({ id: 'samepics', pane: 'P', title: 'the check that the pictures are the same', rec: 'p-l404-rec', bench: true, baseRec: true, by: '06:10', half: 'Three panes wait for it: a plain version that works beats a fine one late.', report: '`3_shapes_far_and_plants.md`, the first test of item 1, for how such a pair is judged.', src: 'exo_memory/loop/framerate_swarm_2026-12-23/9_critic_our_code.md',
  out: `One rule for O's, B's and A's work, as a setting of the bench \`map-stills\`:
1. **Two checkouts, the same views:** its fixed cameras, by day and night, with water and steam held at one moment, the same in both.
2. **Ten points of one fast flight,** the same path and the same frames in both, the picture taken while the camera is moving and never after it has settled. It must be fast enough for the wild plants to be picked again (they are when the eye has moved 12 m) and for the solar farm's ground to rise.
3. **Pixel for pixel:** for each view the share of pixels that differ, how far the worst one is off, and where. Where a difference is only edge noise, it says how much.
4. **It must be able to fail:** the same checkout against itself comes out the same, and a planted change (one group moved by 10 cm as the file is served) is found.
5. A few views can be asked for, so a pane can check its own places in about a minute.

Put the sha and the one command on the board as soon as it runs. The arithmetic gets one test without a browser, \`consonance/benches/world/map-stills/same.test.js\`.`,
  facts: `- \`consonance/benches/lib/hubworld.js\` can hold the cameras (\`hold\`, \`window.__still\`), stop the hub drawing its own frames (\`window.__hand\`, then \`W.tick\` and \`W.render\`), and change a file as it is served (\`patches\`).
- What moves by itself: \`tick(dt)\` of the areas through \`outside/desert.js:269-272\`, three's own time node, and the sun by the clock. \`--clock\` or \`date\` fixes the last one.`,
  own: '`consonance/benches/world/map-stills/**`. `consonance/benches/lib/hubworld.js` is E\'s in this lap: use its settings, or ask there. Nothing in T-180.',
  hand: 'the command; the same checkout against itself, in figures; the planted change found; how long a small and a whole run take.',
  next: 'when it can fail and does not cry wolf; the app sends you free when O\'s, B\'s and A\'s work is in',
  allow: ['consonance/benches/world/map-stills/**/*.js', 'consonance/benches/world/map-stills/**/*.json', 'consonance/benches/lib/*.js'], tests: ['consonance/benches/world/map-stills/same.test.js', 'consonance/benches/bench.test.js'] });

node({ id: 'free', pane: 'P', join: true, title: 'the three joined, the pictures compared, the gain told', t180: 'p-l404-free', rec: 'p-l404-free-rec', baseRec: true, merge: '`o-l404-still`, `b-l404-send` and `a-l404-order`', recMerge: '`p-l404-rec`, `o-l404-rec`, `b-l404-rec` and `a-l404-rec`', by: '07:00', half: 'What fails is taken out by its own commit and named; the rest goes on.', report: '`9_critic_our_code.md` again: "The same milliseconds, counted again".', src: SW + '9_critic_our_code.md',
  out: `You made none of the three, so you look.
1. **The whole set of pictures,** plain main at 935f8ec beside the joined branch: every fixed camera by day and night, and the ten points of the fast flight. Every view that differs is named, with how much, and looked at. A difference you would see: find which of the three made it, take that one out, say so.
2. **A place added late still stands right** with all three together: fly to an area until its near version is in, and look at it.
3. **What the lap gained,** one run in pairs of \`frame-times\` (its before-and-after way, turn only, two rounds), plain main beside the joined branch, when E has let the machine go. If there is no room for it by 07:00, say "not measured"; nothing waits for it.
4. The changelog entry for the three, in plain words, with no figure that was not measured on the joined branch.`,
  facts: `- The three were kept to files of their own; the seam is O's freezing of groups that B's and A's files make. A group B now fills later, in slices, must not be frozen before it is whole.
- The base: 118 of 118 in the 13 test files these pieces touch, 19 s, on plain main at 05:37.`,
  read: ['The three hand-backs: `handback/p-l404-still-O_2026-12-23.md`, `handback/p-l404-send-B_2026-12-23.md`, `handback/p-l404-order-A_2026-12-23.md`.'],
  own: 'The joined branch: whatever the merge needs, `CHANGELOG.md`, a repair of a line or two. More than that: take the piece out and name it.',
  hand: 'same or not the same, in one line he could read; the views that differ and by how much; the gain, or "not measured"; what was taken out; what is weakest.',
  next: 'when the pictures are the same; the app rings Harmonia when the pass is in',
  allow: ['app/home/world/**/*.js', 'app/test/**/*.js', 'scripts/**/*.js', 'scripts/**/*.json', 'CHANGELOG.md', 'consonance/benches/**/*.js', 'consonance/benches/**/*.json', 'exo_memory/handback/p-l404-*', ...EV, 'exo_memory/map/*.md'],
  tests: ['app/test/world-still.test.js', 'app/test/world-reflect.test.js', 'app/test/world-desert.test.js', 'app/test/world-daylight.test.js', 'app/test/world-solids.test.js', 'app/test/hub-areas.test.js', 'app/test/hub-wild.test.js', 'app/test/hub-solartower.test.js', 'app/test/hub-solarfarm.test.js', 'app/test/hub-green-far.test.js', 'app/test/hub-green-thin.test.js', 'app/test/hub-rock.test.js', 'app/test/hub-light.test.js', 'app/test/hub-land.test.js', 'consonance/benches/world/map-stills/same.test.js'] });

node({ id: 'lanes', pane: 'E', title: 'the measuring run: the new green\'s cost, then the three lanes read apart', rec: 'e-l404-lanes', bench: true, baseRec: true, by: '06:55', half: 'The green first, then the hub\'s lanes, then the rest: hand on what stands and name what does not.', report: '`9_critic_our_code.md`: "What has to be true for 2.8 ms", and `4_pixels_and_passes.md`: "A fault in our card clock".', src: SW + '9_critic_our_code.md', read: ['`loop/sheet_world_cost_2026-12-23.md`: your own first sheet.'],
  t180note: `- **The game's code is only read:** a detached worktree \`C:/consonance-scratch/e-l404-t180\` at ${TSHA.slice(0, 7)}. The other number for \`FULL\` is a change made as the file is served (\`patches\` in \`hubworld.js\`), so nothing in T-180 is edited.`,
  time: '- **You hold the machine alone,** for about a minute a run, never two runs on end without a gap: five others wait for a slot. Say on the board when it begins and when you let go. A needs one turn of two minutes for the land\'s card time: give it after your first run. P needs one at about 06:55. This machine only compares one thing with another; the figures that count are D\'s.',
  out: `1. **First, the new green:** \`FULL\` at 160 beside 110 (\`kit/thin.js\`), in pairs, two rounds, the turn of the ring and one place outside, with pictures of the same views. The last lap had one round: 9.1 to 10.4 ms typical, 14.2 to 19.7 slow. He was told that; now it gets a real figure. No choice from you: the figures and the pictures, and he decides.
2. **Then the lanes:** at the hub, outside and over the map, frames **running** and not one at a time, with script, the browser's own process and the card read apart. The question: **do the three run side by side?** Then each has to be under 2.8 ms; if not, their sum has. The research page assumes the first from two different runs. "They do not" is as good an answer.
3. **Cars that cost what cars cost:** the grey boxes get as many draws as a real car has, by the way \`app/home/world/kn5car.js:91\` merges a car to one draw a material. His own cars are not opened, so \`--cars-from\` stays off: take the count from what is already written down, or say it is a guess. One pair: boxes as today beside boxes like cars.
4. **The page:** \`exo_memory/loop/sheet_world_cost_2_2026-12-23.md\`, at most 5000 bytes: the three answers first, each with the sheet's error beside it; then the table; then what is still not known; then the one command for D.

**The must:** two rounds agree within the sheet's error, or the page says they do not. No whole switch-by-switch sheet tonight: it takes about 10 minutes of the machine alone, and the next step does not need it.`,
  facts: `- A frame's parts one at a time add to 17.3 ms at the hub; running it was 9.1, about its script alone.
- The card's clock came out at 74 % of a planted 4 ms.
- The grey box: \`consonance/benches/lib/hubworld.js:37\`, one mesh, one material.`,
  own: '`consonance/benches/world/frame-times/**`, `consonance/benches/lib/hubworld.js`, and the page. `consonance/benches/world/map-stills/**` is P\'s.',
  hand: 'the page\'s three answers; how far two rounds were apart; what stayed unmeasured.',
  next: 'when the three answers stand or are named as open; the app rings Harmonia when the pass is in',
  allow: ['consonance/benches/world/frame-times/**/*.js', 'consonance/benches/world/frame-times/**/*.json', 'consonance/benches/lib/*.js', 'consonance/benches/bench.test.js', 'exo_memory/loop/sheet_world_cost_2_2026-12-23.md'], tests: ['consonance/benches/world/frame-times/sheet.test.js', 'consonance/benches/bench.test.js'] });

node({ id: 'palms', pane: 'C', title: 'the pack\'s first test: the palms as one list, and what the plant is made of', rec: 'c-l404-rec', baseRec: true, by: '06:55', half: 'The count alone is worth handing on.', report: '`3_shapes_far_and_plants.md`, item 1.', src: 'exo_memory/research/frame_rate_standards_and_beyond_2026-12-23.md', read: ['The same research page, section 7, "Copies, one rule for both", and `loop/map_few_masters_many_copies_2026-12-23-L.md`: what the answer is for.'],
  t180note: `- **The game's code:** a trial worktree \`C:/consonance-scratch/c-l404-palms\`, branch \`c-l404-palms\`, from \`${T180}\` at ${TSHA.slice(0, 7)}. **It does not land.** Commit there, and put the change as one \`.patch\` in your evidence folder: the next lap starts from it. It gets no BASE line.`,
  out: `The next lap joins the far places into a few big pieces. This decides its shape.
1. **The count.** The nuclear plant's far draws by thing and by surface, as the scene holds them now: how many draws, copies, triangles and tiles each; how many different surfaces in all. Say for each thing whether it repeats (a list) or not (a joined piece), and what the plant would come to in draws for the hub and in pieces for the game.
2. **The trial.** The plant's palms alone as one list: one model for each version, every spot it stands, instead of a draw for each surface in each 160 m tile. Over the map, in pairs, before and after: draws, script as a share, the card if you can read it, and the picture.

**The must:** script falls by about 40 draws' worth and the picture is the same; or it says why not. Dead if the card rises by more than script saves. "It is not worth it for palms" is a good answer.`,
  facts: `- The tiles: \`kit/place.js:73\` on, one \`InstancedMesh\` for each surface in each tile (\`tile = 160\`). The plant hands its things to \`kit.many\` in \`areas/nuclear/index.js\` from line 33 on; its palms are made in \`areas/nuclear/green.js:50\`.
- **The palms changed last night:** their leaves now thin with the distance and have no far version (\`thin\` in \`kit/place.js\`, \`kit/green.js\`, \`kit/thin.js\`). The 45 draws and the 594 in report 3 are from before that. Count again first.
- One list has one bound, so it is drawn whenever any palm is in view, and \`kit/thin.js\` asks the distance once for each mesh: with one list for the whole plant, nearest decides for all. That may be where it fails.
- The gate runs one of the room's own tests for form; it measures nothing of yours.`,
  own: 'Your trial worktree, all of it, and your evidence folder. `kit/green.js` is being changed by B on another branch: yours never meets it.',
  hand: 'the answer in one line; the count as a table, dearest first; draws, script and card before and after; what the pack should make as lists and what as joined pieces; what is weakest.',
  next: 'when the count stands and the trial is answered; the app rings Harmonia when the pass is in',
  allow: EV, tests: ['consonance/benches/bench.test.js'] });

const G = ['lap', 'digest', 'private', 'scope', 'tests', 'verdict'];
const graph = { lap: 'L404', base: { [T180]: TSHA, [ROOM]: LSHA },
  nodes: NODES.map((n) => ({ id: n.id, pane: n.pane, packet: `exo_memory/loop/packet_l404_${n.id}_${D}.md`, handback: `exo_memory/handback/p-l404-${n.id}-${n.pane}_${D}.md`, allow: n.allow, tests: n.tests })),
  edges: [['still', 'free'], ['send', 'free'], ['order', 'free'], ['samepics', 'free']].map(([from, to]) => ({ from, to, gates: G })),
  land_gates: ['lap', 'digest', 'private', 'map', 'scope', 'tests', 'verdict'] };
const outDir = process.argv[2], gate = require(ROOM + '/consonance/hooks/tier-gate.js'); let bad = 0;
for (const n of NODES) { const name = `packet_l404_${n.id}_${D}.md`, t = text(n);
  for (const [k, r] of [['tier', gate.decide(t, { name, prior: null })], ['split', gate.decideSplit(t, { name, prior: null })], ['read', gate.decideReadFirst(t, { name, prior: null })]]) if (r && r.decision !== 'allow') { bad++; console.log(name, k, r.reason || JSON.stringify(r)); }
  fs.writeFileSync(path.join(outDir, name), t); console.log(name, Buffer.byteLength(t)); }
fs.writeFileSync(path.join(outDir, 'graph_L404.json'), JSON.stringify(graph, null, 2) + '\n');
// the map gate: no list may "write a MAP.md" for a file it could add. glob_match of graph_gates.rs, in js
const seg = (p, s) => !p.length ? !s.length : p[0] === '*' ? seg(p.slice(1), s) || (s.length > 0 && seg(p, s.slice(1))) : s.length > 0 && (p[0] === '?' || p[0] === s[0]) && seg(p.slice(1), s.slice(1));
const segs = (p, s) => !p.length ? !s.length : p[0] === '**' ? Array.from({ length: s.length + 1 }, (_, k) => k).some((k) => segs(p.slice(1), s.slice(k))) : s.length > 0 && seg(p[0], s[0]) && segs(p.slice(1), s.slice(1));
const glob = (p, s) => segs(p.split('/'), s.split('/')), mayMap = (allow, f) => { for (let d = f; ;) { d = d.includes('/') ? d.slice(0, d.lastIndexOf('/')) : ''; if (allow.some((g) => glob(g, d ? d + '/MAP.md' : 'MAP.md'))) return true; if (!d) return false; } };
const SAMPLE = { still: ['app/home/world/still.js', 'app/test/world-still.test.js', 'app/home/world/outside/desert.js', 'app/home/world/themes/og.js'], send: ['app/home/world/areas/solarfarm/new.js', 'app/home/world/hub/garden_wild.js', 'app/home/world/areas/solartower/field.js', 'app/home/world/kit/green.js'], order: ['app/home/world/areas/cliffs/index.js', 'app/home/world/areas/cave/rock.js', 'app/home/world/hub/sun.js', 'app/home/world/outside/landdraw.js'], samepics: ['consonance/benches/world/map-stills/same.js', 'consonance/benches/world/map-stills/same.test.js', 'consonance/benches/world/map-stills/bench.json'], free: ['app/home/world/still.js', 'app/home/world/areas/cave/rock.js', 'consonance/benches/world/map-stills/same.js', 'CHANGELOG.md', 'app/test/world-still.test.js'], lanes: ['consonance/benches/world/frame-times/lanes.js', 'consonance/benches/lib/hubworld.js', 'exo_memory/loop/sheet_world_cost_2_2026-12-23.md'], palms: ['exo_memory/handback/p-l404-palms-C_2026-12-23_evidence/palms.patch'] };
console.log('control, must be true:', mayMap(['app/home/world/**'], 'app/home/world/still.js'), '; must be false:', glob('app/home/world/*.js', 'app/home/world/hub/sun.js'));
for (const n of NODES) for (const f of SAMPLE[n.id]) { const inside = n.allow.some((g) => glob(g, f)), m = mayMap(n.allow, f); if (!inside || m) { bad++; console.log(n.id, f, inside ? '' : 'OUTSIDE its list', m ? 'may write a MAP.md' : ''); } }
for (const n of NODES) for (const t of n.tests) { const root = t.startsWith('app/') ? T180 : ROOM; if (!fs.existsSync(path.join(root, t))) console.log('not there yet:', n.id, t); }
console.log(bad ? bad + ' refused' : 'gate and lists: all allowed');
