'use strict';
// node make_L411.js <out folder> <room sha> <T-180 main sha> [ids in the graph]: after the early train is on main (graph L411): each car its own start (B), what every frame costs (P).
const fs = require('fs'), path = require('path');
const ROOM = 'C:/Consonance/lighthouse', D = '2026-12-25', T180 = 'C:/Users/zackn/Downloads/t180-track-builder', LOOP = `${ROOM}/exo_memory/loop`;
const MAIN = process.argv[4], OUT = process.argv[2], LSHA = process.argv[3]; if (!/^[0-9a-f]{40}$/.test(MAIN || '') || !/^[0-9a-f]{40}$/.test(LSHA || '')) throw new Error('two whole shas');
const W = [], node = (n) => W.push(n), wtOf = (n) => `C:/consonance-scratch/${n.pane.toLowerCase()}-l406-${n.id}`, hbOf = (n) => `exo_memory/handback/p-l406-${n.id}-${n.pane}_${D}.md`;
const text = (n) => { const l = n.pane.toLowerCase(), base = `BASE: ${wtOf(n)} ${MAIN}`; return `# Packet L406, node ${n.id}: pane ${n.pane}: ${n.title}

LAP: L406 — ${n.id}: ${n.title} (graph L411)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B each car its own start, after the west rim; P what every frame costs, after the flat roads. His road network (graph L410) and the speed work (graph L406) run beside them; nobody else touches the sound folder.

## His words
${n.words}
- 12-24 01:13, to every builder: "simply build it with confidence, thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
${n.out}

**Wrong if** ${n.wrong}

## Known
${n.facts}

**READ FIRST,** and name in the hand-back what you opened:
${n.read}${n.leads || ''}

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
  own: '`app/home/world/sound/` (not `music.js`, `speakers.js`), and what reads the car\'s engine file.', helpers: 'one reads the five unknown cars and the engine files into a table; one listens by numbers, start beside idle; you the starts.', time: 'Aim: 75 minutes.', from: 'from your own `b-l406-heard` (it stands on 29eb311e, tonight\'s base)', look: ' and hear: the page itself, by its figures',
  hb: 'a table: each car, the kind of start, what each number rests on, and which are guesses; ms to make a start; the page\'s path', src: `${LOOP}/map_each_car_its_own_start_2026-12-24-D.md, ${LOOP}/packet_l406_heard_2026-12-25.md`, next: 'every car starts from its own engine and the page plays' });
node({ id: 'frame', pane: 'P', title: 'what every frame costs with his cars standing there',
  words: `- **12-24 23:08:** "It needs even more speed passes on the laptop during work tonight. like a shit ton"
- **12-25 01:40:** "just make it run better, then i will test on laptop"
- 12-23 06:46, the mark for this machine: "on laptop it should hit 240"
- 12-23 22:46, on his desktop: "when i tab out and its on my monitor it like stutters while moving, i dont think its as good as u say, def progress but not there yet for optimization"`,
  out: `**Every frame of the hub gets shorter, with his real cars in it, and nothing he sees has changed.** The other mends of tonight take out single long stops; nobody has yet looked at the frame that comes a hundred times a second. His mark here is 4.17 ms (240 a second).
1. **First tell three things apart, once, with the 14 installed cars, everything in and the idle loop running:** what the page's own script costs, what the page's drawing call costs, and what the card costs. No run of the bench's lanes (page and card apart) with real cars has been made on this laptop.
2. **Then mend the dearest of the three,** and the next one if there is time. One mend, one commit.
3. The same frame before and after, point for point, by day and by night.`,
  wrong: 'the middle frame falls with grey boxes and not with his cars; or a car, a light or a shadow looks another way than before.',
  facts: `- **On this laptop, 01:09, while places load, the recording itself slowing it:** middle frame 9.5 ms, 95 of 100 under 15.2, 535 draws (E's trace, one run). The idle hub with nothing else running on this machine: no figure yet.
- **On his desktop, his own record of 12-24:** middle 7.4 ms in the first half minute, 5.9 in the idle shots after it, on a screen of 2.77 ms a frame.
- \`research/hub_like_butter_2026-12-24.md:17\` is wrong where it says the even step is in the loop: it was dropped, and dropped again tonight.
- **Not your files:** \`app/home/world/loop.js\` (O's), \`roadside/rough.js\` and \`roadside/place.js\` (E's), and what your own four commits changed. Before the join E may take one of those four out: keep each new commit whole by itself.
- A saving under 0.2 ms at the middle is not worth new code: name it and leave it out.`,
  read: `1. E's hand-back \`exo_memory/handback/p-l406-trace-E_2026-12-25.md\` (in \`C:/consonance-scratch/e-l405-rec\`), whole.
2. \`exo_memory/research/fast_worlds_hub_and_game_2026-12-23.md\` and \`exo_memory/research/hub_like_butter_2026-12-24.md\`, whole.
3. For how a page draws many standing things cheaply in the version of three.js we carry: search its own documentation and code, open what you use, name it in the hand-back.`,
  leads: `

LEADS: exo_memory/loop/leads_l406_speed_${D}.md, after your own read: exo_memory/loop/read_l406_frame_${D}.md`,
  own: 'How the cars and the hub are drawn: `app/home/world/kn5car.js`, `farcars.js`, `still.js`, `props/`, `hub/`, `themes/`, and the drawing part of `world.js`.', helpers: 'one counts the draws by what they belong to (each car, the floor, the land, the places, the shadow); one looks at the picture pairs; you the mend.', time: 'Aim: 75 minutes, not past 03:30.', from: `from your own \`p-l406-first\` (it stands on ${MAIN.slice(0, 8)}, tonight's base), so that your four commits are under it`, look: ', by `world/map-stills`; the timing by `world/frame-times`, both checkouts by turns, `--exclusive`, under 6 minutes, and only when no other run holds a slot',
  hb: 'the three costs before beside after in one table; the draws, by what they belong to; what came out again', src: `C:/consonance-scratch/e-l405-rec/exo_memory/handback/p-l406-trace-E_2026-12-25.md, ${LOOP}/map_speed_night_2026-12-24-D.md`, next: 'the dearest of the three is mended, timed once by turns and looked at' });
