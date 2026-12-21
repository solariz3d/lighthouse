// Applies one mutant to launchedAt in chain-status.js, runs the test file, restores the original bytes, checks the hash.
const fs = require('fs'), cp = require('child_process'), crypto = require('crypto');
const f = 'consonance/tools/chain-status.js';
const orig = fs.readFileSync(f);
const h = (b) => crypto.createHash('sha1').update(b).digest('hex');
const ANCHOR = "  try { return Date.parse(JSON.parse(fs.readFileSync(path.join(store, 'app-started.json'), 'utf8')).at) || 0; }\n  catch (_) { return 0; }";
const M = {
  M1_stamp_ignored: "  return 0;",
  M2_absent_as_now: "  try { return Date.parse(JSON.parse(fs.readFileSync(path.join(store, 'app-started.json'), 'utf8')).at) || 0; }\n  catch (_) { return Date.now(); }",
};
const s = orig.toString('utf8');
if (s.split(ANCHOR).length !== 2) { console.error('anchor not found exactly once'); process.exit(1); }
for (const [name, body] of Object.entries(M)) {
  fs.writeFileSync(f, s.replace(ANCHOR, () => body));
  const r = cp.spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'consonance/tools/chain-status.test.js'], { encoding: 'utf8', windowsHide: true });
  fs.writeFileSync(f, orig);
  const fails = (r.stdout.match(/^not ok .*/gm) || []);
  const tot = (r.stdout.match(/^# (pass|fail) \d+/gm) || []).join(' ');
  console.log(name + ': rc ' + r.status + ' · ' + tot + (fails.length ? ' · KILLED by:\n    ' + fails.join('\n    ') : ' · SURVIVED'));
}
console.log('restored: ' + (h(fs.readFileSync(f)) === h(orig) ? 'yes, sha1 ' + h(orig) : 'NO'));
