'use strict';
// Attacks on janitor.js on made-up folders. Every root is a sandbox's. node attack.js [janitor.js to test]
const fs = require('fs'), path = require('path'), { spawnSync, spawn } = require('child_process');
const tools = path.resolve(__dirname, '../../../consonance/tools');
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
(async () => {
  await row('CONTROL clean landed idle worktree', 'gone', (s) => { const p = s.wt('a-d1'); s.old(p); return { p }; });
  await row('CONTROL idle loose build', 'gone', (s) => { const p = target(path.join(s.wts, 'a-d1-target')); age(p, 5); return { p }; });
  await row('detached commit, then moved back to main', 'kept', (s) => { const p = s.wt('a-d1', '--detach'); put(path.join(p, 'w.txt'), 'work'); git(p, 'add', '.'); git(p, 'commit', '-q', '-m', 'work'); const c = git(p, 'rev-parse', 'HEAD'); git(p, 'checkout', '-q', '--detach', 'main'); s.old(p); return { p, after: () => 'commit named by git fsck as unreachable: ' + git(s.repo, 'fsck', '--unreachable').includes(c) }; });
  await row('detached commit still at HEAD', 'kept', (s) => { const p = s.wt('a-d1', '--detach'); put(path.join(p, 'w.txt'), 'work'); git(p, 'add', '.'); git(p, 'commit', '-q', '-m', 'work'); s.old(p); return { p }; });
  await row('hand-made note at the top of target/, worktree goes', 'kept', (s) => { const p = s.wt('a-d1'); target(path.join(p, 'target')); const at = put(path.join(p, 'target/findings.md'), 'only copy'); s.old(p); return { p, at }; });
  await row('hand-made note at the top of target/, worktree stays', 'kept', (s) => { const p = s.wt('a-d1'); target(path.join(p, 'target')); put(path.join(p, 'loose.txt')); const at = put(path.join(p, 'target/findings.md'), 'only copy'); s.old(p); return { p, at }; });
  await row('hand-made note at the top of a LOOSE build', 'kept', (s) => { const p = target(path.join(s.wts, 'a-d1-target')); const at = put(path.join(p, 'findings.md')); age(p, 5); return { p, at }; });
  await row('worktree with a commit inside debug/ of a loose build', 'kept', (s) => { const p = target(path.join(s.wts, 'a-d1-target')), w = path.join(p, 'debug/wt'); git(s.repo, 'worktree', 'add', '-q', '--detach', w); put(path.join(w, 'w.txt')); git(w, 'add', '.'); git(w, 'commit', '-q', '-m', 'work'); age(p, 5); return { p, at: w }; });
  await row('an edit behind assume-unchanged', 'kept', (s) => { const p = s.wt('a-d1'); git(p, 'update-index', '--assume-unchanged', 'a.txt'); put(path.join(p, 'a.txt'), 'my edit'); s.old(p); return { p }; });
  await row('an edit behind skip-worktree', 'kept', (s) => { const p = s.wt('a-d1'); git(p, 'update-index', '--skip-worktree', 'a.txt'); put(path.join(p, 'a.txt'), 'my edit'); s.old(p); return { p }; });
  await row('an ignored log', 'kept', (s) => { const p = s.wt('a-d1'); put(path.join(p, 'run.log')); s.old(p); return { p }; });
  await row('an ignored nested repository', 'kept', (s) => { const p = s.wt('a-d1'); fs.appendFileSync(path.join(s.repo, '.git/info/exclude'), 'inner/\n'); const i = path.join(p, 'inner'); fs.mkdirSync(i); git(i, 'init', '-q'); s.old(p); return { p }; });
  await row('a stand-alone clone in a lap folder', 'kept', (s) => { const p = path.join(s.wts, 'a-d1/clone'); git(s.root, 'clone', '-q', s.repo, p); s.old(p); return { p }; });
  for (const n of ['benches/mut/e', 'Benches/mut/e', '.build/e/wt']) await row('worktree in ' + n, 'kept', (s) => { const p = s.wt(n); s.old(p); return { p }; });
  await row('build in benches/x/target', 'kept', (s) => { const p = target(path.join(s.wts, 'benches/x/target')); age(p, 5); return { p }; });
  // a quiet builder
  await row('quiet 2.5 days, named in a command', 'kept', (s) => { const p = s.wt('a-d1/wt'); s.old(p); s.say(s.proj, 'p/t.jsonl', 2.5, { command: 'cd ' + p + ' && ls' }); return { p }; });
  await row('quiet 2.5 days, only its cwd says so', 'kept', (s) => { const p = s.wt('a-d1/wt'); s.old(p); s.say(s.proj, 'p/t.jsonl', 2.5, { command: 'ls' }, p); return { p }; });
  await row('CONTROL quiet 3.5 days', 'gone', (s) => { const p = s.wt('a-d1/wt'); s.old(p); s.say(s.proj, 'p/t.jsonl', 3.5, { command: 'cd ' + p }); return { p }; });
  await row('loose build of a live lap, named only by its sibling worktree', 'kept', (s) => { const p = target(path.join(s.wts, 'a-d1-target')); age(p, 2); s.say(s.proj, 'p/t.jsonl', 0.1, { command: 'cd ' + path.join(s.wts, 'a-d1') + ' && CARGO_TARGET_DIR=$PWD-target cargo test' }); return { p }; });
  await row('transcript that cannot be read (a folder in its place)', 'kept', (s) => { const p = s.wt('a-d1'); s.old(p); s.opts.claudeProjects = path.join(s.root, 'nowhere'); return { p }; });
  // state changes between plan and act
  const later = (name, f) => row('after the plan: ' + name, 'kept', (s) => { const p = s.wt('a-d1'); s.old(p); return { p, between: () => f(p, s) }; });
  await later('an untracked file, dated old', (p) => { put(path.join(p, 'n.txt')); age(p, 5); });
  await later('an ignored file, dated old', (p) => { put(path.join(p, 'n.log')); age(p, 5); });
  await later('a commit, dated old', (p, s) => { put(path.join(p, 'n.txt')); git(p, 'add', '.'); git(p, 'commit', '-q', '-m', 'n'); s.old(p); });
  await later('a hold', (p) => put(path.join(p, 'LAP.json'), '{bad'));
  await later('a seat steps in', (p, s) => s.say(s.proj, 'p/n.jsonl', -0.0001, { command: 'cd ' + p }));
  await later('a junction, dated old', (p, s) => { const out = put(path.join(s.root, 'outside/f.txt')); fs.symlinkSync(path.dirname(out), path.join(p, 'j'), 'junction'); });
  await row('after the plan: a loose build gets a note, dated old', 'kept', (s) => { const p = target(path.join(s.wts, 'a-d1-target')); age(p, 5); return { p, between: () => { put(path.join(p, 'note.md')); age(p, 5); } }; });
  // a program standing in it
  await row('a program stands in the worktree', 'kept', async (s) => { const p = s.wt('a-d1'); fs.mkdirSync(path.join(p, 'sub'), { recursive: true }); put(path.join(p, 'sub/t.txt')); git(p, 'add', '.'); git(p, 'commit', '-q', '-m', 't'); git(s.repo, 'merge', '-q', 'b-a-d1'); s.old(p); const c = spawn(process.execPath, ['-e', 'setTimeout(()=>{},60000)'], { cwd: path.join(p, 'sub'), stdio: 'ignore' }); await new Promise((z) => setTimeout(z, 500)); return { p, at: path.join(p, 'a.txt'), after: () => 'left: ' + fs.readdirSync(p).join(',') + ' | git still lists it: ' + /owned\/a-d1$/m.test(git(s.repo, 'worktree', 'list', '--porcelain')) + ' | ledger line: ' + (fs.existsSync(path.join(s.data, 'janitor.jsonl')) && fs.readFileSync(path.join(s.data, 'janitor.jsonl'), 'utf8').includes('removed_worktree')), end: () => c.kill() }; });
  console.log(rows.length + ' rows, ' + rows.filter((r) => r[0] === 'BAD ').length + ' not as wanted');
})();
