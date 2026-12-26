'use strict';
/* fighting-faces: in the files of an exported world, or any .kn5, where do two faces of two colours lie in one plane, so that they flicker? Those that can be seen, worst first. The sums: faces.js. */
const fs = require('fs'), path = require('path'), { readModel, triangles, fights } = require('./faces.js'), { makersOf } = require('./makers.js');
const refuse = (m) => new Error('refused: ' + m), number = (v, d, what) => { const n = v === undefined || v === '' ? d : Number(v); if (!(n >= 0)) throw refuse(`${what} is a number, got ${v}`); return n; }, glob = (s) => new RegExp('^' + s.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i');
const row = (e) => `${e.area.toFixed(2).padStart(7)} m2  ${(1000 * e.gap).toFixed(1).padStart(4)} mm  open ${(100 * e.open).toFixed(0).padStart(3)} %  ${e.a}  /  ${e.b}   at ${e.p.map((v) => v.toFixed(1)).join(', ')}  facing ${e.n.map((v) => v.toFixed(1)).join(', ')}${(e.by || []).map((l) => `\n              drawn by ${l}`).join('')}`;
/** the land's own height, by the checkout's own reader */
function groundOf(checkout) { const f = path.join(checkout, 'app/test/landfile.js'); if (!fs.existsSync(f)) throw refuse(`${checkout} has no land to read (app/test/landfile.js)`); return require(f).openedLand().at; }

async function run({ inputs, out, log }) {
  const t0 = Date.now(), step = number(inputs.step, 0, 'step'), open = number(inputs.open, 5, 'open') / 100, opt = { gap: number(inputs.gap, 4, 'gap') / 1000, least: number(inputs.least, 0.02, 'least'), apart: number(inputs.colours, 40, 'colours') }, show = number(inputs.show, 6, 'show'); if (!inputs.kn5) throw refuse('kn5: which file, or which folder of them?');
  const whole = fs.statSync(inputs.kn5).isDirectory(), of = inputs.of ? String(inputs.of).split(',').map(glob) : null, files = whole ? fs.readdirSync(inputs.kn5).filter((f) => /\.kn5$/i.test(f) && (!of || of.some((g) => g.test(f.replace(/\.kn5$/i, ''))))).map((f) => path.join(inputs.kn5, f)) : [inputs.kn5]; if (!files.length) throw refuse(`no .kn5 in ${inputs.kn5}${of ? ' by those names' : ''}`);
  if (inputs.land) opt.ground = groundOf(inputs.land); const all = [], leave = inputs.leave ? new RegExp(String(inputs.leave).split(',').map((s) => glob(s).source).join('|'), 'i') : undefined;
  for (const f of files) { const t = Date.now(), list = triangles(readModel(f), { step, ...(leave ? { leave } : {}) }), found = fights(list, opt), seen = found.filter((e) => e.open >= open); all.push({ file: path.basename(f), triangles: list.length, hidden: found.length - seen.length, seen }); log(`${path.basename(f)}: ${seen.length} to be seen, ${seen.reduce((s, e) => s + e.area, 0).toFixed(1)} m2 (${found.length - seen.length} hidden), ${((Date.now() - t) / 1000).toFixed(1)} s`); }
  if (inputs.makers) for (const q of all.filter((x) => x.seen.length)) await makersOf({ checkout: inputs.makers, file: q.file, seen: q.seen, log });
  all.sort((a, b) => b.seen.reduce((s, e) => s + e.area * e.open, 0) - a.seen.reduce((s, e) => s + e.area * e.open, 0)); const text = all.filter((q) => q.seen.length).map((q) => `${q.file}, ${q.seen.length} to be seen\n${q.seen.map(row).join('\n')}`).join('\n\n');
  fs.writeFileSync(path.join(out, 'fights.txt'), text + '\n'); fs.writeFileSync(path.join(out, 'fights.json'), JSON.stringify(all)); for (const q of all.filter((x) => x.seen.length).slice(0, whole ? 12 : 1)) { log(''); log(q.file); q.seen.slice(0, show).forEach((e) => log(row(e))); }
  const n = all.reduce((s, q) => s + q.seen.length, 0); log(`${n} places in ${all.length} files where two colours fight and can be seen; ${((Date.now() - t0) / 1000).toFixed(0)} s`); return inputs.must === 'clean' && n ? 1 : 0;
}
module.exports = { run, leftIn: () => [] };
