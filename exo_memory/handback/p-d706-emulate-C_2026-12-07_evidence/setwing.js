// setwing.js (pane C, D706): his TH setups for G#200 (read only): how many set WING_1 to the AI copy's pinned click, to car11's, or
// another. Counts only; no file name, no value.  node setwing.js
'use strict';
const fs = require('fs'), path = require('path');
const j = require('./whichcar.local.json'), car = path.basename(path.dirname(j.rows['G#200'])), TH = j.th;
const dir0 = path.join(require('os').homedir(), 'Documents', 'Assetto Corsa', 'setups');
const cdir = fs.readdirSync(dir0).find((n) => n.toLowerCase() === car.toLowerCase()); if (!cdir) throw new Error('no setups folder for G#200');
const tdir = fs.readdirSync(path.join(dir0, cdir)).find((n) => n.toLowerCase() === TH); if (!tdir) throw new Error('no TH folder');
const pin = (p) => { const s = fs.readFileSync(p, 'utf8').split(/^\[/m).find((b) => b.startsWith('WING_1]')); const m = s && s.match(/^(?:MIN|VALUE)=([-\d.]+)/m); if (!m) throw new Error('no WING_1 in ' + p); return +m[1]; };
const c11 = path.join(__dirname, 'car11x', fs.readdirSync(path.join(__dirname, 'car11x'))[0], 'b_d691_t180_ai', 'data', 'setup.ini');
const copyPin = pin('C:/consonance-scratch/e-d706/car19f-p70/b_d691_t180_ai/data/setup.ini'), c11Pin = pin(c11);
let nCopy = 0, nC11 = 0, nOther = 0, nNone = 0;
for (const f of fs.readdirSync(path.join(dir0, cdir, tdir)).filter((n) => n.toLowerCase().endsWith('.ini'))) {
  const s = fs.readFileSync(path.join(dir0, cdir, tdir, f), 'utf8').split(/^\[/m).find((b) => b.startsWith('WING_1]'));
  const m = s && s.match(/^VALUE=([-\d.]+)/m); if (!m) { nNone++; continue; }
  const v = +m[1]; if (v === copyPin) nCopy++; else if (v === c11Pin) nC11++; else nOther++;
}
console.log(`his TH setups for G#200: WING_1 at the AI copy's click ${nCopy}, at car11's click ${nC11}, other ${nOther}, no WING_1 ${nNone}`);
