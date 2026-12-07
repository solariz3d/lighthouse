// matrix.js (pane C, D706 car-folder gate): sha256 (first 16) of every data file across the car trees, by label; and each tree's
// ui_car.json "version" (the field only). Names a file only when it is a generic data file name (else file#i). Read only.
//   node matrix.js     (the trees come from whichcar.local.json and fixed scratch paths; no folder name is printed)
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const j = require('./whichcar.local.json'), g200 = path.dirname(j.rows['G#200']), g201 = path.dirname(j.rows['G#201 (emulate: best match)']);
const c11 = path.join(__dirname, 'car11x', fs.readdirSync(path.join(__dirname, 'car11x'))[0], 'b_d691_t180_ai');
const T = {
  'G#200 (his TH folder, data.acd unpacked)': [path.join(__dirname, 'g200_data'), path.join(g200, 'ui', 'ui_car.json')],
  'car11 (lib-l310 car11.tgz)': [path.join(c11, 'data'), path.join(c11, 'ui', 'ui_car.json')],
  'G#201 (emulate best match)': [path.join(g201, 'data'), path.join(g201, 'ui', 'ui_car.json')],
  'AI copy car19f (E)': ['C:/consonance-scratch/e-d706/car19f-p70/b_d691_t180_ai/data', 'C:/consonance-scratch/e-d706/car19f-p70/b_d691_t180_ai/ui/ui_car.json'],
  "B's car21 source": ['C:/consonance-scratch/b-d706/run19f/cars/car19f/b_d691_t180_ai/data', 'C:/consonance-scratch/b-d706/run19f/cars/car19f/b_d691_t180_ai/ui/ui_car.json'],
};
const h = (p) => { try { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 16); } catch { return null; } };
const keys = Object.keys(T);
keys.forEach((k, i) => { let v = '-'; try { v = String(JSON.parse(fs.readFileSync(T[k][1], 'utf8').replace(/^\uFEFF/, '')).version); } catch (e) { v = 'unreadable'; }
  console.log(`col${i} = ${k}: ${fs.readdirSync(T[k][0]).length} files; ui_car.json version ${v}`); });
const all = [...new Set(keys.flatMap((k) => fs.readdirSync(T[k][0])))].sort();
const toks = [g200, g201].map((d) => path.basename(d).toLowerCase()).flatMap((s) => s.split(/[^a-z0-9]+/)).filter((t) => t.length >= 3);
const show = (n, i) => (/^[a-z0-9_]{1,30}\.(ini|lut|rto|lua)$/i.test(n) && !toks.some((t) => n.toLowerCase().includes(t))) ? n : 'file#' + i;
const H = Object.fromEntries(keys.map((k) => [k, Object.fromEntries(all.map((n) => [n, h(path.join(T[k][0], n))]))]));
console.log('\nfiles that are NOT equal in all five (a letter per column: same letter = same bytes, - = absent):');
let same = 0;
all.forEach((n, i) => { const vs = keys.map((k) => H[k][n]); const u = [...new Set(vs.filter(Boolean))];
  if (u.length === 1 && vs.every(Boolean)) { same++; return; }
  console.log(`  ${show(n, i).padEnd(30)} ${vs.map((v) => (v ? 'ABCDE'[u.indexOf(v)] : '-')).join(' ')}   ${vs.map((v) => v || '-').join(' ')}`); });
console.log(`\nequal in all five: ${same} of ${all.length}`);
for (let a = 0; a < keys.length; a++) for (let b = a + 1; b < keys.length; b++) {
  const both = all.filter((n) => H[keys[a]][n] && H[keys[b]][n]), eq = both.filter((n) => H[keys[a]][n] === H[keys[b]][n]);
  console.log(`col${a} vs col${b}: ${eq.length} of ${both.length} shared files equal; differ: ${both.filter((n) => !eq.includes(n)).map((n) => show(n, all.indexOf(n))).join(', ') || 'none'}`);
}
