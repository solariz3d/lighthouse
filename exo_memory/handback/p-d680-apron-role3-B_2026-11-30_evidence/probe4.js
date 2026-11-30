// probe4.js (pane B, D680 role-4 re-read, item 4): do the rows O moved to identity / small-field comparison still fail on the fault each guards? For each: apply the
// mutant's exact edit to my own detached worktree, run ONE row of app/test/edge-preview.test.js by name, put the file back from git, record pass/fail, the assertion's
// first line and the lowest free memory seen (sampled every 0.5 s). The edits are O's T2, T4 and T7 (edge-preview_mutation.test.js), verbatim.
//   node probe4.js <tree>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const T = process.argv[2];
const M = [
  { id: 'T2', row: "row 5: the runner sends the page's texture set", file: 'app/preview/edgerunner.js', from: 'mine.postMessage({ id, doc, textures: packTextures(set, doc) });', to: 'mine.postMessage({ id, doc, textures: null });' },
  { id: 'T4', row: 'another set for the same document', file: 'app/preview/edgelayer.js', from: 'try { handle = run(doc, set); }', to: 'try { handle = run(doc, null); }' },
  { id: 'T7', row: 'lays its edge with the texture set the page announces', file: 'app/preview/preview.js', from: 'if (edgeLayer) edgeLayer.setTextures(set); ', to: '' },
];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const results = [];
(async () => {
  for (const m of [{ id: 'control', row: M.map((x) => esc(x.row)).join('|'), raw: true }, ...M]) {
    const f = m.file && path.join(T, m.file);
    if (f) { const s = fs.readFileSync(f, 'utf8'); if (s.split(m.from).length !== 2) { results.push({ id: m.id, applied: false }); continue; } fs.writeFileSync(f, s.replace(m.from, m.to)); }
    let minFree = os.freemem(); const timer = setInterval(() => { minFree = Math.min(minFree, os.freemem()); }, 500);
    const r = await new Promise((res) => { const c = cp.spawn(process.execPath, ['--test', '--test-name-pattern', m.raw ? m.row : esc(m.row), 'app/test/edge-preview.test.js'], { cwd: T }); let o = ''; c.stdout.on('data', (d) => { o += d; }); c.stderr.on('data', (d) => { o += d; }); c.on('close', (code) => res({ code, o })); });
    clearInterval(timer);
    if (f) cp.execFileSync('git', ['checkout', '--', m.file], { cwd: T });
    const plain = r.o.replace(/\x1b\[[0-9;]*m/g, '');
    results.push({ id: m.id, applied: true, exit: r.code, pass: (plain.match(/^ℹ pass (\d+)/m) || [])[1], fail: (plain.match(/^ℹ fail (\d+)/m) || [])[1], assertion: (plain.match(/AssertionError[^\n]*\n?[^\n]*/) || [''])[0].slice(0, 200), minFreeGB: +(minFree / 2 ** 30).toFixed(1) });
    console.log(JSON.stringify(results[results.length - 1]));
  }
  console.log('git status:', JSON.stringify(cp.execFileSync('git', ['status', '--short'], { cwd: T, encoding: 'utf8' })));
})();
