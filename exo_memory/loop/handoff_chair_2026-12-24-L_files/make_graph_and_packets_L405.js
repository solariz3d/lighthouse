'use strict';
// node make_graph_and_packets_L405.js <out folder> [room sha]: L405's six short packets and its graph (all roots, no joins), checked by the packet gates
const fs = require('fs'), path = require('path');
const ROOM = 'C:/Consonance/lighthouse', D = '2026-12-24', T180 = 'C:/Users/zackn/Downloads/t180-track-builder';
const MAIN = '70e0964655c945407f8c7896a8213a9a474d886f', LAND = '7656298362f25954c2725d46e083861ac0e9c148', LSHA = process.argv[3];
const DO = 'TIER: just do it — seen at once: yes; cheap to undo: yes', CHECK = 'TIER: check it — seen at once: yes; cheap to undo: yes';
const SPLIT = 'SPLIT: all at once, nobody waits for a join. B the picker, and the plan for a lighter Ring; C the standing shots and their page; O the rolling car and its clips; A the sheet of 8 rocks; E rocks in the desert; P the new land joined, and the list of hitches. Harmonia merges and lands at the end.';
const W0 = `- 12-24 01:11: "we need to work faster, i feel like we drifted back onto an over reliance of testing"
- 12-24 01:10: "remember we have to go through 80% weekly usage from now to friday 4pm so we have room to go ham with swarming, just dont burn out my laptop"`;
const HIS = "- **12-24 01:13, to every builder:** \"how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id proove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself, you are INSANEly smart, and our workflow and methods have made you think to distrust your output without almost pathologically checking it all\"";
const SHOTW = '- 12-23 01:56: "id like more than 12 idle shots, perhaps a few more of the environment different intelligent angles show casing the world around the perspective of the hub, but also more sick idle shots of the cars in the show room"\n' + W0;
const ROCKW = '- 12-23 05:29: "we could make all the terrain rocks, a few like 3-4 different rocks, but they are oriented and turned or reversed to seem different if we make them intelligently?"\n' + W0;
const LANDW = '- 12-23 23:02: "land pictures look good, all look good even lake and stars"\n- 12-23 22:46, on speed: "def progress but not there yet for optimization"\n' + W0;
const RSHOT = '`loop/buildplan_idle_shots_2026-12-23.md` (its test rows are ideas, not orders); `loop/note_l403_shots_his_picks_2026-12-23.md`, his picks, they stand; `research/showroom_idle_cameras_2026-12-13.md`';
const RROCK = '`loop/buildplan_rocks_2026-12-23.md` (its tests are ideas, not orders); `loop/map_few_masters_many_copies_2026-12-23-L.md`; `research/frame_rate_standards_and_beyond_2026-12-23.md`, "Copies, one rule for both"';
const AGREED = '- **Agreed between B, C and O:** `shot.roll = { v, from }` (m/s, degrees); `shot.about`, one word on every row; `info().loop`, the loop lane\'s middle in metres from the hub\'s; `rollAt(shot, u, ctx, m) -> { x, z, nose, dist }` in `idleplace.js`, C\'s, read by O. C commits it first and posts the sha.';
const NODES = [], node = (n) => NODES.push(n);
const text = (n) => { const l = n.pane.toLowerCase(), hb = `exo_memory/handback/p-l405-${n.id}-${n.pane}_${D}.md`, base = `BASE: C:/consonance-scratch/${n.wt} ${n.base}`;
  return `# Packet L405, node ${n.id}: pane ${n.pane}: ${n.title}

LAP: L405 — ${n.id}: ${n.title} (graph L405)
${n.tier}
${SPLIT}

## His words
${HIS}
${n.words}

## Make
${n.out}

## Know
${n.facts}

## READ FIRST (under \`exo_memory/\`)
\`loop/start_l405_rocks_and_shots_2026-12-24-L.md\`, from "Added 01:11" to the end; \`loop/handoff_lighthouse_2026-12-23-D.md\`, "Changed on D tonight"; ${n.read}.

## Yours
${n.own}
**Helpers, two or three at once from the first minute, each with its own files:** ${n.helpers}

## How
- Code: new worktree \`C:/consonance-scratch/${n.wt}\`, branch \`${n.wt}\`, from \`${T180}\` at ${n.base.slice(0, 7)}${n.base === LAND ? ' (the new land, `d-two/p-d780-newland`). **Never pushed to T-180**' : ''}. Hand-back: worktree \`C:/consonance-scratch/${l}-l405-rec\`, same name as its branch, from \`${ROOM}\` at ${LSHA.slice(0, 9)}. Pictures and downloads: \`C:/consonance-scratch/${l}-l405-out/\`. Commit all before you hand on.
- **Build it with confidence, look at it once, show it.** ${n.check} If something looks wrong and the cause is not plain in ten minutes, say so and go on.
- **The laptop:** reading and writing as much as you like. Browser, Blender, builds and test runs only through \`node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>\`; not while \`tasklist\` shows \`t180-track-builder.exe\` or \`acs.exe\` (he is trying the hub; never close it); not with the card at 80 degrees or over (\`nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader\`), then wait for under 70. Every run ends by itself within 6 minutes. Muted, titled \`zz-headless-test\`.
- Pictures of the hub: \`node consonance/benches/bench.js show map-stills\`, with \`CONSONANCE_PUPPETEER\` set to \`C:\\Users\\zackn\\Downloads\\always_returning_L\\node_modules\\puppeteer-core\` (read there, write nothing there).
- The T-180 repository is public: no lap ids, room paths or words of his in it, no other maker's name or picture. Only our stand-in car in pictures. His tracks, saves and AC folder are read-only. Push nothing, install nothing.
- You may refuse or change this brief: say why.

## Hand-back, ten lines
\`${hb}\`: \`VERDICT: GREEN\` (this branch can be merged), \`HOLD\` or \`RED\` on line 1; what it is; the picture's path and the branch; what looks weakest; the MAP.md and changelog lines, for Harmonia; your line for \`exo_memory/map/${n.pane}.md\` goes in that file. Then this line, and no other BASE line:
    ${base}
${n.time}

${base}
SOURCES: exo_memory/loop/start_l405_rocks_and_shots_2026-12-24-L.md; ${n.src}
NEXT: ${n.pane} hand_on ${hb} when ${n.next}
`; };
const SP = 'exo_memory/loop/buildplan_idle_shots_2026-12-23.md', RP = 'exo_memory/loop/buildplan_rocks_2026-12-23.md';
const APP = 'When you hand on, the app runs the old tests of the files you touched, once: that is the test run. No new test file.';

