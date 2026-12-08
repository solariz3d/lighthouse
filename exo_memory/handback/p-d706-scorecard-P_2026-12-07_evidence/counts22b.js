// counts22b.js (pane P, D706): car22b's own "(car22b): ..." counts lines from a CSP log, and per axle the past-peak steps over the
// servo-acting steps (servo share x ground steps). Counts and shares only. usage: node counts22b.js <csp log>
'use strict';
const L = require('fs').readFileSync(process.argv[2], 'utf8').split('\n').filter((l) => /\(car22b\): .*wheel-steps/.test(l));
for (const l of L) {
  const m = /\(car22b\): (.*?): .*F (\d+) R (\d+); the servo acting F ([\d.]+)% R ([\d.]+)%; x past his peak F (\d+) R (\d+)/.exec(l);
  if (!m) throw new Error('unread line: ' + l.slice(0, 80));
  const [, w, nf, nr, sf, sr, pf, pr] = m; const SF = nf * sf / 100, SR = nr * sr / 100;
  console.log(`${w.padEnd(22)} F ${nf} servo ${sf}% past ${pf} past/servo ${SF ? (pf / SF).toFixed(3) : '-'} | R ${nr} servo ${sr}% past ${pr} past/servo ${SR ? (pr / SR).toFixed(3) : '-'}`);
}
