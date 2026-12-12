'use strict';
// E, L361 history-back: the mutation run on the touched lines (app/home/nav.js, app/index.html, app/core/coreshell.js), by hand: each mutant applied
// to the working tree alone, the three test files that read those lines run, the file put back and its bytes checked. Usage: node mut.js <worktree>
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawnSync } = require('child_process');
const WT = process.argv[2];
if (!WT || !fs.existsSync(path.join(WT, 'app/home/nav.js'))) { console.error('usage: node mut.js <worktree>'); process.exit(2); }
const TESTS = ['app/test/leave-history-page.test.js', 'app/test/home-windows.test.js', 'app/test/core-eqonly.test.js'];
const M = [
  { id: 'N1 the hub\'s Build adds a page (assign) again', file: 'app/home/nav.js', from: '  loc.replace(BUILDER_FROM_HUB);', to: '  loc.assign(BUILDER_FROM_HUB);' },
  { id: 'H1 ‹ HUB adds a page (assign) again', file: 'app/index.html', from: 'go: () => location.replace(NAV.HUB_FROM_BUILDER),', to: 'go: () => location.assign(NAV.HUB_FROM_BUILDER),' },
  { id: 'H2 no flush when the page goes', file: 'app/index.html', from: "    window.addEventListener('pagehide', () => { if (shell.getState().dirty) void shell.flushAutosave(); });", to: '' },
  { id: 'H3 the flush on pagehide only when clean', file: 'app/index.html', from: "window.addEventListener('pagehide', () => { if (shell.getState().dirty)", to: "window.addEventListener('pagehide', () => { if (!shell.getState().dirty)" },
  { id: 'C1 a clean exit clears an unanswered recovery again', file: 'app/core/coreshell.js', from: 'async cleanExit() { if (st.recovery) return; await clearAutosave(); }', to: 'async cleanExit() { await clearAutosave(); }' },
  { id: 'C2 a clean exit clears only when a recovery is offered', file: 'app/core/coreshell.js', from: 'async cleanExit() { if (st.recovery) return; await clearAutosave(); }', to: 'async cleanExit() { if (!st.recovery) return; await clearAutosave(); }' },
];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
let applied = 0, caught = 0, notApplied = 0;
for (const m of M) {
  const f = path.join(WT, m.file), orig = fs.readFileSync(f), s = orig.toString('utf8');
  const n = s.split(m.from).length - 1;
  if (n !== 1) { notApplied++; console.log(`NOT APPLIED  ${m.id}  (${n} matches)`); continue; }
  applied++;
  let r;
  try {
    fs.writeFileSync(f, s.replace(m.from, m.to));
    r = spawnSync(process.execPath, ['--test', ...TESTS], { cwd: WT, encoding: 'utf8', timeout: 240000 });
  } finally { fs.writeFileSync(f, orig); }
  if (sha(fs.readFileSync(f)) !== sha(orig)) { console.log(`RESTORE FAILED ${m.file}`); process.exit(3); }
  const out = (r.stdout || '') + (r.stderr || ''), fails = (out.replace(/\x1b\[[0-9;]*m/g, '').match(/^✖ .*$/gm) || []).filter((l) => !/failing tests/.test(l));
  const hit = r.status !== 0;
  if (hit) caught++;
  console.log(`${hit ? 'CAUGHT     ' : 'SURVIVED   '}  ${m.id}  exit ${r.status}${hit ? `  by: ${[...new Set(fails.map((l) => l.slice(2, 70)))].join(' | ')}` : ''}`);
}
console.log(`applied ${applied} / caught ${caught} / NOT APPLIED ${notApplied}`);