node({ id: 'shots', pane: 'C', tier: DO, base: MAIN, wt: 'c-l405-shots', words: SHOTW, title: 'the new standing shots, and the page he looks at', read: RSHOT, src: SP,
  out: `1. \`rollAt\` in \`idleplace.js\`, first, so O can use it.
2. Shots 1 to 5 and 9 to 14 of the plan's section 2 in the table, the rows for the rolling shots 6 to 8, and \`about\` on every row. **The plan's numbers are guesses: look at the start, middle and end of each move and make it a shot worth watching.** Drop a dull one, make a better one: about eleven good ones is the aim, not these eleven.
3. **The page:** the new shots, day beside night, number and name, the best on top; one file that opens from disk, pictures beside it, in \`C:/consonance-scratch/c-l405-out/page/\`. When it opens, one line on the board: \`PAGE READY: <path>\`. He sees it at once; nothing lands before he has.`,
  facts: `${AGREED}
- Leave shots 15 to 20 out: they look at the land, and the land is changing.
- No shot may show what is in the cave. No tilt, even speed.
- You made the last table and the stand-in car: \`handback/p-l403-shots-C_2026-12-23.md\`; the last page: \`handback/p-l403-shotpage-B_2026-12-23.md\`. The old clear-of-walls tests stay as they are: move the shot, never the test. A rolling shot has no bay, so it is left out of the rows that ask for one.`,
  own: '`app/home/world/idleshots.js`, `app/home/world/idleplace.js`, `app/test/world-idleshots.test.js` and the two clear-of-walls tests beside it, for what the rolling rows need.',
  helpers: 'one frames the car shots, one the hub shots, one builds the page.', check: APP, time: 'Aim: the page by 02:15.', next: 'the page is up and the table is committed',
  tests: ['app/test/world-idleshots.test.js', 'app/test/world-idleclear-hub.test.js', 'app/test/world-idleclear-land.test.js'] });

