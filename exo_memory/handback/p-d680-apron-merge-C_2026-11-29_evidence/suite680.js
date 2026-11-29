// suite680.js <tree> <outDir>: pane C, D680 merge. The whole suite once, with TAP: the files js-suite.js discovers in <tree> (its own --list, so the set is the
// room's), each run alone as `node --test --test-reporter=tap <file>` from its own folder, with its own TEMP/TMP under <outDir> removed after (as js-suite does,
// D287), and a 25-minute limit a file (js-suite's 300 s kills the long mutation harnesses, A's §5). Writes <outDir>/tap/<n>.tap, <outDir>/files.tsv
// (n, verdict, tests, pass, fail, skipped, seconds, path) and prints the totals. Verdicts: green, FAILED (a summary with fail > 0), CRASHED (no summary).
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync, spawnSync } = require('child_process');
const [, , TREE, OUT] = process.argv;
if (!TREE || !OUT) { console.error('usage: suite680.js <tree> <outDir>'); process.exit(2); }
const LH = 'C:/Users/nname/Desktop/lighthouse';
const list = execFileSync(process.execPath, [path.join(LH, 'consonance/tools/js-suite.js'), '--list'], { env: { ...process.env, JS_SUITE_ROOT: TREE }, encoding: 'utf8', windowsHide: true });
const files = list.split(/\r?\n/).filter((l) => /\.test\.js$/.test(l.trim())).map((l) => l.trim());
if (!files.length) { console.error('no test files discovered: refusing to report a suite'); process.exit(2); }
fs.mkdirSync(path.join(OUT, 'tap'), { recursive: true });
const rows = [], tot = { files: files.length, green: 0, failed: 0, crashed: 0, tests: 0, pass: 0, fail: 0, skipped: 0, cancelled: 0 };
const num = (t, k) => { const m = t.match(new RegExp(`^# ${k} (\\d+)`, 'm')); return m ? Number(m[1]) : null; };
files.forEach((rel, i) => {
  const f = path.join(TREE, rel), n = String(i + 1).padStart(3, '0'), tmp = path.join(OUT, 'tmp', n);
  fs.mkdirSync(tmp, { recursive: true });
  const t0 = Date.now();
  const r = spawnSync(process.execPath, ['--max-old-space-size=4096', '--test', '--test-reporter=tap', f], {
    cwd: path.dirname(f), encoding: 'utf8', timeout: 1500000, maxBuffer: 1 << 28, windowsHide: true,
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT')), TEMP: tmp, TMP: tmp, TMPDIR: tmp },
  });
  const secs = Math.round((Date.now() - t0) / 1000), tap = (r.stdout || '') + (r.stderr ? `\n# STDERR\n${r.stderr}` : '') + (r.error ? `\n# RUNNER ERROR ${r.error.code || r.error.message}` : '');
  fs.writeFileSync(path.join(OUT, 'tap', `${n}.tap`), tap);
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { console.error(`${n}: temp not removed: ${e.code}`); }
  const tests = num(tap, 'tests'), pass = num(tap, 'pass'), fail = num(tap, 'fail'), skipped = num(tap, 'skipped') || 0, cancelled = num(tap, 'cancelled') || 0;
  const verdict = tests === null || r.error ? 'CRASHED' : fail > 0 || cancelled > 0 ? 'FAILED' : 'green';
  tot[verdict === 'green' ? 'green' : verdict === 'FAILED' ? 'failed' : 'crashed']++;
  if (tests !== null) { tot.tests += tests; tot.pass += pass; tot.fail += fail; tot.skipped += skipped; tot.cancelled += cancelled; }
  rows.push([n, verdict, tests, pass, fail, skipped, secs, rel.replace(/\\/g, '/')].join('\t'));
  fs.writeFileSync(path.join(OUT, 'files.tsv'), rows.join('\n') + '\n');
  process.stdout.write(`${n} ${verdict} ${secs}s ${rel}\n`);
});
console.log(JSON.stringify(tot));
fs.writeFileSync(path.join(OUT, 'totals.json'), JSON.stringify(tot, null, 1));
