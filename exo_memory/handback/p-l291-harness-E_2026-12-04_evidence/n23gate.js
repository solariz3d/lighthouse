// n23gate.js <AC root> <Documents root> <box> [<profile csv> <pit csv>] [--spawn START]: the race.ini place would write for N2-3 (from the
// Documents copy's race.ini, through place286's own raceEdits), judged by the spawn gate, read only. The track id comes from the local
// key through E286_N23_ID and is printed as <N2-3>.
const fs = require('fs'), path = require('path');
const H = 'C:/consonance-scratch/e-n23/repo/harness/tools/';
const { raceEdits, setIni } = require(H + 'place286.js'), { spawnGate } = require(H + 'gate286.js');
const a = process.argv.slice(2), ID = process.env.E286_N23_ID;
const [ac, doc, box, prof, pit] = a.filter((x, i) => !x.startsWith('--') && a[i - 1] !== '--spawn');
const spawn = a.includes('--spawn') ? a[a.indexOf('--spawn') + 1] : undefined;
const o = { track: ID, layout: '', car1: 'e_l286_dryrun_car', skin1: 'default', driver: 'E N23 AI', laps: 1, level: 55, box, spawn };
const raceText = raceEdits(o).reduce((t, [s, kv]) => setIni(t, s, kv), fs.readFileSync(path.join(doc, 'cfg/race.ini'), 'utf8'));
const g = spawnGate({ raceText, acRoot: ac, scratch: prof || pit ? { profile: prof, pit } : undefined });
const m = (s) => s.split(ID).join('<N2-3>');
console.log(m(JSON.stringify(g.facts)));
console.log(g.ok ? 'PASS' : m('REFUSED: ' + g.reasons.join('; ')));
process.exit(g.ok ? 0 : 5);