node({ id: 'roll', pane: 'O', tier: DO, base: MAIN, wt: 'o-l405-roll', words: SHOTW, title: 'a car that really rolls round the hub', read: RSHOT, src: SP,
  out: `Section 4 of the plan, option a: the car drives the hub's loop lane, wheels turning, the camera beside it, rolling at the first frame and still rolling at the last. A soft dark patch under it, its own material set even for the chosen car, back on its table afterwards, and any input cuts straight home.
**Then a clip of each of the three rolling shots,** 5 to 8 seconds, 1280 wide, .mp4, in \`C:/consonance-scratch/o-l405-out/clips/\`; when they play, one line on the board: \`CLIPS READY: <path>\`. Does it look like a car driving? If it still looks pasted on after two tries, take the plan's option c and say so.`,
  facts: `${AGREED}
- Until \`rollAt\` is posted, use a circle of your own.
- **The stand-in car's wheels cannot turn:** \`consonance/benches/world/map-stills/standin.js:63\` makes them part of the body, with no \`WHEEL_\` nodes for \`kn5car.js:137\` to find. Give it four in a copy in your scratch folder, for the clips.
- \`world.js\` changed on D last night (the walk, \`takeCar\`): read lines 353 to 430 and 597 on as they are now. With no rolling shot playing, a frame does no new work.
- You wrote this stage: \`handback/p-l403-picker-O_2026-12-23.md\`. \`ffmpeg\` is on the path.`,
  own: 'New `app/home/world/idleroll.js`; `app/home/world/world.js`, the idle stage only; `app/home/world/themes/solar_carpark.js`, where `info()` gives `loop`.',
  helpers: 'one the wheels, one the stand-in car with wheels that turn, one the clip maker.', check: APP, time: 'Aim: a first clip by 02:30.', next: 'the clips play and the branch is committed',
  tests: ['app/test/world-idlecam.test.js'] });

node({ id: 'picker', pane: 'B', tier: DO, base: MAIN, wt: 'b-l405-picker', words: SHOTW, title: 'the idle picker remembers; and a plan for a lighter Ring', read: RSHOT + '; for the Ring `handback/p-d786-landing-R_2026-12-23.md`, "The gap"', src: SP,
  out: `1. **The picker** (the plan's section 3): the memory lives as long as the hub is open; not the same subject as the last three shots, not a third of one family running, not the same car twice; the first shot near **and** not lately shown; an input during a shot with \`roll\` cuts, never glides. Today's cut rules stand.
2. **The Ring and its palms made light enough for the hub, a plan only, by your helpers from the first minute:** about 478 thousand triangles near, against 250. What goes, what each saves, what he would see. One page: \`exo_memory/loop/plan_ring_light_${D}.md\`, in your room worktree. The Ring is on the new land: read it with \`git show d-two/p-d780-newland:<path>\`.`,
  facts: `${AGREED}
- C's table with \`about\` comes at the merge. A row without \`about\` counts as its own subject, so your branch runs alone.
- Two ways the plan could save at once: far versions sooner, and one shape for many palms (\`handback/p-l404-palms-C_2026-12-23.md\`).`,
  own: '`app/home/world/idlecam.js`, `app/test/world-idlecam.test.js` where a row must know the new rule, and the plan page.',
  helpers: 'one counts the Ring by thing (road, rail, rock, lamps, palms), one looks for what could go and what he would see; you do the picker.', check: APP, time: 'Aim: the picker by 01:45, the plan by 02:15.', next: 'both are committed',
  tests: ['app/test/world-idlecam.test.js'] });

