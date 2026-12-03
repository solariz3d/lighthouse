const R = require('C:/consonance-scratch/e-d693/t180-ai-driver/harness/tools/read286.js');
const rec = R.readRecord(process.argv[2]);
const c0 = rec.S.find(s => s.car === 0);
const S1 = rec.S.filter(s => s.car === 1 && s.t >= +process.argv[3] && s.t <= +process.argv[4]);
let prev = null;
for (const s of S1) {
  const d = Math.hypot(s.x - c0.x, s.z - c0.z), dy = s.y - c0.y;
  const jump = prev ? Math.hypot(s.x - prev.x, s.y - prev.y, s.z - prev.z) : 0;
  if (!prev || jump > 5 || prev.p209 !== s.p209 || Math.round(s.t * 10) % 5 === 0)
    console.log(s.t.toFixed(2), 'p209', s.p209, 'p205', s.p205, 'kmh', s.kmh.toFixed(1), 'roll', s.roll.toFixed(1), 'pitch', s.pitch.toFixed(1), 'ground', s.ground.toFixed(2), 'to car0', d.toFixed(2), 'm, dy', dy.toFixed(2), jump > 5 ? 'MOVED ' + jump.toFixed(0) + ' m' : '', 'gas', s.gas.toFixed(2), 'brake', s.brake.toFixed(2));
  prev = s;
}
console.log('car 0 at', c0.x, c0.y, c0.z);
