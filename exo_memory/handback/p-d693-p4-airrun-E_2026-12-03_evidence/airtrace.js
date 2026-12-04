// airtrace.js <rec dir> (pane E, D693 the L-S4 air run; LOCAL): car 1's every-frame lines through each 209 = 4 spell, from 0.1 s
// before the lip to 0.3 s after contact, one line per 0.05 s (and the lip and contact frames), for C's and B's scoring. No
// coordinates. yawRate is d(hdg)/dt over the 0.05 s step (deg/s, unwrapped); p203 is the air steer the script reports.
'use strict';
const R = require('C:/consonance-scratch/e-d693/t180-ai-driver/harness/tools/read286.js');
const rec = R.readRecord(process.argv[2]);
const A = rec.A.filter((a) => a.car === 1);
const cols = ['t', 'p209', 'p205', 'kmh', 'roll', 'pitch', 'hdg', 'steer', 'p203', 'gas', 'brake', 'clutch', 'rpm', 'c8', 'c12', 'ground'];
const f = (v) => (v === null || v === undefined ? '-' : typeof v === 'number' ? (Number.isInteger(v) ? String(v) : v.toFixed(3)) : String(v));
let k = 0, nf = 0;
while (k < A.length) {
  if (A[k].p209 === 4 && (k === 0 || A[k - 1].p209 !== 4)) {
    let j = k; while (j < A.length && A[j].p209 === 4) j++;
    nf++;
    const t0 = A[k - 1] ? A[k - 1].t : A[k].t, t1 = A[Math.min(j, A.length - 1)].t;
    console.log(`# flight ${nf}: lip frame t ${t0.toFixed(3)}, contact frame t ${t1.toFixed(3)}`);
    console.log(cols.join('\t') + '\tyawRate');
    let last = null;
    for (const a of A) {
      if (a.t < t0 - 0.1 || a.t > t1 + 0.3) continue;
      const mark = Math.abs(a.t - t0) < 1e-9 || Math.abs(a.t - t1) < 1e-9;
      if (!mark && last && a.t - last.t < 0.05) continue;
      let yr = '-';
      if (last) { let d = a.hdg - last.hdg; if (d > 180) d -= 360; if (d < -180) d += 360; yr = (d / (a.t - last.t)).toFixed(1); }
      console.log(cols.map((c) => f(a[c])).join('\t') + '\t' + yr + (mark ? (Math.abs(a.t - t0) < 1e-9 ? '\tLIP' : '\tCONTACT') : ''));
      last = a;
    }
    k = j;
  } else k++;
}
