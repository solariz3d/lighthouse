'use strict';
// node make_L406.js <out folder> <room sha>: the first packets and graphs of the night (L406 speed, L407 the early train, L408 the builder's checks), checked by the packet gates
const fs = require('fs'), path = require('path');
const ROOM = 'C:/Consonance/lighthouse', D = '2026-12-25', T180 = 'C:/Users/zackn/Downloads/t180-track-builder', LOOP = `${ROOM}/exo_memory/loop`;
const MAIN = '29eb311e78e932896adb75129501f3371a749ef2', LSHA = process.argv[3], OUT = process.argv[2];
if (!/^[0-9a-f]{40}$/.test(LSHA || '')) throw new Error('give the whole room sha');
const T = { do: 'TIER: just do it — seen at once: yes; cheap to undo: yes', check: 'TIER: check it — seen at once: yes; cheap to undo: yes', read: 'TIER: check it — seen at once: no; cheap to undo: yes', prove: 'TIER: prove it (geometry) — seen at once: no; cheap to undo: yes' };
const SPLIT = 'SPLIT: tonight, all at once. Speed (graph L406): E the trace, alone on the machine; O the even step; then P and E a mend each on what the trace names; E joins and times the whole. Early train (graph L407): B the cars heard again, C the lamps in the sky. A the builder\'s checks (graph L408). P the desert\'s own sound first. After the early train: B each car its own start, C the road joints. Harmonia lands each graph.';
const HIS = `- **12-24 23:08:** "also, when not even moving, the car spinnining was lagging right in the beginning as shit loaded. It needs even more speed passes on the laptop during work tonight. like a shit ton"
- **12-24 23:09:** "but once it loads, the camera angles in the hub are slightly smooth, but there is like a hitch, like it almost goes back and forth pulsing SLOWLY, like most people wouldnt even notice, but i have hppd and cranked senses'"`;
const BUILD = `- 12-24 01:13, to every builder: "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"`;
const nodes = [], node = (n) => nodes.push(n);
const wtOf = (n) => `C:/consonance-scratch/${n.pane.toLowerCase()}-l406-${n.id}`;
const hbOf = (n) => `exo_memory/handback/p-l406-${n.id}-${n.pane}_${D}.md`;
const readOf = (n) => `exo_memory/loop/read_l406_${n.id}_${D}.md`;
const text = (n) => { const l = n.pane.toLowerCase(), base = `BASE: ${wtOf(n)} ${MAIN}`;
  return `# Packet L406, node ${n.id}: pane ${n.pane}: ${n.title}

LAP: L406 — ${n.id}: ${n.title} (graph ${n.graph})
${n.tier}
${SPLIT}

## His words
${n.words}
${BUILD}

## What must come out
${n.out}

**Wrong if** ${n.wrong}

## Known
${n.facts}

**READ FIRST,** and name in the hand-back what you opened:
1. ${LOOP}/map_speed_night_2026-12-24-D.md, whole: his words, his own record, where to look.
2. ${LOOP}/handoff_lighthouse_2026-12-24-D.md, "Work for L tonight", and ${LOOP}/handoff_chair_2026-12-24-D.md, "What today cost".
3. ${n.read}
${n.leads ? `\nLEADS: exo_memory/loop/leads_l406_speed_${D}.md, after your own read: ${readOf(n)} (five lines: what you think it is, from the record and the code, before you open ours)\n` : ''}
## Yours
${n.own}
${n.helpers}
${n.time} Half an hour over it: hand on what stands, with the rest named.

## How
${n.code === false ? '- No code for T-180.' : `- Code: new worktree \`${wtOf(n)}\`, branch \`${l}-l406-${n.id}\`, from \`${T180}\` at 29eb311e (main, installed here). Each mend its own commit, so that a bad one comes out alone.`}
- Record: your worktree \`C:/consonance-scratch/${l}-l405-rec\` again: see that nothing uncommitted lies in it, then \`git switch -c ${l}-l406-rec ${LSHA}\` (all your pieces of tonight go on that one branch; commit before you hand on). Pictures, raw records and downloads: \`C:/consonance-scratch/${l}-l406-out/\`.
- One look at what he will see; no test is ordered (Harmonia runs the suite once at the landing). ${n.bench}
- **The machine:** look for \`C:/Consonance/data/heavy-run.hold\` with Glob before a batch of commands. While it stands E is timing: start no process, only Read, Edit and Write. Anything heavy, and every browser, goes through \`node ${ROOM}/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>\`, started in your own checkout, with an end of its own within 6 minutes. One browser of ours at a time; none while \`tasklist\` shows \`t180-track-builder.exe\` or \`acs.exe\` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled \`zz-headless-test\`; \`CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core\`.
- His cars are other people's work: read from \`C:/Program Files (x86)/Steam/steamapps/common/assettocorsa/content/cars\` at run time, read only, never copied into a repository. His two \`_d1\` cars are not opened. Pictures and sounds of his cars stay in scratch.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
\`${hbOf(n)}\`, about ten lines: \`VERDICT: GREEN\`, \`HOLD\` or \`RED\`; \`BRIEF: held\` or \`BRIEF: wrong: <what, and the path>\`; ${n.hb}; what is weakest; ${n.code === false ? 'your line for' : 'the changelog line, and one `MAP.md` line for each new file under `## MAP.md lines for Harmonia`; your line for'} \`exo_memory/map/${n.pane}.md\` goes in that file. What missed its mark is taken out and named; GREEN means ${n.code === false ? 'the next seat can work from it' : 'the branch can be merged'}.${n.code === false ? '' : ` This BASE line only:
    ${base}

