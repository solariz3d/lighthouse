// mut.js <tree>: pane C, L279 read (C8). My mutants of the lines 1293bee changes (src/export/underskin.js levelFall) and of the guard that reads it
// (src/validate/passclear.js slopeOf), each applied alone to <tree> (a worktree of mine), the three touched test files run with node --test, the file restored
// byte for byte (sha256 checked). A mutant whose anchor does not appear exactly once is NOT APPLIED. Control: the unmutated tree first.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawnSync } = require('child_process');
const T = path.resolve(process.argv[2]), FILES = ['test/export_apron_low_side.test.js', 'test/export_apron_level.test.js', 'test/export_apron.test.js'];
const US = 'src/export/underskin.js', PC = 'src/validate/passclear.js', LF = 'const f = slopeDeg + Math.abs(rc), top = Math.max(slopeDeg, maxDeg);';
const MUT = [
  ['M1 the sign back (2406936\'s rule: its src exactly, the rest of the diff being comments)', US, LF, 'const f = slopeDeg + rc, top = Math.max(slopeDeg, maxDeg);'],
  ['M2 the roll halved on both sides', US, LF, 'const f = slopeDeg + Math.abs(rc) * 0.5, top = Math.max(slopeDeg, maxDeg);'],
  ['M3 the low side at the slope from X (no roll; the high side kept)', US, LF, 'const f = slopeDeg + Math.max(0, rc), top = Math.max(slopeDeg, maxDeg);'],
  ['M4 the cap dropped', US, LF, 'const f = slopeDeg + Math.abs(rc), top = Infinity;'],
  ['M5 the cap dropped on the low side only', US, LF, 'const f = slopeDeg + Math.abs(rc), top = rc < 0 ? Infinity : Math.max(slopeDeg, maxDeg);'],
  ['M6 the low side twice the roll', US, LF, 'const f = slopeDeg + (rc < 0 ? -2 * rc : rc), top = Math.max(slopeDeg, maxDeg);'],
  ['M7 the low side 0.05° short of the mirror', US, LF, 'const f = slopeDeg + (rc < 0 ? -rc - 0.05 : rc), top = Math.max(slopeDeg, maxDeg);'],
  ['M8 the guard reads the old low side (passclear slopeOf: the roll\'s sign kept)', PC, 'levelFall(slopeDeg, rolls[i], levelFallMax(D)).fallDeg', '(rolls[i] < 0 ? slopeDeg + rolls[i] : levelFall(slopeDeg, rolls[i], levelFallMax(D)).fallDeg)'],
];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
function run(label) {
  const t0 = Date.now(), res = {};
  for (const f of FILES) { const r = spawnSync(process.execPath, ['--test', f], { cwd: T, encoding: 'utf8', maxBuffer: 64 << 20 }); const fails = (r.stdout.match(/^not ok \d+ - .*$/gm) || []).map((x) => x.slice(0, 140)); res[path.basename(f)] = { code: r.status, pass: (r.stdout.match(/^# pass (\d+)/m) || [])[1], fail: (r.stdout.match(/^# fail (\d+)/m) || [])[1], fails }; }
  console.log(JSON.stringify({ label, ms: Date.now() - t0, res }));
  return Object.values(res).some((x) => x.code !== 0);
}
run('control (unmutated)');
let applied = 0, caught = 0, notApplied = 0;
for (const [label, file, from, to] of MUT) {
  const fp = path.join(T, file), orig = fs.readFileSync(fp), s = orig.toString('utf8'), n = s.split(from).length - 1;
  if (n !== 1) { notApplied++; console.log(JSON.stringify({ label, NOT_APPLIED: `anchor found ${n} times` })); continue; }
  fs.writeFileSync(fp, s.replace(from, to)); applied++;
  try { if (run(label)) caught++; } finally { fs.writeFileSync(fp, orig); if (sha(fs.readFileSync(fp)) !== sha(orig)) throw new Error('restore failed: ' + file); }
}
console.log(`applied ${applied} / caught ${caught} / NOT APPLIED ${notApplied}`);
