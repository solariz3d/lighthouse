'use strict';
// node make_roads.js <out folder> <room sha>: his whole road network (graph L410): five road pieces, one join with the bake, one timing. Checks every packet on the room's gates.
const fs = require('fs'), path = require('path');
const ROOM = 'C:/Consonance/lighthouse', D = '2026-12-25', T180 = 'C:/Users/zackn/Downloads/t180-track-builder', LOOP = `${ROOM}/exo_memory/loop`;
const MAIN = '29eb311e78e932896adb75129501f3371a749ef2', OUT = process.argv[2], LSHA = process.argv[3];
const W = [], node = (n) => W.push(n), wtOf = (n) => `C:/consonance-scratch/${n.pane.toLowerCase()}-l406-${n.id}`, hbOf = (n) => `exo_memory/handback/p-l406-${n.id}-${n.pane}_${D}.md`;
const SPLIT = 'C the corner on top and the east rim; B the west rim; P the flat roads by the power plant, the solar farm and the south gap; A the north valley and the broken joints; O the way down from the east rim; then C joins and bakes once, E drives and times it, Harmonia lands. The speed work (E, O, P) goes first wherever the two meet.';
const FALSE = 'he lays his drawing over the hub and one line of it has no road, or two lines that touch on his drawing do not touch in the hub; or he sees one ladder twice; or the rim reads as a table with a road on it.';
const text = (n) => { const l = n.pane.toLowerCase(), base = `BASE: ${wtOf(n)} ${MAIN}`, road = !n.join; return `# Packet L406, node ${n.id}: pane ${n.pane}: ${n.title}

LAP: L406 — ${n.id}: ${n.title} (graph L410)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: ${SPLIT}

## His words
- **12-25 00:34:** "i noticed when testing on desktop hub, the side roads on top of the canyons are not there"
- **00:42:** "not just the blue circles, but the east and west roads" and "they also need to connect to the rest of the network in ways its drawn"
- **00:49, his yes to the picture you build from:** "that artifact looks decent enough to clean up the flow of the roads and build it"
- 12-24 01:13, to every builder: "simply build it with confidence, thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
${n.out}

**Wrong if** ${n.wrong || FALSE}

## Known
${road ? `- **The picture: \`C:/consonance-scratch/lib-l406/network_todo.jpg\`.** Look at it first, closely. Black is built, green is to build, the numbers are the meeting points; their places and heights stand in the map's table.
- The lines in metres: \`exo_memory/loop/map_l406_his_network_to_build_2026-12-25.json\`, ${n.keys}. **They are his hand, not the road:** keep every bend, its order and every meeting point, take out the shake of the pen. Every curve eases in and out and one bend runs into the next (the map, "The flow", has the radii by class). Not too even either.
- **First the line, then the rock:** lay your cleaned line over his drawing and put one row on the board, first words "LINE L406:", with the picture's path. Nobody waits for a yes on it.
- **A meeting point is one place:** the table's place and height hold. Whoever must move one says so on the board to the seat on its other side, before building on it.
- The kit is C's: \`app/home/world/outside/high_line.js\` (\`highLine\`, \`MEETS\`), \`tools/land/highrock.cjs\`; stacks with \`stack_line.js\` and \`tools/land/stack.cjs\`. One \`_line.js\` a road; its row in \`network.js\` and in \`ROADS\` of \`tools/hub-land.cjs\` (the last cut wins where two meet). Add rows, move none: five seats write there tonight and C joins them.
- Look before laying: small places, marker posts and lamps may stand on the line (\`areas/\`, \`roadside/\`).
- **No baked land file on your branch.** Trial bakes go to scratch. Fine ground only beside the bed. Say your tiles and MB; nothing is left out to save them, the land may take a third file.
` : ''}${n.facts}

**READ FIRST,** and name in the hand-back what you opened:
1. ${LOOP}/map_l406_his_whole_network_2026-12-25.md, whole.
${n.read}

## Yours
${n.own}
**Helpers:** ${n.helpers}
${n.time} At the end of the time hand on what stands whole, with the rest named: no road goes in with a loose end.

