'use strict';
// node make_L410.js <out folder> <room sha>: the pieces after the early train (graph L411): each car its own start (B), the road joints (C).
const fs = require('fs'), path = require('path');
const ROOM = 'C:/Consonance/lighthouse', D = '2026-12-25', T180 = 'C:/Users/zackn/Downloads/t180-track-builder', LOOP = `${ROOM}/exo_memory/loop`;
const MAIN = '29eb311e78e932896adb75129501f3371a749ef2', OUT = process.argv[2], LSHA = process.argv[3];
const W = [], node = (n) => W.push(n), wtOf = (n) => `C:/consonance-scratch/${n.pane.toLowerCase()}-l406-${n.id}`, hbOf = (n) => `exo_memory/handback/p-l406-${n.id}-${n.pane}_${D}.md`;
const text = (n) => { const l = n.pane.toLowerCase(), base = `BASE: ${wtOf(n)} ${MAIN}`; return `# Packet L406, node ${n.id}: pane ${n.pane}: ${n.title}

LAP: L406 — ${n.id}: ${n.title} (graph L411)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B each car its own start, after the west rim. His road network (graph L410) and the speed work (graph L406) run beside it; nobody else touches the sound folder.

## His words
${n.words}
- 12-24 01:13, to every builder: "simply build it with confidence, thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
${n.out}

**Wrong if** ${n.wrong}

## Known
${n.facts}

**READ FIRST,** and name in the hand-back what you opened:
${n.read}

## Yours
${n.own}
**Helpers:** ${n.helpers}
${n.time} At the end of the time hand on what stands whole, with the rest named.

## How
- Code: new worktree \`${wtOf(n)}\`, branch \`${l}-l406-${n.id}\`, ${n.from}. Each mend its own commit.
- Record: \`C:/consonance-scratch/${l}-l405-rec\`, branch \`${l}-l406-rec\`, where your last hand-back lies: go on with it. Commit before you hand on. Pictures and raw things: \`C:/consonance-scratch/${l}-l406-out/\`.
- One look at what he will see${n.look}. No test is ordered; Harmonia runs the suite once.
- **The machine:** look for \`C:/Consonance/data/heavy-run.hold\` with Glob before a batch of commands. While it stands E is timing: start no process, only Read, Edit and Write. Anything heavy, and every browser, goes through \`node ${ROOM}/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>\`, from your own checkout, ending by itself within 6 minutes. One browser of ours at a time; none while \`tasklist\` shows \`t180-track-builder.exe\` or \`acs.exe\` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled \`zz-headless-test\`; \`CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core\`.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
\`${hbOf(n)}\`, about ten lines: \`VERDICT: GREEN\`, \`HOLD\` or \`RED\`; \`BRIEF: held\` or \`BRIEF: wrong: <what, and the path>\`; ${n.hb}; what is weakest; the changelog line, and one \`MAP.md\` line for each new file under \`## MAP.md lines for Harmonia\`; your line for \`exo_memory/map/${n.pane}.md\` goes in that file. GREEN means the branch can be merged. This BASE line only:
    ${base}

${base}
SOURCES: ${n.src}
NEXT: ${n.pane} hand_on ${hbOf(n)} when ${n.next}
`; };
node({ id: 'starts', pane: 'B', title: 'each car its own start',
  words: `- **12-24 23:19:** "the sounds sound rlly goodf, but see, it shouldnt just be random sounds, evvery t-180 sounds sort of different, we take the synethesized sound that already exists for each car, then infer their startup noise from it, these sound rlly good already, but i want each car to sound like itself"
- 23:20: "it sounds sick put it in not the music tho, leave the music for me to do"`,
  out: `**The start of a Mach 6 is a Mach 6 before the idle has come up.** The engines, the idle and the revs stay exactly as they are: those he likes.
1. **No lots.** Today \`planOf\` in \`voice.js\` draws the crank, the coughs, the flare, the hold, the second catch, the turbine and the ticks from a hash of the bank, and \`SALT\` means nothing on v0.13. Each number now comes from the car: its own samples and curves first, then its engine file (inertia, idle, limiter, turbos), then its own words. What cannot be told is one fixed fair value, written down as a guess.
2. **The kind of engine picks the kind of start.** A piston engine turns over, catches, settles. The radial turns slowly and heavily and catches bank by bank. The V12 spins up light and quick. The Fumée and the Talon do not crank at all: a turbine winds up, lights and climbs. The pulse engine catches in single beats that run together.
3. Two cars with one bank still differ where their files do; two with the same engine and files start alike.
4. **For his ear, a page:** \`C:/consonance-scratch/b-l406-out/starts/index.html\`, his cars by name, each start beside its idle, the old start beside the new. One line on the board when it plays, first words "STARTS L406:".`,
  wrong: 'two cars with the same engine and the same files start differently, or he cannot tell the Corsair from the Lightning with his eyes shut.',
  facts: `- The map holds the table of what each car says of its engine, and the six engines among the 14. For Augury, GRX, Gigerbon, Type F and Lightning nothing plain was found: read those five whole.
- The engine file is read from the car at run time, as the player has it installed. The kind of engine is told from what the car's files say, never from a list of car names in the code: a car he adds next month gets its own start too, and no author's name goes in.
- The new banks have no names for their samples, so \`recipe.js\` \`partsOf\` finds no starter and no pump. Tell them by what they are (length, pitch, where the curves use them), or let them go.
- His cars are other people's work: \`C:/Program Files (x86)/Steam/steamapps/common/assettocorsa/content/cars\`, read only, never copied into a repository. His two \`_d1\` cars are not opened. The page holds the cars' sounds: this machine only.
- Music, speakers and the desert's sound are not yours; P may put a wind into \`sound/\` later, in a file of its own.`,
  read: `1. ${LOOP}/map_each_car_its_own_start_2026-12-24-D.md, whole.
2. \`exo_memory/research/hub_soundscape_2026-12-23.md\` and \`exo_memory/research/hub_faults_2026-12-24/engines.mjs\`.
3. Your own hand-back of \`heard\`, for what the banks really hold.
4. For how a radial, a turbine and a pulse engine really start: search, open what you use, name it in the hand-back.`,
  own: '`app/home/world/sound/` (not `music.js`, `speakers.js`), and what reads the car\'s engine file.', helpers: 'one reads the five unknown cars and the engine files into a table; one listens by numbers, start beside idle; you the starts.', time: 'Aim: 75 minutes.', from: 'from your own `b-l406-heard` (it stands on 29eb311e, main)', look: ' and hear: the page itself, by its figures',
  hb: 'a table: each car, the kind of start, what each number rests on, and which are guesses; ms to make a start; the page\'s path', src: `${LOOP}/map_each_car_its_own_start_2026-12-24-D.md, ${LOOP}/packet_l406_heard_2026-12-25.md`, next: 'every car starts from its own engine and the page plays' });
