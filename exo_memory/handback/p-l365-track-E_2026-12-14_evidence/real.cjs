// node real.cjs: the BUILDER's own path for the design (FREE as the sketch solves it, or F from env), against my sketch: height along s, and the four figures
'use strict';
const path = require('path'), B = 'C:/consonance-scratch/e-l365-trackwt';
const D = require(path.join(B, 'src/doc/index.js')), { resolve } = require(path.join(B, 'src/doc/resolve.js')), { buildPath } = require(path.join(B, 'src/geom/index.js'));
const Des = require('./design.cjs'), DEG = Math.PI / 180;
const F = process.env.F ? JSON.parse(process.env.F) : Des.solve(), ws = Des.words(Des.SPEC, F);
let d = D.createDoc('x');
for (const w of ws) d = w.word === 'jump' ? D.appendWord(d, 'jump', { speed: w.kmh / 3.6, handles: { gap: w.gap, drop: w.drop } })
  : D.appendWord(d, w.word, { dir: w.dir, tempo: 'standard', font: 'bowl', speed: w.kmh / 3.6, handles: { length: w.length, turn: w.turnDeg * DEG, climb: w.climbDeg * DEG, roll1: w.roll1Deg * DEG, ...(w.ease ? { easeIn: w.ease, easeOut: w.ease } : {}) } });
const P = buildPath(resolve(d).segments, { step: 1 }), S = P.samples;
const pts = S.map((q) => ({ x: q.pos[0], y: -q.pos[2], z: q.pos[1], s: q.s }));
const sk = Des.plan(ws).pts;
const at = (arr, s) => arr.reduce((b, p) => (Math.abs(p.s - s) < Math.abs(b.s - s) ? p : b));
const rows = []; for (let s = 0; s < pts[pts.length - 1].s; s += 500) { const a = at(pts, s), b = at(sk, s); rows.push(`${s}:${a.z.toFixed(0)}/${b.z.toFixed(0)}`); }
console.log('z real/sketch by s:', rows.join(' '));
console.log('REAL', JSON.stringify(Des.metrics(pts)));