## How
- Code: new worktree \`${wtOf(n)}\`, branch \`${l}-l406-${n.id}\`, from \`${T180}\` at 29eb311e (main). ${n.join ? 'Join without main in it (its `CHANGELOG.md` would turn the gate red).' : 'A commit for each road.'}
- Record: \`C:/consonance-scratch/${l}-l405-rec\`, branch \`${l}-l406-rec\`, where tonight's other work of yours lies: go on with it, and commit before you hand on. Pictures and trial bakes: \`C:/consonance-scratch/${l}-l406-out/\`.
- **Benches:** ${n.bench} One look at what he will see. What a bench lacks becomes a setting of it, never a loose script. No test is ordered; Harmonia runs the suite once.
- **The machine:** look for \`C:/Consonance/data/heavy-run.hold\` with Glob before a batch of commands. While it stands E is timing: start no process, only Read, Edit and Write. A bake and every browser go through \`node ${ROOM}/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>\`, from your own checkout, ending by itself within 6 minutes. One browser of ours at a time; none while \`tasklist\` shows \`t180-track-builder.exe\` or \`acs.exe\` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled \`zz-headless-test\`; \`CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core\`.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
\`${hbOf(n)}\`, a first block of 15 lines at the most: \`VERDICT: GREEN\`, \`HOLD\` or \`RED\`; \`BRIEF: held\` or \`BRIEF: wrong: <what, and the path>\`; ${n.hb}; what is weakest; the changelog line, and one \`MAP.md\` line for each new file under \`## MAP.md lines for Harmonia\`; your line for \`exo_memory/map/${n.pane}.md\` goes in that file. GREEN means the branch can be merged. This BASE line only:
    ${base}

${base}
SOURCES: ${LOOP}/map_l406_his_whole_network_2026-12-25.md, ${ROOM}/exo_memory/handback/p-d799-roads-C_2026-12-24.md
NEXT: ${n.pane} hand_on ${hbOf(n)} when ${n.next}
`; };
const CLIMBS = `2. ${LOOP}/map_l405_climbs_2026-12-24.md, whole (place by place; its newer sections at the end win), and ${LOOP}/change_l405_climbs_follow_the_rock_2026-12-24.md: the rock decides where a climb goes.
3. \`exo_memory/handback/p-d799-roads-C_2026-12-24.md\` and \`p-d799-river-C_2026-12-24.md\`: how the last climbs were laid, and what went wrong first.
4. \`exo_memory/research/land_shaped_for_roads_2026-12-23.md\`, 49 to 135; \`exo_memory/research/roads_for_real_cars_2026-12-24/02_geometry_for_speed.md\`, 392 to 428.`;
const FLAT = `2. \`exo_memory/handback/p-d799-roads-C_2026-12-24.md\`: how a road and its ground go in.
3. \`exo_memory/research/roads_for_real_cars_2026-12-24/02_geometry_for_speed.md\`, 392 to 428; \`exo_memory/research/land_shaped_for_roads_2026-12-23.md\`, 49 to 135.`;
const LAND = '`world/land-from-above` (profile, heights, flood, picture, sight; no browser, a second or two) for the line and the ground; `world/map-stills` from the seat and from the air.';
const RIM = 'The rim rolls, swings in from the edge and out to it, has places to stop, and climbs a last knoll before it falls; it is no table with a road on it. A stack is no ladder: legs unlike in length and grade, turns on ledges, round open hairpins, never points.';
const TABLE = 'a table: length, steepest, tightest, from and to with the height at each end; `flood`; the line over his drawing; from the seat and from the air';
node({ id: 'east', pane: 'C', title: 'the corner on top, and the road along the east rim', keys: 'keys `north rim, along the top to the corner`, `east climb, up to the corner`, `east rim`',
  out: `**He comes along the north rim or up the east climb, both arrive on top at one corner, and from there the road goes on along the edge of the world to the road over the river.** ${RIM}
1. **The corner (1), first:** (-3514, 2395), 431 m. The built north rim leaves his line at about (-4284, 3288) and drops under the rim to 196 m: now it stays on top, on his line, some 1.8 km at 6 to 7 %. The east climb goes on from its end (-3200, 2540), 196 m, up to the same corner: about 2.6 km at 9 %, by the rock. The low way that joins them today is not on his drawing: it goes when these two stand.
2. **The east rim, 11.1 km,** to the road over the river (6), where its round becomes a crossing. On the way down to 188 m at (5), where P's road from the solar farm meets it, and up again.`,
  facts: '- You built the north rim, the descent and the way over the river: their files are yours tonight as well, but the north descent below the mesa and the north-east road are A\'s. O takes the way down from (6): agree heading and height there with O. P meets you at (5).',
  read: CLIMBS, own: 'These lines and their rock, `high_line.js` and `highrock.cjs`.', helpers: 'one the climb from 196 m to the corner; one the dip at (5) and up again; you the rim and the corner. Agree the meeting heights first.', time: 'Aim: the lines by 01:35, the corner by 02:15, all by 03:10.', bench: LAND, hb: TABLE, next: 'the corner and the rim stand joined, or the corner alone with the rest named' });