node({ id: 'joints', pane: 'C', title: 'the broken road joints, and the bench that finds them',
  words: `- **12-24 23:15,** the name he gave his picture: "ROAD BUG LOOK FOR INCONSISTENCIES LIKE THIS IN PLAN FOR LAPTOP"
- 12-23 07:24: "i like the hairpins roads looks more natural, however one thing that doesnt is the top, … it just all stops and becomes straight unnaturally like it hit a limit, you know?"`,
  out: `**He flies over any crossing in the hub and one road runs into the next without a kink, a step or a bitten edge.**
1. **The town's main street and the road down the river,** at (-76, -867): 29 degrees apart and 11 m wide against 9. Bring the river road in along the street's own line with a real curve, the width eased over some metres, and look at the lamps, which change sides there.
2. **The sweep's others:** the mountain road and the lookout's way back, 8 degrees at (-1622, -842); sharp points at (285, 1707), (2883, -3628), (1644, -5960). Look before mending: at points a few metres apart 12 degrees may be a fair bend.
3. **The bench \`world/road-joints\`** from the librarian's script, with height and width in it, so that a new road passes it before it is baked.
4. The town's side streets have ragged edges and dark crossings in his picture. If the cause shows in ten minutes, mend it; if not, name it.`,
  wrong: 'he flies over a crossing and sees an edge that steps, a kink, or a road that ends at another\'s side without meeting it; or a car can leave the map (`flood` must say `edge cells 0`).',
  facts: `- Cause and places: the map below, 2 and 3. His picture: \`exo_memory/research/hub_faults_2026-12-24/road_joint.jpg\`; the script: \`exo_memory/research/hub_faults_2026-12-24/road_joints.mjs\`.
- **No baked land file on the branch.** A bake adds 18 MB to the public history for good, and his canyon roads are being mapped anew: one bake for all, at the end. Your trial bake goes to scratch, with its MB said. If no roads come by about 04:30, I give the bake its own order.`,
  read: `1. ${LOOP}/map_hub_faults_2026-12-24-D.md, 2 and 3.
2. \`exo_memory/research/land_shaped_for_roads_2026-12-23.md\`, 49 to 135.
3. Your own \`exo_memory/handback/p-d799-roads-C_2026-12-24.md\`, for how a line and its bake go.`,
  own: '`app/home/world/outside/network.js` and the `_line.js` files these joints need, `tools/hub-land.cjs` where a mended road needs it, and the new bench `consonance/benches/world/road-joints/`.', helpers: 'one makes the bench; one looks at every crossing from the air, by night and by day; you the mends.', time: 'Aim: 75 minutes.', from: `from \`${T180}\` at 29eb311e (main)`, look: ', with `world/map-stills` and `world/land-from-above`, never a loose script',
  hb: 'each joint before beside after; what the sweep still lists and why it stays; the trial bake\'s size and `flood`', src: `${LOOP}/map_hub_faults_2026-12-24-D.md, ${LOOP}/map_l406_night_2026-12-25-L.md`, next: 'the joints are mended in the code, trial-baked and seen, and the bench is in' });
