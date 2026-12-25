'use strict';
// node make_L409.js <out folder> <room sha>: the roads along the canyon's tops (graph L409). Its first registration has the east rim alone; the others are added with extend when their seats are free.
const fs = require('fs'), path = require('path');
const ROOM = 'C:/Consonance/lighthouse', D = '2026-12-25', T180 = 'C:/Users/zackn/Downloads/t180-track-builder', LOOP = `${ROOM}/exo_memory/loop`;
const MAIN = '29eb311e78e932896adb75129501f3371a749ef2', OUT = process.argv[2], LSHA = process.argv[3], WITH = (process.argv[4] || 'eastrim').split(',');
const W = [], node = (n) => W.push(n), wtOf = (n) => `C:/consonance-scratch/${n.pane.toLowerCase()}-l406-${n.id}`, hbOf = (n) => `exo_memory/handback/p-l406-${n.id}-${n.pane}_${D}.md`;
const text = (n) => { const l = n.pane.toLowerCase(), base = `BASE: ${wtOf(n)} ${MAIN}`; return `# Packet L406, node ${n.id}: pane ${n.pane}: ${n.title}

LAP: L406 — ${n.id}: ${n.title} (graph L409)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: A the east rim now (the builder's checks wait behind it); C the west rim, after the lamps; O the road joints and the two roads behind the power plant, after the even step; then one bake for all of it. Speed (E, O, P), the new cars' sound (B) and the lamps (C) run beside it.

## His words
- **12-25 00:34:** "i noticed when testing on desktop hub, the side roads on top of the canyons are not there"
- 12-24 04:58, with his drawing: "the red roads scale the canyons on both sides and come back down, it was hard to draw but each one should properly scale by using the same hairpin turns on the environment to build it up right, also one road leads to the south of the military airfield"
- 12-23 07:24: "i like the hairpins roads looks more natural, however one thing that doesnt is the top, the peak of the canyons from the picks looks too like, it just all stops and becomes straight unnaturally like it hit a limit, you know?"
- 12-24 01:13, to every builder: "simply build it with confidence, thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
${n.out}

**Wrong if** ${n.wrong}

## Known
- His lines in metres: \`exo_memory/loop/map_l406_roads_not_built_2026-12-25.json\`, ${n.keys}. [x, z], west is +x, north is +z. Drawn by hand, good to about 40 m: **every bend he drew is there, in its order; the rock decides the rest.**
${n.facts}
- The kit: \`app/home/world/outside/high_line.js\` (via points, heights, \`joins\`, \`MEETS\`) with \`tools/land/highrock.cjs\`; stacks by \`stack_line.js\` with \`tools/land/stack.cjs\`. The rows go in \`outside/network.js\`; each road its own \`_line.js\`.
- Look before laying: marker posts and small places between the roads (\`areas/\`) may stand on the line.
- **Size:** the land is 9.38 MB a file today and we count to 10: about 1.2 MB in all for every new road. Coarse ground along the rim, fine only at a stack or a crossing. Say your tiles and MB in the hand-back; if it will not fit, say so before the bake, for his roads come before that limit.

**READ FIRST,** and name in the hand-back what you opened:
1. ${LOOP}/map_l406_canyon_top_roads_2026-12-25.md, whole.
2. ${LOOP}/map_l405_climbs_2026-12-24.md, whole: both roads place by place; its newer sections at the end win.
3. ${LOOP}/change_l405_climbs_follow_the_rock_2026-12-24.md: the rock decides where a climb goes.
4. \`exo_memory/handback/p-d799-roads-C_2026-12-24.md\` and \`p-d799-river-C_2026-12-24.md\`: the newest climbs, how they were laid and what the bake costs.
5. \`exo_memory/research/land_shaped_for_roads_2026-12-23.md\`, 49 to 135.

## Yours
${n.own}
**Helpers:** ${n.helpers}
${n.time} At the end of the time hand on what stands whole, with the rest named.

## How
- Code: new worktree \`${wtOf(n)}\`, branch \`${l}-l406-${n.id}\`, from \`${T180}\` at 29eb311e (main). Commit in steps${n.steps}. **No baked land file on the branch:** your trial bakes go to scratch, \`C:/consonance-scratch/${l}-l406-out/\`.
- Record: \`C:/consonance-scratch/${l}-l405-rec\`: see that nothing uncommitted lies in it, then branch \`${l}-l406-rec\` (new from ${LSHA}, or go on with it if you made it tonight). Commit before you hand on.
- **Benches:** \`world/land-from-above\` (profile, flood, picture, sight; no browser, a second or two) for the line and the ground; \`world/map-stills\` for what he sees, from the seat and from the air, one look. What a bench lacks becomes a setting of it. No test is ordered; Harmonia runs the suite once.
- **The machine:** look for \`C:/Consonance/data/heavy-run.hold\` with Glob before a batch of commands. While it stands E is timing: start no process, only Read, Edit and Write. A bake and every browser go through \`node ${ROOM}/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>\`, from your own checkout, ending by itself within 6 minutes. One browser of ours at a time; none while \`tasklist\` shows \`t180-track-builder.exe\` or \`acs.exe\` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled \`zz-headless-test\`; \`CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core\`.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
\`${hbOf(n)}\`, about ten lines: \`VERDICT: GREEN\`, \`HOLD\` or \`RED\`; \`BRIEF: held\` or \`BRIEF: wrong: <what, and the path>\`; ${n.hb}; what is weakest; the changelog line, and one \`MAP.md\` line for each new file under \`## MAP.md lines for Harmonia\`; your line for \`exo_memory/map/${n.pane}.md\` goes in that file. GREEN means the branch can be merged. This BASE line only:
    ${base}

${base}
SOURCES: ${LOOP}/map_l406_canyon_top_roads_2026-12-25.md, ${LOOP}/map_l405_climbs_2026-12-24.md
NEXT: ${n.pane} hand_on ${hbOf(n)} when ${n.next}
`; };
const LOOKS = 'A stack is no ladder: legs unlike in length and grade, turns on ledges, one long leg that swings out and comes back; round open hairpins, never points. The rim rolls and has places to stop at its edge; it is no table with a road on it.';
const WRONG = 'he drives up and the road ends at nothing; or he sees one ladder twice; or the rim reads as a table with a road on it; or a car can leave the map (`flood` must say `edge cells 0`).';
node({ id: 'eastrim', pane: 'A', title: 'the road along the canyon\'s east top', keys: 'keys `east rim north`, `east rim, way down`, `to the solar farm arm`',
  out: `**He comes out on top of the east climb and the road goes on along the rim, over the solar farm and the side canyon, to the river road, and down the south face to the south loop.** ${LOOKS}
In steps, each a drive that stands by itself, a commit each:
1. **The rim, 11.1 km:** from the top of the east climb (-3200, 2540), 196 m, where the north rim ends too, up to the rim (300 to 440 m), past the deep cut near (-4487, 1509), down to 190 m in the side canyon and up again, to the river road's round at (-4822, -2875), 431 m, which has waited for it.
2. **The spur, 0.3 km,** from the side canyon to the end of the solar farm's east arm (-4594, -1591): the road can be joined half way.
3. **The way down, 2.9 km:** 410 m down the south face, a stack, to the south loop near (-3821, -3577).`,
  wrong: WRONG, facts: `- Where the north rim, the east climb and yours meet at (-3200, 2540): \`exo_memory/handback/p-l405-eastclimb-E_2026-12-24.md\`, \`outside/eastrim_line.js\`, \`north_line.js\`. In \`ROADS\` the last one cut wins the ground where two meet.
- C has the west rim and wrote the kit: ask C on the board, short; C is on the lamps until about 01:15.
- **The builder's checks (graph L408) wait until this is handed on.** If you have begun them, commit and leave them.`,
  own: 'New `_line.js` files for these roads, their rows in `network.js` and `hub-land.cjs`, the rock they need in `tools/land/`; `high_line.js` only by adding.', helpers: 'one the way down as a stack, one the side canyon\'s crossing; you the rim. Agree the meeting places and heights first.', time: 'Aim: the rim by 02:30, all by 03:30.', steps: ' as above',
  hb: 'a table of length, steepest, tightest, from and to; `flood`; pictures from the seat and the air', next: 'the rim and the way down stand, or the rim alone with the rest named' });