node({ id: 'west', pane: 'B', title: 'the road along the west rim', keys: 'key `west rim`',
  out: `**He comes up the west climb and it does not stop: three big round hairpins up to the rim, along it with the airfield below on one side and the edge of the world on the other, and down to the gooseneck.** ${RIM}
1. **On from the bench (9):** (4695, -488), 197 m, up to (5100, -668), 438 m, by the three big round hairpins he drew. The bench stays a place to stop.
2. **The rim,** 310 to 460 m high nearly all the way, two dips, a ravine near z -2130 (a bridge or a dip: your eye).
3. **The way down,** 430 m, to the gooseneck and the airfield's road at one place (10): (2952, -4571), 7 m. 9.6 km as drawn; a climb may need more road than he drew.`,
  facts: `- The west climb and its lookout: \`exo_memory/handback/p-l405-westrim-E_2026-12-24.md\`, \`outside/westrim_line.js\`, \`tools/land/westrim.cjs\`. C wrote the kit and answers short questions on the board.
- **Each car its own start comes after this,** a graph of its own; it is not forgotten.`,
  read: CLIMBS, own: 'These lines and their rock, in files of their own.', helpers: 'one the three hairpins from the bench to the rim; one the way down; you the rim. Agree the meeting heights first.', time: 'Aim: the lines by 01:35, all by 03:10.', bench: LAND, hb: TABLE, next: 'the west climb goes on over the rim and down to the gooseneck' });
node({ id: 'flat', pane: 'P', title: 'the flat roads by the power plant, the solar farm and the south gap', keys: 'keys `power plant, first road`, `power plant, second road`, `solar farm, the road behind`, `solar farm, west arm`, `solar farm, east arm, up to the rim`, `the east valley`, `south gap, first arm`, `south gap, second arm`',
  out: `**First, in ten minutes, for all five road seats:** a setting of \`world/land-from-above\` that lays one or more lines over his drawing (C had a loose script for it on D; it is not on this laptop). Commit it on your record branch and put the command on the board, with the full path of your checkout's \`bench.js\`, so that the others can run it from there.
Then the roads, in this order:
1. **The two behind the power plant (11),** 1.2 and 0.4 km. He drew these twice, thick the second time.
2. **The road behind the solar farm, its two arms, and the east valley (8),** 7.2 km. The east arm climbs at its end to C's rim road at (5), 188 m: give it the road it needs, by the rock.
3. **The south gap's two arms,** 2.2 km, last; not begun by 01:50, they stay for another night.`,
  facts: '- **Your speed piece `first` comes when E\'s trace is in, and it goes before this one:** if it arrives while you are here, close the road you are on, hand on what stands, and take it.', read: FLAT, own: 'These lines, in files of their own; the bench\'s new setting.', helpers: 'one the power plant and the south gap; one the solar farm\'s road and arms; you the setting, the east valley and the climb to (5).', time: 'Aim: 55 minutes.', bench: LAND, hb: TABLE, next: 'these roads stand joined at both ends, or what stands is handed on because the trace came in' });