node({ id: 'stones', pane: 'A', tier: DO, base: LAND, wt: 'a-l405-stones', words: ROCKW, title: 'the sheet of 8 rocks', read: RROCK, src: RP,
  out: `1. **The sheet:** eight rocks at about 2,000 triangles, numbered: \`namaqualand_boulder_02\` to \`_06\`, and three from our own \`stone()\` with other seeds. **In the world's own skin** (the stone material in \`hub/garden_wild.js\`), on the new land's sand, in low morning light, each lying two or three ways, a man's height beside them, and today's rock for comparison. One picture he can judge in ten seconds. When it is there, one line on the board: \`SHEET READY: <path>\`. Do not wait for his answer.
2. **Then the files** for the five you would keep, and the other three if it costs nothing: near, \`_mid\` 300, \`_far\` 120, \`lays.json\`. His pick later only takes names off a list.`,
  facts: `- \`lays.json\`, agreed with E: \`{ R1: { size: [x, y, z], lays: [{ turn: [x, y, z, w], box: [w, h, d], sink }] } }\`. Commit the first two rocks early and post the sha: E draws with them.
- Blender is where \`tools/hub-assets.cjs\` looks (Steam). Run \`hub-assets.cjs stones\` with no script name, or the downloads are skipped.
- Read each scan's own page for its licence and author: CC0 with a manifest row, or it stays out. Only the shape is used, no picture.
- They may be too round for our split, bedded rock. If so, say it on the sheet and make more of our own.`,
  own: 'New `tools/blender/stones/` and `app/home/world/assets/stones/`.',
  helpers: 'one fetches the scans, reads their pages and cuts them down; one makes our own three; you do the skin, the light and the sheet.', check: APP, time: 'Aim: the sheet by 01:45, the files by 02:30.', next: 'the sheet is up and the files are committed',
  tests: ['app/test/hub-assets.test.js'] });

node({ id: 'desert', pane: 'E', tier: CHECK, base: LAND, wt: 'e-l405-desert', words: ROCKW, title: 'the new rocks in the desert', read: RROCK, src: RP,
  out: `In this order, a commit each:
1. **The sand at a rock's foot follows the ground,** not the model's own up (the plan, "C's fix for the foot"), so a rock can be tipped.
2. **Fallen rock at the walls of the new land.** \`outside/scatter.js:32\` deals it from 480 to 2,300 m, for the old, smaller land; this one runs to 6,200 m and many walls' feet get none. No more rocks or triangles in all than today.
3. **Which rock lies where:** the plan's placement rule in a new \`outside/rocks.js\`, so that no rock looks like its neighbours.
4. **A's rocks drawn by that rule** in place of today's shapes, as soon as A posts the first two.
**The check:** one picture of a wall's foot before and one after, same eye and hour, and one count of draws (at or under today's 22). Put both pictures in \`C:/consonance-scratch/e-l405-out/\` and one line on the board: \`ROCKS READY: <path>\`.`,
  facts: `- \`lays.json\`, agreed with A: \`{ R1: { size: [x, y, z], lays: [{ turn: [x, y, z, w], box: [w, h, d], sink }] } }\`. The row form is \`kit/list.js\`; write no second one.
- Today a rock's shape is its number in the list modulo 4 (\`hub/garden_wild.js:85\`): that is why twins stand together.
- A shape may have 8 vertex buffers, no more. Keep \`aSeat\`, the \`{ im, idx }\` tiles and \`gone()\`: the desert clears rocks under the places through them.
- **\`outside/desert.js\` is P's first** (the lake comes in there). Steps 1 to 3 do not need it. For step 4 merge \`p-l405-land\` when P posts its sha, or load the shapes from \`garden_wild.js\` itself.`,
  own: '`app/home/world/hub/garden_wild.js`, `hub/garden_wild_grow.js`, `outside/scatter.js`, new `outside/rocks.js`, `outside/desert.js` after P; `app/test/hub-wild.test.js` where a row must know the change.',
  helpers: 'one the scatter and the walls\' feet, one the placement rule; you do the foot, the drawing and the pictures.', check: APP, time: 'Aim: steps 1 to 3 by 02:00, the pictures by 02:45.', next: 'the two pictures and the count are there',
  tests: ['app/test/hub-wild.test.js', 'app/test/world-desert.test.js'] });

