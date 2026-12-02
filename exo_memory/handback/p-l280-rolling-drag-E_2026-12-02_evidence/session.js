// session.js <out.jsonl>: the registered L280 timing session, run INSIDE heavy-run's exclusive timing hold. D642's row 1 alone ("back toward level"), 2406936 (A)
// and l280-rolling-drag (B) interleaved A B, 8 pairs. Before each pair and after it, tasklist: if t180-track-builder.exe, dz-world.exe or acs.exe runs, the pair is
// VOID (when seen after it) and the session STOPS (returning releases the hold). One JSON line per reading, and per stop.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process');
const OUT = process.argv[2];
const TREES = { A: 'C:\\Consonance\\t180-wt-e-l280-base', B: 'C:\\Consonance\\t180-wt-e-l280' };
const WATCH = ['t180-track-builder.exe', 'dz-world.exe', 'acs.exe'];
const log = (o) => { const l = JSON.stringify({ at: new Date().toISOString(), ...o }); fs.appendFileSync(OUT, l + '\n'); console.log(l); };
const running = () => { const r = spawnSync('tasklist', ['/FO', 'CSV', '/NH'], { encoding: 'utf8' }); if (r.status !== 0) return ['tasklist failed']; const names = r.stdout.split(/\r?\n/).map((l) => (l.split('","')[0] || '').replace(/^"/, '').toLowerCase()); return WATCH.filter((w) => names.includes(w)); };
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT'));
function reading(side) {
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', '--test-name-pattern', 'back toward level', `${TREES[side]}\\app\\test\\core-extra-bank-drag-cost.test.js`], { encoding: 'utf8', env, timeout: 10 * 60 * 1000 });
  const L = (r.stdout || '').split('\n'), d = L.find((l) => l.startsWith('# rolling (first drag)')) || '', m = /p95 ([\d.]+) ms a move, early p95 ([\d.]+) ms: ([\d.]+) ×/.exec(d);
  return { side, ok: L.some((l) => /^ok \d/.test(l)), red: L.some((l) => /^not ok \d/.test(l)), rolling95: m ? +m[1] : null, early95: m ? +m[2] : null, ratio: m ? +m[3] : null, diag: d.slice(2) };
}
let pre = running();
for (let i = 1; i <= 8; i++) {
  if (pre.length) { log({ stop: `before pair ${i}`, running: pre }); process.exit(0); }
  const a = reading('A'), b = reading('B'), post = running();
  if (post.length) { log({ pair: i, VOID: true, running: post, a, b }); log({ stop: `after pair ${i}, voided`, running: post }); process.exit(0); }
  log({ pair: i, ...{ a }, ...{ b } });
  pre = post;
}
log({ done: 8 });