${base}`}
SOURCES: ${LOOP}/map_l406_night_2026-12-25-L.md, ${n.src}
NEXT: ${n.pane} hand_on ${hbOf(n)} when ${n.next}
`; };

node({ id: 'trace', pane: 'E', graph: 'L406', tier: T.read, code: false, leads: true, title: 'what the long stops of the first minute are', words: HIS,
  out: `**One trace of the first minute with his real cars, page and drawing process side by side, before any mend.** Two answers:
1. **What are the longest stops** (on D 112.9, 103 and 89.8 ms, with the page itself nearly idle)? Each of the ten longest here gets a name: the file or the thing, the process it sat in, its ms.
2. **What fills the middle frame** (7.4 ms on D while places come in, 5.9 later)? Script, the browser's drawing process and the card apart, with real cars.
**Then a list of mends, dearest first,** each with: the ms it gives back, the files it touches, how one sees it worked. **Give row 1 to P and row 2 to yourself, with no file in common,** neither of them \`loop.js\` (O has it). The rest is the next pass.
**The answer goes on the board the moment you have it** (first words "TRACE L406:"), then the hand-back: P starts from it.`,
  wrong: 'he opens it and the car still catches while the places come in, and none of your named stops was the one.',
  facts: `- The bench has it: \`world/frame-times\` with \`opening\` and \`opening-cpu\`, \`cars-from\`, a window like his (2560x1440), \`clock now\`; \`felt.js\` beside it is the hub as he meets it from its first second. \`flags\` and \`flags-only\` come on main tonight with Harmonia's join (your base has them).
- This laptop: 240 Hz, 4.17 ms a step, RTX 5070 Ti Laptop, power plan Balanced: write the power state down first. Compare L only with L.
- On D the bench said 4.0 ms with grey boxes at 1600x900; he had 7.4. His window did not have the focus.
- His record: \`${ROOM}/exo_memory/research/his_opening_frames_2026-12-24.jsonl\`.`,
  read: `\`exo_memory/research/webgpu_loading_without_stops_2026-12-23.md\`, 5 and 6 whole; \`exo_memory/research/hub_like_butter_2026-12-24.md\` (its line 17 is wrong: the loop holds no even step); your own \`exo_memory/handback/p-d811-gate-E_2026-12-24.md\`.`,
  own: 'The machine, and the bench \`world/frame-times\` where it cannot show this yet: a setting of it, never a loose script.', helpers: '**Helpers:** two readers from the first minute, one on the raw trace, one on the code the names lead to.',
  time: 'Aim: the answer on the board by 01:20.', bench: 'Your holds: `--exclusive`, one at a time, each under 6 minutes, with five minutes between them so that five other seats can run something; say on the board when the last one is over.',
  hb: 'the ten stops, the middle frame, the list with P\'s row and yours, and the before figures the end will be held against', src: `${LOOP}/map_speed_night_2026-12-24-D.md`, next: 'the answer is on the board and the list is written',
  allow: ['consonance/benches/world/frame-times/*.js*'] });