fs.mkdirSync(OUT, { recursive: true });
const ALLOW = { starts: ['app/*.js', 'app/*.html', 'app/**/*.js', 'app/**/*.html', 'app/**/*.css', 'app/**/*.txt', 'src/**/*.js', 'test/**/*.js', 'LICENSE*', 'README.md'],
  joints: ['app/**/*.js', 'tools/*.cjs', 'tools/**/*.cjs', 'tools/**/*.json', 'test/**/*.js'] };
const graph = { lap: 'L411', base: { [T180]: MAIN, [ROOM]: LSHA }, nodes: W.filter((n) => n.id === 'starts').map((n) => ({ id: n.id, pane: n.pane, packet: `exo_memory/loop/packet_l406_${n.id}_${D}.md`, handback: hbOf(n),
  allow: [...ALLOW[n.id], 'consonance/benches/world/**/*.js*', 'consonance/benches/pictures/side-by-side/*.js*', 'exo_memory/handback/p-l406-*', 'exo_memory/handback/p-l406-*/**/*.js*', `exo_memory/map/${n.pane}.md`, `exo_memory/pinned/${n.pane}.md`], tests: [] })), edges: [], land_gates: ['lap', 'digest', 'private', 'scope', 'map', 'verdict'] };
fs.writeFileSync(path.join(OUT, 'graph_L411.json'), JSON.stringify(graph, null, 1) + '\n');
const gate = require(ROOM + '/consonance/hooks/tier-gate.js'); let bad = 0;
for (const n of W.filter((n) => n.id === 'starts')) { const name = `packet_l406_${n.id}_${D}.md`, t = text(n); fs.writeFileSync(path.join(OUT, name), t);
  for (const k of ['decide', 'decideSplit', 'decideReadFirst']) { const r = gate[k](t, { name, prior: null }); if (r && r.decision !== 'allow') { bad++; console.log('REFUSED', name, k, String(r.reason).slice(0, 300)); } }
  for (const m of t.matchAll(/`?((?:C:\/Consonance\/lighthouse\/)?exo_memory\/[\w./-]+\.(?:md|json|mjs|jpg))/g)) { const p = m[1].startsWith('C:') ? m[1] : path.join(ROOM, m[1]); if (!fs.existsSync(p) && !/p-l406-/.test(p)) { bad++; console.log('no such file', name, m[1]); } }
  console.log(name, String(Buffer.byteLength(t))); }
console.log(bad ? bad + ' wrong' : 'all allowed');
