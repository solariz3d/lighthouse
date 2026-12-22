'use strict';
// Read only. For every worktree and loose build in the owned folders: commits only its own reflog names, edits git status cannot see, files in a
// build folder that cargo did not write. node audit.js > out.json
const fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const J = require('../../../consonance/tools/janitor.js');
const OWNED = (process.env.CONSONANCE_WORKTREES_DIRS || '').split(';').filter(Boolean);
const git = (cwd, args, input) => new Promise((res) => { const c = execFile('git', ['-C', cwd, ...args], { maxBuffer: 1 << 28, windowsHide: true, timeout: 60000 }, (e, out) => res(e ? { err: String(e.message).split('\n').slice(0, 2).join(' ').slice(0, 200) } : { out })); if (input !== undefined) { c.stdin.on('error', () => {}); c.stdin.end(input); } });
const DEEP = /\.(md|txt|log|jsonl|png|jpg|csv|patch|diff|tap)$/i, SKIP = new Set(['.fingerprint', 'incremental', 'build', 'deps', 'node_modules']);
const OWN = /^(CACHEDIR\.TAG|\.rustc_info\.json|\.rustdoc_fingerprint\.json|\.future-incompat-report\.json|\.cargo-lock|debug|release|doc|tmp|package|flycheck\d*)$/;
function hand(t) { const out = []; const go = (d, top) => { let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; } for (const e of es) { const p = path.join(d, e.name); if (top && !OWN.test(e.name) && !fs.existsSync(path.join(p, '.fingerprint'))) out.push(p); else if (e.isDirectory()) { if (!SKIP.has(e.name)) go(p, false); } else if (DEEP.test(e.name)) out.push(p); } }; go(t, true); return out; }
async function wt(p) {
  const r = { path: p }, gd = await git(p, ['rev-parse', '--absolute-git-dir']); if (gd.err) return { ...r, err: gd.err };
  let log = ''; try { log = fs.readFileSync(path.join(gd.out.trim(), 'logs/HEAD'), 'utf8'); } catch (_) {}
  const shas = [...new Set(log.split('\n').flatMap((l) => l.split(' ').slice(0, 2)).filter((x) => /^[0-9a-f]{40}$/.test(x) && !/^0+$/.test(x)))];
  if (shas.length) { const u = await git(p, ['log', '--ignore-missing', '--format=%h %cI %s', ...shas, '--not', '--branches', '--tags', '--remotes']); r.reflogOnly = u.err ? 'ERR ' + u.err : u.out.trim().split('\n').filter(Boolean); }
  const v = await git(p, ['ls-files', '-v']); r.hidden = v.err ? 'ERR ' + v.err : v.out.split('\n').filter((l) => /^[a-zS] /.test(l) && fs.existsSync(path.join(p, l.slice(2)))).length;
  r.inTargets = J.findTargets(p, 4).flatMap(hand); return r;
}
(async () => {
  const all = OWNED.map((d) => J.findWork(d, (p) => /[\\/](benches|\.build)$/i.test(p))), wts = all.flatMap((x) => x.worktrees), builds = all.flatMap((x) => x.builds), out = [], q = [...wts];
  await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) out.push(await wt(q.pop().path)); }));
  console.log(JSON.stringify({ worktrees: out, builds: builds.map((b) => ({ path: b.path, inTargets: hand(b.path) })) }, null, 1));
})();