node({ id: 'steady', pane: 'O', graph: 'L406', tier: T.check, leads: true, title: 'the slow pulse gone, and the car on its table turning evenly', words: HIS,
  out: `**He watches the idle camera for a minute and nothing in it goes back and forth;** from the first second the car on its table turns evenly, whatever is loading.
1. **Find the pulse first, from his record and the code:** its period, and which cause has that period. Frames of 2 steps and 3 by turns, the sun's step each 10 s, the land's shadow in the ten frames after it, and the idle shot's own path are the four to tell apart.
2. **Then the mend.** Your even step (\`exo_memory/handback/p-d765-step-O_2026-12-23_evidence/even_step_dropped.patch\`) was dropped on grey boxes, where most frames made one step; with his real cars 12 % did at best, so that reason is gone. Take it up, or do better: the world may move by the time a frame is SHOWN and not by the time it was asked for; a step may be held only while frames do not fit. Write the new must yourself, for real cars, before you try it.
3. A stop of 100 ms cannot be hidden by a clock: E finds those. Yours is that the car and the camera never jump or crawl after one.`,
  wrong: 'the pulse is there and our figures say it is gone; or a frame rate that was over the screen\'s own step is halved for it.',
  facts: `- \`app/home/world/loop.js\` draws at every callback and moves the world by the last gap. \`idleplace.js\` and \`idlecam.js\` make the shot's path; \`hub/sun.js\` the sun's step; \`outside/landdraw.js\` the shadow's slices.
- His D screen: 360 Hz, 2.77 ms a step; this laptop 240 Hz, 4.17 ms. It must hold on both, and on a 60 or 144 Hz screen.
- E has the machine alone in blocks until about 01:20: read, reckon and write meanwhile; \`node\` over his record needs no quiet. Run in the page after E's last hold.`,
  read: `your own \`exo_memory/handback/p-d765-step-O_2026-12-23.md\` whole, with its patch; \`exo_memory/research/webgpu_loading_without_stops_2026-12-23.md\`, 5 and 6; \`exo_memory/research/hub_like_butter_2026-12-24.md\`; \`exo_memory/research/scratch_pads_compiled_2026-12-24/keep/timing/hitches_draft_for_O.md\`.`,
  own: '`app/home/world/loop.js`, `idleplace.js`, `idlecam.js`, `hub/sun.js`, `outside/landdraw.js`, and the lines of `world.js` that call them.', helpers: '**Helpers:** one works the period out of his record, one reads the idle path and the sun for anything that swings.',
  time: 'Aim: 75 minutes.', bench: 'Bench: `world/frame-times`, `--rate paced`, real cars (`cars-from`), the idle loop: how far the camera and the car are from where an even clock would have them, frame by frame, before beside after. That figure is a setting of the bench if it lacks it.',
  hb: 'what the pulse was and how you know; the camera\'s and the car\'s unevenness before and after, real cars; what a 60, 144, 240 and 360 Hz screen gets', src: `${LOOP}/map_speed_night_2026-12-24-D.md`, next: 'the camera and the car move evenly with real cars',
  allow: [] });

node({ id: 'ear', pane: 'P', graph: 'L406', tier: T.do, code: false, title: 'a page for his ear: the desert by day and by night', 
  words: `- **12-24 23:10:** "also, there is no ambient background sound, like the wind, or desert ambiance, should be a night track, then a day track for the ambience"`,
  out: `**One page he opens and listens to: two or three takes for the day, two or three for the night, and he picks.** Wind over open sand by day; by night another, stiller place.
- Each take: a name, a play button, its length, its source page, its maker and its licence as you read it there yourself. **CC0 or public domain only,** no account, no payment, no fetching round a block.
- Long takes, or two of unlike length laid over each other, so that no loop can be heard. One button eases day into night the way the hub's sun would; one puts an engine's idle beside the wind, so he hears how loud it sits.
- It opens from disk, sound files beside it, in \`C:/consonance-scratch/p-l406-out/ear/index.html\`. When it plays, one line on the board, first words "EAR PAGE L406:", with the path. **No code for the hub before he has picked.**
You cannot hear them: say so on the page, and choose by what can be read (the recorder's own notes, the spectrum, no voices, no traffic, no clipping).`,
  wrong: 'he hears a loop, a voice or a plane; or a take\'s licence is not what the page says.',
  facts: `- Under the engines and his music, with its own volume later. The hall's echo and the outside are built (\`app/home/world/sound/places.js\`).
- The music is his alone: no seat touches it.
- **After this you get the first mend of the speed work,** the dearest row of E's list; the graph brings it when both are in.`,
  read: `\`exo_memory/loop/map_protos_and_ambience_2026-12-24-D.md\`, part 2; \`exo_memory/loop/map_soundscape_2026-12-23-D.md\` whole; \`exo_memory/research/hub_soundscape_2026-12-23.md\`.`,
  own: 'The page and its sounds, in scratch; the list of sources in your hand-back.', helpers: '**Helpers:** one for the day\'s takes, one for the night\'s; you build the page.',
  time: 'Aim: the page by 01:15.', bench: 'Downloads go each into an empty folder of their own; read them with a decoder, run nothing from them.', hb: 'the page\'s path; each take with source, maker, licence and length', src: `${LOOP}/map_protos_and_ambience_2026-12-24-D.md`, next: 'the page plays and is on the board', allow: [] });

