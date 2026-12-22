'use strict';
// Ten entries of the live plan, asked with plain git and a file listing, not with the janitor's code. Read only. node ten.js live.json
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const g = (w, ...a) => { const r = spawnSync('git', ['--no-optional-locks', '-C', w, ...a], { encoding: 'utf8', maxBuffer: 1 << 27 }); return r.status === 0 ? r.stdout.trim() : 'ERR ' + r.stderr.trim(); };
const E = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).classes.e, pick = Array.from({ length: 10 }, (_, i) => E[Math.floor(i * E.length / 10)]);
for (const x of pick) {
  const w = x.path, st = g(w, 'status', '--porcelain', '--ignored', '-uall'), log = g(w, 'log', '-g', '--format=%H').split('\n').filter(Boolean);
  const lost = [...new Set(log)].filter((c) => !g(w, 'for-each-ref', '--count=1', '--contains', c, 'refs/heads', 'refs/remotes', 'refs/tags'));
  const tracked = new Set(g(w, 'ls-files', '-z').split('\0').filter(Boolean)), disk = []; (function go(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.name === '.git') continue; e.isDirectory() ? go(p) : disk.push(path.relative(w, p).replace(/\\/g, '/')); } })(w);
  console.log([w, 'HEAD ' + g(w, 'log', '-1', '--format=%h %cs %s').slice(0, 90), 'branch ' + g(w, 'rev-parse', '--abbrev-ref', 'HEAD'), 'repo ' + path.basename(path.dirname(g(w, 'rev-parse', '--path-format=absolute', '--git-common-dir'))), 'on remote: ' + (g(w, 'branch', '-r', '--contains', 'HEAD').split('\n')[0].trim() || 'NO'), 'changed or ignored: ' + (st || 'none').slice(0, 120), 'reflog ' + log.length + ', held by no ref: ' + lost.length, 'files on disk ' + disk.length + ', not tracked: ' + disk.filter((f) => !tracked.has(f)).length].join('\n   '));
}
