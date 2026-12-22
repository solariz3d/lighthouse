'use strict';
// Second reading: attacks on the NEW code of janitor.js, made-up folders only. node attack2.js <janitor.js to test>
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
(async () => {
  // --- what else a worktree's own git folder remembers
  await row('paused rebase, uncommitted edit in rebase-merge/autostash', 'kept', (s) => {
    const p = s.wt('a-d1'); commit(p, 'one.txt'); git(s.repo, 'merge', '-q', 'b-a-d1'); put(path.join(p, 'a.txt'), 'MY UNCOMMITTED EDIT');
    const r = tryGit(p, ['rebase', '-i', '--autostash', 'HEAD~1'], { GIT_SEQUENCE_EDITOR: "sed -i '1i break'" });
    const f = path.join(gdir(p), 'rebase-merge/autostash'); if (!fs.existsSync(f)) throw new Error('no autostash: ' + r.stdout + r.stderr);
    const id = fs.readFileSync(f, 'utf8').trim(), st = clean(p); oldAll(s, p);
    return { p, after: () => st + ' | edit unreachable after: ' + git(s.repo, 'fsck', '--unreachable').includes(id) + ' | ledger ' + ledger(s) }; });
  await row('merge --autostash --no-commit, tree clean, MERGE_AUTOSTASH', 'kept', (s) => {
    const p = s.wt('a-d1'); commit(s.repo, 'm.txt'); git(s.repo, 'branch', 'side'); git(p, 'merge', '-q', '--ff-only', 'main'); git(s.repo, 'checkout', '-q', 'side'); commit(s.repo, 'side.txt'); git(s.repo, 'checkout', '-q', 'main');
    put(path.join(p, 'a.txt'), 'MY UNCOMMITTED EDIT'); const r = tryGit(p, ['merge', '--autostash', '--no-commit', '-s', 'ours', 'side']);
    const f = path.join(gdir(p), 'MERGE_AUTOSTASH'); if (!fs.existsSync(f)) throw new Error('no MERGE_AUTOSTASH: ' + r.stdout + r.stderr);
    const id = fs.readFileSync(f, 'utf8').trim(), st = clean(p); oldAll(s, p);
    return { p, after: () => st + ' | edit unreachable after: ' + git(s.repo, 'fsck', '--unreachable').includes(id) }; });
  await row('stopped git am, the patch only in rebase-apply/', 'kept', (s) => {
    const p = s.wt('a-d1'); const m = put(path.join(s.root, 'x.patch'), 'From 0000000000000000000000000000000000000000 Mon Sep 17 00:00:00 2001\nFrom: t <t@t>\nDate: Mon, 1 Jan 2024 00:00:00 +0000\nSubject: [PATCH] x\n\n---\n a.txt | 2 +-\n\ndiff --git a/a.txt b/a.txt\n--- a/a.txt\n+++ b/a.txt\n@@ -1 +1 @@\n-nomatch\n+b\n');
    tryGit(p, ['am', m]); fs.rmSync(m); if (!fs.existsSync(path.join(gdir(p), 'rebase-apply/0001'))) throw new Error('no rebase-apply');
    const st = clean(p); oldAll(s, p); return { p, after: () => st }; });
  await row('a commit named only by refs/bisect', 'kept', (s) => { const p = s.wt('a-d1', '--detach'); const c = commit(p, 'w.txt'); git(p, 'checkout', '-q', '--detach', 'main'); git(p, 'update-ref', 'refs/bisect/bad', c); const g = gdir(p); fs.rmSync(path.join(g, 'logs/HEAD')); fs.rmSync(path.join(g, 'ORIG_HEAD'), { force: true }); oldAll(s, p); return { p }; });
  await row('a commit reset away on a branch, then the branch moved on', 'kept', (s) => { const p = s.wt('a-d1'); commit(p, 'w.txt'); git(p, 'reset', '-q', '--hard', 'main'); oldAll(s, p); return { p }; });
  await row('an initialised submodule with its own commit', 'kept', (s) => {
    const sub = path.join(s.root, 'subrepo'); git(s.root, 'clone', '-q', s.repo, sub); const p = s.wt('a-d1'); git(p, '-c', 'protocol.file.allow=always', 'submodule', 'add', '-q', sub.replace(/\\/g, '/'), 'sm'); git(p, 'commit', '-q', '-m', 'sm'); git(s.repo, 'merge', '-q', 'b-a-d1');
    const m = path.join(p, 'sm'), h = git(m, 'rev-parse', 'HEAD'); git(m, 'config', 'user.email', 't@t'); git(m, 'config', 'user.name', 't'); commit(m, 'deep.txt'); git(m, 'checkout', '-q', h); oldAll(s, p); return { p, after: () => clean(p) }; });
  // --- a history that cannot be read
  await row('logs/ cannot be read', 'kept', (s) => { const p = s.wt('a-d1'); oldAll(s, p); const un = deny(path.join(gdir(p), 'logs')); return { p, end: un }; });
  await row('after the plan: logs/ cannot be read', 'kept', (s) => { const p = s.wt('a-d1'); oldAll(s, p); let un; const g = gdir(p); return { p, between: () => { un = deny(path.join(g, 'logs')); }, end: () => un() }; });
  await row('a history line naming an object that is damaged', 'kept', (s) => { const p = s.wt('a-d1', '--detach'); const c = commit(p, 'w.txt'), c2 = commit(p, 'w2.txt'); git(p, 'checkout', '-q', '--detach', 'main'); const o = path.join(s.repo, '.git/objects', c.slice(0, 2), c.slice(2)); fs.chmodSync(o, 0o644); fs.rmSync(o); oldAll(s, p); return { p, after: () => 'child ' + c2.slice(0, 7) }; });
  // --- a build folder that cannot be read; the rest of the plan stands
  await row('target/ cannot be read, worktree', 'kept', (s) => { const p = s.wt('a-d1'); const t = target(path.join(p, 'target')); const q = s.wt('b-d2'); oldAll(s, p); oldAll(s, q); const un = deny(t); return { p, after: () => 'the other worktree is ' + (fs.existsSync(q) ? 'KEPT' : 'gone') , end: un }; });
  await row('target/debug cannot be read, worktree', 'kept', (s) => { const p = s.wt('a-d1'); const t = target(path.join(p, 'target')); const q = s.wt('b-d2'); oldAll(s, p); oldAll(s, q); const un = deny(path.join(t, 'debug')); return { p, after: () => 'the other worktree is ' + (fs.existsSync(q) ? 'KEPT' : 'gone'), end: un }; });
  await row('loose build cannot be read', 'kept', (s) => { const p = target(path.join(s.wts, 'a-d1-target')); const q = s.wt('b-d2'); age(p, 5); oldAll(s, q); const un = deny(p); return { p, after: () => 'the other worktree is ' + (fs.existsSync(q) ? 'KEPT' : 'gone'), end: un }; });
  // --- the ledger
  await row('ledger is a folder: worktree', 'kept', (s) => { const p = s.wt('a-d1'); oldAll(s, p); fs.mkdirSync(path.join(s.data, 'janitor.jsonl')); return { p }; });
  await row('ledger is a folder: loose build', 'kept', (s) => { const p = target(path.join(s.wts, 'a-d1-target')); age(p, 5); fs.mkdirSync(path.join(s.data, 'janitor.jsonl')); return { p }; });
  await row('ledger is read-only: worktree', 'kept', (s) => { const p = s.wt('a-d1'); oldAll(s, p); const f = put(path.join(s.data, 'janitor.jsonl'), ''); fs.chmodSync(f, 0o444); return { p, end: () => fs.chmodSync(f, 0o644) }; });
  await row('git refuses after the first line (worktree locked)', 'kept', (s) => { const p = s.wt('a-d1'); oldAll(s, p); return { p, between: () => git(s.repo, 'worktree', 'lock', p), after: () => 'ledger ' + ledger(s) }; });
  await row('loose build, a file held open by a program', 'kept', async (s) => { const p = target(path.join(s.wts, 'a-d1-target')); age(p, 5); const c = spawn(process.execPath, ['-e', 'setTimeout(()=>{},60000)'], { cwd: path.join(p, 'debug'), stdio: 'ignore' }); await new Promise((z) => setTimeout(z, 500)); return { p, at: path.join(p, 'debug/deps/a.rlib'), after: () => 'ledger ' + ledger(s), end: () => c.kill() }; });
  await row('CONTROL worktree goes, two lines', 'gone', (s) => { const p = s.wt('a-d1'); oldAll(s, p); return { p, after: () => 'ledger ' + ledger(s) }; });
  await row('CONTROL loose build goes, two lines', 'gone', (s) => { const p = target(path.join(s.wts, 'a-d1-target')); age(p, 5); return { p, after: () => 'ledger ' + ledger(s) }; });
  await row('CONTROL worktree with a plain cargo target goes', 'gone', (s) => { const p = s.wt('a-d1'); target(path.join(p, 'target')); oldAll(s, p); return { p }; });
  console.log(rows.length + ' rows, ' + rows.filter((r) => r[0] === 'BAD ').length + ' not as wanted');
})();