node({ id: 'north', pane: 'A', title: 'the north valley joined as he drew it, and the broken joints mended', keys: 'keys `the high canyon`, `the high canyon, arm to the north road`, `north descent, down to the canyon road`, `north-east canyon, to its end`, `north-east canyon, side arm`',
  out: `**In the north valley every road runs into the next one where his lines touch, and nowhere in the hub does one road break where another begins.**
1. **(4) and the north-east road:** it runs up to 500 m south of his line, with two hard corners. Lay it on his line if nothing that stands is in the way; else join the high canyon to it by a short piece and say so. Then **the high canyon,** 2.6 km, and **its arm to the north road (3):** it ends 80 m under that road, so it needs more road than he drew.
2. **(2): the north descent comes down on to the canyon road,** some 90 m to lose; its lower half zigzags today: smooth it if the rock allows. The canyon road goes on to its end, with its side arm.
3. **The broken joint** at (-76, -867): the town's main street and the road down the river meet 29 degrees apart, 11 m wide against 9. A real curve, the width eased, and the lamps looked at, which change sides there. His name for the picture: "ROAD BUG LOOK FOR INCONSISTENCIES LIKE THIS IN PLAN FOR LAPTOP".
4. **The bench \`world/road-joints\`** from the librarian's script \`exo_memory/research/hub_faults_2026-12-24/road_joints.mjs\`, with height and width in it: C runs it over the joined network before the bake. The sweep's other places with it (${LOOP}/map_hub_faults_2026-12-24-D.md, 3): look before mending.`,
  facts: `- **If the builder's checks are not handed on when this comes:** what needs 20 minutes more, finish; what needs longer, commit and set aside, and take this first.
- C built the climbs here and has the north rim tonight: the descent below the mesa and the north-east road are yours, the rim is C's.`,
  read: FLAT + `\n4. ${LOOP}/map_hub_faults_2026-12-24-D.md, 2 and 3.`, own: 'These lines, `northfoot_line.js` below the mesa, `northeast_line.js`, the joints\' rows, the new bench.', helpers: 'one the high canyon and its arm; one the bench and the sweep; you the descent, the north-east road and the joint.', time: 'Aim: 75 minutes, and not past 03:20.', bench: LAND, hb: TABLE + '; each mended joint before beside after', next: 'the valley is joined at 2, 3 and 4 and the joint is mended' });
node({ id: 'down', pane: 'O', title: 'the way down from the east rim to the south loop', keys: 'key `east, the way down`',
  out: `**From the crossing over the river (6) the road goes down the south face to the south loop (7), 428 m in one long descent he will want to drive twice.** ${RIM.split('. ').slice(1).join('. ')}
Drawn 3.4 km; 428 m at 9 % need some 4.8 km, so the rock gives it more. It leaves (6), (-4784, -2901), where C's rim road and the road over the river meet, and comes on to the south loop at (-3607, -3671), 5 m, in the loop's own direction. The river runs under the foot: a bridge if his line crosses it.`,
  facts: '- **Your even step goes before this:** if it is not handed on when this comes, finish it first.\n- C has the crossing at (6): agree heading and height with C before you cut. A stack of ours that reads well: `stack_line.js`; one that reads as a ladder was turned down on 12-24.', read: CLIMBS, own: 'This line and its rock, in files of their own.', helpers: 'one the upper half, one the foot and the river; you the line and the turns.', time: 'Aim: 75 minutes, and not past 03:20.', bench: LAND, hb: TABLE, next: 'the way down stands joined at 6 and 7' });
