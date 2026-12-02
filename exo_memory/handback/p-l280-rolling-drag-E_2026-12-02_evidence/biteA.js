// biteA.js <tree>: would test/core_bank_corners.test.js catch a wrong lazy check? Two mutants of step A, each on a copy, the file run whole; CONTROL first.
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const T = process.argv[2], AD = 'src/core/adapter.js';
const M = [
  ['CONTROL', []],
  ['A1 the search keeps its FIRST try that is not wild', [[AD, 'const tame = (tried) => { for (let k = tried.length - 1; k >= 0; k--) if (!tried[k].wild()) return tried[k]; return null; };', 'const tame = (tried) => { for (let k = 0; k < tried.length; k++) if (!tried[k].wild()) return tried[k]; return null; };']]],
  ['A2 a try under the bar stops the search though it is wild', [[AD, 'under: () => peak <= BANK_BAR && !isWild(),', 'under: () => peak <= BANK_BAR,']]],
];
for (const [id, edits] of M) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'e280-biteA-'));
  try {
    for (const d of ['src', 'tools', 'app']) fs.cpSync(path.join(T, d), path.join(dir, d), { recursive: true, filter: (p) => !/[\\/]app[\\/]test([\\/]|$)/.test(p) });
    fs.mkdirSync(path.join(dir, 'test', 'fixtures'), { recursive: true });
    fs.copyFileSync(path.join(T, 'test', 'core_bank_corners.test.js'), path.join(dir, 'test', 'core_bank_corners.test.js'));
    fs.copyFileSync(path.join(T, 'test', 'fixtures', 'elysium-2026-10-22.t180track'), path.join(dir, 'test', 'fixtures', 'elysium-2026-10-22.t180track'));
    let ok = true;
    for (const [rel, a, b] of edits) { const f = path.join(dir, rel), s = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'), n = s.split(a).length - 1; if (n !== 1) { console.log(`${id}: NOT APPLIED (${n})`); ok = false; break; } fs.writeFileSync(f, s.replace(a, () => b)); }
    if (!ok) continue;
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT'));
    const r = spawnSync(process.execPath, ['--max-old-space-size=4096', '--test', '--test-reporter=tap', path.join(dir, 'test', 'core_bank_corners.test.js')], { cwd: dir, encoding: 'utf8', env, timeout: 20 * 60 * 1000 });
    const L = (r.stdout || '').split('\n'), g = (k) => (L.find((l) => l.startsWith(`# ${k} `)) || '').split(' ')[2];
    console.log(`${id}: tests ${g('tests')}, pass ${g('pass')}, fail ${g('fail')}; failing: ${L.filter((l) => /^not ok/.test(l)).map((l) => l.slice(7, 40)).join(' | ') || 'none'}`);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
