'use strict';
/* measure-pictures: figures instead of a look. Five ways, one for each question two pictures can answer (see the card). measure.py does the sums with
 * OpenCV; this file reads the settings and refuses what cannot be measured. The pictures are only read. No browser, no heavy-run slot. */
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');
const { refuse } = require('../../lib/tree.js');

const LINE_UPS = { areas: ['no'], outline: ['size', 'no'], lines: ['no', 'itself', 'points'], changed: ['itself', 'no', 'points'], camera: ['no'] };   // the first is used when none is given
const given = (s) => s !== undefined && String(s).trim() !== '';
function numbers(s, n, name, like) {
  const v = String(s).split(',').map((x) => (x.trim() === '' ? NaN : Number(x))); if (v.length !== n || !v.every(Number.isFinite)) throw refuse(`${name}: ${like}`); return v;
}
/** "x,y,w,h" in shares of the picture, inside it; nothing -> null */
function boxOf(s, name) {
  if (!given(s)) return null;
  const b = numbers(s, 4, name, 'x,y,w,h in shares from 0 to 1'); if (b[0] < 0 || b[1] < 0 || !(b[2] > 0) || !(b[3] > 0) || b[0] + b[2] > 1 + 1e-9 || b[1] + b[3] > 1 + 1e-9) throw refuse(`${name}: x,y,w,h in shares from 0 to 1, inside the picture`); return b;
}
/** "rock=0.1,0.2,0.3,0.1;sand=..." -> [{ name, at }] */
function areasOf(s) {
  if (!given(s)) return [];
  return String(s).split(';').filter((a) => a.trim()).map((a) => { const i = a.indexOf('='); if (i < 1) throw refuse('areas: <name>=x,y,w,h, with ; between them'); return { name: a.slice(0, i).trim(), at: boxOf(a.slice(i + 1), 'areas') }; });
}
/** "u,v>u,v;..." in shares: a spot in the first picture and the same one in the second */
function pointsOf(s) {
  const p = String(s || '').split(';').filter((a) => a.trim()).map((a) => numbers(a.replace('>', ','), 4, 'points', 'x,y>x,y in shares, with ; between the pairs')); if (p.length < 4) throw refuse('points: four pairs or more, x,y>x,y in shares, no three in one line'); return p;
}
/** "x,y,z>u,v;..." a spot of the model and where the photograph shows it, in shares */
function spotsOf(s) {
  const p = String(s || '').split(';').filter((a) => a.trim()).map((a) => numbers(a.replace('>', ','), 5, 'spots', 'x,y,z>u,v with ; between them; u,v in shares of the photograph')); if (p.length < 6) throw refuse('spots: six or more, x,y,z>u,v, not all on one flat side'); return p;
}
/** "#ff8800" -> [255, 136, 0]; nothing -> null */
function colourOf(s, name) {
  if (!given(s)) return null;
  const m = /^#?([0-9a-f]{6})$/i.exec(String(s).trim()); if (!m) throw refuse(name + ': six hex digits, as #ff8800'); return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
}
function askOf(inputs, out) {
  const way = String(inputs.way), ups = LINE_UPS[way]; if (!ups) throw refuse('way: ' + Object.keys(LINE_UPS).join(', '));
  const lineUp = given(inputs['line-up']) ? String(inputs['line-up']) : ups[0]; if (!ups.includes(lineUp)) throw refuse(`line-up for ${way}: ${ups.join(', ')}`);
  const file = (k) => { if (!given(inputs[k])) throw refuse(`${k}: a picture is needed for ${way}`); const f = path.resolve(String(inputs[k])); if (!fs.existsSync(f)) throw refuse('no such picture: ' + f); return f; };
  const near = Number(given(inputs.near) ? inputs.near : 12); if (!(near > 0 && near <= 2000)) throw refuse('near: dots, over 0');
  const name = path.basename(String(given(inputs.name) ? inputs.name : way)).replace(/\.(jpe?g|png)$/i, '');
  return { way, lineUp, first: file('first'), second: way === 'camera' ? null : file('second'), near, areas: way === 'areas' ? areasOf(inputs.areas) : [], points: lineUp === 'points' ? pointsOf(inputs.points) : [], spots: way === 'camera' ? spotsOf(inputs.spots) : [],
    firstBox: boxOf(inputs['first-box'], 'first-box'), secondBox: boxOf(inputs['second-box'], 'second-box'), firstColour: colourOf(inputs['first-colour'], 'first-colour'), secondColour: colourOf(inputs['second-colour'], 'second-colour'),
    part: way === 'camera' ? null : boxOf(inputs.part, 'part'), sheet: path.join(out, name + '.jpg'), figures: path.join(out, name + '.json') };
}
async function run({ inputs, out, log }) {
  const q = askOf(inputs, out), ask = q.figures + '.ask'; if ([q.first, q.second].includes(q.sheet)) throw refuse('name: the sheet would be written over a picture it reads');
  fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(ask, JSON.stringify(q));
  try {
    const r = spawnSync('python', ['-I', path.join(__dirname, 'measure.py'), ask], { encoding: 'utf8', windowsHide: true, timeout: 110000, env: { ...process.env, PYTHONUTF8: '1' } });
    if (r.error) throw r.error.code === 'ENOENT' ? refuse('python does not answer on this machine') : r.error;
    if (r.stdout.trim()) log(r.stdout.trim());
    if (r.status !== 0) { log('not measured: ' + r.stderr.trim().slice(-900)); return 1; }
    log(`${q.sheet} and its figures beside it, ${path.basename(q.figures)}`); return 0;
  } finally { fs.rmSync(ask, { force: true }); }
}
module.exports = { run, areasOf, boxOf, pointsOf, spotsOf, colourOf, leftIn: () => [] };
