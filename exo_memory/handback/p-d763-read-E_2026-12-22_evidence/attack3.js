'use strict';
// Third reading: work hidden behind names that ARE on GIT_OWN, and changes between the plan and the act. Made-up folders only. node attack3.js <janitor.js>
const fs = require('fs'), path = require('path'), { spawnSync, spawn } = require('child_process');
const tools = path.dirname(path.resolve(process.argv[2]));
const J = require(process.argv[2] ? path.resolve(process.argv[2]) : path.join(tools, 'janitor.js')), scratch = require(path.join(tools, 'scratch.js'));
const DAY = 864e5, NOW = Date.now();
const put = (p, t = 'x') => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); return p; };
const git = (cwd, ...a) => { const r = spawnSync('git', a, { cwd, encoding: 'utf8' }); if (r.status !== 0) throw new Error('git ' + a.join(' ') + ': ' + r.stderr); return r.stdout.trim(); };
const age = (p, d) => { const st = fs.lstatSync(p); if (st.isDirectory()) for (const n of fs.readdirSync(p)) age(path.join(p, n), d); const t = new Date(NOW - d * DAY); fs.utimesSync(p, t, t); };
const target = (d) => { put(path.join(d, 'CACHEDIR.TAG'), J.CARGO_TAG + '\n# This file is a cache directory tag created by cargo.\n'); put(path.join(d, 'debug/deps/a.rlib')); return d; };
function box() {
  const root = scratch.mkdtemp('janitor-attack-'), s = { root, wts: path.join(root, 'owned'), data: path.join(root, 'data'), proj: path.join(root, 'projects'), attic: path.join(root, 'attic') };
  for (const d of ['tmp/claude', 'owned', 'data', 'projects/p', 'attic', 'exo', 'scr', 'archive']) fs.mkdirSync(path.join(root, d), { recursive: true });
  s.opts = { tempDirs: [path.join(root, 'tmp')], claudeTemp: path.join(root, 'tmp/claude'), worktreesDir: s.wts, worktreesDirs: [s.wts], exo: path.join(root, 'exo'), dataDir: s.data, archiveRoot: path.join(root, 'archive'), storeDir: path.join(root, 'scr/.store'), scratchDir: path.join(root, 'scr'), mainCheckouts: [], prefixes: { js: [], rust: [] }, now: NOW, repo: root, worktreeRepos: [], paneDirs: [], claudeProjects: s.proj, claudeAttic: s.attic };
  s.repo = path.join(root, 'repo'); fs.mkdirSync(s.repo);
  git(s.repo, 'init', '-q', '-b', 'main'); git(s.repo, 'config', 'user.email', 't@t'); git(s.repo, 'config', 'user.name', 't');
  put(path.join(s.repo, 'a.txt'), 'a'); put(path.join(s.repo, '.gitignore'), 'target/\n*.log\n'); git(s.repo, 'add', '.'); git(s.repo, 'commit', '-q', '-m', 'a');
  s.wt = (name, ...how) => { const w = path.join(s.wts, name); git(s.repo, 'worktree', 'add', '-q', ...(how.length ? how : ['-b', 'b-' + name.replace(/\W/g, '-')]), w); return w; };
  s.old = (w, d = 5) => { const gd = git(w, 'rev-parse', '--absolute-git-dir'); age(w, d); for (const f of ['HEAD', 'index', 'logs/HEAD']) if (fs.existsSync(path.join(gd, f))) age(path.join(gd, f), d); };
  s.say = (dir, name, daysAgo, input, cwd = 'C:\\elsewhere') => { const f = put(path.join(dir, name), JSON.stringify({ type: 'assistant', cwd, timestamp: new Date(NOW - daysAgo * DAY).toISOString(), message: { content: [{ type: 'tool_use', name: 'x', input }] } }) + '\n'); age(f, daysAgo); };
  return s;
}
const rows = [];
/** set(s) -> { p: the folder at risk, between?: fn run between plan and act, lost?: () => what is gone }. want: 'kept' | 'gone' (a control). */
async function row(name, want, set) {
  const s = box(); let got, note = '';
  try {
    const x = await set(s), pl = J.plan(s.opts);
    const planned = [...pl.classes.d, ...pl.classes.e].length;
    if (x.between) x.between();
    const r = J.apply(pl, s.opts);
    got = x.at ? (fs.existsSync(x.at) ? 'kept' : 'gone') : (fs.existsSync(x.p) ? 'kept' : 'gone');
    const why = Object.entries({ ...pl.kept.d, ...pl.kept.e }).map(([k]) => k).concat(r.skipped.map((k) => 'act: ' + k.why), r.errors.map((e) => 'ERROR: ' + e.error)).join('; ');
    note = 'planned ' + planned + (why ? ' | ' + why : '') + (x.after ? ' | ' + x.after() : '');
    if (x.end) x.end();
  } catch (e) { got = 'THREW'; note = e.stack.split('\n').slice(0, 3).join(' '); }
  rows.push([got === want ? 'ok  ' : 'BAD ', name, 'want ' + want, 'got ' + got, note.replaceAll(s.root, '<box>')]); console.log(rows.at(-1).join(' | '));
  for (let i = 0; i < 5; i++) { try { scratch.rm(s.root); break; } catch (_) { await new Promise((z) => setTimeout(z, 300)); } }
}
const ledger = (s) => { const f = path.join(s.data, 'janitor.jsonl'); try { return fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => Object.keys(JSON.parse(l))[1]).join('>') || '(empty)'; } catch (e) { return e.code; } };
const commit = (w, n, t = 'work') => { put(path.join(w, n), t); git(w, 'add', '-f', '.'); git(w, 'commit', '-q', '-m', n); return git(w, 'rev-parse', 'HEAD'); };
const tryGit = (cwd, args, env = {}) => spawnSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, ...env } });
const gdir = (w) => git(w, 'rev-parse', '--absolute-git-dir');
const oldAll = (s, w) => { age(gdir(w), 5); s.old(w); };
const acl = (...a) => { const r = spawnSync('icacls', a, { encoding: 'utf8' }); if (r.status !== 0) throw new Error('icacls ' + r.stdout + r.stderr); };
const deny = (d) => { acl(d, '/deny', process.env.USERNAME + ':(RD)'); let ok = false; try { fs.readdirSync(d); } catch (_) { ok = true; } if (!ok) throw new Error('the deny did not bite'); return () => acl(d, '/remove:d', process.env.USERNAME); };
const clean = (w) => 'status: "' + git(w, 'status', '--porcelain') + '"';
const MINE = 'MY EDIT, NOWHERE ELSE';
const hides = (w) => { if (git(w, 'status', '--porcelain', '--untracked-files=all') !== '') throw new Error('git sees it, so this row attacks nothing'); };
(async () => {
  // --- index is on the list, and it carries flags that make git call an edited file clean
  await row('index: an edit behind assume-unchanged', 'kept', (s) => { const p = s.wt('a-d1'); git(p, 'update-index', '--assume-unchanged', 'a.txt'); put(path.join(p, 'a.txt'), MINE); hides(p); oldAll(s, p); return { p }; });
  await row('index: an edit behind skip-worktree', 'kept', (s) => { const p = s.wt('a-d1'); git(p, 'update-index', '--skip-worktree', 'a.txt'); put(path.join(p, 'a.txt'), MINE); hides(p); oldAll(s, p); return { p }; });
  await row('index: the flag is set between the plan and the act', 'kept', (s) => { const p = s.wt('a-d1'); oldAll(s, p); return { p, between: () => { git(p, 'update-index', '--assume-unchanged', 'a.txt'); put(path.join(p, 'a.txt'), MINE); hides(p); oldAll(s, p); } }; });
  // --- config.worktree is on the list, and a setting in it changes what git calls clean
  const conf = (k, v, edit) => (s) => { git(s.repo, 'config', 'extensions.worktreeConfig', 'true'); const p = s.wt('a-d1'); git(p, 'config', '--worktree', k, typeof v === 'function' ? v(s) : v); edit(p, s); const st = git(p, 'status', '--porcelain', '--untracked-files=all'); oldAll(s, p); return { p, after: () => 'git says "' + st + '"' }; };
  await row('config.worktree: status.showUntrackedFiles=no, a new file', 'kept', conf('status.showUntrackedFiles', 'no', (p) => put(path.join(p, 'new.txt'), MINE)));
  await row('config.worktree: core.ignoreStat, then a checkout and an edit', 'kept', conf('core.ignoreStat', 'true', (p) => { fs.rmSync(path.join(p, 'a.txt')); git(p, 'checkout', '--', 'a.txt'); put(path.join(p, 'a.txt'), MINE); }));
  await row('config.worktree: a file watcher that reports no change', 'kept', conf('core.fsmonitor', (s) => put(path.join(s.root, 'watch.sh'), '#!/bin/sh\nprintf "tok\\0"\n').replace(/\\/g, '/'), (p) => { git(p, 'status'); git(p, 'status'); put(path.join(p, 'a.txt'), MINE); }));
  await row('config.worktree: core.excludesFile hides a new file', 'kept', conf('core.excludesFile', (s) => put(path.join(s.root, 'ex'), 'new.txt\n').replace(/\\/g, '/'), (p) => put(path.join(p, 'new.txt'), MINE)));
  // --- info/sparse-checkout: a file outside the pattern, put back by hand and edited
  await row('sparse checkout: an edited file outside the pattern', 'kept', (s) => { put(path.join(s.repo, 'big/b.txt'), 'b'); git(s.repo, 'add', '.'); git(s.repo, 'commit', '-q', '-m', 'big'); const p = s.wt('a-d1'); git(p, 'sparse-checkout', 'set', '--no-cone', '/a.txt'); if (fs.existsSync(path.join(p, 'big/b.txt'))) throw new Error('not sparse'); put(path.join(p, 'big/b.txt'), MINE); const st = git(p, 'status', '--porcelain'); oldAll(s, p); return { p, after: () => 'git says "' + st + '"' }; });
  await row('control: a plain sparse checkout still goes', 'gone', (s) => { put(path.join(s.repo, 'big/b.txt'), 'b'); git(s.repo, 'add', '.'); git(s.repo, 'commit', '-q', '-m', 'big'); const p = s.wt('a-d1'); git(p, 'sparse-checkout', 'set', '--no-cone', '/a.txt'); oldAll(s, p); return { p }; });
  // --- the HEAD files
  await row('FETCH_HEAD: a second fetched commit nothing else names', 'kept', (s) => { const o = path.join(s.root, 'other'); git(s.root, 'clone', '-q', s.repo, o); git(o, 'config', 'user.email', 't@t'); git(o, 'config', 'user.name', 't'); git(o, 'checkout', '-q', '-b', 'x'); commit(o, 'x.txt'); const p = s.wt('a-d1'); git(p, 'fetch', '-q', o, 'main', 'x'); oldAll(s, p); return { p }; });
  await row('ORIG_HEAD: a commit only it names', 'kept', (s) => { const p = s.wt('a-d1', '--detach'); const c = commit(p, 'w.txt'); git(p, 'checkout', '-q', '--detach', 'main'); put(path.join(gdir(p), 'ORIG_HEAD'), c + '\n'); fs.writeFileSync(path.join(gdir(p), 'logs/HEAD'), ''); oldAll(s, p); return { p }; });
  // --- the state comes between the plan and the act
  await row('between: a rebase stops with an autostash, made to look old', 'kept', (s) => { const p = s.wt('a-d1'); commit(p, 'one.txt'); git(s.repo, 'merge', '-q', 'b-a-d1'); oldAll(s, p); return { p, between: () => { put(path.join(p, 'a.txt'), MINE); tryGit(p, ['rebase', '-i', '--autostash', 'HEAD~1'], { GIT_SEQUENCE_EDITOR: "sed -i '1i break'" }); if (!fs.existsSync(path.join(gdir(p), 'rebase-merge/autostash'))) throw new Error('no autostash'); oldAll(s, p); } }; });
  await row('between: an unknown name appears', 'kept', (s) => { const p = s.wt('a-d1'); oldAll(s, p); return { p, between: () => { put(path.join(gdir(p), 'SOMETHING_NEW'), MINE); oldAll(s, p); } }; });
  await row('control: a plain old worktree goes', 'gone', (s) => { const p = s.wt('a-d1'); oldAll(s, p); return { p }; });
  const bad = rows.filter((r) => r[0] === 'BAD '); console.log(rows.length + ' rows, ' + bad.length + ' not as wanted');
})();
