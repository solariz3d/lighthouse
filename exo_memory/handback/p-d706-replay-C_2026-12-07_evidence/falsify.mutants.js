'use strict';
// falsify.mutants.js (pane C, D706 replay): each one-line change to falsify.js must turn falsify.test.js red. node falsify.mutants.js
const fs = require('fs'), path = require('path'), os = require('os');
const { spawnSync } = require('child_process');
const src = fs.readFileSync(path.join(__dirname, 'falsify.js'), 'utf8');
const M = [
  ['beta sign', 'wrap(q.vdir - q.hdg) * D', 'wrap(q.hdg - q.vdir) * D'],
  ['yaw window', 'atT(W, t - 0.05), b = atT(W, t + 0.05)', 'atT(W, t - 0.05), b = atT(W, t + 0.15)'],
  ['tau sign', 'srr > 0 ? -sbr / srr', 'srr > 0 ? sbr / srr'],
  ['p90 bar', 'row.p90 > 3', 'row.p90 > 30'],
  ['share bar', 'row.share >= 0.5', 'row.share >= -1'],
  ['single-tau bar', '<= 0.25 * Math.abs(tau)', '<= 2.5 * Math.abs(tau)'],
  ['readable count', 'S.length >= 200', 'S.length >= 0'],
  ['corner bands', 'bands[2].readable && bands[3].readable', 'bands[2].readable || bands[3].readable'],
  ['press 0', 'q.clutch >= 0.95;', 'q.clutch >= 0;'],
  ['rdot bound', 'Math.abs(q.rdot) <= 0.5;', 'Math.abs(q.rdot) <= 50;'],
  ['pass gap', 'q.t - cur[cur.length - 1].t < gap', 'q.t - cur[cur.length - 1].t < 10 * gap'],
  ['fold', 'q.beta * Math.sign(q.r) / D', 'q.beta / D'],
  ['moves bar', 'Math.abs(dm) >= 2', 'Math.abs(dm) >= 0.5'],
  ['not-move bar', 'Math.abs(dm) < 1)', 'Math.abs(dm) < 5)'],
  ['cells', 'R.length < 3', 'R.length < 1'],
  ['brake', 'q.brake <= 0.05', 'q.brake <= 1'],
];
let red = 0;
for (const [name, a, b] of M) {
  if (src.split(a).length !== 2) { console.log(`ANCHOR ${name}: not found once`); continue; }
  const f = path.join(os.tmpdir(), `falsify_mut_${process.pid}.js`);
  fs.writeFileSync(f, src.replace(a, b));
  const r = spawnSync(process.execPath, ['--test', path.join(__dirname, 'falsify.test.js')], { env: { ...process.env, FALSIFY: f }, encoding: 'utf8', windowsHide: true });
  fs.unlinkSync(f);
  const failed = r.status !== 0;
  if (failed) red++;
  console.log(`${failed ? 'RED  ' : 'GREEN'} ${name}`);
}
console.log(`mutants: ${red} of ${M.length} red`);
process.exit(red === M.length ? 0 : 1);