fs.mkdirSync(OUT, { recursive: true });
const ALLOW = { starts: ['app/*.js', 'app/*.html', 'app/**/*.js', 'app/**/*.html', 'app/**/*.css', 'app/**/*.txt', 'src/**/*.js', 'test/**/*.js', 'LICENSE*', 'README.md'],
  frame: ['app/*.js', 'app/*.html', 'app/**/*.js', 'src/**/*.js', 'test/**/*.js', `exo_memory/loop/read_l406_frame_${D}.md`] };
const graph = { lap: 'L411', base: { [T180]: MAIN, [ROOM]: LSHA }, nodes: W.filter((n) => !process.argv[5] || process.argv[5].split(',').includes(n.id)).map((n) => ({ id: n.id, pane: n.pane, packet: `exo_memory/loop/packet_l406_${n.id}_${D}.md`, handback: hbOf(n),
  allow: [...ALLOW[n.id], 'consonance/benches/world/**/*.js*', 'consonance/benches/pictures/side-by-side/*.js*', 'exo_memory/handback/p-l406-*', 'exo_memory/handback/p-l406-*/**/*.js*', `exo_memory/map/${n.pane}.md`, `exo_memory/pinned/${n.pane}.md`], tests: [] })), edges: [], land_gates: ['lap', 'digest', 'private', 'scope', 'map', 'verdict'] };
fs.writeFileSync(path.join(OUT, 'graph_L411.json'), JSON.stringify(graph, null, 1) + '\n');
const gate = require(ROOM + '/consonance/hooks/tier-gate.js'); let bad = 0;
for (const n of W) { const name = `packet_l406_${n.id}_${D}.md`, t = text(n); fs.writeFileSync(path.join(OUT, name), t);
  for (const k of ['decide', 'decideSplit', 'decideReadFirst']) { const r = gate[k](t, { name, prior: null }); if (r && r.decision !== 'allow') { bad++; console.log('REFUSED', name, k, String(r.reason).slice(0, 300)); } }
  for (const m of t.matchAll(/`?((?:C:\/Consonance\/lighthouse\/)?exo_memory\/[\w./-]+\.(?:md|json|mjs|jpg))/g)) { const p = m[1].startsWith('C:') ? m[1] : path.join(ROOM, m[1]); if (!fs.existsSync(p) && !/p-l406-|read_l406_/.test(p)) { bad++; console.log('no such file', name, m[1]); } }
  console.log(name, String(Buffer.byteLength(t))); }
console.log(bad ? bad + ' wrong' : 'all allowed');
