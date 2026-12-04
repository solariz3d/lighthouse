// session.js [--doc <Documents root>]: prints the session race.ini holds now (its [SESSION_n] keys and [RACE] CARS), read only. With no
// --doc, his own Documents root as place286.js finds it. ls2-run.cmd runs it after place, so each run's output shows the session it ran.
const fs = require('fs'), path = require('path');
const H = 'C:/consonance-scratch/e-ls2/repo/harness/tools/';
const { iniSections } = require(H + 'gate286.js'), P = require(H + 'place286.js');
const a = process.argv.slice(2), doc = a.includes('--doc') ? a[a.indexOf('--doc') + 1] : P.ROOTS.doc;
const ini = iniSections(fs.readFileSync(path.join(doc, 'cfg/race.ini'), 'utf8'));
console.log(`race.ini: CARS=${(ini.RACE || {}).CARS}`);
for (const s of Object.keys(ini).filter((k) => /^SESSION_\d+$/.test(k)).sort()) console.log(`race.ini: [${s}] ` + Object.entries(ini[s]).map(([k, v]) => `${k}=${v}`).join(' '));
