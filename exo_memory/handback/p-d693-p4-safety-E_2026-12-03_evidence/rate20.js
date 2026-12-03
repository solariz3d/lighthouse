// drive-off windows: roll and pitch rates over spans of at least 20 ms (not frame to frame, where t and the angles are rounded)
const R = require('C:/consonance-scratch/e-d693/t180-ai-driver/harness/tools/read286.js');
const rec = R.readRecord(process.argv[2]);
const A = rec.A.filter(a => a.car === 1 && a.p209 !== null);
let n = 0;
for (let k = 1; k < A.length; k++) {
  if (A[k - 1].p209 === 5 && A[k].p209 !== 5) {
    n++; const t1 = A[k].t, w = A.filter(a => a.t >= t1 - 0.5 && a.t < t1);
    let rr = 0, rp = 0, rt = 0, pt = 0;
    for (let i = 0; i < w.length; i++) { let j = i; while (j < w.length && w[j].t - w[i].t < 0.02) j++; if (j >= w.length) break;
      const dt = w[j].t - w[i].t, r1 = Math.abs(w[j].roll - w[i].roll) / dt, p1 = Math.abs(w[j].pitch - w[i].pitch) / dt; if (r1 > rr) { rr = r1; rt = w[i].t - t1; } if (p1 > rp) { rp = p1; pt = w[i].t - t1; } }
    console.log(`drive-off ${n} t ${t1.toFixed(3)}: over >= 20 ms spans, max roll rate ${rr.toFixed(2)} deg/s, max pitch rate ${rp.toFixed(2)} deg/s (roll max at ${rt.toFixed(3)} s, pitch max at ${pt.toFixed(3)} s before the drive-off; speed then ${w[w.length-1].kmh.toFixed(2)} km/h, gas ${w[w.length-1].gas.toFixed(2)})`);
  }
}
const c1 = rec.E.filter(e => e.car === 1 && e.kind === 'collision' && e.t >= 306.4 && e.t <= 307.3);
console.log('car 1 collision onsets 306.4-307.3:', c1.map(e => e.t.toFixed(3) + ' ' + e.info).join(' | '));
const pb = []; let prev = null;
for (const a of A) { if (prev && Math.hypot(a.x - prev.x, a.y - prev.y, a.z - prev.z) > 20) pb.push(a.t.toFixed(3) + ' (gas ' + a.gas.toFixed(2) + ', ' + a.kmh.toFixed(1) + ' km/h in the next frame? see below)'); prev = a; }
console.log('one-frame moves over 20 m on car 1:', pb.length);
prev = null; for (let i = 1; i < A.length; i++) { const a = A[i], p = A[i-1]; if (Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z) > 20) { const after = A.slice(i, i + 40); const vmax = Math.max(...after.map(x => x.kmh)), gmax = Math.max(...after.slice(1).map(x=>x.gas)); console.log(`  put-back at ${a.t.toFixed(3)}: gas just before ${p.gas.toFixed(2)}; over the next ${after.length} frames max speed ${vmax.toFixed(1)} km/h, max gas ${gmax.toFixed(2)}`); } }
