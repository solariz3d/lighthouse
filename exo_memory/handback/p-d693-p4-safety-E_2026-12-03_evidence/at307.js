const R = require('C:/consonance-scratch/e-d693/t180-ai-driver/harness/tools/read286.js');
const rec = R.readRecord(process.argv[2]);
const A1 = rec.A.filter(a => a.car === 1);
// roll steps and dt near drive-off 1 (t 34.44)
const w = A1.filter(a => a.t >= 33.94 && a.t < 34.44);
const steps = new Set(), dts = new Set();
for (let j = 1; j < w.length; j++) { steps.add((w[j].roll - w[j-1].roll).toFixed(3)); dts.add((w[j].t - w[j-1].t).toFixed(4)); }
console.log('drive-off 1 window: roll steps', [...steps].sort().join(' '), '| dt', [...dts].sort().join(' '));
console.log('roll values', [...new Set(w.map(a => a.roll.toFixed(3)))].join(' '));
// raw A line fields near 307
console.log('A keys', Object.keys(A1[0]).join(','));
const near = A1.filter(a => a.t >= 306.9);
for (const a of near.filter((_, i) => i % 40 === 0 || _.t > 307.25)) console.log('A1', a.t.toFixed(3), 'p209', a.p209, 'kmh', a.kmh.toFixed(1), 'roll', a.roll.toFixed(2), 'pitch', a.pitch.toFixed(2));
const S = rec.S.filter(s => s.t >= 306.0);
console.log('S keys', Object.keys(S[0]).join(','));
for (const s of S.slice(-6)) console.log('S', JSON.stringify(s).slice(0, 300));
for (const e of rec.E.filter(e => e.t >= 300)) if (e.kind !== 'collision' || e.t > 307.2) console.log('E', e.t.toFixed(3), e.car, e.kind, e.info);
console.log('car1 collisions after 300:', rec.E.filter(e => e.t >= 300 && e.car === 1 && e.kind === 'collision').length, 'first', (rec.E.find(e => e.t >= 300 && e.car === 1 && e.kind === 'collision') || {}).t);
console.log('E kinds', JSON.stringify(rec.E.reduce((m, e) => (m[e.kind] = (m[e.kind] || 0) + 1, m), {})));
