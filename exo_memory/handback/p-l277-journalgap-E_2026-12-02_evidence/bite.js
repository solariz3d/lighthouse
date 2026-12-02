// bite.js <toolsDir>: three hand mutants of journal-gap.js, each on a copy, the test file run against it; reports pass/fail counts.
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const T = process.argv[2], src = fs.readFileSync(path.join(T, 'journal-gap.js'), 'utf8');
const M = [
  ['M1 a line with no tag counts as his', "if (!t) return bad('no (L) or (D) tag', date);", "if (!t) { out.push({ line, date, kind: 'his', machine: 'L' }); return; }"],
  ['M2 the journal is always found', "const hasJournal = (root, date) => fs.existsSync(", "const hasJournal = (root, date) => true || fs.existsSync("],
  ['M3 a heading does not date the lines under it', "const h = HEADING_DATE.exec(s); if (h && realDate(h[1])) { ctx = h[1]; return; }", "const h = HEADING_DATE.exec(s); if (h && realDate(h[1])) { return; }"],
];
for (const [id, a, b] of M) {
  const n = src.split(a).length - 1, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jgap-mut-'));
  for (const f of ['journal-gap.test.js', 'scratch.js']) fs.copyFileSync(path.join(T, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'journal-gap.js'), src.replace(a, () => b));
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT')); const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', path.join(dir, 'journal-gap.test.js')], { encoding: 'utf8', env }); if (!r.stdout) console.log('stderr:', r.stderr.slice(0, 400));
  const g = (k) => { const m = r.stdout.split('\n').find((l) => l.startsWith(`# ${k} `)); return m ? m.split(' ')[2] : undefined; };
  console.log(`${id}: applied ${n === 1 ? 'yes' : 'NO (' + n + ')'}; tests ${g('tests')}, fail ${g('fail')}`);
  fs.rmSync(dir, { recursive: true, force: true });
}
