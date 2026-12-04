// airsum.js <rec dir> (pane E, D693 the L-S4 air run; LOCAL): a plain read of car 1 for the scorers, scoring nothing.
// - flights: each spell of 209 = 4 on the every-frame A lines, with the row (p205) and speed at the lip, the air time, and at
//   CONTACT (C's: "the first frame out of 209 = 4") the row, roll, pitch, speed, and 209 after;
// - put-backs: each one-frame move over 20 m, with top speed and max |roll change| over the 0.3 s after (K1/K2's window), and 209
//   before and after;
// - the end: the end line and any contact_abort.
'use strict';
const R = require('C:/consonance-scratch/e-d693/t180-ai-driver/harness/tools/read286.js');
const rec = R.readRecord(process.argv[2]);
const A = rec.A.filter((a) => a.car === 1);
const out = [];
let k = 0, nf = 0;
while (k < A.length) {
  if (A[k].p209 === 4 && (k === 0 || A[k - 1].p209 !== 4)) {
    const lip = k > 0 ? A[k - 1] : A[k];
    let j = k; while (j < A.length && A[j].p209 === 4) j++;
    nf++;
    const c = A[j];
    out.push(`flight ${nf}: lip t ${lip.t.toFixed(3)} row ${lip.p205} ${lip.kmh.toFixed(1)} km/h roll ${lip.roll.toFixed(1)} pitch ${lip.pitch.toFixed(1)}; air ${((c ? c.t : A[j - 1].t) - lip.t).toFixed(2)} s; ` +
      (c ? `contact t ${c.t.toFixed(3)} row ${c.p205} roll ${c.roll.toFixed(1)} pitch ${c.pitch.toFixed(1)} ${c.kmh.toFixed(1)} km/h, 209 -> ${c.p209}` : 'no contact before the record ends'));
    k = j;
  } else k++;
}
out.push(`flights (209 = 4 spells): ${nf}`);
let np = 0;
for (let i = 1; i < A.length; i++) {
  const p = A[i - 1], a = A[i];
  const mv = Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z);
  if (mv > 20) {
    np++;
    const w = A.filter((x) => x.t >= a.t && x.t <= a.t + 0.3);
    const vmax = w.reduce((m, x) => Math.max(m, x.kmh), 0);
    const r0 = a.roll, dr = w.reduce((m, x) => Math.max(m, Math.abs(x.roll - r0)), 0), rmax = w.reduce((m, x) => Math.max(m, Math.abs(x.roll)), 0);
    out.push(`put-back ${np}: t ${a.t.toFixed(3)}, moved ${mv.toFixed(0)} m, 209 ${p.p209} -> ${a.p209}, gas before ${p.gas.toFixed(2)}; over the 0.3 s after (${w.length} frames): top ${vmax.toFixed(1)} km/h, max |roll| ${rmax.toFixed(1)} deg, max roll change ${dr.toFixed(1)} deg`);
  }
}
out.push(`put-backs (one-frame moves over 20 m): ${np}`);
const end = rec.E.find((e) => e.kind === 'end'), ab = rec.E.find((e) => e.kind === 'contact_abort');
out.push(`end: ${end ? end.t.toFixed(3) + ' ' + end.info : 'none'}; contact_abort: ${ab ? ab.t.toFixed(3) + ' ' + ab.info : 'none'}`);
out.push(`E kinds: ${JSON.stringify(rec.E.reduce((m, e) => ((m[e.kind] = (m[e.kind] || 0) + 1), m), {}))}`);
console.log(out.join('\n'));
