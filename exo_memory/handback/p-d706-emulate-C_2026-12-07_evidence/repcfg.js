// repcfg.js (pane C, D706): the race config embedded in his 4 TH lap replays: section and key NAMES only, each value given as
// empty / its length; SETUP's value tested for equality with his TH setups (s00..) and generic ones. Then aero.ini WING_1 ANGLE (the
// car's default angle) against the copy's pin, in clicks. Never prints a value or a name.  node repcfg.js
'use strict';
const fs = require('fs'), path = require('path');
const DOC = path.join(require('os').homedir(), 'Documents', 'Assetto Corsa');
const j = require('./whichcar.local.json'), car = path.basename(path.dirname(j.rows['G#200'])), TH = j.th;
const ls = (d) => { try { return fs.readdirSync(d).sort(); } catch { return []; } };
const sdir0 = path.join(DOC, 'setups'), cdir = ls(sdir0).find((n) => n.toLowerCase() === car.toLowerCase());
const files = ls(path.join(sdir0, cdir, ls(path.join(sdir0, cdir)).find((n) => n.toLowerCase() === TH)));
const RD = path.join(DOC, 'replay'), reps = ls(RD);
for (const id of ['220826-131336', '240826-103654', '240826-104551', '270826-042552']) {
  const n = reps.find((x) => x.endsWith('_' + id + '.acreplay')); const t = fs.readFileSync(path.join(RD, n)).toString('latin1');
  const o = t.indexOf('SETUP='); if (o < 0) { console.log(id, 'no SETUP='); continue; }
  // walk back to the nearest section header before SETUP=, then print that section's keys
  const start = t.lastIndexOf('\n[', o), end = t.indexOf('\n[', o + 1);
  const sec = t.slice(start + 1, end > 0 ? end : o + 2000).split(/\r?\n/);
  const head = sec[0].replace(/[^\x20-\x7e]/g, '');
  const keys = sec.slice(1).filter((l) => /^[A-Z_0-9]+=/.test(l)).map((l) => { const [k, ...v] = l.split('='); const val = v.join('=');
    if (k === 'SETUP') { const hit = files.map((f, i) => (val.toLowerCase() === f.toLowerCase() || val.toLowerCase() === path.basename(f, path.extname(f)).toLowerCase() || val.toLowerCase().endsWith('/' + f.toLowerCase())) ? 's' + String(i).padStart(2, '0') : null).filter(Boolean);
      return `SETUP=${val.length ? (hit.length ? hit.join('/') : 'a value naming none of his TH setups') : '(empty)'}`; }
    return `${k}=${val.length ? '<' + val.length + '>' : '(empty)'}`; });
  console.log(`${id}: section ${/^\[[A-Z_0-9]+\]$/.test(head) ? head : '<masked>'}: ${keys.join(' ')}`);
}
const aero = fs.readFileSync(path.join(__dirname, 'g200_data', 'aero.ini'), 'utf8').split(/^\[/m).find((b) => b.startsWith('WING_1]'));
const m = aero.match(/^ANGLE=([-\d.]+)/m); if (!m) throw new Error('no ANGLE'); const ang = Number(m[1]); if (!Number.isFinite(ang)) throw new Error('bad ANGLE');
const su = fs.readFileSync('C:/consonance-scratch/e-d706/car19f-p70/b_d691_t180_ai/data/setup.ini', 'utf8').split(/^\[/m).find((b) => b.startsWith('WING_1]'));
const pm = su.match(/^MIN=([-\d.]+)/m); if (!pm) throw new Error('no pin'); const pin = Number(pm[1]);
const ca = fs.readFileSync('C:/consonance-scratch/e-d706/car19f-p70/b_d691_t180_ai/data/aero.ini', 'utf8') === fs.readFileSync(path.join(__dirname, 'g200_data', 'aero.ini'), 'utf8');
console.log(`aero.ini WING_1 ANGLE (the default, no setup loaded) is ${ang - pin} clicks from the copy's pin; the copy's aero.ini equals G#200's: ${ca}`);