node({ id: 'bake', pane: 'C', join: true, title: 'his network joined, and the one bake', wrong: FALSE + ' Or a car can leave the map: `flood` must say `edge cells 0`.',
  out: `**One branch with every road that stands whole, on one bake of the land.**
1. Join \`c-l406-east\`, \`b-l406-west\`, \`p-l406-flat\`, \`a-l406-north\`, \`o-l406-down\` (each only as far as its hand-back says GREEN).
2. **\`world/road-joints\` over the whole network, then the trial bake,** then every meeting point 1 to 11 looked at from the air and from the seat, by day and by night. What does not meet is mended here if it is small, or its road stays out, by name.
3. **The bake, one commit of land.** No pushed file may reach 10 MB: if two files will not hold it, a third name in \`HALVES\` of \`outside/landfile.js\`. The ground's limit on tiles (825 today) goes up with the figure and the MB beside it, as that line itself tells.
4. **The picture for him:** the built network over his own drawing, \`C:/consonance-scratch/c-l406-out/network_built.jpg\`, on the board, first words "NETWORK L406:".`,
  facts: `- The hand-backs of the five roads name what each left out. In \`ROADS\` the last one cut wins the ground where two meet.
- A bake adds its whole size to the public history for good: bake to scratch until it is right, commit once.
- E times it after you, against main without it.`,
  read: '2. The five hand-backs, whole: `exo_memory/handback/p-l406-{east-C,west-B,flat-P,north-A,down-O}_2026-12-25.md`, each in its pane\'s record worktree `C:/consonance-scratch/<letter>-l405-rec`.\n3. `exo_memory/research/land_shaped_for_roads_2026-12-23.md`, 49 to 135.', own: 'The join, the land files, the limit on tiles.', helpers: 'one looks at the meeting points by day, one by night; you the join and the bake.', time: 'Aim: 45 minutes.', bench: '`world/road-joints`, ' + LAND, hb: 'which roads are in and which are not; each meeting point, met or not; `flood`; tiles and MB before and after', next: 'the network is baked once and every meeting point is looked at' });
node({ id: 'drive', pane: 'E', join: true, title: 'the hub with his whole network, timed before beside after', wrong: 'the hub takes longer to open, or a frame is longer anywhere he goes, and our figures did not say so.',
  out: `**The hub with \`c-l406-bake\` against main without it, by turns:** the opening to the first moving picture, the camera at the hub, the gate, the drive, and one new drive along a rim. A table, before beside after.
Dearer than the noise at one of the old places: name the cause (tiles drawn, the land's file, lamps, rails) and mend it if it is small. **His roads are not taken out for it;** what it costs is said.`,
  facts: `- L's screen is 240 Hz, 4.17 ms a frame. If the speed work has landed by then, both sides carry it: take a local join with main and name the commit.
- Your branch \`e-l406-drive\` starts from \`c-l406-bake\`; that is what Harmonia lands.
- Your own speed pieces go before this one.`,
  read: '2. `exo_memory/handback/p-l406-bake-C_2026-12-25.md`, whole, in C\'s record worktree.\n3. `exo_memory/research/webgpu_loading_without_stops_2026-12-23.md`, 5 and 6.', own: 'The timing, and a small mend if one is found.', helpers: 'none in a hold; one for the picture pairs after it.', time: 'Aim: 40 minutes.', bench: '`world/frame-times`, both checkouts by turns, `--exclusive`, blocks under 6 minutes.', hb: 'the table; what the network costs, and where; what was not measured', next: 'the network is timed against main without it' });
fs.mkdirSync(OUT, { recursive: true });
const BENCH = ['consonance/benches/world/**/*.js*', 'consonance/benches/pictures/side-by-side/*.js*'];
const CODE = ['app/**/*.js', 'tools/*.cjs', 'tools/**/*.cjs', 'tools/**/*.json', 'test/**/*.js'];
const E = (from, to) => ({ from, to, gates: ['lap', 'digest', 'private', 'scope', 'map', 'verdict'] });
const graph = { lap: 'L410', base: { [T180]: MAIN, [ROOM]: LSHA }, nodes: W.map((n) => ({ id: n.id, pane: n.pane, packet: `exo_memory/loop/packet_l406_${n.id}_${D}.md`, handback: hbOf(n),
  allow: [...CODE, ...(n.join ? ['app/home/world/outside/*.bin'] : []), ...BENCH, 'exo_memory/handback/p-l406-*', 'exo_memory/handback/p-l406-*/**/*.js*', `exo_memory/map/${n.pane}.md`, `exo_memory/pinned/${n.pane}.md`], tests: [] })),
  edges: [E('flat', 'north'), E('flat', 'down'), E('east', 'bake'), E('west', 'bake'), E('north', 'bake'), E('down', 'bake'), E('bake', 'drive')], land_gates: ['lap', 'digest', 'private', 'scope', 'map', 'verdict'] };