const MEND = (id, pane, row) => node({ id, pane, graph: 'L406', tier: T.check, title: `speed: the mend in row ${row} of E's list`, words: HIS,
  out: `**The ${row === 1 ? 'dearest' : 'second dearest'} thing in the first minute is gone, and nothing he sees has changed.** E's trace says what it is: \`exo_memory/handback/p-l406-trace-E_${D}.md\` (in \`C:/consonance-scratch/e-l405-rec\`), row ${row} of its list, with its files and how one sees it worked.
- Read the trace's own evidence for that row before you build: if it does not carry the row, say so and take the next one that is free, by a line on the board.
- Same picture before and after. When it is in and there is time left, the next free row follows as its own commit.`,
  wrong: 'he opens it and the car still catches while the places come in; or a thing now comes in later, or pops, where it did not before.',
  facts: `- O has \`loop.js\`, the sun, the land's shadow and the idle path. The other mend (${row === 1 ? 'E, row 2' : 'P, row 1'}) has its own files: ask on the board before you touch one of them.
- Places stand about 100 s after the opening; six seconds of that came with the power line. Nothing may make that longer.
- Your before figure is E's. Do not time it again before the mend is in.`,
  read: `E's hand-back above, whole; \`exo_memory/research/webgpu_loading_without_stops_2026-12-23.md\`, 5 and 6, with the table there; \`exo_memory/research/hub_like_butter_2026-12-24.md\`.`,
  own: `The files E's list gives to row ${row}.`, helpers: '**Helpers:** one reads every caller of what you change; you build.', time: 'Aim: 60 minutes.',
  bench: 'Bench: `world/frame-times`, `opening` with `opening-second no`, real cars, before and after by turns; pictures `world/map-stills`. One timing on the machine at a time: `--exclusive`, under 6 minutes, said on the board.',
  hb: 'the ten longest stops and the middle frame, before beside after; one picture pair', src: `${LOOP}/map_speed_night_2026-12-24-D.md`, next: 'the row\'s mend is in and timed once', allow: [] });
MEND('first', 'P', 1); MEND('second', 'E', 2);

node({ id: 'whole', pane: 'E', graph: 'L406', tier: T.check, title: 'the night\'s speed work joined and timed as he will meet it', words: HIS,
  out: `**Join O's \`o-l406-steady\`, P's \`p-l406-first\` and your \`e-l406-second\`, and time the hub as he will meet it:** first minute and idle loop, real cars, his window, today's installed 29eb311e by turns with the joined one.
- The camera's and the car's evenness by O's figure; the ten longest stops; the middle frame; the gate and the drive, which may not be slower.
- A mend that gives nothing, or costs something elsewhere, comes out here, by name.
- **Then the next list:** what is dearest now. He asked for many passes; the next one starts from it.`,
  wrong: 'he opens it and the car still catches while the places come in; or the pulse is there and our figures say it is gone.',
  facts: `- Join without main in it: with main merged, \`CHANGELOG.md\` stands outside the graph's list and the gate goes red. If main has moved (the early train), time a local join with main and name that commit in the hand-back.
- Harmonia lands what you hand on, builds and installs it. The last install of the night is about 07:00.`,
  read: `the three hand-backs, whole: \`exo_memory/handback/p-l406-steady-O_${D}.md\`, \`p-l406-first-P_${D}.md\`, \`p-l406-second-E_${D}.md\`; \`exo_memory/research/webgpu_loading_without_stops_2026-12-23.md\`, 6.`,
  own: 'The join.', helpers: '**Helpers:** one looks at the picture pairs, day and night, for anything that changed.', time: 'Aim: 45 minutes.',
  bench: 'Bench: `world/frame-times`, both checkouts by turns (`times 2`), `--exclusive`, blocks under 6 minutes.', hb: 'before beside after in one table; what came out; the next list, dearest first', src: `${LOOP}/map_speed_night_2026-12-24-D.md`, next: 'the joined branch is timed against the installed one', allow: [] });