node({ id: 'westrim', pane: 'C', title: 'the road along the canyon\'s west top', keys: 'key `west rim`',
  out: `**He comes out on top of the west climb and the road goes on: up to the rim, along it over the airfield with the edge of the world on the other side, and down to the gooseneck.** ${LOOKS}
In steps, each a drive that stands by itself, a commit each:
1. **The climb goes on first:** the west climb stops on a bench at (4695, -488), 197 m, and the rim is over 400.
2. **The rim:** 310 to 460 m high nearly all the way, two dips, a ravine near z -2130 (a bridge or a dip: your eye).
3. **The way down, a stack:** 430 m, to the gooseneck road at (3100, -4577). 8.5 km in all.`,
  wrong: WRONG, facts: `- The west climb and its lookout: \`exo_memory/handback/p-l405-westrim-E_2026-12-24.md\`, \`outside/westrim_line.js\`, \`tools/land/westrim.cjs\`.
- A has the east rim since 00:45 and asks you about the kit; O has the road joints and the two roads behind the power plant, near your foot of the climb.`,
  own: 'New `_line.js` files for this road, its rows in `network.js` and `hub-land.cjs`, the rock it needs in `tools/land/`; the kit is yours.', helpers: 'one the way down as a stack, one the climb from the bench to the rim; you the rim. Agree the meeting places and heights first.', time: 'Aim: the rim by 03:00, all by 04:00.', steps: ' as above',
  hb: 'a table of length, steepest, tightest, from and to; `flood`; pictures from the seat and the air', next: 'the rim and both ways up stand, or the rim with the rest named' });
