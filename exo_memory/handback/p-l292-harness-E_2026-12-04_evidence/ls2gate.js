// ls2gate.js <AC root> <Documents root> <box> [<profile csv> <pit csv>] [--spawn START]: the race.ini place would write for L-S2 (from the
// Documents root's race.ini, through place286's own raceEdits), judged by the spawn gate, read only. The track id and layout come from the
// local key through E286_LS2_ID and E286_LS2_LAYOUT, and are printed as <L-S2> and <layout>. (n23gate.js with the layout added.)
const fs = require('fs'), path = require('path');
const H = 'C:/consonance-scratch/e-ls2/repo/harness/tools/';
const { raceEdits, setIni } = require(H + 'place286.js'), { spawnGate } = require(H + 'gate286.js');
const a = process.argv.slice(2), ID = process.env.E286_LS2_ID, LAYOUT = process.env.E286_LS2_LAYOUT;
if (!ID || !LAYOUT || /\s/.test(ID + LAYOUT)) { console.error('REFUSED: E286_LS2_ID and E286_LS2_LAYOUT must be set, one word each'); process.exit(2); }
const [ac, doc, box, prof, pit] = a.filter((x, i) => !x.startsWith('--') && a[i - 1] !== '--spawn');
const spawn = a.includes('--spawn') ? a[a.indexOf('--spawn') + 1] : undefined;
const o = { track: ID, layout: LAYOUT, car1: 'b_d691_t180_ai', skin1: 'default', driver: 'E LS2 AI', laps: 1, level: 90, box, spawn };
const raceText = raceEdits(o).reduce((t, [s, kv]) => setIni(t, s, kv), fs.readFileSync(path.join(doc, 'cfg/race.ini'), 'utf8'));
const g = spawnGate({ raceText, acRoot: ac, scratch: prof || pit ? { profile: prof, pit } : undefined });
const m = (s) => s.split(ID).join('<L-S2>').split(LAYOUT).join('<layout>');
console.log(m(JSON.stringify(g.facts)));
console.log(g.ok ? 'PASS' : m('REFUSED: ' + g.reasons.join('; ')));
process.exit(g.ok ? 0 : 5);
