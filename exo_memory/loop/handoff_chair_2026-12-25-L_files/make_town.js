'use strict';
// node make_town.js <out folder> <pane letter> <T-180 main sha>: the order for the town's shops and houses. No graph: it does not land tonight; it ends in a picture and a branch.
const fs = require('fs'), path = require('path');
const ROOM = 'C:/Consonance/lighthouse', D = '2026-12-25', T180 = 'C:/Users/zackn/Downloads/t180-track-builder', LOOP = `${ROOM}/exo_memory/loop`;
const [, , OUT, P, MAIN] = process.argv, l = P.toLowerCase(), HB = `exo_memory/handback/p-l406-town-${P}_${D}.md`, WT = `C:/consonance-scratch/${l}-l406-town`;
if (!/^[A-Z]$/.test(P || '') || !/^[0-9a-f]{40}$/.test(MAIN || '')) throw new Error('a pane letter and a full sha');
const t = `# Packet L406, town: pane ${P}: the town gets its main street and its houses

LAP: L406 — town: the town gets its main street and its houses (a piece of its own, no graph)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: ${P} the town, alone. The speed work and his roads go first: while one of those is yours and open, this waits. Nobody else touches \`areas/town_streets/\`.

## His words
- **12-23 02:41:** "maybe add like a little town with mainstreet, then some houses off somewhere in the map"
- **02:54:** "the towns and houses should be one section big together … with their own unique designs and layouts, not to walk in, just drive around, dont need to make interiors for those"
- 12-24 06:40, on the small things round the filling station: "the small town detail out there is nice, i like how much heart you are putting into this beyond what I have said, even bringing your own unique ideas to the table and implementing them in a way that I like"
- 12-24 01:13, to every builder: "simply build it with confidence, thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
**He turns off the ring into a main street with fronts on both sides, a corner hotel at a crossing, a water tower over the roofs, and houses behind it with a third of the windows lit at night.** An old mining town of about 1905 that stayed: brick, stone and wooden false fronts, high parapets, painted walls gone pale; half the shops shut, the lights on in the rest. The mine up the road north is why it is there.
1. **A few masters, many copies:** some six shop fronts, the hotel, the bank, four or five houses, a church. Colour, sign, awning, porch and what stands in the yard change from lot to lot. **No two neighbours alike.** Each building has its back, its roof and a lane behind it: the camera flies here.
2. **The 72 lots as they lie:** 1 to 16 the main street, 17 to 72 the houses. A few stay empty on purpose, with something on them: a foundation, a trailer, a yard of machines. Never two empty ones side by side on the main street. Where a house stands, the lime and the stakes go.
3. **One shape from afar,** with the same outline and colour, and its windows lit at dusk.
4. **One place to stop for a picture:** the car side on, the hotel behind it.
5. **What you would add yourself.** One or two things that are yours, small, and true to the place.

**Then the picture for him,** before anything is installed: \`C:/consonance-scratch/${l}-l406-out/town/main_street.jpg\` from the seat of a car turning in off the ring, the same by night, and one from the air. One row on the board, first words "TOWN L406:", with the three paths. It does not go into tonight's installs: he looks first.

**Wrong if** he drives in and sees one house copied, or a street with gaps like missing teeth, or the hub's figures drop.

## Known
- **The lots:** \`app/home/world/areas/town_streets/lots.js\` (shops 19 m wide and 34 deep, houses 20 to 22 wide and 40 deep; \`faces\` says where the street is). The ground is one tilted plane, level enough to build on: \`outside/town_line.js\`, \`SITE\` and \`at(s, d)\`. **No new bake.** The streets, lamps, signs and wooden poles stand already; the town's own small yard brings the power in.
- The design was written for another spot, the river's bend. Its sizes, its wear and its light hold; its bearing, its 32 fronts and its lots of 9 m do not.
- **How a place is made here:** \`areas/town_streets/index.js\` has the near and the far version and what \`dress\` wants; \`areas/stops/town_more.js\` and \`areas/mine/pithead.js\` are two good ones made whole in code, with no file to load. The windows: \`windowMaterial\` in \`areas/lines/index.js\`. At most 12 lamps a place, the rest is glow.
- **Light the first time.** Caps, ours and not measured: near, 90 draws and 350 thousand triangles; far, 3 draws and 12 thousand. One shape for each surface and block, never one for each window.
- **It comes in without a stop.** Tonight's trace shows the hub's longest stops are places made in one stretch inside a frame. Hand the frame back every millisecond or so (\`breathe\`, the head of \`areas/index.js\`), and never build a whole block in one go.

**READ FIRST,** and name in the hand-back what you opened:
1. ${LOOP}/audit_plans_${D}.md, "The town, my pick".
2. ${LOOP}/buildplan_places_2026-12-23.md, 3 (option A), 7 and 10.
3. \`exo_memory/research/roads_for_real_cars_2026-12-24/04_route_and_network.md\`, section 6: a small desert town.
4. \`exo_memory/handback/p-l405-town-A_2026-12-24.md\`, for how the filling station's yard was made.
5. Pictures and plans of real ones, Tonopah, Goldfield and Bisbee: search, open what you use, name it. Shapes and proportions only, no shop's real name.

## Yours
\`app/home/world/areas/town_streets/\`, new files in it for the shops, the houses and the small things.
**Helpers,** from the first minute: one the shops, the hotel and the bank; one the houses, the church and the yards; one signs, awnings and the small things. You the street as a whole, the far shape and the light.
Aim: the grey street with everything at its true size on the board after 30 minutes, the picture for him 60 minutes after that. At the end of the time show what stands.

## How
- Code: new worktree \`${WT}\`, branch \`${l}-l406-town\`, from \`${T180}\` at ${MAIN.slice(0, 8)} (main). A commit for each step that stands.
- Record: \`C:/consonance-scratch/${l}-l405-rec\`, branch \`${l}-l406-rec\`. Pictures: \`C:/consonance-scratch/${l}-l406-out/town/\`.
- The bench \`world/map-stills\` for every picture; what it lacks becomes a setting of it, never a loose script. No test is ordered.
- **The machine:** look for \`C:/Consonance/data/heavy-run.hold\` before a batch of commands. A hold binds you only while no other run holds a slot. Every browser goes through \`node ${ROOM}/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>\`, from your own checkout, ending by itself within 6 minutes. One browser of ours at a time; none while \`tasklist\` shows \`t180-track-builder.exe\` or \`acs.exe\` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled \`zz-headless-test\`; \`CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core\`.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
\`${HB}\`, a first block of 15 lines at the most: the three pictures; how many masters and how many copies; draws and triangles near and far; the longest stretch of building in one frame; which lots stay empty and what lies on them; what is weakest; the changelog line, and one \`MAP.md\` line for each new file. **It has no graph, so no \`hand_on\`:** commit it on your record branch and post the row; the chair carries it on.

BASE: ${WT} ${MAIN}
SOURCES: ${LOOP}/audit_plans_${D}.md, ${LOOP}/buildplan_places_2026-12-23.md
NEXT: ${P} post_board "TOWN L406:" with the three pictures' paths when the main street stands with its fronts and houses
`;
fs.mkdirSync(OUT, { recursive: true });
const name = `packet_l406_town_${D}.md`; fs.writeFileSync(path.join(OUT, name), t);
const gate = require(ROOM + '/consonance/hooks/tier-gate.js'); let bad = 0;
const control = gate.decide(t.replace(/^TIER:.*$/m, ''), { name, prior: null }); console.log('control, no tier line:', control && control.decision);
for (const k of ['decide', 'decideSplit', 'decideReadFirst']) { const r = gate[k](t, { name, prior: null }); if (r && r.decision !== 'allow') { bad++; console.log('REFUSED', k, String(r.reason).slice(0, 400)); } }
for (const m of t.matchAll(/`?((?:C:\/Consonance\/lighthouse\/)?exo_memory\/[\w./-]+\.(?:md|json|mjs|jpg))/g)) { const p = m[1].startsWith('C:') ? m[1] : path.join(ROOM, m[1]); if (!fs.existsSync(p) && !/p-l406-/.test(p)) { bad++; console.log('no such file', m[1]); } }
console.log(name, Buffer.byteLength(t) + ' B', bad ? bad + ' wrong' : 'all allowed');
