// probe.js (pane E, D679 second-vantage): the D632 world-check row's body, run N times, every child_process.spawnSync logged
// (args, cwd, status, signal, error, stderr, ms). On a failing iteration the whole call log is written out. Read only on the
// repo under test: the row's own temp repos are made under os.tmpdir() exactly as the test makes them.
// usage: node probe.js <lighthouse worktree> <N> <out.jsonl>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const [wt, N, out] = [process.argv[2], +process.argv[3], process.argv[4]];
const sv = require(path.join(wt, 'consonance/tools/second-vantage.js'));
const real = cp.spawnSync; let calls = [];
cp.spawnSync = function (cmd, args, opts) { const t = process.hrtime.bigint(); const r = real.apply(this, arguments);
  calls.push({ cmd, args, cwd: opts && opts.cwd, status: r.status, signal: r.signal, error: r.error && String(r.error), stderr: String(r.stderr || '').slice(0, 300), ms: Number(process.hrtime.bigint() - t) / 1e6 }); return r; };
function d632Repo(name, commits) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `d632-${name}-`));
  const git = (...a) => cp.spawnSync('git', a, { cwd: dir, encoding: 'utf8', windowsHide: true });
  git('init', '-q'); const shas = [];
  for (let i = 0; i < commits; i++) { fs.writeFileSync(path.join(dir, 'f.dat'), `${name} ${i}\n`); git('add', 'f.dat');
    git('-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', `c${i}`); shas.push(git('rev-parse', 'HEAD').stdout.trim()); }
  return { dir, shas };
}
const ROW = { ts: '2026-08-15T17:00:00.000Z', session: 'abc12345', pane: 'main', turn_ts: '2026-08-15T16:59:58.000Z', values: ['count'], sourced: false, tools: 2,
  sentences: ['x'], wrote: ['exo_memory/x.md'], read: ['run1/items/t1/data/events.log'], head: 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef' };
const agree = { failed: false, raw: 'VERDICT: AGREE\nCOMMANDS:\nx\nEVIDENCE: y' };
const disagree = { failed: false, raw: 'VERDICT: DISAGREE\nCOMMANDS:\ncat f.dat → world 1\nEVIDENCE: differs now' };
let fails = 0; const t0 = Date.now(); const cls = { digits: 0, letters: 0, mixed: 0 }, clsFail = { digits: 0, letters: 0, mixed: 0 };
for (let i = 0; i < N; i++) {
  calls = [];
  const other = d632Repo('world', 2);
  const row = { ...ROW, heads: { [other.dir.split(path.sep).join('/')]: other.shas[0] }, sentences: [`f.dat at \`${other.shas[1].slice(0, 7)}\` holds world 0`] };
  const seen = [];
  const f = sv.processRow(row, 'artifact', sv.REPO, (b, r) => { seen.push(real('git', ['rev-parse', 'HEAD'], { cwd: r, encoding: 'utf8', windowsHide: true }).stdout.trim()); return seen.length === 1 ? disagree : agree; }, [other.dir]);
  const k = /^[0-9]+$/.test(other.shas[1].slice(0, 7)) ? "digits" : /^[a-f]+$/.test(other.shas[1].slice(0, 7)) ? "letters" : "mixed"; cls[k]++;
  const ok = seen.length === 2 && seen[0] === other.shas[1] && seen[1] === other.shas[0] && f.status === 'WORLD-MOVED';
  if (!ok) { fails++; clsFail[k]++; fs.appendFileSync(out, JSON.stringify({ i, t: new Date().toISOString(), short: other.shas[1].slice(0, 7), shas: other.shas, seen, status: f.status, repo: f.repo, calls }) + '\n'); }
}
fs.appendFileSync(out, JSON.stringify({ summary: true, N, fails, cls, clsFail, seconds: (Date.now() - t0) / 1000, t: new Date().toISOString() }) + '\n');
console.log(`N ${N}, fails ${fails}, by class ${JSON.stringify(cls)} failed ${JSON.stringify(clsFail)}, ${(Date.now() - t0) / 1000} s`);