fs.writeFileSync(path.join(OUT, 'graph_L410.json'), JSON.stringify(graph, null, 1) + '\n');
fs.writeFileSync(path.join(OUT, `packet_l410_landing_${D}.md`), `# Landing L410: his whole road network (Harmonia)

LAP: L406 — landing of his road network (graph L410)
TIER: prove it (push, install) — seen at once: yes; cheap to undo: yes (the program before is kept)
SPLIT: Harmonia lands when the app rings L410: five road seats joined and baked once by C, timed by E. It goes in after the speed work (L406) and never in the same install, so that a slower frame has one cause.

**READ FIRST:** ${LOOP}/map_l406_his_whole_network_2026-12-25.md whole; ${ROOM}/exo_memory/research/land_shaped_for_roads_2026-12-23.md, 49 to 135; then the hand-backs of \`bake\` and \`drive\`.

1. **One commit of land, no more,** and no pushed file of 10 MB or over (a third land file is allowed). See with \`git log --stat\` that no trial bake lies in the branch's past.
2. \`flood\` on the merged land says \`edge cells 0\`: no car leaves the map.
3. E's table is there: the opening, the camera, the gate, the drive. What the network costs is said in the ring; his roads are not taken out for it.
4. A road that is not whole stays on its branch, by name. None on main ends at nothing.
5. Merge, the suite once, the credential scan, push, build, install when his hub and builder are closed, the hash read back. Last install about 07:00, all on GitHub by 07:30.
6. Ring the librarian with C's picture, the built network over his drawing.

SOURCES: ${LOOP}/map_l406_his_whole_network_2026-12-25.md, ${ROOM}/exo_memory/handback/p-d799-roads-C_2026-12-24.md
NEXT: Harmonia rings LIB when his roads are installed and read back, or left on their branch
`);
const gate = require(ROOM + '/consonance/hooks/tier-gate.js'); let bad = 0;
const check = (name, t) => { for (const k of ['decide', 'decideSplit', 'decideReadFirst']) { const r = gate[k](t, { name, prior: null }); if (r && r.decision !== 'allow') { bad++; console.log('REFUSED', name, k, String(r.reason).slice(0, 300)); } }
  for (const m of t.matchAll(/`?((?:C:\/Consonance\/lighthouse\/)?exo_memory\/[\w./-]+\.(?:md|json|mjs|jpg))/g)) { const p = m[1].startsWith('C:') ? m[1] : path.join(ROOM, m[1]); if (!fs.existsSync(p) && !/p-l406-/.test(p)) { bad++; console.log('no such file', name, m[1]); } } };
{ const r = gate.decide('LAP: L406 — x\nno tier here\nNEXT: C hand_on x when y', { name: 'packet_l406_control.md', prior: null }); console.log('control:', r && r.decision); }
const J = JSON.parse(fs.readFileSync(LOOP + '/map_l406_his_network_to_build_2026-12-25.json', 'utf8')), names = new Set(JSON.stringify(Object.keys(J)).match(/[^"[\],][^"]*/g)), used = new Set();
for (const n of W) { const name = `packet_l406_${n.id}_${D}.md`, t = text(n); fs.writeFileSync(path.join(OUT, name), t); check(name, t); if (n.keys) for (const m of n.keys.matchAll(/`([^`]+)`/g)) used.add(m[1]); console.log(name, String(Buffer.byteLength(t))); }
check('packet_l410_landing', fs.readFileSync(path.join(OUT, `packet_l410_landing_${D}.md`), 'utf8'));
const flat = JSON.stringify(J); for (const k of used) if (!flat.includes(JSON.stringify(k))) { bad++; console.log('no such line in the json:', k); }
console.log('keys at the top of the json:', Object.keys(J).filter((k) => !used.has(k)).join(' | ') || 'all given out');
console.log(bad ? bad + ' wrong' : 'all allowed');