const SOUND = `- **12-24 23:10:** "i walk up and it says, the car has no sound that can be read, every car"
- **23:19:** "the sounds sound rlly goodf" … "these sound rlly good already, but i want each car to sound like itself"
- **23:20:** "it sounds sick put it in not the music tho, leave the music for me to do"`;
node({ id: 'heard', pane: 'B', graph: 'L407', tier: T.check, title: 'the new cars heard again', words: SOUND,
  out: `**He walks up to any of his cars and it starts, idles and revs as he heard it on 12-24.** The v0.13 banks are Vorbis; our reader takes PCM16 only (\`app/home/world/sound/bank.js:79\`, \`voice.js:79\`). A decoder, in the worker that reads the bank already, and both kinds of bank go on working.
1. **First, one line in that worker:** does \`AudioDecoder.isConfigSupported\` take \`vorbis\` with the three headers as its description? If yes, that is the way, with no new dependency. If not: wrap the packets as an Ogg file for \`decodeAudioData\`. If neither: stop and say so on the board; no library is added without a yes.
2. FMOD leaves the setup header out and names it by a number. **All 18 of his banks need only two: 0xa4f666fc and 0xc55efa16.** Take those two entries (not the 2.3 MB table) from \`fsb5/vorbis_headers.py\` of github.com/HearthSim/python-fsb5 (lines 21522 and 25919), MIT, "Copyright (c) 2016 Simon Pinfold", with its notice beside them and one line in the README where the app names what it stands on. A bank that names another header says so in plain words.
3. Decode only what the voice plays: a whole bank is up to 408 s of sound.
**The look:** where a sample of a v0.12 bank (PCM16, in \`C:/ac_backup_2026-12-25/cars\`) is the same recording as in v0.13, the decoded one lies on it. Then one car heard on a page for him: \`C:/consonance-scratch/b-l406-out/heard/index.html\`, all his cars by name, start, idle and revs; one line on the board when it plays, first words "HEARD L406:".`,
  wrong: 'any of his 18 cars is silent, clicks at a packet\'s edge, or runs a hair fast or slow; or a frame is longer while a bank is read.',
  facts: `- Checked by the librarian tonight: codec 15, 48 kHz, 56 to 90 samples a bank, no names in them. The walk over the packets: vgmstream \`src/meta/fsb5.c\`, \`read_vorbis_seek\`; a 16-bit size stands before each packet.
- With no names, \`recipe.js\` \`partsOf\` finds no starter and no pump. **Each car's own start is your next piece, after this lands;** here the voice may sound as it does today.
- This lands alone and early: small and whole beats more.`,
  read: `\`exo_memory/loop/map_each_car_its_own_start_2026-12-24-D.md\`, whole; \`exo_memory/research/hub_soundscape_2026-12-23.md\`; your own \`exo_memory/handback/p-d802-cars-B_2026-12-24.md\`.`,
  own: '`app/home/world/sound/` (not `music.js`, `speakers.js`), and the notice.', helpers: '**Helpers:** one reads the packet walk and the two headers, one builds the page; you do the decoder.', time: 'Aim: 60 minutes.',
  bench: 'The question of step 1 in the browser takes seconds; do it between E\'s holds.', hb: 'which way it went and why; all 18 cars by name, read or not; how the decoded lies on the old; ms to read and decode one car, and where; the page\'s path', src: `${LOOP}/map_each_car_its_own_start_2026-12-24-D.md`, next: 'every car of his is heard and the page plays', allow: ['LICENSE*', 'README.md', 'app/**/*.txt'] });