node({ id: 'land', pane: 'P', tier: CHECK, base: LAND, wt: 'p-l405-land', words: LANDW, title: 'the new land joined for the hub; and the hitches, by reading', read: '`loop/map_land_to_main_2026-12-23.md`, points 2, 3 and 5; `loop/note_flights_uncapped_2026-12-23.md`; for the hitches `loop/map_d792_walk_hitches_2026-12-23.md` and `research/frame_rate_standards_and_beyond_2026-12-23.md`', src: 'exo_memory/loop/map_land_to_main_2026-12-23.md',
  out: `1. **The join, first:** merge the lake and stars (\`origin/p-d765-joined\`), aqueduct a (\`d-nine/e-d781-aqueduct\`) and T-180 main 70e0964 (the walk). The librarian tried it at 01:10: one clash in \`outside/desert.js\` with the lake, one in \`CHANGELOG.md\` with main (keep both sides), none with the aqueduct. **Post the sha at once: E waits for \`desert.js\`.**
2. Open the hub on it and walk your eye round: the lake, the stars, the aqueduct, the ramp, the walk. Six pictures of the best of it in \`C:/consonance-scratch/p-l405-out/\`, and one line on the board: \`LAND READY: <path>\`.
3. **One paced flight** against 70e0964 over the same path (\`bench.js show frame-times\`): is the new land slower, and by how much. Write the card's power limit beside it.
4. **The small hitches, by reading only, by your helpers from the first minute:** one helper a suspect, over last night's map and today's code. One page, \`exo_memory/loop/list_hitches_${D}.md\`: ranked, each with its line in the code, the figure that would prove it, and what would show it is not the one. His next walk writes the log to hold it against: \`%APPDATA%/com.solariz3d.t180-track-builder/input-late.log\`, lines with \`"what":"frames"\`; read it if it is there, never write in that folder.`,
  facts: `- It is a branch. It goes on main and on his machine only after his word, and then as one commit: the past of this branch holds files the push gate refuses.
- Uncapped flights show false 38 ms stops: fly paced.
- The tests of the files the merge touches are the check, and the app runs them when you hand on.`,
  own: 'The joined branch, whole, and the hitches page.',
  helpers: 'three on the hitches, a suspect each; you do the join.', check: APP, time: 'Aim: the sha by 01:35, the pictures by 02:00, the flight by 02:45.', next: 'the join, the flight and the list are there',
  tests: ['app/test/hub-land.test.js', 'app/test/world-desert.test.js', 'app/test/world-walk.test.js'] });

const ALLOW = ['app/**/*.js', 'app/home/world/assets/**/*.glb', 'app/home/world/assets/**/*.json', 'tools/**/*.py', 'tools/**/*.json', 'exo_memory/handback/p-l405-*', 'exo_memory/loop/*2026-12-24.md', 'exo_memory/map/*.md'];
const graph = { lap: 'L405', base: { [T180]: MAIN, [T180 + '/app']: LAND, [ROOM]: LSHA },
  nodes: NODES.map((n) => ({ id: n.id, pane: n.pane, packet: `exo_memory/loop/packet_l405_${n.id}_${D}.md`, handback: `exo_memory/handback/p-l405-${n.id}-${n.pane}_${D}.md`, allow: ALLOW, tests: n.tests })),
  edges: [], land_gates: ['lap', 'digest', 'private', 'tests', 'verdict'] };
const outDir = process.argv[2], gate = require(ROOM + '/consonance/hooks/tier-gate.js'), { execFileSync } = require('child_process'); let bad = 0;
const judge = (name, t) => { for (const k of ['decide', 'decideSplit', 'decideReadFirst']) { const r = gate[k](t, { name, prior: null }); if (r && r.decision !== 'allow') { bad++; console.log(name, k, r.reason || JSON.stringify(r)); } } };
for (const n of NODES) { const name = `packet_l405_${n.id}_${D}.md`, t = text(n); judge(name, t); fs.writeFileSync(path.join(outDir, name), t); console.log(name, String(Buffer.byteLength(t)));
  for (const f of n.tests) { try { execFileSync('git', ['-C', T180, 'cat-file', '-e', `${n.base}:${f}`], { stdio: 'ignore' }); } catch { if (n.id === 'land') console.log('comes with the merge of main:', f); else { bad++; console.log('no such test at the base:', n.id, f); } } } }
const land = path.join(outDir, `packet_l405_landing_${D}.md`); if (fs.existsSync(land)) judge(path.basename(land), fs.readFileSync(land, 'utf8'));
fs.writeFileSync(path.join(outDir, 'graph_L405.json'), JSON.stringify(graph, null, 2) + '\n');
console.log(bad ? bad + ' refused' : 'all allowed');
