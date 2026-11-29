// redwhole.js: each wrong-key mutant of core_plancache_mutation.test.js against the WHOLE of core_plancache.test.js; prints which rows fail.
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const WT = process.argv[2], { MUTANTS } = require(path.join(WT, 'test/core_plancache_mutation.test.js'));
for (const m of MUTANTS.filter((m) => /^P[12] /.test(m.id))) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 't180-redwhole-'));
  for (const d of ['src', 'tools', 'app']) fs.cpSync(path.join(WT, d), path.join(dir, d), { recursive: true, filter: (p) => !/[\/]app[\/]test([\/]|$)/.test(p) });
  fs.mkdirSync(path.join(dir, 'test'));
  for (const f of ['core_plancache.test.js', 'even_fixtures.js']) fs.copyFileSync(path.join(WT, 'test', f), path.join(dir, 'test', f));
  for (const [file, from, to] of m.edits) { const f = path.join(dir, 'src', file), s = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'); if (s.split(from).length !== 2) throw new Error('not applied'); fs.writeFileSync(f, s.replace(from, () => to)); }
  const r = spawnSync(process.execPath, ['--max-old-space-size=4096', '--test', path.join(dir, 'test/core_plancache.test.js')], { cwd: dir, encoding: 'utf8', env: Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT')) });
  const out = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, '');
  const rows = out.split('\n').filter((l) => /^[✔✖] X/.test(l)).map((l) => l[0] + ' ' + l.slice(2).split(':')[0].split(' ')[0]);
  console.log(m.id.slice(0, 2), JSON.stringify(rows), (out.match(/ℹ (tests|pass|fail) \d+/g) || []).join(' '));
  fs.rmSync(dir, { recursive: true, force: true });
}
