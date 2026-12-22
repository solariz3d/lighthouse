'use strict';
// The benches work in their own checkout only, whatever the caller's environment or station holds. Every repository here is a throwaway one.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const scratch = require('../../tools/scratch.js');

const CLEAN = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|NODE_TEST_CONTEXT$)/i.test(k)));
const git = (dir, ...a) => {
  const r = spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@localhost', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8', env: CLEAN, windowsHide: true });
  assert.strictEqual(r.status, 0, 'git ' + a.join(' ') + ': ' + r.stderr);
  return r.stdout.trim();
};
/** A caller's checkout on branch main, whose one test passes on main~1 and fails on main, and a bench started from it in a process of its own. */
function caller(t) {
  const base = scratch.mkdtemp('bench-tree-'), repo = path.join(base, 'repo'), root = path.join(base, 'root'), drive = path.join(base, 'drive.cjs');
  t.after(() => scratch.rm(base));
  for (const d of [repo, root]) fs.mkdirSync(d);
  git(repo, 'init', '-q', '-b', 'main'); git(repo, 'config', 'core.autocrlf', 'false');
  const put = (f, text) => fs.writeFileSync(path.join(repo, f), text);
  put('a.js', 'module.exports = 1;\n');
  put('a.test.js', "require('node:test').test('one', () => require('assert').equal(require('./a.js'), 1));\n");
  put('env.test.js', "require('node:test').test('env', () => require('assert').deepEqual(Object.keys(process.env).filter((k) => /^GIT_(DIR|WORK_TREE|INDEX_FILE)$/i.test(k)), []));\n");
  git(repo, 'add', '.'); git(repo, 'commit', '-qm', 'one');
  put('a.js', 'module.exports = 2;\n'); git(repo, 'commit', '-qam', 'two');
  fs.writeFileSync(drive, `
    const B = require(${JSON.stringify(path.join(__dirname, '..', 'bench.js'))});
    const [cmd, root, repo, versions, node] = process.argv.slice(2);
    (async () => {
      if (cmd === 'reset') return console.log(B.reset('compare-versions', 'T', { root }));
      process.exitCode = await B.use(B.readCards().find((c) => c.name === 'compare-versions'), { repo, versions, node }, { seat: 'T', root });
    })().catch((e) => { console.log('refused: ' + e.message); process.exitCode = 2; });`);
  const start = (args, env) => { const r = spawnSync(process.execPath, [drive, ...args], { encoding: 'utf8', env: { ...CLEAN, ...env }, windowsHide: true, timeout: 60000 }); return r.stdout + r.stderr; };
  return {
    base, repo, root, drive, put, station: path.join(root, 'benches', 'compare-versions', 'T'),
    use: (env = {}, versions = 'main~1,main', node = 'a.test.js') => start(['use', root, repo, versions, node], env),
    reset: (env = {}) => start(['reset', root], env),
  };
}
const state = (dir) => ({ on: git(dir, 'rev-parse', '--abbrev-ref', 'HEAD'), head: git(dir, 'rev-parse', 'HEAD'), status: git(dir, 'status', '--porcelain'), a: fs.readFileSync(path.join(dir, 'a.js'), 'utf8') });
const RAN = /green +main~1 [\s\S]*red +main /;

// Git sets these for whatever a hook starts. Windows reads their names in any case.
for (const [what, vars] of [
  ['GIT_DIR', (r) => ({ GIT_DIR: path.join(r, '.git') })],
  ['GIT_DIR and GIT_WORK_TREE', (r) => ({ GIT_DIR: path.join(r, '.git'), GIT_WORK_TREE: r })],
  ['GIT_INDEX_FILE', (r) => ({ GIT_INDEX_FILE: path.join(r, '.git', 'index') })],
  ...(process.platform === 'win32' ? [['git_dir and git_work_tree in small letters', (r) => ({ git_dir: path.join(r, '.git'), git_work_tree: r })]] : []),
]) for (const first of [true, false]) test('use with ' + what + ' set leaves the caller\'s uncommitted work alone, ' + (first ? 'on a first use' : 'with the station there'), (t) => {
  const c = caller(t);
  if (!first) assert.match(c.use(), RAN);
  c.put('a.js', 'module.exports = 1; // unsaved work\n'); c.put('new.txt', 'unsaved\n');
  const before = state(c.repo), said = c.use(vars(c.repo));
  assert.deepStrictEqual(state(c.repo), before, said);
  assert.match(said, RAN);
});
test('a commit whose hook runs a bench goes through, on its branch, with what was staged', (t) => {
  const c = caller(t), wt = path.join(c.base, 'wt'), q = (p) => '"' + p.replace(/\\/g, '/') + '"', said = path.join(c.base, 'said.txt');
  git(c.repo, 'worktree', 'add', '-q', '-b', 'mine', wt, 'main');
  fs.writeFileSync(path.join(c.repo, '.git', 'hooks', 'pre-commit'), '#!/bin/sh\n' + [process.execPath, c.drive].map(q).join(' ') + ' use ' + [c.root, wt].map(q).join(' ') + ' main~1,main a.test.js > ' + q(said) + '\nexit 0\n', { mode: 0o755 });
  fs.writeFileSync(path.join(wt, 'c.txt'), 'staged\n'); git(wt, 'add', 'c.txt');
  git(wt, 'commit', '-qm', 'three');
  assert.match(fs.readFileSync(said, 'utf8'), RAN);
  assert.strictEqual(git(wt, 'rev-parse', '--abbrev-ref', 'HEAD'), 'mine');
  assert.strictEqual(git(wt, 'show', '--format=%s', '--name-only', 'mine'), 'three\n\nc.txt');
  assert.strictEqual(git(wt, 'status', '--porcelain'), '');
});
test('the tests a bench runs do not see git\'s variables either', (t) => {
  const c = caller(t);
  assert.match(c.use({ GIT_DIR: path.join(c.repo, '.git'), GIT_WORK_TREE: c.repo }, 'main', 'env.test.js'), /green +main /);
});
test('reset with GIT_DIR set to another project still takes its own checkout off the list, and that project keeps its own', (t) => {
  const c = caller(t), other = caller(t);
  c.use(); other.use();
  const before = git(other.repo, 'worktree', 'list');
  const said = c.reset({ GIT_DIR: path.join(other.repo, '.git'), GIT_WORK_TREE: other.repo, GIT_COMMON_DIR: path.join(other.repo, '.git') });
  assert.strictEqual(git(c.repo, 'worktree', 'list').split('\n').length, 1, said);
  assert.strictEqual(git(other.repo, 'worktree', 'list'), before);
});
test('a tree folder that is a link to somebody\'s checkout is refused, and reset takes only the link', (t) => {
  const c = caller(t), theirs = path.join(c.base, 'theirs');
  c.use();
  const tree = path.join(c.station, fs.readdirSync(c.station).find((n) => n.startsWith('tree-')));
  git(c.repo, 'worktree', 'add', '-q', '-b', 'theirs', theirs, 'main');
  fs.renameSync(tree, path.join(c.base, 'moved')); fs.symlinkSync(theirs, tree, 'junction');
  const before = state(theirs), said = c.use({}, 'main~1');
  assert.deepStrictEqual(state(theirs), before, said);
  assert.match(said, /refused: .*is a link/);
  assert.match(c.reset(), /^cleared/);
  assert.deepStrictEqual(state(theirs), before);
  assert.match(c.use(), RAN);
});
