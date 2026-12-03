const R = require('C:/consonance-scratch/e-d693/t180-ai-driver/harness/tools/read286.js');
const rec = R.readRecord(process.argv[2]);
const c0 = rec.S.find(s => s.car === 0);
const A1 = rec.A.filter(a => a.car === 1 && a.t >= 306.0 && a.t <= 307.28);
let prev = null, k = 0;
for (const a of A1) {
  const jump = prev ? Math.hypot(a.x - prev.x, a.y - prev.y, a.z - prev.z) : 0;
  const d = Math.hypot(a.x - c0.x, a.y - c0.y, a.z - c0.z);
  if (!prev || jump > 3 || prev.p209 !== a.p209 || k % 25 === 0 || a.t > 307.2)
    console.log(a.t.toFixed(3), 'p209', a.p209, 'kmh', a.kmh.toFixed(1), 'roll', a.roll.toFixed(1), 'pitch', a.pitch.toFixed(1), 'y', a.y.toFixed(2), 'ground', a.ground.toFixed(2), 'gas', a.gas.toFixed(2), 'brake', a.brake.toFixed(2), 'steer', a.steer.toFixed(2), 'coll', a.coll, 'to car0 (3d)', d.toFixed(2), jump > 3 ? 'MOVED ' + jump.toFixed(0) + ' m' : '');
  prev = a; k++;
}
const ev = rec.E.filter(e => e.t >= 306.0 && e.t <= 307.3 && e.car === 1);
console.log('car 1 E lines 306-307.3:', ev.length, 'first', ev.slice(0, 3).map(e => e.t.toFixed(3) + ' ' + e.kind + ' ' + e.info).join(' | '));
