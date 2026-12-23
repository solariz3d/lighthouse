'use strict';
// worktree-sweep.test.js — node --test consonance/tools/worktree-sweep.test.js. D319 part 1: the one-time removal of landed worktrees. On a real
// throwaway repository (never the room's): a dry run changes nothing; --apply removes a clean worktree whose HEAD is in main and one whose patch
// is in main under another id, keeps their branches, and keeps the main checkout, a dirty worktree (its files listed), an unlanded one (its
// commits listed with subjects), one a heavy-run lock names, one a running process names, and one holding a JUNCTION — whose target keeps its
// file (the 2026-09-28 loss). Process lists are injected (the boundary); git and the file system are real.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const W = require('./worktree-sweep.js');
const scratch = require('./scratch.js');

const git = (cwd, ...args) => { const r = spawnSync('git', args, { cwd, encoding: 'utf8' }); if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`); return r.stdout.trim(); };
const put = (p, text = 'x') => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); return p; };
const commit = (cwd, file, msg) => { put(path.join(cwd, file), msg); git(cwd, 'add', file); git(cwd, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', msg); return git(cwd, 'rev-parse', 'HEAD'); };

/** A repo with main and seven worktrees, one per case. The junction's target lives OUTSIDE the worktree, beside it, with a file in it. */
function fixture() {
  const root = scratch.mkdtemp('wtsweep-test-');
  const repo = path.join(root, 'repo'), wts = path.join(root, 'wts'), data = path.join(root, 'data'), shared = path.join(root, 'shared-reads');
  fs.mkdirSync(repo); fs.mkdirSync(wts); fs.mkdirSync(data); put(path.join(shared, 'keep.txt'), 'the shared reads');
  git(repo, 'init', '-q', '-b', 'main');
  put(path.join(repo, '.gitignore'), 'reads/\n'); git(repo, 'add', '.gitignore');
  commit(repo, 'a.txt', 'base');
  const wt = (name, ...extra) => { const p = path.join(wts, name); git(repo, 'worktree', 'add', '-q', '-b', name, p, ...extra); return p; };
  const landed = wt('landed');                              // HEAD in main
  const picked = wt('picked');                              // its patch is in main under another id
  const pickedSha = commit(picked, 'p.txt', 'picked change');
  git(repo, '-c', 'user.name=t', '-c', 'user.email=t@t', 'cherry-pick', pickedSha);
  const dirty = wt('dirty'); put(path.join(dirty, 'wip.txt'), 'not committed');
  const unlanded = wt('unlanded'); commit(unlanded, 'u.txt', 'work that is not in main');
  const locked = wt('locked');
  const busy = wt('busy');
  const detached = path.join(wts, 'detached'); git(repo, 'worktree', 'add', '-q', '--detach', detached);   // a commit no branch holds
  commit(detached, 'd.txt', 'work only on a detached HEAD');
  const gitlocked = wt('gitlocked'); git(repo, 'worktree', 'lock', gitlocked);   // landed and clean, but `git worktree lock` is on it
  const linked = wt('linked');                              // clean: the junction sits under the ignored reads/
  fs.mkdirSync(path.join(linked, 'reads'));
  fs.symlinkSync(shared, path.join(linked, 'reads', 'shared'), 'junction');
  fs.writeFileSync(path.join(data, 'heavy-run.lock'), JSON.stringify({ pid: 1, tree: locked.toLowerCase() }));
  // a live server naming the worktree on its command line; its executable is this run's own, so no machine path is written here
  const procs = [{ pid: 424242, text: `${process.execPath.toLowerCase()} server.js --root ${busy.toLowerCase()}` }];
  return { root, repo, data, shared, landed, picked, dirty, unlanded, detached, locked, busy, gitlocked, linked, procs };
}
function cleanup(f) {
  try { fs.unlinkSync(path.join(f.linked, 'reads', 'shared')); } catch (_) {}   // the junction alone, never through it
  scratch.rm(f.root);
}
const run = (f, apply) => W.sweep({ repo: f.repo, data: f.data, apply, listProcesses: () => f.procs });
const cls = (o, p) => (o.rows.find((r) => path.resolve(r.path).toLowerCase() === path.resolve(p).toLowerCase()) || {}).class;

test('a dry run classifies every worktree and changes nothing', () => {
  const f = fixture();
  try {
    const o = run(f, false);
    assert.deepEqual([cls(o, f.repo), cls(o, f.landed), cls(o, f.picked), cls(o, f.dirty), cls(o, f.unlanded), cls(o, f.locked), cls(o, f.busy), cls(o, f.gitlocked), cls(o, f.linked)],
      ['MAIN', 'REMOVE', 'REMOVE', 'DIRTY', 'UNLANDED', 'LOCK', 'PROCESS', 'GIT-LOCKED', 'LINK']);
    assert.deepEqual([o.removed.length, fs.existsSync(f.landed), fs.existsSync(f.picked)], [0, true, true]);
    assert.match(W.report(o), /dry run/);
  } finally { cleanup(f); }
});

test('--apply removes the landed and the cherry-landed worktrees and keeps their branches', () => {
  const f = fixture();
  try {
    const o = run(f, true);
    assert.deepEqual(o.removed.map((r) => path.basename(r.path)).sort(), ['landed', 'picked']);
    assert.deepEqual([fs.existsSync(f.landed), fs.existsSync(f.picked)], [false, false]);
    assert.match(git(f.repo, 'branch', '--list', 'landed', 'picked'), /landed[\s\S]*picked/);
    assert.ok(o.prune && o.prune.ok);
  } finally { cleanup(f); }
});

test('--apply keeps the main checkout, the dirty, the unlanded, the locked and the busy worktrees', () => {
  const f = fixture();
  try {
    run(f, true);
    assert.deepEqual([f.repo, f.dirty, f.unlanded, f.locked, f.busy, f.gitlocked].map((p) => fs.existsSync(p)), [true, true, true, true, true, true]);
    assert.ok(fs.existsSync(path.join(f.dirty, 'wip.txt')));
  } finally { cleanup(f); }
});

test('a worktree holding a junction is kept, the link is named, and the junction target keeps its file', () => {
  const f = fixture();
  try {
    const o = run(f, true);
    const row = o.rows.find((r) => r.path.toLowerCase() === f.linked.toLowerCase());
    assert.equal(row.class, 'LINK');
    assert.ok(row.links.some((l) => l.toLowerCase().endsWith(path.join('reads', 'shared').toLowerCase())), JSON.stringify(row.links));
    assert.deepEqual([fs.existsSync(f.linked), fs.readFileSync(path.join(f.shared, 'keep.txt'), 'utf8')], [true, 'the shared reads']);
  } finally { cleanup(f); }
});

test('the dirty worktree lists its files and the unlanded one its commits with subjects', () => {
  const f = fixture();
  try {
    const o = run(f, false);
    const row = (p) => o.rows.find((r) => r.path.toLowerCase() === p.toLowerCase());
    assert.ok(row(f.dirty).dirty.some((l) => l.includes('wip.txt')), JSON.stringify(row(f.dirty).dirty));
    assert.deepEqual(row(f.unlanded).unlanded.map((c) => c.subject), ['work that is not in main']);
    const rep = W.report(o);
    assert.match(rep, /dirty: .*wip\.txt/);
    assert.match(rep, /unlanded: [0-9a-f]+ work that is not in main/);
  } finally { cleanup(f); }
});

test('the act never forces: removing a dirty worktree directly is refused by git and its files stay', () => {
  const f = fixture();
  try {
    const rm = W.removeOne(f.repo, f.dirty);
    assert.deepEqual([rm.ok, fs.existsSync(path.join(f.dirty, 'wip.txt'))], [false, true]);
    assert.ok(rm.err, "git's refusal is carried");
  } finally { cleanup(f); }
});

test('a heavy-run lock that records no tree stops --apply from removing anything', () => {
  const f = fixture();
  try {
    fs.writeFileSync(path.join(f.data, 'heavy-run.2.lock'), JSON.stringify({ pid: 1 }));
    const o = run(f, true);
    assert.deepEqual([o.removed.length, !!o.refusedAll, fs.existsSync(f.landed)], [0, true, true]);
  } finally { cleanup(f); }
});

test('a worktree that changed between the classification and the act is not removed (classified again first)', () => {
  const f = fixture();
  try {
    let calls = 0;
    const o = W.sweep({ repo: f.repo, data: f.data, apply: true, listProcesses: () => (++calls === 1 ? f.procs : [...f.procs, { pid: 7, text: f.landed.toLowerCase() }]) });
    assert.ok(fs.existsSync(f.landed));
    assert.ok(o.refused.some((r) => r.path.toLowerCase() === f.landed.toLowerCase() && /PROCESS/.test(r.why)), JSON.stringify(o.refused));
  } finally { cleanup(f); }
});

// ---- D319 part 1b: --only <list>, the keeper's go on named worktrees (plan_worktree_cleanup_2026-10-13.md:42-50) ----
const runOnly = (f, only, apply) => W.sweep({ repo: f.repo, data: f.data, apply, only, listProcesses: () => f.procs });

test('--only removes a listed unlanded worktree whose HEAD a branch holds, and the branch keeps its commits', () => {
  const f = fixture();
  try {
    const head = git(f.unlanded, 'rev-parse', 'HEAD');
    const o = runOnly(f, [f.unlanded], true);
    assert.deepEqual([o.removed.length, fs.existsSync(f.unlanded), git(f.repo, 'rev-parse', 'unlanded')], [1, false, head]);
    // the report says where the commits are, never that they are in main
    assert.match(o.rows[0].reasons.join('; '), /kept by branch unlanded[\s\S]*stay on the branch/);
    assert.doesNotMatch(o.rows[0].reasons.join('; '), /every patch is in main/);
  } finally { cleanup(f); }
});

test('--only keeps a listed worktree whose unlanded commit only a detached HEAD holds', () => {
  const f = fixture();
  try {
    const o = runOnly(f, [f.detached], true);
    const row = o.rows.find((r) => r.path.toLowerCase() === f.detached.toLowerCase());
    assert.deepEqual([row.class, o.removed.length, fs.existsSync(f.detached)], ['UNLANDED', 0, true]);
    assert.match(row.reasons.join('; '), /no branch/);
  } finally { cleanup(f); }
});

test('--only never touches a worktree it does not list, landed or not', () => {
  const f = fixture();
  try {
    const o = runOnly(f, [f.unlanded], true);
    assert.deepEqual([fs.existsSync(f.landed), fs.existsSync(f.picked), o.rows.length], [true, true, 1]);
  } finally { cleanup(f); }
});

test('--only keeps the guards: a listed dirty, linked, locked, busy or git-locked worktree stays', () => {
  const f = fixture();
  try {
    const o = runOnly(f, [f.dirty, f.linked, f.locked, f.busy, f.gitlocked], true);
    assert.deepEqual([o.removed.length, ...[f.dirty, f.linked, f.locked, f.busy, f.gitlocked].map((p) => fs.existsSync(p))], [0, true, true, true, true, true]);
    assert.equal(fs.readFileSync(path.join(f.shared, 'keep.txt'), 'utf8'), 'the shared reads');
  } finally { cleanup(f); }
});

test('--only names a listed path that is not a worktree, and removes nothing for it', () => {
  const f = fixture();
  try {
    const o = runOnly(f, [path.join(f.root, 'no-such-worktree')], true);
    assert.deepEqual([o.removed.length, o.notFound.length], [0, 1]);
  } finally { cleanup(f); }
});

// ── what a removal cannot give back ──
test('a held worktree, one holding a held folder, and one holding an ignored file git would delete with it all stay', () => {
  const f = fixture();
  try {
    scratch.hold(f.landed, 'kept for a reader');
    fs.mkdirSync(path.join(f.picked, 'reads'), { recursive: true }); put(path.join(f.picked, 'reads', 'result.log'), 'only copy');
    const o = run(f, true), row = (p) => o.rows.find((r) => path.resolve(r.path).toLowerCase() === path.resolve(p).toLowerCase());
    assert.deepEqual([cls(o, f.landed), cls(o, f.picked)], ['HELD', 'IGNORED']); assert.deepEqual([fs.existsSync(f.landed), fs.existsSync(f.picked), o.removed.length], [true, true, 0]);
    assert.match(row(f.landed).reasons.join(' '), /kept for a reader/); assert.match(W.report(o), /ignored: reads\//);
  } finally { cleanup(f); }
});
test('--apply removes nothing when the folder of the heavy-run locks is not known or cannot be read', () => {
  for (const data of [null, 'gone']) {
    const f = fixture();
    try {
      const o = W.sweep({ repo: f.repo, data: data && path.join(f.root, data), apply: true, listProcesses: () => f.procs });
      assert.equal(o.removed.length, 0); assert.match(o.refusedAll || '', /locks/); assert.ok(fs.existsSync(f.landed));
    } finally { cleanup(f); }
  }
});
test('a folder that cannot be listed keeps the worktree: a junction may be in it', () => {
  const f = fixture(), real = fs.readdirSync, shut = path.join(f.landed, 'shut'); fs.mkdirSync(shut);
  try {
    fs.readdirSync = (d, ...a) => { if (path.resolve(String(d)) === shut) throw Object.assign(new Error('no'), { code: 'EPERM' }); return real(d, ...a); };
    const o = run(f, false); assert.equal(cls(o, f.landed), 'HELD'); assert.match(W.report(o), /could not be read/);
  } finally { fs.readdirSync = real; cleanup(f); }
});
test('a lock that cannot be read any more, or that comes and names no tree, stops the removals after the first look', () => {
  for (const change of [(d) => fs.rmSync(d, { recursive: true }), (d) => fs.writeFileSync(path.join(d, 'heavy-run.lock'), '{}')]) {
    const f = fixture(), data = path.join(f.root, 'late'); fs.mkdirSync(data);
    try {
      const o = W.sweep({ repo: f.repo, data, apply: true, listProcesses: () => { change(data); return f.procs; } });
      assert.equal(o.removed.length, 0); assert.match(o.refusedAll || '', /locks no longer/); assert.ok(fs.existsSync(f.landed));
    } finally { cleanup(f); }
  }
});

// ── work that nothing but the worktree itself names ──
/** A commit made with no branch on it and then left: only the worktree's own history still names it. */
const leftBehind = (wt) => { git(wt, 'checkout', '-q', '--detach'); const id = commit(wt, 'try.txt', 'an experiment'); git(wt, 'checkout', '-q', '--detach', 'main'); return id; };
test('--apply keeps a worktree whose own history names a commit no branch holds, and says so', () => {
  const f = fixture();
  try {
    leftBehind(f.landed);
    const o = run(f, true);
    assert.deepEqual([cls(o, f.landed), fs.existsSync(f.landed)], ['OWN-HISTORY', true]);
    assert.match(W.report(o), /OWN-HISTORY .*landed.* 1 commit\(s\) only its own history names/);
    assert.deepEqual(o.removed.map((r) => path.basename(r.path)), ['picked'], 'control: the other landed one still goes');
  } finally { cleanup(f); }
});
test('--apply keeps a worktree with a stopped piece of work in its git folder, and names it', () => {
  const f = fixture();
  try {
    put(path.join(git(f.landed, 'rev-parse', '--absolute-git-dir'), 'rebase-merge', 'message'), 'the only copy');
    const o = run(f, true);
    assert.deepEqual([cls(o, f.landed), fs.existsSync(f.landed)], ['ODD', true]); assert.match(W.report(o), /rebase-merge/);
  } finally { cleanup(f); }
});
test('--apply keeps a worktree with an edit git was told not to look at', () => {
  const f = fixture();
  try {
    git(f.landed, 'update-index', '--assume-unchanged', 'a.txt'); put(path.join(f.landed, 'a.txt'), 'his edit');
    const o = run(f, true);
    assert.deepEqual([cls(o, f.landed), fs.readFileSync(path.join(f.landed, 'a.txt'), 'utf8')], ['DIRTY', 'his edit']);
  } finally { cleanup(f); }
});
test('--apply does not clear the record of a worktree whose folder is gone: its history may name a commit nothing else does', () => {
  const f = fixture();
  try {
    const id = leftBehind(f.landed), own = git(f.landed, 'rev-parse', '--absolute-git-dir');
    fs.rmSync(f.landed, { recursive: true });
    const o = run(f, true);
    assert.equal(cls(o, f.landed), 'MISSING');
    assert.ok(fs.existsSync(own) && fs.readFileSync(path.join(own, 'logs', 'HEAD'), 'utf8').includes(id), 'its history is still there');
    assert.match(W.report(o), /git worktree prune: not run/);
  } finally { cleanup(f); }
});