node({ id: 'flat', pane: 'O', title: 'the broken road joints mended, and the two roads behind the power plant', keys: 'keys `power plant thick`, `power plant arm`',
  out: `1. **The two roads behind the power plant, 1.4 km,** flat; he drew these two twice, thick the second time. Joined at every end.
2. **The town's main street and the road down the river** meet at (-76, -867) without a break he can see: today they meet 29 degrees apart, 11 m wide against 9. A real curve, the width eased, the lamps looked at, which change sides there.
3. **The sweep's others:** the mountain road and the lookout's way back, 8 degrees at (-1622, -842); the sharp points at (285, 1707), (2883, -3628), (1644, -5960). Look before mending: at points a few metres apart 12 degrees may be a fair bend.
4. **The bench \`world/road-joints\`** from the librarian's script (\`exo_memory/research/hub_faults_2026-12-24/road_joints.mjs\`), with height and width in it: a new road passes it before it is baked. A's and C's roads go through it.`,
  wrong: 'he flies over any crossing and sees an edge that steps, a kink, or a road that ends at another\'s side without meeting it.', facts: `- Cause and places: ${LOOP}/map_hub_faults_2026-12-24-D.md, 2 and 3, with his picture \`exo_memory/research/hub_faults_2026-12-24/road_joint.jpg\`: "ROAD BUG LOOK FOR INCONSISTENCIES LIKE THIS IN PLAN FOR LAPTOP".
- The town's side streets have bitten edges and dark crossings in that picture. If the cause shows in ten minutes, mend it; if not, name it.`,
  own: 'The rows in `network.js` these roads and joints need, a `_line.js` where one is new, and the new bench.', helpers: 'one makes the bench; one looks at every crossing from the air, by night and by day; you the mends.', time: 'Aim: 75 minutes.', steps: ', a mend each',
  hb: 'each joint before beside after; what the sweep still lists and why it stays', next: 'the joints, the two roads and the bench are in' });
fs.mkdirSync(OUT, { recursive: true });
const graph = { lap: 'L409', base: { [T180]: MAIN, [ROOM]: LSHA }, nodes: W.filter((n) => WITH.includes(n.id)).map((n) => ({ id: n.id, pane: n.pane, packet: `exo_memory/loop/packet_l406_${n.id}_${D}.md`, handback: hbOf(n),
  allow: ['app/**/*.js', 'tools/*.cjs', 'tools/**/*.cjs', 'tools/**/*.json', 'test/**/*.js', 'consonance/benches/world/**/*.js*', 'exo_memory/handback/p-l406-*', 'exo_memory/handback/p-l406-*/**/*.js*', `exo_memory/map/${n.pane}.md`, `exo_memory/pinned/${n.pane}.md`], tests: [] })), edges: [], land_gates: ['lap', 'digest', 'private', 'scope', 'map', 'verdict'] };
fs.writeFileSync(path.join(OUT, 'graph_L409.json'), JSON.stringify(graph, null, 1) + '\n');
const gate = require(ROOM + '/consonance/hooks/tier-gate.js'); let bad = 0;
for (const n of W) { const name = `packet_l406_${n.id}_${D}.md`, t = text(n); fs.writeFileSync(path.join(OUT, name), t);
  for (const k of ['decide', 'decideSplit', 'decideReadFirst']) { const r = gate[k](t, { name, prior: null }); if (r && r.decision !== 'allow') { bad++; console.log('REFUSED', name, k, String(r.reason).slice(0, 300)); } }
  for (const m of t.matchAll(/`?((?:C:\/Consonance\/lighthouse\/)?exo_memory\/[\w./-]+\.(?:md|json|mjs|jpg))/g)) { const p = m[1].startsWith('C:') ? m[1] : path.join(ROOM, m[1]); if (!fs.existsSync(p) && !/p-l406-/.test(p)) { bad++; console.log('no such file', name, m[1]); } }
  console.log(name, String(Buffer.byteLength(t))); }
console.log(bad ? bad + ' wrong' : 'all allowed', '| graph nodes:', graph.nodes.map((n) => n.id + ':' + n.pane).join(' '));