node({ id: 'lamps', pane: 'C', graph: 'L407', tier: T.do, title: 'no lamp in the sky, the tower stays, and the words that say how to fly',
  words: `- **12-24 23:15:** "ALSO WHEN I fly around in the hub with dev mode, there are like, the street lights in the sky that move around when i move, hard to screen shot"; his pictures' names: "ROAD BUG LOOK FOR INCONSISTENCIES LIKE THIS IN PLAN FOR LAPTOP", "and they move as i climb or go down or left and right"`,
  out: `Three small ones, a commit each:
1. **The lamps:** \`app/home/world/roadside/glow.js\`, \`haloNodes\`. A lamp behind the eye is turned over through it and stands in front, in the sky. What is behind stays behind and the card drops it; one less than 0.4 m ahead does not turn over either. \`areas/circuit/lights.js:100\` uses the same function. It is a bug found: one row beside \`app/test/roadside-night.test.js\`, a head behind the eye never comes out in front, red before the mend.
2. **The solar tower and its mirrors do not vanish** for about 5 s when the real place takes over from the stand-in: the stand-in stays until the real one shows. Look whether any other place does the same.
3. **Build in the desert says that W and Shift fly** where he sees it without opening "?". One line, in the page's own voice.`,
  wrong: 'he flies anywhere at night and sees one light that hangs in the air or moves as he moves.',
  facts: `- The cause is worked out in the faults map, 1, by a sum and not by a picture: look at it once, flying, at night, before and after.
- The tower: \`exo_memory/handback/p-d812-whole-E_2026-12-24.md\`, "Weakest". E is on the trace; ask on the board, not by waiting.
- **The road joints and their sweep are your next piece, after this lands.** Leave the roads alone here. This lands alone and early.`,
  read: `\`exo_memory/loop/map_hub_faults_2026-12-24-D.md\`, whole, with its two pictures in \`exo_memory/research/hub_faults_2026-12-24/\`. READ FIRST: no research found — searched: exo_memory/research/INDEX.md, for lamp halos and stand-ins.`,
  own: '`roadside/glow.js`, `areas/circuit/lights.js`, the place where a stand-in hands over (`areas/index.js`, `areas/solartower/`), and the line of words in the builder\'s page.', helpers: '**Helpers:** one on the tower\'s hand-over; you do the lamps.', time: 'Aim: 35 minutes.',
  bench: 'Bench: `world/map-stills`, `night`, from the air, before beside after.', hb: 'the picture pair\'s path; what else hands over with a gap', src: `${LOOP}/map_hub_faults_2026-12-24-D.md`, next: 'the three are in and the pair is made', allow: [] });

node({ id: 'limits', pane: 'A', graph: 'L408', tier: T.prove, title: 'the builder checks a road with the car he has now',
  words: `- **12-24 22:33:** "we need to replace all t-180s with the update"`,
  out: `**A road the builder calls good holds the car he drives today.** The checks reckon with the old car: \`src/validate/limits.js:49\` has a downforce of 200 N per m/s on 850 kg; the new cars' source has 150, no drop with drift angle, and a stall when the car is pressed low.
1. **First answer, on the board with its path:** the list of every limit that rests on the old car: its line, the old figure, the new one, and the new one's file and line in the cars' public source at tag v0.13.0. Torque, turbine and speed changed too: read all of it. Beside each limit proven by his own driven laps: "needs his laps on the new car", and the figure stays.
2. **Then the change** for those the source settles. For each, one road that was called good and is now called bad, or the other way round, shown by the check itself.
3. **What it means for his own tracks:** run the new checks over his saved documents, read only, and list what turns red, by place on the road. Nothing of his is changed.`,
  wrong: 'a loop the car falls off is passed; or a road he has driven clean is now called red and we cannot say why.',
  facts: `- A stall and a lost drift term are not one number: say how the check stands in for them, and on which side it errs. When in doubt it warns early.
- The cars differ: take the T-180 the checks name (Mach 6), and say if another of his is worse.
- Readers of the limits: \`src/validate/index.js:19\`, \`:351\`, \`:372\`; \`src/core/\`, \`src/doc/\`, \`src/export/\`, \`src/geom/path.js\`, \`src/markers/layout.js\`, \`src/validate/jumps.js\`, \`raygap.js\`: follow every one.
- You need no browser and no quiet machine. The runs of step 3 wait for a gap between E's holds.`,
  read: `\`exo_memory/loop/plan_t180_cars_013_and_csp_2026-12-24-D.md\`, for where the source is; \`ARCHITECTURE.md\` and \`FINDINGS.md\` where \`limits.js\` cites them. READ FIRST: no research found — searched: exo_memory/research/INDEX.md, for downforce in v0.13.0.`,
  own: '`src/validate/`, and in other folders only a line that carries an old figure.', helpers: '**Helpers:** one reads the car\'s source whole at the tag, one follows every reader of `limits.js`; you judge.', time: 'Aim: the list by 01:15, the change by 02:30.',
  bench: 'As this is `prove it`: the area\'s own tests once, `test/` over `src/validate`, before you hand on. A test that holds an old figure as fact is changed by name, with the source line, never loosened.', hb: 'the list\'s path; the roads that change colour; his tracks that turn red; the tests\' own last lines', src: `${LOOP}/handoff_lighthouse_2026-12-24-D.md`, next: 'the list, the change and his tracks\' answer are there', allow: ['src/*.js', 'test/*.js', 'tools/*.cjs', 'src/core/README.md'] });

const COMMON = ['app/*.js', 'app/*.html', 'app/**/*.js', 'app/**/*.html', 'app/**/*.css', 'src/**/*.js', 'test/**/*.js', 'consonance/benches/world/frame-times/*.js*', 'consonance/benches/world/map-stills/*.js*', 'consonance/benches/pictures/side-by-side/*.js*', 'exo_memory/handback/p-l406-*', 'exo_memory/handback/p-l406-*/**/*.js*'];
const G = (id, edges) => ({ lap: id, base: { [T180]: MAIN, [ROOM]: LSHA }, nodes: nodes.filter((n) => n.graph === id).map((n) => ({ id: n.id, pane: n.pane, packet: `exo_memory/loop/packet_l406_${n.id}_${D}.md`, handback: hbOf(n),
  allow: [...COMMON, ...(n.leads ? [readOf(n)] : []), ...(n.allow || []).filter((a) => !COMMON.includes(a)), `exo_memory/map/${n.pane}.md`, `exo_memory/pinned/${n.pane}.md`], tests: [] })), edges, land_gates: ['lap', 'digest', 'private', 'scope', 'map', 'verdict'] });
const e = (from, to, code) => ({ from, to, gates: code ? ['digest', 'scope', 'verdict'] : ['digest', 'verdict'] });
const graphs = [G('L406', [e('trace', 'first'), e('ear', 'first'), e('trace', 'second'), e('steady', 'whole', true), e('first', 'whole', true), e('second', 'whole', true)]), G('L407', []), G('L408', [])];
const gate = require(ROOM + '/consonance/hooks/tier-gate.js'); let bad = 0;
const judge = (name, t) => { for (const k of ['decide', 'decideSplit', 'decideReadFirst']) { const r = gate[k](t, { name, prior: null }); if (r && r.decision !== 'allow') { bad++; console.log('REFUSED', name, k, r.reason || JSON.stringify(r)); } } };
judge('control (must be refused)', 'LAP: L406 — x\nno tier here'); const control = bad; bad = 0;
for (const n of nodes) { const name = `packet_l406_${n.id}_${D}.md`, t = text(n); judge(name, t); fs.writeFileSync(path.join(OUT, name), t); console.log(name, Buffer.byteLength(t));
  if (n.code !== false && !t.includes('BASE: ' + wtOf(n))) { bad++; console.log('no BASE', name); }
  for (const m of t.matchAll(/`(exo_memory\/[^`*]+?\.(?:md|jsonl|patch))`/g)) if (!fs.existsSync(path.join(ROOM, m[1])) && !/p-l406-|read_l406/.test(m[1])) { bad++; console.log('no such file:', name, m[1]); } }
for (const g of graphs) { fs.writeFileSync(path.join(OUT, `graph_${g.lap}.json`), JSON.stringify(g, null, 1) + '\n'); for (const n of g.nodes) for (const a of n.allow) if (/\/\*\*$|\/$/.test(a)) { bad++; console.log('bad allow', a); } }
for (const f of fs.readdirSync(OUT).filter((f) => /^packet_l40\d_landing/.test(f))) judge(f, fs.readFileSync(path.join(OUT, f), 'utf8'));
console.log(control ? 'control refused as it must' : 'CONTROL PASSED: the gate looked at nothing', '|', bad ? bad + ' refused' : 'all allowed');
