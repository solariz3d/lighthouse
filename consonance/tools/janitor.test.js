'use strict';
// janitor.test.js — node --test consonance/tools/janitor.test.js. D287 part 2: each class removes (or moves) its OLD entries and keeps its young
// ones; a cited task output is kept; a locked or unmerged worktree's target is kept, and a main checkout's; a link inside keeps a folder; a dry run
// changes nothing. Every row runs on a sandbox of fake roots (never the real %TEMP%, worktrees or archive); the worktree rows use a real git repo.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const J = require('./janitor.js');
const scratch = require('./scratch.js');

const DAY = 864e5, NOW = Date.parse('2026-10-10T12:00:00Z');
const TAG = J.CARGO_TAG + '\n# This file is a cache directory tag created by cargo.\n';
/** Set p and everything under it to `days` old (children first, so a folder's own mtime is not refreshed after). */
function age(p, days) {
  const t = new Date(NOW - days * DAY);
  const st = fs.lstatSync(p);
  if (st.isDirectory()) for (const n of fs.readdirSync(p)) age(path.join(p, n), days);
  fs.utimesSync(p, t, t);
}
const put = (p, text = 'x'.repeat(100)) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); return p; };
const target = (dir) => { put(path.join(dir, 'CACHEDIR.TAG'), TAG); put(path.join(dir, 'debug', 'deps', 'a.rlib'), 'y'.repeat(1000)); return dir; };
const git = (cwd, ...args) => { const r = spawnSync('git', args, { cwd, encoding: 'utf8' }); if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`); return r.stdout.trim(); };

/** A sandbox: the roots the janitor takes, all fake. */
function sandbox() {
  const root = scratch.mkdtemp('janitor-test-');
  const s = { root, tmp: path.join(root, 'tmp'), claude: path.join(root, 'tmp', 'claude'), wts: path.join(root, 'worktrees'), exo: path.join(root, 'exo'), arch: path.join(root, 'archive'), data: path.join(root, 'data'), scr: path.join(root, 'scr') };
  for (const d of [s.tmp, s.claude, s.wts, s.exo, s.data, s.scr]) fs.mkdirSync(d, { recursive: true });
  // L363 (f)(g): the store and the scratch root are the sandbox's too, so no row ever reads or removes the machine's store
  s.store = path.join(s.scr, '.store'); s.laps = path.join(s.arch, 'laps');
  s.opts = (extra = {}) => ({ tempDirs: [s.tmp], claudeTemp: s.claude, worktreesDir: s.wts, exo: s.exo, dataDir: s.data, archiveRoot: s.arch, storeDir: s.store, scratchDir: s.scr, mainCheckouts: [], prefixes: { js: ['jt-'], rust: ['rshead_'] }, now: NOW, repo: root, worktreesDirs: null, worktreeRepos: [], paneDirs: [], paneText: () => '', ...extra });   // worktreesDirs null: only the sandbox's own folder, never the machine's configured list
  return s;
}
/** A repo with main and one worktree whose HEAD is `merged` into main or not; returns the worktree path. */
function repoWithWorktree(s, name, merged) {
  const repo = path.join(s.root, 'repo-' + name);
  fs.mkdirSync(repo, { recursive: true });
  git(repo, 'init', '-q', '-b', 'main'); git(repo, 'config', 'user.email', 't@t'); git(repo, 'config', 'user.name', 't');
  put(path.join(repo, 'a.txt')); git(repo, 'add', 'a.txt'); git(repo, 'commit', '-q', '-m', 'a');
  const wt = path.join(s.wts, name);
  git(repo, 'worktree', 'add', '-q', '-b', 'b-' + name, wt);
  if (!merged) { put(path.join(wt, 'b.txt')); git(wt, 'add', 'b.txt'); git(wt, 'commit', '-q', '-m', 'b'); }
  return { repo, wt };
}
/** Make every git timestamp of a worktree old, so only the target's own age can make it young. */
function ageGit(wt, days) { const gd = git(wt, 'rev-parse', '--absolute-git-dir'); for (const f of ['HEAD', 'index', path.join('logs', 'HEAD')]) { try { age(path.join(gd, f), days); } catch (_) {} } }
const paths = (xs) => xs.map((x) => x.path).sort();

test('(a) an old room temp folder is deleted, a young one kept, a stranger\'s and a not-quite-shaped name left alone', () => {
  const s = sandbox();
  try {
    const old = path.join(s.tmp, 'jt-AbC123'), young = path.join(s.tmp, 'jt-XyZ789'), rs = path.join(s.tmp, 'rshead_1234_99');
    const stranger = path.join(s.tmp, 'other-AbC123'), misshaped = path.join(s.tmp, 'jt-toolongname');
    for (const d of [old, young, rs, stranger, misshaped]) put(path.join(d, 'f.txt'));
    age(old, 3); age(rs, 3); age(stranger, 30); age(misshaped, 30); age(young, 1);
    const p = J.plan(s.opts());
    assert.deepEqual(paths(p.classes.a), [old, rs].sort());
    assert.deepEqual(p.kept.a.young, [young]);
    const r = J.apply(p, s.opts());
    assert.equal(r.done.a.n, 2);
    for (const d of [old, rs]) assert.equal(fs.existsSync(d), false, d);
    for (const d of [young, stranger, misshaped]) assert.equal(fs.existsSync(d), true, d);
  } finally { scratch.rm(s.root); }
});

test('(a) the profile of a browser that ended is deleted after three hours; one a browser has open, a fresh one and any other browser folder are kept', () => {
  const s = sandbox();
  try {
    const at = (n) => path.join(s.tmp, n), HOUR = 1 / 24;
    const ended = at('puppeteer_dev_chrome_profile-AbC123'), open = at('puppeteer_dev_chrome_profile-OpEn12'), fresh = at('puppeteer_dev_chrome_profile-FrEsh1'), reopened = at('puppeteer_dev_chrome_profile-ReOpn1'), his = at('chrome_BITS_1234_AbC123');
    for (const d of [ended, open, fresh, reopened, his]) put(path.join(d, 'Default', 'Cookies'));
    put(path.join(open, 'lockfile'), '');
    age(ended, 4 * HOUR); age(open, 30); age(fresh, 2 * HOUR); age(reopened, 4 * HOUR); age(his, 30);
    const p = J.plan(s.opts());
    assert.deepEqual(paths(p.classes.a), [ended, reopened].sort());
    assert.deepEqual(p.kept.a['a browser has it open'], [open]);
    put(path.join(reopened, 'lockfile'), ''); age(reopened, 4 * HOUR);   // opened between the plan and the act
    J.apply(p, s.opts());
    assert.equal(fs.existsSync(ended), false);
    for (const d of [open, fresh, reopened, his]) assert.equal(fs.existsSync(path.join(d, 'Default', 'Cookies')), true, d);
  } finally { scratch.rm(s.root); }
});

test('(a) a page test\'s browser folder is a profile too; a folder of that name with no browser\'s files in it is left alone', () => {
  const s = sandbox();
  try {
    const at = (n) => path.join(s.tmp, n), profile = at('t180wl-AbC123'), open = at('t180ar-OpEn12'), other = at('t180tb-AbC123'), long = at('t180wl-AbC123more');
    for (const d of [profile, open, long]) { put(path.join(d, 'Local State'), '{}'); put(path.join(d, 'Default', 'Cookies')); }
    put(path.join(open, 'lockfile'), ''); put(path.join(other, 'track.json'));
    for (const d of [profile, open, other, long]) age(d, 30);
    J.apply(J.plan(s.opts()), s.opts());
    assert.deepEqual(fs.readdirSync(s.tmp).filter((n) => n.startsWith('t180')).sort(), [open, other, long].map((d) => path.basename(d)).sort());
  } finally { scratch.rm(s.root); }
});

test('(a) a folder whose top is old but which holds a fresh file is kept (age is the NEWEST thing inside)', () => {
  const s = sandbox();
  try {
    const d = path.join(s.tmp, 'jt-QQQ111');
    put(path.join(d, 'deep', 'old.txt')); age(d, 5);
    put(path.join(d, 'deep', 'new.txt')); age(path.join(d, 'deep', 'new.txt'), 0.1);
    fs.utimesSync(d, new Date(NOW - 5 * DAY), new Date(NOW - 5 * DAY));
    const p = J.plan(s.opts());
    assert.deepEqual(p.classes.a, []); assert.deepEqual(p.kept.a.young, [d]);
  } finally { scratch.rm(s.root); }
});

test('(a) a folder with a link inside is kept and named, and the link\'s target survives', () => {
  const s = sandbox();
  try {
    const outside = put(path.join(s.root, 'precious', 'keep.txt'));
    const d = path.join(s.tmp, 'jt-LNK222');
    put(path.join(d, 'f.txt'));
    fs.symlinkSync(path.dirname(outside), path.join(d, 'link'), 'junction');
    age(d, 5);
    const p = J.plan(s.opts());
    assert.deepEqual(p.classes.a, []); assert.deepEqual(p.kept.a['a link inside'], [d]);
    J.apply(p, s.opts());
    assert.equal(fs.existsSync(outside), true);
  } finally { scratch.rm(s.root); }
});

test('(b) an old task output is MOVED to the archive, a young one and a cited one stay where they are', () => {
  const s = sandbox();
  try {
    const tasks = path.join(s.claude, 'C--Consonance-instances-a', 'sess1', 'tasks');
    const old = put(path.join(tasks, 'bold00001.output'), 'old log'), young = put(path.join(tasks, 'byoung001.output'));
    const citedF = put(path.join(tasks, 'bcited001.output'));
    age(old, 9); age(citedF, 9); age(young, 2);
    put(path.join(s.exo, 'handback', 'p-x.md'), 'the run is at C:\\Temp\\claude\\C--proj\\sess1\\tasks\\bcited001.output, read it');
    const p = J.plan(s.opts());
    assert.deepEqual(paths(p.classes.b), [old]);
    assert.deepEqual(p.kept.b['cited in exo_memory'], [citedF]);
    assert.deepEqual(p.kept.b.young, [young]);
    const dest = p.classes.b[0].to;
    assert.ok(dest.startsWith(path.join(s.arch, '2026-10-10')), dest);
    J.apply(p, s.opts());
    assert.equal(fs.existsSync(old), false);
    assert.equal(fs.readFileSync(dest, 'utf8'), 'old log', 'moved whole');
    assert.equal(fs.existsSync(citedF) && fs.existsSync(young), true);
  } finally { scratch.rm(s.root); }
});

test('(b) with no archive drive nothing is moved or deleted', () => {
  const s = sandbox();
  try {
    const f = put(path.join(s.claude, 'C--Consonance-instances-b', 's', 'tasks', 'bnoarch01.output')); age(f, 9);
    const p = J.plan(s.opts({ archiveRoot: 'Q:\\nowhere-at-all\\consonance-archive' }));
    if (fs.existsSync('Q:\\')) return;   // a machine that has a Q: drive cannot run this row
    assert.deepEqual(p.classes.b, []); assert.deepEqual(p.kept.b['no archive drive'], [f]);
  } finally { scratch.rm(s.root); }
});

test('(c) an idle cargo target in a scratchpad is deleted; a young one, and a target-named folder without cargo\'s tag, are kept', () => {
  const s = sandbox();
  try {
    const pad = path.join(s.claude, 'C--Consonance-instances-a', 'sess1', 'scratchpad');
    const idle = target(path.join(pad, 'usb', 'target')), fresh = target(path.join(pad, 'd1', 'target-2'));
    const notCargo = put(path.join(pad, 'target-notes', 'notes.md'));
    age(idle, 3); age(fresh, 0.5); age(path.dirname(notCargo), 30);
    const p = J.plan(s.opts());
    assert.deepEqual(paths(p.classes.c), [idle]);
    assert.deepEqual(p.kept.c.young, [fresh]);
    J.apply(p, s.opts());
    assert.equal(fs.existsSync(idle), false);
    assert.equal(fs.existsSync(fresh) && fs.existsSync(notCargo), true);
    assert.equal(fs.existsSync(path.join(pad, 'usb')), true, 'only the target goes, never the scratchpad around it');
  } finally { scratch.rm(s.root); }
});

test('(d) a merged, idle worktree\'s target is deleted; an unmerged one\'s, a young one\'s and a locked one\'s are kept', () => {
  const s = sandbox();
  try {
    const merged = repoWithWorktree(s, 'merged', true), unmerged = repoWithWorktree(s, 'unmerged', false);
    const young = repoWithWorktree(s, 'young', true), locked = repoWithWorktree(s, 'locked', true);
    const t = {};
    for (const [k, w] of Object.entries({ merged, unmerged, young, locked })) { t[k] = target(path.join(w.wt, 'consonance', 'src-tauri', 'target')); ageGit(w.wt, 3); age(t[k], k === 'young' ? 0.2 : 3); }
    fs.writeFileSync(path.join(s.data, 'heavy-run.2.lock'), JSON.stringify({ pid: process.pid, tree: locked.wt.toLowerCase(), token: 't' }));
    const p = J.plan(s.opts());
    assert.deepEqual(paths(p.classes.d), [t.merged]);
    assert.deepEqual(p.kept.d['HEAD is not in main'], [t.unmerged]);
    assert.deepEqual(p.kept.d.young, [t.young]);
    assert.deepEqual(p.kept.d['a heavy-run lock is held in it'], [t.locked]);
    J.apply(p, s.opts());
    assert.equal(fs.existsSync(t.merged), false);
    for (const k of ['unmerged', 'young', 'locked']) assert.equal(fs.existsSync(t[k]), true, k);
    assert.equal(fs.existsSync(path.join(merged.wt, 'a.txt')), true, 'the worktree itself is untouched');
  } finally { scratch.rm(s.root); }
});

test('(d) a lock that records no tree keeps every worktree target; a main checkout\'s target is never a candidate', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'any', true), t = target(path.join(w.wt, 'target')); ageGit(w.wt, 3); age(t, 3);
    fs.writeFileSync(path.join(s.data, 'heavy-run.lock'), JSON.stringify({ pid: 1, token: 'old-style' }));
    assert.deepEqual(J.plan(s.opts()).kept.d['a heavy-run lock records no tree'], [t]);
    fs.writeFileSync(path.join(s.data, 'heavy-run.lock'), '{ half-written');   // an unreadable lock: whose tree it holds is unknown, so it keeps everything too
    assert.deepEqual(J.plan(s.opts()).kept.d['a heavy-run lock records no tree'], [t]);
    fs.unlinkSync(path.join(s.data, 'heavy-run.lock'));
    assert.deepEqual(J.plan(s.opts({ mainCheckouts: [w.wt] })).kept.d['a main checkout'], [t]);
    assert.deepEqual(paths(J.plan(s.opts()).classes.d), [t], 'control: with neither, it is a candidate');
  } finally { scratch.rm(s.root); }
});

test('a dry run changes nothing: every candidate of every class is still there, byte for byte', () => {
  const s = sandbox();
  try {
    const a = path.join(s.tmp, 'jt-DRY001'); put(path.join(a, 'f.txt')); age(a, 9);
    const b = put(path.join(s.claude, 'C--Consonance-instances-b', 's', 'tasks', 'bdry00001.output')); age(b, 9);
    const c = target(path.join(s.claude, 'C--Consonance-instances-b', 's', 'scratchpad', 'target')); age(c, 9);
    const before = JSON.stringify(J.survey(s.root));
    const out = spawnSync(process.execPath, ['-e', `const J=require(${JSON.stringify(path.join(__dirname, 'janitor.js'))});const p=J.plan(${JSON.stringify(s.opts())});J.report(p,()=>{});process.stdout.write(String(p.classes.a.length+p.classes.b.length+p.classes.c.length))`], { encoding: 'utf8' });
    assert.equal(out.stdout.trim(), '3', out.stderr);
    assert.equal(JSON.stringify(J.survey(s.root)), before);
    assert.equal(fs.existsSync(path.join(s.data, 'janitor.jsonl')), false, 'a dry run writes no ledger line');
  } finally { scratch.rm(s.root); }
});

test('the last line of defence: a drive root, D:, the keeper\'s folders and anything outside its class root are refused at the act', () => {
  assert.throws(() => J.assertSafe('C:\\', 'C:\\'), /drive root/);
  assert.throws(() => J.assertSafe('D:\\consonance-scratch\\x', 'D:\\consonance-scratch'), /USB stick/);
  assert.throws(() => J.assertSafe('C:\\Users\\someone\\Downloads\\jt-AbC123', 'C:\\Users\\someone'), /keeper's own/);
  assert.throws(() => J.assertSafe('C:\\Users\\someone\\Documents\\x', 'C:\\Users\\someone'), /keeper's own/);
  for (const his of ['Pictures', 'Videos', 'Music', 'Saved Games', 'OneDrive', 'AppData\\Roaming', 'Steam\\steamapps\\common\\assettocorsa']) assert.throws(() => J.assertSafe(`C:\\Users\\someone\\${his}\\x`, 'C:\\Users\\someone'), /keeper's own/, his);
  assert.throws(() => J.assertSafe('C:\\elsewhere\\jt-AbC123', 'C:\\temp'), /not under its class root/);
  assert.doesNotThrow(() => J.assertSafe('C:\\temp\\jt-AbC123', 'C:\\temp'));
});

test('the prefixes are read from this repository\'s own source: mkdtemp literals and the Rust format! heads', () => {
  const p = J.sourcePrefixes();
  assert.ok(p.js.includes('gen-consumer-'), 'gen-consumer.js makes gen-consumer-XXXXXX');
  assert.ok(p.rust.includes('seal-gate-'), 'mcp.rs makes seal-gate-{name}-…');
  assert.ok(p.rust.includes('consonance-offsets-'), 'main.rs makes consonance-offsets-{}');
  assert.ok(p.js.every((x) => x.length >= 2) && p.rust.every((x) => /[-_]$/.test(x)), 'no empty or boundary-less prefix');
  assert.equal(J.roomTempName('claude', { js: ['cl'], rust: ['cla'] }), false, 'the Claude Code temp root is never a class (a) folder');
});

test('(d) a worktree used in git within 24 h keeps its target even when the target itself is old', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'busy', true), t = target(path.join(w.wt, 'target'));
    age(t, 3);   // the target is old; the worktree's git index and HEAD were written just now (NOW is not the clock git used: set them to NOW - 1 h)
    const gd = git(w.wt, 'rev-parse', '--absolute-git-dir'), recent = new Date(NOW - 3600e3);
    for (const f of ['HEAD', 'index']) fs.utimesSync(path.join(gd, f), recent, recent);
    const p = J.plan(s.opts());
    assert.deepEqual(p.classes.d, []); assert.deepEqual(p.kept.d.young, [t]);
  } finally { scratch.rm(s.root); }
});

test('the act re-checks: a folder that turned young between the plan and --apply is skipped, not deleted', () => {
  const s = sandbox();
  try {
    const d = path.join(s.tmp, 'jt-RACE01'); put(path.join(d, 'f.txt')); age(d, 5);
    const p = J.plan(s.opts());
    assert.deepEqual(paths(p.classes.a), [d]);
    put(path.join(d, 'written-since.txt'));   // mtime is the real now, which is after NOW: young to the act
    const r = J.apply(p, s.opts({ now: Date.now() }));
    assert.equal(r.done.a.n, 0); assert.deepEqual(r.skipped.map((x) => x.why), ['changed since the plan']);
    assert.equal(fs.existsSync(d), true);
  } finally { scratch.rm(s.root); }
});

test('the act refuses a forged entry outside its class root: recorded as an error, and the folder is still there', () => {
  const s = sandbox();
  try {
    const outside = path.join(s.root, 'precious-AbC123'); put(path.join(outside, 'f.txt')); age(outside, 30);
    const forged = { classes: { a: [{ path: outside, root: s.tmp, bytes: 1, newest: 0, act: 'delete' }], b: [], c: [], d: [] } };
    const r = J.apply(forged, s.opts());
    assert.equal(r.done.a.n, 0);
    assert.match(r.errors[0].error, /not under its class root/);
    assert.equal(fs.existsSync(outside), true);
  } finally { scratch.rm(s.root); }
});

test('D287-e2 config: a root is the env override, else the ~/.consonance.json key, else nothing (a blank value is nothing)', () => {
  const was = process.env.JANITOR_TEST_ROOT;
  try {
    process.env.JANITOR_TEST_ROOT = '/from/env';
    assert.equal(J.setting('JANITOR_TEST_ROOT', 'k', { k: '/from/config' }), '/from/env');
    delete process.env.JANITOR_TEST_ROOT;
    assert.equal(J.setting('JANITOR_TEST_ROOT', 'k', { k: '/from/config' }), '/from/config');
    assert.equal(J.setting('JANITOR_TEST_ROOT', 'k', { k: '  ' }), null);
    assert.equal(J.setting('JANITOR_TEST_ROOT', 'k', {}), null);
  } finally { if (was === undefined) delete process.env.JANITOR_TEST_ROOT; else process.env.JANITOR_TEST_ROOT = was; }
});

test('D287-e2 config: with no archive configured (b) moves nothing; with no worktrees folder (d) is not run; each is SAID, naming its key', () => {
  const s = sandbox();
  try {
    const log = put(path.join(s.claude, 'C--Consonance-instances-a', 's1', 'tasks', 'bnocfg001.output')); age(log, 30);
    const w = repoWithWorktree(s, 'cfg', true), t = target(path.join(w.wt, 'target')); ageGit(w.wt, 3); age(t, 3);
    const p = J.plan(s.opts({ archiveRoot: null, worktreesDir: null }));
    assert.deepEqual([p.classes.b, p.classes.d], [[], []]);
    assert.deepEqual(p.kept.b['no archive configured'], [log]);
    assert.ok(p.notes.some((n) => /archive_dir/.test(n)) && p.notes.some((n) => /worktrees_dir/.test(n)), JSON.stringify(p.notes));
    const lines = []; J.report(p, (l) => lines.push(l));
    assert.ok(lines.some((l) => /^  NOTE: \(b\) moves nothing/.test(l)) && lines.some((l) => /^  NOTE: \(d\) is not run/.test(l)), 'the report does not say it');
    assert.deepEqual(paths(J.plan(s.opts()).classes.d), [t], 'control: configured, the same target is a candidate');
  } finally { scratch.rm(s.root); }
});

test('(b)(c) only the room\'s Claude projects: another project\'s old log and idle target are not a class at all', () => {
  const s = sandbox();
  try {
    const log = put(path.join(s.claude, 'C--Users-nname-Desktop-other', 's1', 'tasks', 'bother001.output')); age(log, 30);
    const t = target(path.join(s.claude, 'C--Users-nname-Desktop-other', 's1', 'scratchpad', 'target')); age(t, 30);
    const p = J.plan(s.opts());
    assert.deepEqual([p.classes.b, p.classes.c], [[], []]);
    assert.deepEqual([p.kept.b, p.kept.c], [{}, {}], 'not even counted as kept: it is not looked at');
  } finally { scratch.rm(s.root); }
});

// ---- (e) D319: a landed worktree is REMOVED (plain `git worktree remove`), and a worktree outside worktrees_dir is reported ----
/** Every file of a worktree and its git timestamps `days` old, so only what a row changes afterwards is young. */
function ageWt(wt, days) { age(wt, days); ageGit(wt, days); }
const ledger = (s) => { try { return fs.readFileSync(path.join(s.data, 'janitor.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch (_) { return []; } };

test('(e) a clean worktree whose every patch is in main, idle over 24 h, is removed with git, logged, and its branch kept', () => {
  const s = sandbox();
  try {
    const anc = repoWithWorktree(s, 'ancestor', true);
    const cp = repoWithWorktree(s, 'picked', false);   // its one commit lands on main under a NEW id, the way the chair lands: not an ancestor, but git cherry says every patch is in
    put(path.join(cp.repo, 'other.txt')); git(cp.repo, 'add', 'other.txt'); git(cp.repo, 'commit', '-q', '-m', 'main moved on');   // else the pick, same second and parent, is the SAME commit
    git(cp.repo, 'cherry-pick', git(cp.wt, 'rev-parse', 'HEAD'));
    git(cp.repo, 'update-ref', 'refs/remotes/origin/b-picked', git(cp.wt, 'rev-parse', 'HEAD'));   // D762: pushed; a commit only on this machine keeps its worktree
    assert.notEqual(spawnSync('git', ['-C', cp.wt, 'merge-base', '--is-ancestor', 'HEAD', 'main']).status, 0, 'the row needs a HEAD that is NOT an ancestor of main');
    for (const w of [anc, cp]) ageWt(w.wt, 3);
    const p = J.plan(s.opts());
    assert.deepEqual(paths(p.classes.e), [anc.wt, cp.wt].sort());
    const r = J.apply(p, s.opts());
    assert.equal(r.done.e.n, 2, JSON.stringify(r.errors));
    for (const w of [anc, cp]) {
      assert.equal(fs.existsSync(w.wt), false, w.wt);
      assert.ok(!J.listWorktrees(w.repo).some((x) => path.resolve(x.path).toLowerCase() === path.resolve(w.wt).toLowerCase()), 'git no longer lists it');
      assert.ok(git(w.repo, 'branch', '--list', 'b-' + path.basename(w.wt)), 'the branch is kept, so `git worktree add` undoes it');
    }
    const lines = ledger(s).filter((l) => l.removed_worktree);
    assert.deepEqual(lines.map((l) => l.removed_worktree).sort(), [anc.wt, cp.wt].sort());
    assert.ok(lines.every((l) => /^[0-9a-f]{40}$/.test(l.head)), 'each removal logs the HEAD it can be restored from');
  } finally { scratch.rm(s.root); }
});

test('(e) kept, each with its reason and still on disk: dirty, untracked, unlanded, locked, link-holding, young, and a live pane\'s', () => {
  const s = sandbox();
  try {
    const w = {};
    for (const k of ['dirty', 'untracked', 'unlanded', 'locked', 'linked', 'young', 'pane']) w[k] = repoWithWorktree(s, k, k === 'unlanded' ? false : true);
    fs.writeFileSync(path.join(w.dirty.wt, 'a.txt'), 'changed');
    put(path.join(w.untracked.wt, 'new.txt'));
    const outside = put(path.join(s.root, 'shared-reads', 'keep.txt'));
    fs.symlinkSync(path.dirname(outside), path.join(w.linked.wt, 'reads'), 'junction'); put(path.join(w.linked.repo, '.git', 'info', 'exclude'), 'reads\n');   // ignored, so the link is the only reason
    for (const k of Object.keys(w)) ageWt(w[k].wt, 3);
    put(path.join(w.young.wt, 'fresh.txt'), 'x'); git(w.young.wt, 'add', 'fresh.txt'); git(w.young.wt, 'commit', '-q', '-m', 'fresh');
    git(w.young.repo, 'merge', '-q', '--ff-only', 'b-young');   // landed, clean, but worked in an hour ago
    for (const f of [path.join(w.young.wt, 'fresh.txt'), w.young.wt]) fs.utimesSync(f, new Date(NOW - 3600e3), new Date(NOW - 3600e3));   // the folder too: the real clock is after NOW, and a future mtime would make it young whatever the rule
    ageGit(w.young.wt, 0.04);
    fs.writeFileSync(path.join(s.data, 'heavy-run.3.lock'), JSON.stringify({ pid: process.pid, tree: w.locked.wt.toLowerCase(), token: 't' }));
    const paneText = JSON.stringify({ cwd: 'elsewhere', message: `cd ${w.pane.wt} && git status` });   // a transcript line: JSON doubles the backslashes
    const p = J.plan(s.opts({ paneText: () => paneText }));
    assert.deepEqual(p.classes.e, []);
    const why = Object.fromEntries(Object.entries(p.kept.e).flatMap(([r, xs]) => xs.map((x) => [x, r])));
    assert.match(why[w.dirty.wt], /not clean/);
    assert.match(why[w.untracked.wt], /not clean/);
    assert.match(why[w.unlanded.wt], /not in main/);
    assert.match(why[w.locked.wt], /heavy-run lock/);
    assert.match(why[w.linked.wt], /link/);
    assert.match(why[w.young.wt], /young/);
    assert.match(why[w.pane.wt], /live pane/);
    J.apply(p, s.opts());
    for (const k of Object.keys(w)) assert.equal(fs.existsSync(w[k].wt), true, k);
    assert.equal(fs.existsSync(outside), true, 'the junction\'s target survives');
  } finally { scratch.rm(s.root); }
});

test('(e) a live pane\'s own working directory is never a candidate', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'seat', true); ageWt(w.wt, 3);
    const p = J.plan(s.opts({ paneDirs: [w.wt] }));
    assert.deepEqual(p.classes.e, []); assert.deepEqual(p.kept.e['a live pane is working in it'], [w.wt]);
    assert.deepEqual(paths(J.plan(s.opts()).classes.e), [w.wt], 'control: with no pane there, it is a candidate');
  } finally { scratch.rm(s.root); }
});

test('(e) the act re-checks: a worktree that turned dirty after the plan is kept, never forced', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'race', true); ageWt(w.wt, 3);
    const p = J.plan(s.opts());
    assert.deepEqual(paths(p.classes.e), [w.wt]);
    fs.writeFileSync(path.join(w.wt, 'a.txt'), 'edited since the plan');
    const r = J.apply(p, s.opts());
    assert.equal(r.done.e.n, 0);
    assert.equal(fs.readFileSync(path.join(w.wt, 'a.txt'), 'utf8'), 'edited since the plan');
    // clean but no longer landed: git itself would remove this one, so it is the re-check that keeps it
    const v = repoWithWorktree(s, 'race2', true); ageWt(v.wt, 3);
    const p2 = J.plan(s.opts());
    assert.ok(paths(p2.classes.e).includes(v.wt));
    put(path.join(v.wt, 'late.txt')); git(v.wt, 'add', 'late.txt'); git(v.wt, 'commit', '-q', '-m', 'late work');
    const r2 = J.apply({ classes: { a: [], b: [], c: [], d: [], e: p2.classes.e.filter((x) => x.path === v.wt) } }, s.opts());
    assert.equal(r2.done.e.n, 0); assert.deepEqual(r2.skipped.map((x) => x.why), ['changed since the plan']);
    assert.equal(fs.existsSync(path.join(v.wt, 'late.txt')), true);
  } finally { scratch.rm(s.root); }
});

test('(e) a worktree outside worktrees_dir is reported as a stray and never removed', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'home', true);
    const stray = path.join(s.root, 'g-drive', 'c-stray-wt');
    git(w.repo, 'worktree', 'add', '-q', '-b', 'stray', stray); ageWt(stray, 3);
    const p = J.plan(s.opts({ worktreeRepos: [w.repo] }));
    assert.deepEqual(p.strays.map((x) => x.path), [stray]);
    assert.ok(!paths(p.classes.e).includes(stray));
    const lines = []; J.report(p, (l) => lines.push(l));
    assert.ok(lines.some((l) => l.includes(stray)), 'the report names the stray');
    J.apply(p, s.opts({ worktreeRepos: [w.repo] }));
    assert.equal(fs.existsSync(stray), true);
  } finally { scratch.rm(s.root); }
});

test('(e) a main checkout under the folder, and any worktree while a lock records no tree, are kept', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'mainish', true); ageWt(w.wt, 3);
    assert.deepEqual(J.plan(s.opts({ mainCheckouts: [w.wt] })).kept.e['a main checkout'], [w.wt]);
    fs.writeFileSync(path.join(s.data, 'heavy-run.lock'), JSON.stringify({ pid: 1, token: 'old-style' }));
    assert.deepEqual(J.plan(s.opts()).kept.e['a heavy-run lock records no tree'], [w.wt]);
    fs.unlinkSync(path.join(s.data, 'heavy-run.lock'));
    assert.deepEqual(paths(J.plan(s.opts()).classes.e), [w.wt], 'control: with neither, it is a candidate');
  } finally { scratch.rm(s.root); }
});

test('(e) git\'s own refusal is the last line: facts that say clean cannot remove a worktree with an untracked file (no --force)', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'liar', true); ageWt(w.wt, 3);
    const p = J.plan(s.opts());
    assert.deepEqual(paths(p.classes.e), [w.wt]);
    put(path.join(w.wt, 'work-in-progress.txt')); age(path.join(w.wt, 'work-in-progress.txt'), 3); ageWt(w.wt, 3);
    const liar = (wt) => ({ ...J.removalFacts(wt), clean: true });   // a facts reader that is wrong about cleanliness
    const r = J.apply(p, s.opts({ removalFacts: liar }));
    assert.equal(r.done.e.n, 0);
    assert.match(r.errors[0].error, /git worktree remove refused/);
    assert.equal(fs.existsSync(path.join(w.wt, 'work-in-progress.txt')), true);
  } finally { scratch.rm(s.root); }
});

// ---- (e) D319 amendment: the owned folders are a LIST (worktrees_dirs in ~/.consonance.json, default [worktrees_dir]); never a drive root ----
test('(e) a landed clean worktree in the SECOND listed folder is removed; one in an unlisted folder is only reported', () => {
  const s = sandbox();
  try {
    const second = path.join(s.root, 'g-worktrees'), unlisted = path.join(s.root, 'g-loose');
    const a = repoWithWorktree(s, 'second', true), wt2 = path.join(second, 'c-old-wt'), loose = path.join(unlisted, 'b-loose-wt');
    git(a.repo, 'worktree', 'add', '-q', '-b', 'old', wt2); git(a.repo, 'worktree', 'add', '-q', '-b', 'loose', loose);
    for (const w of [a.wt, wt2, loose]) ageWt(w, 3);
    const o = s.opts({ worktreesDirs: [s.wts, second], worktreeRepos: [a.repo] });
    const p = J.plan(o);
    assert.deepEqual(paths(p.classes.e), [a.wt, wt2].sort());
    assert.deepEqual(p.strays.map((x) => x.path), [loose]);
    const r = J.apply(p, o);
    assert.equal(r.done.e.n, 2, JSON.stringify(r.errors));
    assert.equal(fs.existsSync(wt2), false);
    assert.equal(fs.existsSync(loose), true, 'an unlisted folder is reported, never removed');
    assert.ok(ledger(s).some((l) => l.removed_worktree === wt2));
  } finally { scratch.rm(s.root); }
});

test('(e) a drive root in the list is refused and said: nothing under it is read, the rest of the list still runs', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'beside', true); ageWt(w.wt, 3);
    const driveRoot = path.parse(s.root).root;   // the sandbox's own drive root, never written as a literal
    const within = (p, r) => path.resolve(p).toLowerCase().startsWith(path.resolve(r).toLowerCase() + path.sep);
    let looked = 0; const facts = (wt) => { if (!within(wt, s.root)) looked++; return J.removalFacts(wt); };
    const p = J.plan(s.opts({ worktreesDirs: [driveRoot, s.wts], removalFacts: facts }));
    assert.equal(looked, 0, 'a worktree under the drive root was read');
    assert.deepEqual(paths(p.classes.e), [w.wt], 'the listed folder beside it still runs');
    assert.ok(p.notes.some((n) => /drive root/.test(n) && n.includes(driveRoot)), JSON.stringify(p.notes));
  } finally { scratch.rm(s.root); }
});

test('(e) worktrees_dirs config: the env override (path-list), else the ~/.consonance.json array, else [worktrees_dir]', () => {
  const was = process.env.JANITOR_TEST_DIRS;
  try {
    process.env.JANITOR_TEST_DIRS = ['/e1', '/e2'].join(path.delimiter);
    assert.deepEqual(J.listSetting('JANITOR_TEST_DIRS', 'k', { k: ['/c1'] }, '/one'), ['/e1', '/e2']);
    delete process.env.JANITOR_TEST_DIRS;
    assert.deepEqual(J.listSetting('JANITOR_TEST_DIRS', 'k', { k: ['/c1', ' ', '/c2'] }, '/one'), ['/c1', '/c2']);
    assert.deepEqual(J.listSetting('JANITOR_TEST_DIRS', 'k', {}, '/one'), ['/one']);
    assert.deepEqual(J.listSetting('JANITOR_TEST_DIRS', 'k', { k: 'not-a-list' }, null), [], 'a malformed value is no folder, never a guess');
  } finally { if (was === undefined) delete process.env.JANITOR_TEST_DIRS; else process.env.JANITOR_TEST_DIRS = was; }
});

// ---- L363 part C (D714): a folder with a hold is skipped by every class, at the plan AND at the act, and the skip is said and ledgered ----
// (exo_memory/third_place/plan_sealed_scratch_2026-12-13.md §3 C, §6: three folders a hand-back said to leave were thinned by a pass that could
// not see the prose.) The hold is scratch.js's LAP.json; these rows hold real folders and run the real janitor on the sandbox.
const heldLines = (s) => { try { return fs.readFileSync(path.join(s.data, 'janitor.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse).filter((x) => x.held_skip); } catch (_) { return []; } };

test('a hold keeps an (a) temp folder, a (b) log in a held session and a (c) cargo target in a held scratchpad: kept as "a hold", reason listed, nothing removed', () => {
  const s = sandbox();
  try {
    const a = path.join(s.tmp, 'jt-HeLd01'), aFree = path.join(s.tmp, 'jt-FrEe01');
    put(path.join(a, 'f.txt')); put(path.join(aFree, 'f.txt'));
    scratch.hold(a, 'a test folder kept for D714');
    const sess = path.join(s.claude, 'c--consonance-instances-x', 'sess1');
    const log = put(path.join(sess, 'tasks', 'b0ld0ld.output'));
    scratch.hold(sess, 'this session is evidence');
    const pad = path.join(s.claude, 'c--consonance-instances-x', 'sess2', 'scratchpad');
    const t = target(path.join(pad, 'proj', 'target'));
    scratch.hold(path.join(pad, 'proj'), 'its build is the repro');
    for (const p of [a, aFree, log, t]) age(p, 30);
    const p = J.plan(s.opts());
    assert.deepEqual(paths(p.classes.a), [aFree]);
    assert.deepEqual(p.classes.b, []); assert.deepEqual(p.classes.c, []);
    assert.deepEqual(p.kept.a['a hold'], [a]); assert.deepEqual(p.kept.b['a hold'], [log]); assert.deepEqual(p.kept.c['a hold'], [t]);
    assert.deepEqual(p.held.map((h) => [h.cls, h.path, h.why]).sort(), [['a', a, 'a test folder kept for D714'], ['b', log, 'this session is evidence'], ['c', t, 'its build is the repro']].sort());
    const lines = []; J.report(p, (l) => lines.push(l));
    assert.ok(lines.some((l) => l.includes('held ' + a) && l.includes('a test folder kept for D714')), 'the report names the held folder and its reason');
    J.apply(p, s.opts());
    for (const x of [a, log, t]) assert.equal(fs.existsSync(x), true, x);
    assert.equal(fs.existsSync(aFree), false);
    assert.deepEqual(heldLines(s).map((x) => x.held_skip).sort(), [a, log, t].sort(), 'one ledger line per held path');
  } finally { scratch.rm(s.root); }
});

test('a hold keeps a (d) worktree target and an (e) worktree that every other rule would remove', () => {
  const s = sandbox();
  try {
    const d = repoWithWorktree(s, 'heldd', true), e = repoWithWorktree(s, 'helde', true);
    const t = target(path.join(d.wt, 'consonance', 'src-tauri', 'target'));
    scratch.hold(t, 'the slow build to compare');
    for (const w of [d, e]) { ageGit(w.wt, 3); age(w.wt, 3); }
    // (e)'s hold is written outside its git tree (info/exclude keeps LAP.json from making the worktree dirty, so "clean" is not what keeps it)
    fs.appendFileSync(path.join(git(e.wt, 'rev-parse', '--git-common-dir').replace(/^(?![A-Za-z]:|\/)/, e.wt + path.sep), 'info', 'exclude'), '\nLAP.json\nLAP.json.*\n');
    scratch.hold(e.wt, 'a worktree under review'); age(e.wt, 3); ageGit(e.wt, 3);
    const p = J.plan(s.opts({ worktreesDirs: [s.wts] }));
    assert.deepEqual(p.classes.d.map((x) => x.path).filter((x) => x === t), []);
    assert.deepEqual(p.kept.d['a hold'], [t]);
    assert.deepEqual(p.classes.e.map((x) => x.path).filter((x) => x === e.wt), []);
    assert.ok((p.kept.e['a hold'] || []).includes(e.wt), 'kept e: ' + JSON.stringify(p.kept.e));
    J.apply(p, s.opts({ worktreesDirs: [s.wts] }));
    assert.equal(fs.existsSync(t), true); assert.equal(fs.existsSync(e.wt), true);
  } finally { scratch.rm(s.root); }
});

test('a held folder NESTED deep inside a candidate keeps the whole candidate; an invalid LAP.json inside keeps it too', () => {
  const s = sandbox();
  try {
    const outer = path.join(s.tmp, 'jt-NeSt01'), deep = path.join(outer, 'p1', 'car19', 'before');
    put(path.join(deep, 'a.bin')); put(path.join(outer, 'p2', 'b.bin'));
    scratch.hold(deep, 'the one kept snapshot');
    const bad = path.join(s.tmp, 'jt-BaDj01'); put(path.join(bad, 'sub', 'LAP.json'), '{ broken');
    age(outer, 30); age(bad, 30);
    const p = J.plan(s.opts());
    assert.deepEqual(p.classes.a, []);
    assert.deepEqual((p.kept.a['a hold'] || []).sort(), [bad, outer].sort());
    assert.match(p.held.find((h) => h.path === bad).why, /LAP\.json is not valid/);
    J.apply(p, s.opts());
    assert.equal(fs.existsSync(path.join(deep, 'a.bin')), true); assert.equal(fs.existsSync(path.join(outer, 'p2', 'b.bin')), true);
  } finally { scratch.rm(s.root); }
});

test('the act re-checks the hold: a folder held AFTER the plan is skipped at --apply, said in skipped and ledgered, and still on disk', () => {
  const s = sandbox();
  try {
    const a = path.join(s.tmp, 'jt-LaTe01'); put(path.join(a, 'f.txt')); age(a, 30);
    const p = J.plan(s.opts());
    assert.deepEqual(paths(p.classes.a), [a]);
    scratch.hold(a, 'held between the plan and the act');
    const r = J.apply(p, s.opts());
    assert.equal(r.done.a.n, 0);
    assert.deepEqual(r.skipped.map((x) => [x.path, x.why]), [[a, 'a hold: held between the plan and the act']]);
    assert.equal(fs.existsSync(path.join(a, 'f.txt')), true);
    assert.deepEqual(heldLines(s).map((x) => [x.held_skip, x.why]), [[a, 'held between the plan and the act']]);
  } finally { scratch.rm(s.root); }
});

test('a dry run says what is held and writes nothing, not even the ledger', () => {
  const s = sandbox();
  try {
    const a = path.join(s.tmp, 'jt-DrYh01'); put(path.join(a, 'f.txt')); scratch.hold(a, 'kept'); age(a, 30);
    const p = J.plan(s.opts());
    assert.deepEqual(p.held.map((h) => h.path), [a]);
    assert.equal(fs.existsSync(path.join(s.data, 'janitor.jsonl')), false);
  } finally { scratch.rm(s.root); }
});

// ── L363 (f) THE STORE and (g) IDLE UNSEALED LAPS (plan_sealed_scratch_2026-12-13.md §4) ────────────────────────────────────────────────
// (f) reads a blob's real ctime and birthtime (a blob whose last link went less than a day ago is young), so its rows run at FNOW, 40 days on.
const FNOW = Date.now() + 40 * DAY;
let nth = 0;
/** A blob in the sandbox store, placed into a lap of pane O; { unlinked: true } removes the lap's link, so only the store holds it. */
function blobOf(s, text, o = {}) {
  fs.mkdirSync(s.arch, { recursive: true });   // (f) reads the seals, so it runs only where the archive folder is there
  const src = put(path.join(s.root, 'src', 'in' + (++nth) + '.bin'), text);
  const lapDir = scratch.lap('O', 'f' + nth, { root: s.scr }).dir;
  const r = scratch.place(src, path.join(lapDir, 'in', 'x.bin'), { root: s.scr });
  if (o.unlinked) fs.rmSync(r.dest, { force: true });
  return { blob: r.blob, sha: r.sha256, bytes: r.bytes, dest: r.dest, lap: lapDir };
}
/** A seal record in the sandbox archive naming these blobs, sealed at the given time. */
function sealNaming(s, name, sealedMs, blobs) {
  put(path.join(s.laps, name, 'SEAL.json'), JSON.stringify({ schema: 1, pane: 'O', lap: name, sealed: new Date(sealedMs).toISOString(),
    files: blobs.map((b, i) => ({ path: 'in/' + i + '.bin', how: 'store', bytes: b.bytes, sha256: b.sha })) }));
}
const removedLines = (s) => ledger(s).filter((x) => x.removed_blob);

test('(f) a store blob no lap links and no seal names is removed at --apply with a ledger line by path; a linked blob is kept; a dry run removes nothing', () => {
  const s = sandbox();
  try {
    const gone = blobOf(s, 'free blob', { unlinked: true }), linked = blobOf(s, 'linked blob');
    const p = J.plan(s.opts({ now: FNOW }));
    assert.deepEqual(paths(p.classes.f), [gone.blob]);
    assert.equal(p.classes.f[0].bytes, gone.bytes);
    assert.deepEqual(p.kept.f['linked'], [linked.blob]);
    assert.equal(fs.existsSync(gone.blob), true, 'planning removes nothing');
    const lines = []; J.report(p, (l) => lines.push(l));
    assert.ok(lines.some((l) => l.startsWith('  (f)')), 'the report has an (f) line');
    assert.ok(lines.some((l) => l.includes('delete ' + gone.blob)), 'and names the blob it would remove');
    const r = J.apply(p, s.opts({ now: FNOW }));
    assert.deepEqual(r.errors, []);
    assert.equal(fs.existsSync(gone.blob), false);
    assert.equal(fs.existsSync(linked.blob), true);
    assert.equal(fs.readFileSync(linked.dest, 'utf8'), 'linked blob', 'the lap\'s file is untouched');
    assert.deepEqual(r.done.f, { n: 1, bytes: gone.bytes });
    assert.deepEqual(removedLines(s).map((x) => [x.removed_blob, x.sha256, x.bytes]), [[gone.blob, gone.sha, gone.bytes]]);
  } finally { scratch.rm(s.root); }
});

test('(f) a blob named by a seal younger than N days is kept, one named only by an older seal is removed; N is store_days, 30 when unset', () => {
  const s = sandbox();
  try {
    const young = blobOf(s, 'named young', { unlinked: true }), old = blobOf(s, 'named old', { unlinked: true });
    sealNaming(s, 'o-young', FNOW - 5 * DAY, [young]);
    sealNaming(s, 'o-old', FNOW - 31 * DAY, [old]);
    const p = J.plan(s.opts({ now: FNOW }));
    assert.deepEqual(paths(p.classes.f), [old.blob]);
    assert.deepEqual(p.kept.f['named by a seal younger than 30 days'], [young.blob]);
    assert.deepEqual(paths(J.plan(s.opts({ now: FNOW, storeDays: 3 })).classes.f), [young.blob, old.blob].sort());
    assert.deepEqual(J.plan(s.opts({ now: FNOW, storeDays: 60 })).classes.f, []);
  } finally { scratch.rm(s.root); }
});

test('(f) a lap sealed by scratch.js keeps its store blob while the seal is young, and frees it once the seal is older than N days', async () => {
  const s = sandbox();
  try {
    const lapDir = scratch.lap('O', 'sealed', { root: s.scr }).dir;
    const r = scratch.place(put(path.join(s.root, 'src', 'big.bin'), 'z'.repeat(5000)), path.join(lapDir, 'in', 'big.bin'), { root: s.scr });
    put(path.join(lapDir, 'out', 'result.csv'), 'a,b\n1,2\n');
    await scratch.seal(lapDir, { root: s.scr, sealRoot: s.laps, dataDir: s.data, now: FNOW - 2 * DAY });
    assert.equal(fs.existsSync(lapDir), false, 'the seal removed the lap, so only the store holds the blob');
    const p = J.plan(s.opts({ now: FNOW }));
    assert.deepEqual(p.classes.f, []);
    assert.deepEqual(p.kept.f['named by a seal younger than 30 days'], [r.blob]);
    assert.deepEqual(paths(J.plan(s.opts({ now: FNOW + 29 * DAY })).classes.f), [r.blob]);
  } finally { scratch.rm(s.root); }
});

test('(f) is not run, and says why: no archive, no archive folder, a seal that does not read, the heavy-run hold, no ledger folder, a bad store_days', () => {
  const cases = [
    ['no archive', (s) => ({ archiveRoot: null }), /\(f\) is not run: no archive is configured/],
    ['no archive folder', (s) => ({ archiveRoot: path.join(s.root, 'unplugged') }), /\(f\) is not run: the archive .* cannot be read/],
    ['a bad seal', (s) => { put(path.join(s.laps, 'o-bad', 'SEAL.json'), '{ not json'); return {}; }, /\(f\) is not run: .*o-bad.*SEAL\.json does not read/],
    ['a seal with no date', (s) => { put(path.join(s.laps, 'o-nodate', 'SEAL.json'), JSON.stringify({ schema: 1, files: [] })); return {}; }, /\(f\) is not run: .*o-nodate.*SEAL\.json does not read/],
    ['the hold', (s) => { put(path.join(s.data, 'heavy-run.hold'), '{}'); return {}; }, /\(f\) is not run: heavy-run\.hold exists/],
    ['no ledger', (s) => ({ dataDir: null }), /\(f\) is not run: no data folder for its ledger/],
    ['store_days 0', (s) => ({ storeDays: 0 }), /\(f\) is not run: store_days must be a whole number of days, 1 or more/],
    ['store_days text', (s) => ({ storeDays: 'thirty' }), /\(f\) is not run: store_days must be a whole number of days, 1 or more/],
  ];
  for (const [name, setup, said] of cases) {
    const s = sandbox();
    try {
      const b = blobOf(s, 'orphan ' + name, { unlinked: true });
      fs.mkdirSync(s.laps, { recursive: true });
      const p = J.plan(s.opts({ now: FNOW, ...setup(s) }));
      assert.deepEqual(p.classes.f, [], name + ': nothing is a candidate');
      assert.ok(p.notes.some((n) => said.test(n)), name + ': said; notes were ' + JSON.stringify(p.notes));
      J.apply(p, s.opts({ now: FNOW, ...setup(s) }));
      assert.equal(fs.existsSync(b.blob), true, name + ': the blob is still there');
    } finally { scratch.rm(s.root); }
  }
});

test('(f) a blob whose last link went less than a day ago is kept as young; files in the store that are not blobs are never candidates', () => {
  const s = sandbox();
  try {
    const b = blobOf(s, 'just unlinked', { unlinked: true });
    const sub = path.dirname(b.blob);
    const strays = [put(path.join(sub, b.sha + '.tmp-1-ab12cd34'), 'half'), put(path.join(sub, 'not-a-hash'), 'n'), put(path.join(s.store, 'place.jsonl'), '{}\n'),
      put(path.join(s.store, 'zz', 'f'.repeat(64)), 'wrong folder'), put(path.join(s.store, 'f', 'f'.repeat(64)), 'one-digit folder'),
      put(path.join(s.store, 'ab', 'c'.repeat(64)), 'not its folder')];
    const p = J.plan(s.opts({ now: Date.now() }));
    assert.deepEqual(p.classes.f, []);
    assert.deepEqual(p.kept.f['young'], [b.blob]);
    const late = J.plan(s.opts({ now: FNOW }));
    assert.deepEqual(paths(late.classes.f), [b.blob], 'only the blob, never the leftovers');
    J.apply(late, s.opts({ now: FNOW }));
    for (const x of strays) assert.equal(fs.existsSync(x), true, x);
  } finally { scratch.rm(s.root); }
});

test('(f) the act re-checks: a blob linked again after the plan is skipped and still there; a hold on the store keeps every blob', () => {
  const s = sandbox();
  try {
    const b = blobOf(s, 'relinked', { unlinked: true });
    const p = J.plan(s.opts({ now: FNOW }));
    assert.deepEqual(paths(p.classes.f), [b.blob]);
    fs.linkSync(b.blob, path.join(b.lap, 'again.bin'));
    const r = J.apply(p, s.opts({ now: FNOW }));
    assert.equal(fs.existsSync(b.blob), true);
    assert.ok(r.skipped.some((x) => x.path === b.blob && /changed since the plan/.test(x.why)), JSON.stringify(r.skipped));
    assert.deepEqual(removedLines(s), []);
    fs.rmSync(path.join(b.lap, 'again.bin'), { force: true });
    scratch.hold(s.store, 'the store is evidence for D714');
    const q = J.plan(s.opts({ now: FNOW }));
    assert.deepEqual(q.classes.f, []);
    assert.deepEqual(q.kept.f['a hold'], [b.blob]);
  } finally { scratch.rm(s.root); }
});

test('(g) an open lap with no write for three days is listed by owner and never removed; a young lap and a folder with no LAP.json are not listed', () => {
  const s = sandbox();
  try {
    const mk = (pane, id, days) => { const d = scratch.lap(pane, id, { root: s.scr }).dir; put(path.join(d, 'out', 'r.csv')); age(d, days); return d; };
    const idleO = mk('O', 'idle', 5), idleE = mk('E', 'idle', 9), young = mk('O', 'young', 1);
    const bare = put(path.join(s.scr, 'o-handmade', 'f.txt')); age(path.dirname(bare), 20);
    const p = J.plan(s.opts());
    assert.deepEqual(p.idle.map((x) => [x.pane, x.path]).sort(), [['E', idleE], ['O', idleO]]);
    assert.ok(!p.idle.some((x) => x.path === young || x.path === path.dirname(bare)));
    assert.deepEqual(p.classes.f, []);
    const lines = []; J.report(p, (l) => lines.push(l));
    const at = lines.findIndex((l) => l.startsWith('  (g)'));
    assert.ok(at >= 0 && /never removed/.test(lines[at]), 'the (g) line says it removes nothing');
    assert.ok(lines.some((l) => /^ {6}O: /.test(l) && l.includes('o-idle')), 'listed under its owner');
    J.apply(p, s.opts());
    for (const d of [idleO, idleE, young]) assert.equal(fs.existsSync(path.join(d, 'out', 'r.csv')), true, d);
  } finally { scratch.rm(s.root); }
});

test('(g) a folder of a seat\'s letter with no LAP.json and no write for three days is listed by owner with its size, never removed (librarian 03:50Z)', () => {
  const s = sandbox();
  try {
    const mkBare = (name, days) => { const d = path.join(s.scr, name); put(path.join(d, 'sub', 'f.txt'), 'y'.repeat(300)); age(d, days); return d; };
    const oOld = mkBare('o-handmade', 20), eOld = mkBare('e-d690', 5), a2 = mkBare('a2-run', 4);
    const fresh = mkBare('o-fresh', 1), noOwner = mkBare('janitor-test-AbC123', 9), dot = mkBare('.build', 9), word = mkBare('readme-old', 9);
    const lapDir = scratch.lap('O', 'withlap', { root: s.scr }).dir; age(lapDir, 9);
    const p = J.plan(s.opts());
    assert.deepEqual(p.unlapped.map((x) => [x.owner, x.path]).sort(), [['A2', a2], ['E', eOld], ['O', oOld]]);
    assert.equal(p.unlapped.find((x) => x.path === oOld).bytes, 300);
    for (const d of [fresh, noOwner, dot, word, lapDir]) assert.ok(!p.unlapped.some((x) => x.path === d), d);
    const lines = []; J.report(p, (l) => lines.push(l));
    const at = lines.findIndex((l) => l.startsWith('  (g) folders with no LAP.json'));
    assert.ok(at >= 0 && /never removed/.test(lines[at]) && / 3 → /.test(lines[at]), lines[at]);
    assert.ok(lines.some((l) => /^ {6}O: 1 \(/.test(l) && l.includes('o-handmade')), 'listed under its owner');
    J.apply(p, s.opts());
    for (const d of [oOld, eOld, a2]) assert.equal(fs.existsSync(path.join(d, 'sub', 'f.txt')), true, d);
  } finally { scratch.rm(s.root); }
});

test('(g) more than eight folders of one owner: eight named, the rest counted, so the report stays short', () => {
  const s = sandbox();
  try {
    for (let i = 1; i <= 11; i++) { const d = path.join(s.scr, 'o-n' + String(i).padStart(2, '0')); put(path.join(d, 'f.txt')); age(d, 9); }
    const lines = []; J.report(J.plan(s.opts()), (l) => lines.push(l));
    const o = lines.find((l) => /^ {6}O: 11 \(/.test(l));
    assert.ok(o && o.includes('o-n08') && !o.includes('o-n09') && /and 3 more/.test(o), String(o));
  } finally { scratch.rm(s.root); }
});

// ── LOOK AGAIN AT THE ACT. In each row something changes after the plan, most of them in the last moment before the removal; it is left alone and said. ──
/** Run body() with strike() called once, when a tool first moves or deletes exactly `victim`: another program getting in just ahead of it. */
function justBefore(victim, strike, body) {
  const names = ['renameSync', 'rmSync', 'unlinkSync', 'chmodSync'], real = Object.fromEntries(names.map((n) => [n, fs[n]])); let done = false;
  for (const n of names) fs[n] = (p, ...rest) => { if (!done && String(p) === victim) { done = true; strike(); } return real[n](p, ...rest); };
  try { return body(); } finally { for (const n of names) fs[n] = real[n]; }
}
const whys = (r) => r.skipped.map((x) => x.why).join(' | ');

test('(a) a file written into a temp folder just before its removal is still there, and the folder is reported as skipped', () => {
  const s = sandbox();
  try {
    const d = path.join(s.tmp, 'jt-LATE01'), late = path.join(d, 'late.txt'); put(path.join(d, 'f.txt')); age(d, 5);
    const r = justBefore(d, () => put(late, 'written just now'), () => J.apply(J.plan(s.opts()), s.opts()));
    assert.equal(fs.existsSync(late) && fs.readFileSync(late, 'utf8'), 'written just now');
    assert.deepEqual([r.done.a.n, r.skipped.map((x) => x.path)], [0, [d]]);
    assert.deepEqual(fs.readdirSync(s.tmp).filter((n) => n.startsWith('jt-')), ['jt-LATE01'], 'nothing is left moved aside');
  } finally { scratch.rm(s.root); }
});

test('(b) a line added to a log while it is being archived is still in the log, and no half archive copy is left', () => {
  const s = sandbox();
  try {
    const log = put(path.join(s.claude, 'C--Consonance-instances-a', 's1', 'tasks', 'blate0001.output'), 'old log\n'); age(log, 9);
    const p = J.plan(s.opts());
    const r = justBefore(log, () => fs.appendFileSync(log, 'one more\n'), () => J.apply(p, s.opts()));
    assert.equal(fs.existsSync(log) && fs.readFileSync(log, 'utf8'), 'old log\none more\n');
    assert.deepEqual([fs.existsSync(p.classes.b[0].to), r.done.b.n, r.skipped.length], [false, 0, 1]);
  } finally { scratch.rm(s.root); }
});

test('(c) a build that starts in a scratchpad target just before its removal keeps the target', () => {
  const s = sandbox();
  try {
    const t = target(path.join(s.claude, 'C--Consonance-instances-a', 's1', 'scratchpad', 'target')); age(t, 3);
    const r = justBefore(t, () => put(path.join(t, 'debug', 'new.rlib')), () => J.apply(J.plan(s.opts()), s.opts()));
    assert.equal(fs.existsSync(path.join(t, 'debug', 'new.rlib')) && J.isCargoTarget(t), true); assert.equal(r.done.c.n, 0);
  } finally { scratch.rm(s.root); }
});

test('(d) a heavy-run lock taken in a worktree after the plan keeps its target', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'locklate', true), t = target(path.join(w.wt, 'target')); ageGit(w.wt, 3); age(t, 3);
    const p = J.plan(s.opts());
    fs.writeFileSync(path.join(s.data, 'heavy-run.2.lock'), JSON.stringify({ pid: process.pid, tree: w.wt, token: 't' }));
    const r = J.apply(p, s.opts());
    assert.equal(fs.existsSync(t), true); assert.match(whys(r), /heavy-run lock/);
  } finally { scratch.rm(s.root); }
});

test('(d) a worktree that got a commit main does not have after the plan keeps its target', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'worklate', true), t = target(path.join(w.wt, 'target')); ageGit(w.wt, 3); age(t, 3);
    const p = J.plan(s.opts({ worktreesDirs: [] }));
    put(path.join(w.wt, 'late.txt')); git(w.wt, 'add', 'late.txt'); git(w.wt, 'commit', '-q', '-m', 'late work');
    const r = J.apply(p, s.opts({ worktreesDirs: [] }));
    assert.equal(fs.existsSync(t), true); assert.match(whys(r), /not in main/);
  } finally { scratch.rm(s.root); }
});

test('(e) a pane that began to work in a worktree after the plan keeps it', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'panelate', true); ageWt(w.wt, 3);
    const p = J.plan(s.opts()); assert.deepEqual(paths(p.classes.e), [w.wt]);
    const r = J.apply(p, s.opts({ paneText: () => `cd ${w.wt}` }));
    assert.equal(fs.existsSync(w.wt), true); assert.match(whys(r), /live pane/);
  } finally { scratch.rm(s.root); }
});

/** A landed, idle worktree whose repository ignores *.log, node_modules, target and __pycache__. */
function ignoringWorktree(s, name) {
  const w = repoWithWorktree(s, name, true);
  put(path.join(w.repo, '.git', 'info', 'exclude'), '*.log\nnode_modules/\ntarget/\n__pycache__/\n');
  return w;
}

test('(e) a worktree holding an ignored file git would delete with it is kept, and the file is named in the report', () => {
  const s = sandbox();
  try {
    const w = ignoringWorktree(s, 'ignored'), log = put(path.join(w.wt, 'out', 'run.log'), 'the only copy'); ageWt(w.wt, 3);
    const p = J.plan(s.opts()), lines = []; J.report(p, (l) => lines.push(l)); J.apply(p, s.opts());
    assert.equal(fs.existsSync(log), true);
    assert.ok(lines.some((l) => l.includes(w.wt) && l.includes('run.log')), lines.join('\n'));
  } finally { scratch.rm(s.root); }
});

test('(e) an ignored file written after the plan keeps the worktree', () => {
  const s = sandbox();
  try {
    const w = ignoringWorktree(s, 'ignlate'); ageWt(w.wt, 3); const p = J.plan(s.opts()); assert.deepEqual(paths(p.classes.e), [w.wt]);
    const log = put(path.join(w.wt, 'run.log'), 'the only copy'); ageWt(w.wt, 3);
    const r = J.apply(p, s.opts());
    assert.equal(fs.existsSync(log), true); assert.match(whys(r), /run\.log/);
  } finally { scratch.rm(s.root); }
});

test('(e) when git cannot list the ignored files at the act, the worktree is kept', () => {
  const s = sandbox();
  try {
    const w = ignoringWorktree(s, 'nolist'); ageWt(w.wt, 3); const p = J.plan(s.opts()); assert.deepEqual(paths(p.classes.e), [w.wt]);
    const r = J.apply(p, s.opts({ removalFacts: (wt) => ({ ...J.removalFacts(wt), ignored: null }) }));
    assert.equal(fs.existsSync(w.wt), true); assert.match(whys(r), /ignored/);
  } finally { scratch.rm(s.root); }
});

test('GUARD (e) a landed worktree whose only ignored files are rebuilt ones (node_modules, a cargo target, __pycache__) is still removed', () => {
  const s = sandbox();
  try {
    const w = ignoringWorktree(s, 'rebuilt'); target(path.join(w.wt, 'target')); put(path.join(w.wt, 'node_modules', 'x', 'i.js')); put(path.join(w.wt, 'py', '__pycache__', 'a.pyc')); ageWt(w.wt, 3);
    const r = J.apply(J.plan(s.opts({ worktreesDir: null, worktreesDirs: [s.wts] })), s.opts());
    assert.deepEqual([r.errors, fs.existsSync(w.wt)], [[], false]);
  } finally { scratch.rm(s.root); }
});

test('(f) a blob that is linked into a lap just before its removal stays in the store', () => {
  const s = sandbox();
  try {
    const b = blobOf(s, 'taken again', { unlinked: true }), again = path.join(b.lap, 'again.bin');
    const r = justBefore(b.blob, () => fs.linkSync(b.blob, again), () => J.apply(J.plan(s.opts({ now: FNOW })), s.opts({ now: FNOW })));
    assert.equal(fs.existsSync(b.blob), true); assert.equal(r.done.f.n, 0); assert.equal(r.skipped.length, 1);
  } finally { scratch.rm(s.root); }
});

test('(e)(f) when the ledger line cannot be written, nothing is removed: every removal is a ledger line', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'noledger', true); ageWt(w.wt, 3); const b = blobOf(s, 'no ledger', { unlinked: true });
    const e = J.plan(s.opts()), f = J.plan(s.opts({ now: FNOW }));
    fs.mkdirSync(path.join(s.data, 'janitor.jsonl'));   // a folder stands where the ledger is written
    const r1 = J.apply(e, s.opts()), r2 = J.apply({ classes: { f: f.classes.f } }, s.opts({ now: FNOW }));
    assert.deepEqual([fs.existsSync(w.wt), fs.existsSync(b.blob)], [true, true]);
    assert.deepEqual([r1.errors.length, r2.errors.length], [1, 1]);
  } finally { scratch.rm(s.root); }
});

test('(a) what a killed run left moved aside is taken by a later run, under its folder\'s own rule', () => {
  const s = sandbox();
  try {
    const left = path.join(s.tmp, 'jt-KILL01.removing-4242-0a1b2c3d'), other = path.join(s.tmp, 'his-things.removing-4242-0a1b2c3d');
    for (const d of [left, other]) { put(path.join(d, 'f.txt')); age(d, 5); }
    assert.deepEqual(paths(J.plan(s.opts()).classes.a), [left]);
  } finally { scratch.rm(s.root); }
});

test('GUARD (a) a folder with a part inside that cannot be read is kept', () => {
  const s = sandbox(), real = fs.readdirSync;
  try {
    const d = path.join(s.tmp, 'jt-ACL001'), shut = path.join(d, 'shut'); put(path.join(shut, 'f.txt')); age(d, 5);
    fs.readdirSync = (p, ...rest) => { if (String(p) === shut) throw Object.assign(new Error('shut'), { code: 'EACCES' }); return real(p, ...rest); };
    const p = J.plan(s.opts()); fs.readdirSync = real;
    assert.deepEqual(paths(p.classes.a), []);
  } finally { fs.readdirSync = real; scratch.rm(s.root); }
});

// ---- D762: in use means somebody works there; build folders outside any worktree; what is never the janitor's ----
/** Fake Claude folders: thread(rel, daysOld, entries) writes one transcript. An entry is { cmd | write | cwd | printed | said, days }. */
function threads(s) {
  const projects = path.join(s.root, 'claude-projects'), attic = path.join(s.root, 'claude-attic');
  for (const d of [projects, attic]) fs.mkdirSync(d, { recursive: true });
  const line = (e) => {
    const tool = (name, input) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input }] } });
    const j = e.cmd ? tool('Bash', { command: e.cmd }) : e.write ? tool('Write', { file_path: e.write, content: 'x' }) : e.cwd ? { type: 'user', cwd: e.cwd, message: { content: 'go' } }
      : e.said ? { type: 'assistant', message: { content: [{ type: 'text', text: 'a tool_use later, ' + e.said }] } }
      : { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't', content: e.printed }] }, toolUseResult: { stdout: e.printed } };
    return JSON.stringify({ timestamp: new Date(NOW - (e.days || 0) * DAY).toISOString(), ...j });
  };
  const thread = (root, rel, days, entries) => { const f = put(path.join(root, ...rel.split('/')), entries.map(line).join('\n') + '\n'); age(f, days); return f; };
  return { projects, attic, thread, opts: (x = {}) => s.opts({ paneText: null, claudeProjects: projects, claudeAttic: attic, ...x }) };
}
const LIVE = 'C--Consonance-instances-x/s1.jsonl';

test('(e) a worktree whose path was only printed or spoken of is not in use, and is removed', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-shown', true), T = threads(s); ageWt(w.wt, 3);
    T.thread(T.projects, LIVE, 0.1, [{ printed: `worktree ${w.wt}\nHEAD abc` }, { said: w.wt }]);
    const r = J.apply(J.plan(T.opts()), T.opts());
    assert.deepEqual([r.errors, fs.existsSync(w.wt)], [[], false]);
  } finally { scratch.rm(s.root); }
});

for (const [what, entry] of [['a command run in it', (p) => ({ cmd: `cd "${p}" && git log` })], ['a Git Bash path in a command', (p) => ({ cmd: 'ls /' + p[0].toLowerCase() + p.slice(2).replace(/\\/g, '/') })], ['a file written in it', (p) => ({ write: path.join(p, 'a.txt') })], ['a shell standing in it', (p) => ({ cwd: path.join(p, 'src') })], ['a pattern that covers it', (p) => ({ cmd: `ls ${p.slice(0, -2)}*` })]]) {
  test('(e) in use: ' + what + ' keeps the worktree', () => {
    const s = sandbox();
    try {
      const w = repoWithWorktree(s, 'lap-used', true), T = threads(s); ageWt(w.wt, 3);
      T.thread(T.projects, LIVE, 0.1, [entry(w.wt)]);
      assert.deepEqual(J.plan(T.opts()).kept.e['a live pane is working in it'], [w.wt]);
    } finally { scratch.rm(s.root); }
  });
}

test('(e) in use: work in lap-10 does not keep lap-1', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-1', true), T = threads(s); ageWt(w.wt, 3);
    T.thread(T.projects, LIVE, 0.1, [{ cmd: `cd ${w.wt}0 && git log; cd ${w.wt}-target` }]);
    assert.deepEqual(paths(J.plan(T.opts()).classes.e), [w.wt]);
  } finally { scratch.rm(s.root); }
});

test('(e) in use: a builder quiet for two days keeps the folder its current thread works in', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-quiet', true), T = threads(s); ageWt(w.wt, 4);
    const f = T.thread(T.projects, LIVE, 2, [{ cmd: `cd ${w.wt}`, days: 2.5 }]);
    assert.deepEqual(J.plan(T.opts()).kept.e['a live pane is working in it'], [w.wt]);
    age(f, 4);
    assert.deepEqual(paths(J.plan(T.opts()).classes.e), [w.wt], 'control: a thread nobody has written to for four days keeps nothing');
  } finally { scratch.rm(s.root); }
});

test('(e) in use: what a helper did, in its own transcript, keeps the worktree', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-helper', true), T = threads(s); ageWt(w.wt, 3);
    T.thread(T.projects, 'C--Consonance-instances-x/s1/subagents/agent-1.jsonl', 0.1, [{ cmd: `cd ${w.wt}` }]);
    assert.deepEqual(J.plan(T.opts()).kept.e['a live pane is working in it'], [w.wt]);
  } finally { scratch.rm(s.root); }
});

test('(e) in use: a thread set aside when its seat started fresh counts for 24 h, and no longer', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-attic', true), old = repoWithWorktree(s, 'lap-attic-old', true), T = threads(s); for (const x of [w, old]) ageWt(x.wt, 3);
    T.thread(T.attic, 'C--Consonance-instances-x/s1.20261010-010101-1.jsonl', 0.1, [{ cmd: `cd ${old.wt}`, days: 1.5 }, { cmd: `cd ${w.wt}`, days: 0.5 }]);
    const p = J.plan(T.opts());
    assert.deepEqual(p.kept.e['a live pane is working in it'], [w.wt]); assert.deepEqual(paths(p.classes.e), [old.wt]);
  } finally { scratch.rm(s.root); }
});

test('(e) in use: a transcript line half written at that moment counts whole', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-half', true), T = threads(s); ageWt(w.wt, 3);
    const f = T.thread(T.projects, LIVE, 0.1, []); fs.writeFileSync(f, `{"cwd":"x","message":{"content":[{"type":"tool_use","input":{"command":"cd ${w.wt.replace(/\\/g, '\\\\')}`); age(f, 0.1);
    assert.deepEqual(J.plan(T.opts()).kept.e['a live pane is working in it'], [w.wt]);
  } finally { scratch.rm(s.root); }
});

test('(d)(e) when a transcript cannot be read, or there are none where they should be, nothing is removed', () => {
  const s = sandbox(), real = fs.readFileSync;
  try {
    const w = repoWithWorktree(s, 'lap-blind', true), b = target(path.join(s.wts, 'lap-blind-target')), T = threads(s); ageWt(w.wt, 3); age(b, 3);
    const f = T.thread(T.projects, LIVE, 0.1, [{ cmd: 'ls' }]);
    fs.readFileSync = (p, ...a) => { if (p === f) { const e = new Error('no'); e.code = 'EPERM'; throw e; } return real(p, ...a); };
    const p = J.plan(T.opts()); fs.readFileSync = real;
    assert.deepEqual([p.classes.d, p.classes.e], [[], []]); assert.ok(Object.keys(p.kept.e).some((k) => /could not be read/.test(k)));
    const q = J.plan(T.opts({ claudeProjects: path.join(s.root, 'nowhere') })); assert.deepEqual([q.classes.d, q.classes.e], [[], []]);
    assert.equal(J.plan(T.opts()).classes.e.length, 1, 'control: readable, it goes');
  } finally { fs.readFileSync = real; scratch.rm(s.root); }
});

test('(d) an idle build folder outside any worktree is deleted, whatever its name and up to three folders down, and each removal is a ledger line', () => {
  const s = sandbox();
  try {
    const xs = [['lap-a-target'], ['lap-b', 'target'], ['lap-c', 'part', 'out']].map((p) => target(path.join(s.wts, ...p)));
    const deep = target(path.join(s.wts, 'lap-d', '1', '2', 'target')), log = put(path.join(s.wts, 'lap-b', 'run.log'));
    for (const x of [...xs, deep]) age(x, 3);
    const p = J.plan(s.opts()), r = J.apply(p, s.opts());
    assert.deepEqual(r.errors, []);
    for (const x of xs) assert.equal(fs.existsSync(x), false, x);
    assert.ok(fs.existsSync(deep) && fs.existsSync(log), 'too deep to look, and the lap folder\'s own files stay');
    assert.deepEqual(ledger(s).map((l) => l.removed_build).filter(Boolean).sort(), xs.sort());
  } finally { scratch.rm(s.root); }
});

test('(d) a build folder outside any worktree is kept, each for its reason: no marker, another tool\'s marker, a file cargo did not write, young, a link, a hold, a lock, in use', () => {
  const s = sandbox();
  try {
    const T = threads(s), at = (n) => path.join(s.wts, n, 'target'), x = {};
    for (const k of ['nomark', 'pytest', 'notes', 'young', 'linked', 'held', 'locked', 'used', 'free']) x[k] = target(at('lap-' + k));
    fs.rmSync(path.join(x.nomark, 'CACHEDIR.TAG'));
    fs.writeFileSync(path.join(x.pytest, 'CACHEDIR.TAG'), J.CARGO_TAG + '\n# This file is a cache directory tag created by pytest.\n');
    put(path.join(x.notes, 'results.md'));
    put(path.join(x.free, 'x86_64-pc-windows-msvc', 'debug', '.fingerprint', 'a')); put(path.join(x.free, 'fast', '.fingerprint', 'a'));   // a triple and a custom profile are cargo's
    const out = put(path.join(s.root, 'precious', 'keep.txt')); fs.symlinkSync(path.dirname(out), path.join(x.linked, 'debug', 'l'), 'junction');
    scratch.hold(path.dirname(x.held), 'the build is the evidence');
    for (const [k, p] of Object.entries(x)) age(p, k === 'young' ? 0.5 : 3);
    fs.writeFileSync(path.join(s.data, 'heavy-run.lock'), JSON.stringify({ pid: 1, tree: path.dirname(x.locked), token: 't' }));
    T.thread(T.projects, LIVE, 0.1, [{ cmd: `CARGO_TARGET_DIR=${x.used} cargo test` }]);
    const p = J.plan(T.opts());
    assert.deepEqual(paths(p.classes.d), [x.free]);
    const why = Object.fromEntries(Object.entries(p.kept.d).flatMap(([r, ps]) => ps.map((q) => [q, r])));
    assert.match(why[x.notes], /did not write/); assert.match(why[x.young], /young/); assert.match(why[x.linked], /link/); assert.match(why[x.held], /hold/); assert.match(why[x.locked], /lock/); assert.match(why[x.used], /live pane/);
    J.apply(p, T.opts());
    for (const k of Object.keys(x)) assert.equal(fs.existsSync(x[k]), k !== 'free', k);
  } finally { scratch.rm(s.root); }
});

test('(d) a build folder that changes between the plan and the act is kept: work there since, a lock, a note put in it, its marker gone', () => {
  const s = sandbox();
  try {
    const T = threads(s), x = {}; for (const k of ['used', 'locked', 'noted', 'nomark']) { x[k] = target(path.join(s.wts, 'lap-' + k, 'target')); age(x[k], 3); }
    const p = J.plan(T.opts()); assert.equal(p.classes.d.length, 4);
    T.thread(T.projects, LIVE, 0, [{ cmd: `cd ${path.dirname(x.used)} && ls` }]);
    fs.writeFileSync(path.join(s.data, 'heavy-run.lock'), JSON.stringify({ pid: 1, tree: path.dirname(x.locked), token: 't' }));
    put(path.join(x.noted, 'n.md')); fs.rmSync(path.join(x.nomark, 'CACHEDIR.TAG')); for (const k of ['noted', 'nomark']) age(x[k], 3);
    const r = J.apply(p, T.opts());
    assert.equal(r.done.d.n, 0); for (const k of Object.keys(x)) assert.equal(fs.existsSync(x[k]), true, k);
    assert.match(whys(r), /live pane/);
  } finally { scratch.rm(s.root); }
});

test('(d) the build folder of a worktree somebody works in is kept', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-dw', true), t = target(path.join(w.wt, 'target')), T = threads(s); ageGit(w.wt, 3); age(t, 3);
    T.thread(T.projects, LIVE, 0.1, [{ cmd: `cd ${w.wt}` }]);
    assert.deepEqual(J.plan(T.opts()).kept.d['a live pane is working in it'], [t]);
  } finally { scratch.rm(s.root); }
});

test('benches and .build are never the janitor\'s: not planned under an owned folder, not as an owned folder, and refused at the act', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'plain', true), at = (...p) => path.join(s.wts, ...p);
    const bwt = at('benches', 'merge', 'wt'); git(w.repo, 'worktree', 'add', '-q', '-b', 'bench', bwt); ageWt(bwt, 9);
    const keepers = [target(at('.build', 'A')), target(at('benches', 'cargo', 'target')), target(path.join(s.scr, 'benches', 'x'))]; for (const k of keepers) age(k, 9);
    ageWt(w.wt, 9);
    const o = s.opts({ worktreesDirs: [s.wts, s.scr, at('benches'), path.join(s.scr, 'benches', 'x')] }), p = J.plan(o);
    assert.deepEqual([paths(p.classes.d), paths(p.classes.e)], [[], [w.wt]]);
    assert.ok(p.notes.some((n) => /benches/.test(n)), 'an owned folder that is a bench is refused and said');
    const forged = { at: p.at, classes: { a: [], b: [], c: [], d: keepers.map((k) => ({ path: k, root: path.dirname(k), lap: 'x', loose: true, bytes: 1 })), e: [{ path: bwt, root: s.wts, lap: 'benches', bytes: 1 }] } };
    const r = J.apply(forged, o);
    assert.equal(r.errors.length, 4); assert.ok(r.errors.every((e) => /never the janitor/.test(e.error)), JSON.stringify(r.errors));
    for (const k of [...keepers, bwt]) assert.equal(fs.existsSync(k), true, k);
  } finally { scratch.rm(s.root); }
});

test('(e) a landed, idle worktree inside a lap folder is removed, and the lap folder with its notes stays', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'home', true), inner = path.join(s.wts, 'lap-n', 'wt'), note = put(path.join(s.wts, 'lap-n', 'notes.md'));
    git(w.repo, 'worktree', 'add', '-q', '-b', 'inner', inner); ageWt(inner, 3);
    J.apply(J.plan(s.opts()), s.opts());
    assert.deepEqual([fs.existsSync(inner), fs.existsSync(note)], [false, true]);
  } finally { scratch.rm(s.root); }
});

test('(e) a commit that is only on this machine keeps the worktree, at the plan and at the act: a detached merge, whose patches git cherry calls landed', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-only', true);
    git(w.wt, 'checkout', '-q', '--detach'); git(w.wt, 'commit', '-q', '--allow-empty', '-m', 'side'); const side = git(w.wt, 'rev-parse', 'HEAD');
    git(w.wt, 'checkout', '-q', '--detach', 'main'); git(w.wt, 'merge', '-q', '--no-ff', '--no-commit', side); put(path.join(w.wt, 'a.txt'), 'settled by hand in the merge'); git(w.wt, 'add', 'a.txt'); git(w.wt, 'commit', '-q', '-m', 'merge');
    ageWt(w.wt, 3);
    const p = J.plan(s.opts({ removalFacts: (wt) => ({ ...J.removalFacts(wt), unlanded: 0 }) }));   // cherry's blind spot, stated
    assert.deepEqual(p.kept.e['a commit only on this machine'], [w.wt]);
    const e = { path: w.wt, root: s.wts, lap: 'lap-only', bytes: 1, main: w.repo }, r = J.apply({ at: p.at, classes: { e: [e] } }, s.opts({ removalFacts: (wt) => ({ ...J.removalFacts(wt), unlanded: 0 }) }));
    assert.equal(r.done.e.n, 0); assert.equal(fs.existsSync(w.wt), true);
    git(w.repo, 'update-ref', 'refs/remotes/origin/pushed', git(w.wt, 'rev-parse', 'HEAD'));
    assert.equal(J.removalFacts(w.wt).onlyHere, 0, 'control: on a remote branch it is not only here');
  } finally { scratch.rm(s.root); }
});

// ---- D762 janfix: what only a worktree remembers, a note in its build folder, one unreadable folder, the ledger line before the act ----
const OWN = 'a commit only its own history names';
/** The act, asked about `x` though no plan of now would name it: what it does alone. */
const actOn = (s, x, extra = {}) => J.apply({ at: new Date(NOW).toISOString(), classes: x }, s.opts(extra));
const entryE = (s, w) => ({ path: w.wt, root: s.wts, lap: path.basename(w.wt), bytes: 1, main: w.repo });
/** A commit made in the worktree that no branch, tag or remote holds. */
function looseCommit(w) {
  git(w.wt, 'checkout', '-q', '--detach'); put(path.join(w.wt, 'draft.txt')); git(w.wt, 'add', '.'); git(w.wt, 'commit', '-q', '-m', 'draft');
  return git(w.wt, 'rev-parse', 'HEAD');
}

test('(e) a commit only the worktree\'s own history names keeps it, at the plan and at the act', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-moved', true), c = looseCommit(w);
    git(w.wt, 'checkout', '-q', '--detach', 'main'); ageWt(w.wt, 5);
    const p = J.plan(s.opts());
    assert.deepEqual([paths(p.classes.e), p.kept.e[OWN]], [[], [w.wt]]);
    const r = actOn(s, { e: [entryE(s, w)] });
    assert.equal(r.done.e.n, 0); assert.equal(whys(r), 'changed since the plan');
    git(w.repo, 'tag', 'kept', c);
    assert.deepEqual(paths(J.plan(s.opts()).classes.e), [w.wt], 'control: a tag holds the commit, so the worktree may go');
  } finally { scratch.rm(s.root); }
});

test('(e) a commit only a ref of the worktree\'s own names keeps it', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-ref', true);
    git(w.wt, 'update-ref', 'refs/worktree/kept', git(w.wt, 'commit-tree', '-m', 'aside', 'HEAD^{tree}')); ageWt(w.wt, 5);
    assert.deepEqual(J.plan(s.opts()).kept.e[OWN], [w.wt]);
  } finally { scratch.rm(s.root); }
});

test('(e) a worktree whose history was cut short keeps a commit only the start of its first line names', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-cut', true); looseCommit(w); git(w.wt, 'checkout', '-q', '--detach', 'main');
    const log = path.join(git(w.wt, 'rev-parse', '--absolute-git-dir'), 'logs', 'HEAD'), lines = fs.readFileSync(log, 'utf8').trim().split('\n');
    fs.writeFileSync(log, lines.at(-1) + '\n'); ageWt(w.wt, 5);
    assert.deepEqual(J.plan(s.opts()).kept.e[OWN], [w.wt]);
  } finally { scratch.rm(s.root); }
});

test('(e) a worktree whose own history cannot be read is kept', () => {
  const s = sandbox(), real = fs.readFileSync;
  try {
    const w = repoWithWorktree(s, 'lap-shut', true); ageWt(w.wt, 5);
    fs.readFileSync = (p, ...a) => { if (/[\\/]logs[\\/]HEAD$/.test(String(p))) throw Object.assign(new Error('shut'), { code: 'EACCES' }); return real(p, ...a); };
    const p = J.plan(s.opts()); fs.readFileSync = real;
    assert.deepEqual([paths(p.classes.e), p.kept.e[OWN]], [[], [w.wt]]);
    assert.deepEqual(paths(J.plan(s.opts()).classes.e), [w.wt], 'control: readable, it goes');
  } finally { fs.readFileSync = real; scratch.rm(s.root); }
});

test('GUARD (e) a commit git has already tidied away does not keep a worktree for ever', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-gone', true), log = path.join(git(w.wt, 'rev-parse', '--absolute-git-dir'), 'logs', 'HEAD');
    fs.appendFileSync(log, `${'ab'.repeat(20)} ${git(w.wt, 'rev-parse', 'HEAD')} t <t@t> 1700000000 +0000\tcheckout: back\n`); ageWt(w.wt, 5);
    assert.deepEqual(paths(J.plan(s.opts()).classes.e), [w.wt]);
  } finally { scratch.rm(s.root); }
});

test('(e) a note saved in a worktree\'s build folder keeps the worktree, and the report names the note', () => {
  const s = sandbox();
  try {
    const w = ignoringWorktree(s, 'lap-note'), note = put(path.join(target(path.join(w.wt, 'target')), 'findings.md'), 'the only copy'); ageWt(w.wt, 5);
    const p = J.plan(s.opts()), lines = []; J.report(p, (l) => lines.push(l));
    assert.deepEqual(paths(p.classes.e), []);
    assert.ok(lines.some((l) => l.includes('target/findings.md') && !l.includes('a.rlib')), lines.join('\n'));
    const r = actOn(s, { e: [entryE(s, w)] });
    assert.equal(fs.existsSync(note), true); assert.match(whys(r), /findings\.md/);
  } finally { scratch.rm(s.root); }
});

test('(d) a note saved in the build folder of a worktree that stays keeps the build folder, at the plan and at the act', () => {
  const s = sandbox();
  try {
    const w = ignoringWorktree(s, 'lap-stays'), t = target(path.join(w.wt, 'target')); put(path.join(w.wt, 'loose.txt')); ageWt(w.wt, 5);
    const before = J.plan(s.opts()); assert.deepEqual(paths(before.classes.d), [t], 'control: without a note it goes');
    const note = put(path.join(t, 'findings.md'), 'the only copy'); ageWt(w.wt, 5);
    assert.deepEqual(J.plan(s.opts()).kept.d['something in it that cargo did not write'], [t]);
    const r = J.apply(before, s.opts());
    assert.equal(fs.existsSync(note), true); assert.match(whys(r), /did not write/);
  } finally { scratch.rm(s.root); }
});

test('(d)(e) a build folder that cannot be read keeps itself and its worktree, and the rest of the plan stands', () => {
  const s = sandbox(), real = fs.readdirSync;
  try {
    const [shut, stays, free] = ['lap-shut', 'lap-stays', 'lap-free'].map((n) => ignoringWorktree(s, n));
    const t = [shut, stays].map((w) => target(path.join(w.wt, 'target'))); put(path.join(stays.wt, 'loose.txt')); for (const w of [shut, stays, free]) ageWt(w.wt, 5);
    fs.readdirSync = (p, ...rest) => { if (t.includes(path.resolve(String(p)))) throw Object.assign(new Error('shut'), { code: 'EACCES' }); return real(p, ...rest); };
    const p = J.plan(s.opts());
    assert.deepEqual([paths(p.classes.e), paths(p.classes.d)], [[free.wt], []]);
    assert.match(J.removalFacts(shut.wt).ignored.join(), /target.*could not be read/);
  } finally { fs.readdirSync = real; scratch.rm(s.root); }
});

/** What the ledger says of one kind of removal, in order: [[key, path], ...]. */
const told = (s, kind) => ledger(s).flatMap((l) => Object.keys(l).filter((k) => k.endsWith('_' + kind)).map((k) => [k, l[k]]));

test('(e) git refusing a removal leaves two ledger lines: what was to go with its HEAD, and that it did not', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-refused', true); put(path.join(w.wt, 'wip.txt')); ageWt(w.wt, 5);
    const r = actOn(s, { e: [entryE(s, w)] }, { removalFacts: (wt) => ({ ...J.removalFacts(wt), clean: true }) });
    assert.equal(r.errors.length, 1);
    assert.deepEqual(told(s, 'worktree'), [['removing_worktree', w.wt], ['not_removed_worktree', w.wt]]);
    const [before, after] = ledger(s);
    assert.deepEqual([before.head, before.branch], [git(w.wt, 'rev-parse', 'HEAD'), 'b-lap-refused']);
    assert.equal(after.still_listed, true); assert.ok(after.why);
  } finally { scratch.rm(s.root); }
});

test('(e) a removal that fails half-way can be undone from the ledger', { skip: process.platform !== 'win32' && 'only Windows holds a folder a program stands in' }, async () => {
  const s = sandbox(); let child;
  try {
    const w = repoWithWorktree(s, 'lap-half', true), sub = path.join(w.wt, 'sub');
    put(path.join(sub, 't.txt')); git(w.wt, 'add', '.'); git(w.wt, 'commit', '-q', '-m', 'sub'); git(w.repo, 'merge', '-q', 'b-lap-half'); ageWt(w.wt, 5);
    child = require('child_process').spawn(process.execPath, ['-e', 'console.log(1); setTimeout(() => {}, 60000)'], { cwd: sub, stdio: ['ignore', 'pipe', 'ignore'] });
    await new Promise((go) => child.stdout.once('data', go));
    const r = J.apply(J.plan(s.opts()), s.opts());
    assert.match(r.errors[0].error, /part of it is gone/);
    const line = ledger(s).find((l) => l.not_removed_worktree); assert.equal(line.still_listed, false);
    child.kill(); await new Promise((go) => child.once('exit', go)); scratch.rm(w.wt);
    git(line.repo, 'worktree', 'add', '-q', '--detach', line.not_removed_worktree, line.head);
    assert.equal(fs.existsSync(path.join(sub, 't.txt')), true);
  } finally { if (child) child.kill(); scratch.rm(s.root); }
});

test('(d)(f) the ledger names a build folder and a blob before they go, and says after what came of it', () => {
  const s = sandbox();
  try {
    const t = target(path.join(s.wts, 'lap-t', 'target')); age(t, 5); const b = blobOf(s, 'told', { unlinked: true });
    let atD, atF;
    justBefore(t, () => { atD = told(s, 'build'); }, () => J.apply(J.plan(s.opts()), s.opts()));
    justBefore(b.blob, () => { atF = told(s, 'blob'); }, () => actOn(s, { f: J.plan(s.opts({ now: FNOW })).classes.f }, { now: FNOW }));
    assert.deepEqual([atD, atF], [[['removing_build', t]], [['removing_blob', b.blob]]]);
    assert.deepEqual([told(s, 'build').at(-1), told(s, 'blob').at(-1)], [['removed_build', t], ['removed_blob', b.blob]]);
  } finally { scratch.rm(s.root); }
});

test('(d) a build folder that changed at the last moment is put back, and the ledger says it was not removed', () => {
  const s = sandbox();
  try {
    const t = target(path.join(s.wts, 'lap-back', 'target')); age(t, 5);
    justBefore(t, () => put(path.join(t, 'debug', 'new.o')), () => J.apply(J.plan(s.opts()), s.opts()));
    assert.equal(fs.existsSync(t), true);
    assert.deepEqual(told(s, 'build'), [['removing_build', t], ['not_removed_build', t]]);
  } finally { scratch.rm(s.root); }
});

test('(d) a build folder only part of which could be deleted is said in the ledger', () => {
  const s = sandbox(), real = fs.rmSync;
  try {
    const t = target(path.join(s.wts, 'lap-part', 'target')); age(t, 5); const p = J.plan(s.opts());
    fs.rmSync = (q, ...a) => { if (String(q).startsWith(t + '.removing-')) throw Object.assign(new Error('busy'), { code: 'EBUSY' }); return real(q, ...a); };
    const r = J.apply(p, s.opts()); fs.rmSync = real;
    assert.equal(r.errors.length, 1);
    assert.match(ledger(s).find((l) => l.not_removed_build).why, /only part of/);
  } finally { fs.rmSync = real; scratch.rm(s.root); }
});

test('(e) a commit on a local branch that was never pushed keeps the worktree at the act, though a branch holds it', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-branch', true);
    git(w.wt, 'commit', '-q', '--allow-empty', '-m', 'settled by hand'); ageWt(w.wt, 5);
    const facts = (wt) => ({ ...J.removalFacts(wt), unlanded: 0 });   // cherry's blind spot, stated
    assert.deepEqual([facts(w.wt).onlyHere, facts(w.wt).ownOnly], [1, 0], 'only the first of the two questions sees it');
    assert.equal(whys(actOn(s, { e: [entryE(s, w)] }, { removalFacts: facts })), 'changed since the plan');
    assert.equal(fs.existsSync(w.wt), true);
  } finally { scratch.rm(s.root); }
});

// ---- D763: the worktree's own git folder may hold only what git normally has there ----
const ODD = 'something unusual in its git folder';
const gitDirOf = (w) => git(w.wt, 'rev-parse', '--absolute-git-dir');
/** Kept at the plan and at the act, though git calls it clean; and both name `name`, the thing in the folder. */
function keptFor(s, w, name) {
  assert.equal(git(w.wt, 'status', '--porcelain'), '', 'control: git calls it clean'); ageWt(w.wt, 5);   // in this order: a status rewrites the index, which makes it young
  const p = J.plan(s.opts()), lines = []; J.report(p, (l) => lines.push(l));
  assert.deepEqual([paths(p.classes.e), p.kept.e[ODD]], [[], [w.wt]]);
  assert.ok(lines.some((l) => l.includes(w.wt) && l.includes(name)), lines.join('\n'));
  const r = actOn(s, { e: [entryE(s, w)] });
  assert.equal(fs.existsSync(w.wt), true); assert.ok(whys(r).includes(name), whys(r));
}

test('(e) a rebase stopped with an autostash keeps the worktree: the edit is named only in its git folder', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-rebase', false); git(w.repo, 'merge', '-q', 'b-lap-rebase'); fs.writeFileSync(path.join(w.wt, 'a.txt'), 'my uncommitted edit');
    git(w.wt, '-c', "sequence.editor=sed -i '1i break'", 'rebase', '-q', '-i', '--autostash', 'HEAD~1');
    assert.equal(fs.existsSync(path.join(gitDirOf(w), 'rebase-merge', 'autostash')), true, 'control: the edit is set aside there');
    keptFor(s, w, 'rebase-merge');
  } finally { scratch.rm(s.root); }
});

test('(e) a merge stopped with an autostash keeps the worktree', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-merge', true);
    git(w.repo, 'checkout', '-q', '-b', 'side'); put(path.join(w.repo, 'side.txt')); git(w.repo, 'add', '.'); git(w.repo, 'commit', '-q', '-m', 'side'); git(w.repo, 'checkout', '-q', 'main');
    git(w.wt, 'commit', '-q', '--allow-empty', '-m', 'own'); git(w.repo, 'merge', '-q', 'b-lap-merge'); fs.writeFileSync(path.join(w.wt, 'a.txt'), 'my uncommitted edit');
    git(w.wt, 'merge', '-q', '--autostash', '--no-commit', '-s', 'ours', 'side');
    assert.equal(fs.existsSync(path.join(gitDirOf(w), 'MERGE_AUTOSTASH')), true, 'control: the edit is set aside there');
    keptFor(s, w, 'MERGE_AUTOSTASH');
  } finally { scratch.rm(s.root); }
});

test('(e) a git am that stopped on a patch keeps the worktree: the patch may be nowhere else', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-am', true), patch = path.join(s.root, 'x.patch');
    fs.writeFileSync(patch, 'From ' + '0'.repeat(40) + ' Mon Sep 17 00:00:00 2001\nFrom: t <t@t>\nDate: Mon, 1 Jan 2024 00:00:00 +0000\nSubject: [PATCH] x\n\n---\n a.txt | 2 +-\n\ndiff --git a/a.txt b/a.txt\n--- a/a.txt\n+++ b/a.txt\n@@ -1 +1 @@\n-nomatch\n+b\n');
    assert.throws(() => git(w.wt, 'am', '-q', patch)); fs.rmSync(patch);
    assert.equal(fs.existsSync(path.join(gitDirOf(w), 'rebase-apply', '0001')), true, 'control: the patch is there');
    keptFor(s, w, 'rebase-apply');
  } finally { scratch.rm(s.root); }
});

for (const name of ['NAME_NOBODY_KNOWS', 'info/a-note.txt', 'logs/a-note.txt', 'refs/a-note.txt', 'an-empty-folder/']) test(`(e) a name nobody has heard of in its git folder keeps the worktree: ${name}`, () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-odd', true), at = path.join(gitDirOf(w), name);
    if (name.endsWith('/')) fs.mkdirSync(at); else put(at);
    keptFor(s, w, name.replace(/\/$/, ''));
  } finally { scratch.rm(s.root); }
});

test('(e) a git folder part of which cannot be read keeps the worktree', () => {
  const s = sandbox(), real = fs.readdirSync;
  try {
    const w = repoWithWorktree(s, 'lap-shut-info', true), info = path.join(gitDirOf(w), 'info'); fs.mkdirSync(info); ageWt(w.wt, 5);
    fs.readdirSync = (p, ...rest) => { if (path.resolve(String(p)) === path.resolve(info)) throw Object.assign(new Error('shut'), { code: 'EACCES' }); return real(p, ...rest); };
    const p = J.plan(s.opts()); fs.readdirSync = real;
    assert.deepEqual([paths(p.classes.e), p.kept.e[ODD]], [[], [w.wt]]);
    assert.deepEqual(paths(J.plan(s.opts()).classes.e), [w.wt], 'control: readable, it goes');
  } finally { fs.readdirSync = real; scratch.rm(s.root); }
});

test('GUARD (e) what git normally has in a worktree\'s folder does not keep it: a sparse checkout, a fetch, and the empty refs newer git makes', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-plain', true), gd = gitDirOf(w);
    git(w.wt, 'sparse-checkout', 'set', '--no-cone', '/a.txt'); git(w.wt, 'fetch', '-q', w.repo, 'main'); git(w.wt, 'reset', '-q', '--hard'); fs.mkdirSync(path.join(gd, 'refs'), { recursive: true });
    git(w.wt, 'commit', '-q', '--allow-empty', '-m', 'mine'); git(w.repo, 'merge', '-q', 'b-lap-plain'); ageWt(w.wt, 5);
    for (const n of ['info/sparse-checkout', 'config.worktree', 'FETCH_HEAD', 'ORIG_HEAD', 'COMMIT_EDITMSG', 'refs']) assert.equal(fs.existsSync(path.join(gd, n)), true, 'control: ' + n);
    assert.deepEqual(paths(J.plan(s.opts()).classes.e), [w.wt]);
  } finally { scratch.rm(s.root); }
});

// ---- D763 fix2: an edit git was told not to look at ----
/** An edit to a.txt that git itself calls clean: kept at the plan and at the act. */
function keptUnseen(s, w) {
  fs.writeFileSync(path.join(w.wt, 'a.txt'), 'my edit, nowhere else');
  assert.equal(git(w.wt, 'status', '--porcelain', '--untracked-files=all'), '', 'control: git calls it clean'); ageWt(w.wt, 5);
  const p = J.plan(s.opts());
  assert.deepEqual([paths(p.classes.e), p.kept.e['not clean']], [[], [w.wt]]);
  assert.equal(whys(actOn(s, { e: [entryE(s, w)] })), 'changed since the plan');
  assert.equal(fs.readFileSync(path.join(w.wt, 'a.txt'), 'utf8'), 'my edit, nowhere else');
}

for (const flag of ['--assume-unchanged', '--skip-worktree']) test(`(e) an edit to a file marked ${flag} keeps the worktree`, () => {
  const s = sandbox();
  try { const w = repoWithWorktree(s, 'lap-flag', true); git(w.wt, 'update-index', flag, 'a.txt'); keptUnseen(s, w); } finally { scratch.rm(s.root); }
});

test('(e) an edit that a file watcher does not report keeps the worktree', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-watch', true), hook = put(path.join(s.root, 'watch.sh'), '#!/bin/sh\nprintf "tok\\0"\n'); fs.chmodSync(hook, 0o755);
    git(w.repo, 'config', 'core.fsmonitor', hook.replace(/\\/g, '/')); git(w.wt, 'status'); git(w.wt, 'status');   // the first asks the watcher, the second trusts it
    keptUnseen(s, w);
  } finally { scratch.rm(s.root); }
});

test('GUARD (e) a plain sparse checkout goes, in a repository whose list of files is over a megabyte', () => {
  const s = sandbox();
  try {
    const w = repoWithWorktree(s, 'lap-wide', true), blob = git(w.wt, 'rev-parse', 'HEAD:a.txt'), long = 'n'.repeat(200);
    git(w.wt, 'sparse-checkout', 'set', '--no-cone', '/a.txt');
    const input = Array.from({ length: 6000 }, (_, i) => `100644 ${blob}\twide/${i}-${long}\n`).join('');   // only in the index: none of them is ever written to disk
    assert.equal(spawnSync('git', ['update-index', '--index-info'], { cwd: w.wt, input }).status, 0);
    git(w.wt, 'reset', '-q', '--hard', git(w.wt, 'commit-tree', '-p', 'HEAD', '-m', 'wide', git(w.wt, 'write-tree')));
    git(w.repo, 'update-ref', 'refs/heads/main', git(w.wt, 'rev-parse', 'HEAD')); ageWt(w.wt, 5);
    assert.equal(fs.existsSync(path.join(w.wt, 'wide')), false, 'control: sparse');
    assert.deepEqual(paths(J.plan(s.opts()).classes.e), [w.wt]);
  } finally { scratch.rm(s.root); }
});

test('(e) a list of files that git cannot give keeps the worktree', () => {
  const s = sandbox(), cp = require('child_process');
  try {
    const w = repoWithWorktree(s, 'lap-nolist', true); ageWt(w.wt, 5);
    // janitor.js took spawnSync when it was loaded, so a copy is loaded with a git that fails this one question
    const real = cp.spawnSync, at = require.resolve('./janitor.js'), kept = require.cache[at]; delete require.cache[at];
    cp.spawnSync = (c, a, o) => (a.includes('ls-files') && a.includes('-v') ? { status: 128, stdout: '' } : real(c, a, o));
    let clean; try { clean = require('./janitor.js').removalFacts(w.wt).clean; } finally { cp.spawnSync = real; require.cache[at] = kept; }
    assert.deepEqual([clean, J.removalFacts(w.wt).clean], [false, true]);
  } finally { scratch.rm(s.root); }
});

test('(e) a sparse file that cannot be asked after keeps the worktree', () => {
  const s = sandbox(), real = fs.lstatSync;
  try {
    const w = repoWithWorktree(s, 'lap-shut-file', true), shut = path.join(w.wt, 'b.txt');
    put(shut); git(w.wt, 'add', '.'); git(w.wt, 'commit', '-q', '-m', 'b'); git(w.repo, 'merge', '-q', 'b-lap-shut-file');
    git(w.wt, 'sparse-checkout', 'set', '--no-cone', '/a.txt'); ageWt(w.wt, 5);
    fs.lstatSync = (p, ...rest) => { if (path.resolve(String(p)) === shut) throw Object.assign(new Error('shut'), { code: 'EPERM' }); return real(p, ...rest); };
    const p = J.plan(s.opts()); fs.lstatSync = real;
    assert.deepEqual([paths(p.classes.e), p.kept.e['not clean']], [[], [w.wt]]);
    assert.deepEqual(paths(J.plan(s.opts()).classes.e), [w.wt], 'control: when it can be asked, it goes');
  } finally { fs.lstatSync = real; scratch.rm(s.root); }
});

// ---- D841: THE ARCHIVE. Finished work is moved to the archive drive by itself, whole, and nothing is ever on neither drive. ----
const filesOf = (d) => { const out = {}; const go = (x) => { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const p = path.join(x, e.name); if (e.isDirectory()) go(p); else out[path.relative(d, p).split(path.sep).join('/')] = fs.readFileSync(p, 'utf8'); } }; go(d); return out; };
/** A sandbox with its archive there, one idle build folder and one finished lap folder that holds what a seat's seal would drop or pack. */
function archiveBox(extra = {}) {
  const s = sandbox(); fs.mkdirSync(s.arch);
  s.build = target(path.join(s.scr, '.build', 'Q'));
  s.lap = path.join(s.scr, 'q-d1-lap'); put(path.join(s.lap, 'run.log'), 'the figures'); put(path.join(s.lap, 'node_modules', 'x', 'i.js'), 'x'); target(path.join(s.lap, 'target')); fs.mkdirSync(path.join(s.lap, 'empty'));
  s.o = (x = {}) => s.opts({ free: () => 1e13, ...extra, ...x });
  age(s.build, 4); age(s.lap, 8);
  return s;
}
const inArchive = (s) => ({ build: path.join(s.arch, '2026-10-10-build-folders', 'Q'), lap: path.join(s.laps, 'q-d1-lap') });
const sealedFiles = (d) => { const f = filesOf(d); delete f['SEAL.json']; return f; };
const whyKept = (p, d) => Object.entries(p.archiveKept).filter(([, xs]) => xs.some((x) => x.path === d)).map(([w]) => w).join();

test('archive: an idle build folder and a finished lap folder are moved whole, build output and all, and each move is a ledger line before and after', async () => {
  const s = archiveBox();
  try {
    const was = { build: filesOf(s.build), lap: filesOf(s.lap) }, to = inArchive(s);
    fs.chmodSync(path.join(s.lap, 'run.log'), 0o444);
    const r = await J.archive(J.plan(s.o()), s.o());
    assert.deepEqual([r.errors, r.skipped, r.n], [[], [], 2]);
    assert.equal(fs.existsSync(s.build), false); assert.ok(fs.lstatSync(s.lap).isSymbolicLink(), 'a junction stays at the old path');
    assert.deepEqual({ build: sealedFiles(to.build), lap: sealedFiles(to.lap) }, was);
    assert.ok(fs.existsSync(path.join(to.lap, 'empty')));
    assert.deepEqual(ledger(s).map((l) => Object.keys(l)[1] + ' ' + path.basename(l.archiving || l.archived)), ['archiving q-d1-lap', 'archived q-d1-lap', 'archiving Q', 'archived Q']);
  } finally { scratch.rm(s.root); }
});

test('archive: the plan alone moves nothing, and apply() leaves the archive to archive()', () => {
  const s = archiveBox();
  try {
    const p = J.plan(s.o()); J.apply(p, s.o());
    assert.deepEqual([paths(p.archive), fs.existsSync(s.build), fs.existsSync(s.lap), fs.readdirSync(s.arch)], [[s.build, s.lap].sort(), true, true, []]);
  } finally { scratch.rm(s.root); }
});

test('archive: young ones stay, a build under 2 days and a lap under 3', () => {
  const s = archiveBox();
  try {
    age(s.build, 1.9); age(s.lap, 2.9); const p = J.plan(s.o());
    assert.deepEqual([p.archive, whyKept(p, s.build), whyKept(p, s.lap)], [[], 'young', 'young']);
  } finally { scratch.rm(s.root); }
});

test('archive: a folder that is no lap\'s stays: benches, .store, and a name with no seat\'s letter', () => {
  const s = archiveBox();
  try {
    for (const n of ['benches', '.store', '.tools', 'readme-old', 'memory-backup']) { put(path.join(s.scr, n, 'f.txt')); age(path.join(s.scr, n), 90); }
    assert.deepEqual(paths(J.plan(s.o()).archive), [s.build, s.lap].sort());
  } finally { scratch.rm(s.root); }
});

for (const [what, spoil, why] of [
  ['a lap somebody works in', (s) => ({ paneText: () => `ls ${s.lap}/run.log` }), /live pane/],
  ['a lap a carry names', (s) => { put(path.join(s.exo, 'pinned', 'Q.md'), 'His ear has not judged it: `C:/x/q-d1-lap/index.html`.'); }, /carry/],
  ['a lap a heavy-run lock is held in', (s) => { put(path.join(s.data, 'heavy-run.lock'), JSON.stringify({ pid: 1, tree: s.lap, token: 't' })); }, /lock/],
  ['a lap on hold', (s) => { scratch.hold(s.lap, 'evidence'); age(s.lap, 8); }, /hold/],
  ['a lap with a link inside', (s) => { fs.symlinkSync(s.exo, path.join(s.lap, 'l'), 'junction'); }, /link/],
  ['a lap with a worktree inside that git knows', (s) => { const w = repoWithWorktree(s, 'home', true); git(w.repo, 'worktree', 'add', '-q', '-b', 'in', path.join(s.lap, 'deep', 'wt')); age(s.lap, 8); }, /git still knows/],
  ['a lap with a repository of its own', (s) => { git(s.lap, 'init', '-q'); age(s.lap, 8); }, /git still knows/],
  ['a lap the archive drive has no room for', () => ({ free: () => 20 * 2 ** 30 }), /no room/],
]) {
  test('archive: ' + what + ' stays', async () => {
    const s = archiveBox();
    try {
      const x = spoil(s) || {}; const top = new Date(NOW - 8 * DAY); fs.utimesSync(s.lap, top, top);
      const p = J.plan(s.o(x)); await J.archive(p, s.o(x));
      assert.match(whyKept(p, s.lap), why); assert.equal(fs.readFileSync(path.join(s.lap, 'run.log'), 'utf8'), 'the figures');
    } finally { scratch.rm(s.root); }
  });
}

test('archive: a build folder a command names stays, and a seat\'s letter alone in a command does not keep one', () => {
  const s = archiveBox();
  try {
    assert.deepEqual(paths(J.plan(s.o({ paneText: () => 'git log q; cd /c/q' })).archive), [s.build, s.lap].sort());
    assert.match(whyKept(J.plan(s.o({ paneText: () => 'CARGO_TARGET_DIR=C:/scr/.build/Q cargo test' })), s.build), /live pane/);
  } finally { scratch.rm(s.root); }
});

test('archive: a carry that cannot be read moves nothing, and the rest of the plan stands', () => {
  const s = archiveBox();
  try {
    fs.mkdirSync(path.join(s.exo, 'pinned', 'Q.md'), { recursive: true }); put(path.join(s.tmp, 'jt-AbC123', 'f')); age(path.join(s.tmp, 'jt-AbC123'), 3);
    const p = J.plan(s.o());
    assert.deepEqual([p.archive, p.classes.a.length], [[], 1]); assert.ok(p.notes.some((n) => /archive is not run/.test(n)));
  } finally { scratch.rm(s.root); }
});

test('archive: nothing is moved while a timing hold stands or the archive is not there, at the plan and at the act, and it is said', async () => {
  const s = archiveBox();
  try {
    const p = J.plan(s.o()), hold = path.join(s.data, 'heavy-run.hold');
    put(hold, '{}');
    const q = J.plan(s.o()); assert.equal(q.archive.length, 0); assert.ok(q.notes.some((n) => /heavy-run\.hold/.test(n)));
    const r = await J.archive(p, s.o()); assert.deepEqual([r.n, r.errors, r.skipped.length], [0, [], 2]); fs.rmSync(hold);
    fs.rmdirSync(s.arch);
    const q2 = J.plan(s.o()); assert.equal(q2.archive.length, 0); assert.ok(q2.notes.some((n) => /is not there/.test(n)));
    assert.equal((await J.archive(p, s.o())).n, 0); assert.equal(fs.existsSync(s.arch), false, 'an absent archive is never made');
    assert.equal(fs.existsSync(s.lap) && fs.existsSync(s.build), true);
  } finally { scratch.rm(s.root); }
});

test('archive: a copy that does not agree leaves the folder as it was, leaves no half copy, and is said', async () => {
  const s = archiveBox();
  try {
    const was = filesOf(s.lap), p = J.plan(s.o()); p.archive = p.archive.filter((x) => x.kind === 'lap');
    const r = await J.archive(p, s.o({ afterCopy: (d) => fs.writeFileSync(path.join(d, 'run.log'), 'the figurez') }));
    assert.deepEqual([r.n, r.errors.length, filesOf(s.lap), fs.readdirSync(s.laps)], [0, 1, was, []]);
    assert.match(ledger(s).find((l) => l.not_archived).why, /verify/);
  } finally { scratch.rm(s.root); }
});

test('archive: a folder written to after the plan, or worked in since, stays', async () => {
  const s = archiveBox();
  try {
    const p = J.plan(s.o()); put(path.join(s.lap, 'late.txt'), 'new'); age(s.lap, 8);
    const r = await J.archive(p, s.o({ paneText: () => 'ls C:/x/.build/Q' }));
    assert.deepEqual([r.n, fs.existsSync(path.join(s.lap, 'late.txt')), fs.existsSync(s.build)], [0, true, true]);
    assert.match(whys(r), /changed since the plan/); assert.match(whys(r), /live pane/);
  } finally { scratch.rm(s.root); }
});

test('archive: a build output written while the folder is being copied keeps it', async () => {
  const s = archiveBox();
  try {
    const late = path.join(s.lap, 'target', 'debug', 'late.rlib'), p = J.plan(s.o()); p.archive = p.archive.filter((x) => x.kind === 'lap');
    const r = await J.archive(p, s.o({ afterCopy: () => put(late, 'late') }));
    assert.deepEqual([r.n, fs.readFileSync(late, 'utf8'), fs.readdirSync(s.laps)], [0, 'late', []]);
  } finally { scratch.rm(s.root); }
});

test('archive: a second folder of a name that went before goes beside it, and neither is lost', async () => {
  const s = archiveBox();
  try {
    await J.archive(J.plan(s.o()), s.o()); fs.rmdirSync(s.lap); put(path.join(s.lap, 'run.log'), 'the second'); age(s.lap, 8);
    await J.archive(J.plan(s.o()), s.o());
    assert.deepEqual([fs.readFileSync(path.join(s.laps, 'q-d1-lap', 'run.log'), 'utf8'), fs.readFileSync(path.join(s.laps, 'q-d1-lap~2', 'run.log'), 'utf8')], ['the figures', 'the second']);
  } finally { scratch.rm(s.root); }
});

test('archive: a folder that does not fit in the time left is not begun, and a smaller one still goes', async () => {
  const s = archiveBox();
  try {
    const p = J.plan(s.o()); p.archive.find((x) => x.kind === 'build').bytes = 1; const big = p.archive.find((x) => x.kind === 'lap');
    const r = await J.archive(p, s.o({ began: Date.now() - 50 * 60 * 1000 })); assert.equal(r.n, 0); assert.match(whys(r), /no time left/);
    const q = J.plan(s.o()); q.archive.find((x) => x.path === big.path).bytes = 1e12;
    assert.deepEqual((await J.archive(q, s.o())).moved.map((x) => x.path), [s.build]);
  } finally { scratch.rm(s.root); }
});

// The three places a kill can fall. DEAD is the id of a process that has ended.
const DEAD = spawnSync(process.execPath, ['-e', '']).pid;
test('archive, killed while copying: the folder is whole, and the next run clears the half copy and moves it', async () => {
  const s = archiveBox();
  try {
    const was = filesOf(s.lap); put(path.join(s.laps, 'q-d1-lap.partial-' + DEAD, 'run.log'), 'the fig');
    J.settleArchive(s.o()); await J.archive(J.plan(s.o()), s.o());
    assert.deepEqual([fs.readdirSync(s.laps).sort(), sealedFiles(inArchive(s).lap)], [['q-d1-lap', 'seal.jsonl'], was]);
  } finally { scratch.rm(s.root); }
});

test('archive, killed after the folder was moved aside and before its seal stood: the next run puts it back and moves it', async () => {
  const s = archiveBox();
  try {
    const was = filesOf(s.lap); fs.renameSync(s.lap, s.lap + '.removing-' + DEAD + '-0a1b2c3d');
    assert.deepEqual(J.settleArchive(s.o(), true).map((x) => x.did), ['put back']); assert.equal(fs.existsSync(s.lap), false, 'a dry look moves nothing');
    J.settleArchive(s.o()); assert.deepEqual(filesOf(s.lap), was);
    await J.archive(J.plan(s.o()), s.o()); assert.deepEqual(sealedFiles(inArchive(s).lap), was);
  } finally { scratch.rm(s.root); }
});

test('archive, killed while the original was being removed: the next run removes the rest, for a lap and for a build', async () => {
  const s = archiveBox();
  try {
    await J.archive(J.plan(s.o()), s.o()); const asides = [s.lap, s.build].map((d) => d + '.removing-' + DEAD + '-0a1b2c3d');
    put(path.join(asides[0], 'run.log'), 'the figures'); put(path.join(asides[1], 'debug', 'deps', 'a.rlib'), 'y'.repeat(1000));
    assert.deepEqual(J.settleArchive(s.o()).map((x) => x.did), ['removed', 'removed']);
    assert.deepEqual(asides.map((d) => fs.existsSync(d)), [false, false]);
  } finally { scratch.rm(s.root); }
});

test('archive, killed: what is moved aside stays when a file in it is not in the seal, or the seal\'s own copy is damaged, or the process still runs', async () => {
  const s = archiveBox();
  try {
    await J.archive(J.plan(s.o()), s.o()); const aside = s.lap + '.removing-' + DEAD + '-0a1b2c3d', sealed = path.join(inArchive(s).lap, 'run.log');
    put(path.join(aside, 'run.log'), 'other words'); assert.deepEqual(J.settleArchive(s.o()).map((x) => x.did), ['left']);
    put(path.join(aside, 'run.log'), 'the figures'); fs.writeFileSync(sealed, 'damaged'); assert.deepEqual(J.settleArchive(s.o()).map((x) => x.did), ['left']);
    fs.writeFileSync(sealed, 'the figures'); const live = s.lap + '.removing-' + process.ppid + '-0a1b2c3d'; fs.renameSync(aside, live);
    assert.deepEqual(J.settleArchive(s.o()), []); assert.equal(fs.existsSync(path.join(live, 'run.log')), true);
  } finally { scratch.rm(s.root); }
});

test('archive: a seal in the archive comes back whole with unseal, build output too', async () => {
  const s = archiveBox();
  try {
    const was = filesOf(s.lap); await J.archive(J.plan(s.o()), s.o());
    fs.rmdirSync(s.lap); await scratch.unseal(inArchive(s).lap, s.lap, { root: s.scr }); assert.deepEqual(filesOf(s.lap), was);
  } finally { scratch.rm(s.root); }
});

test('low disk: under 60 GB free is one ledger line with the largest folders left, once a day; at 60 GB there is none', () => {
  const s = archiveBox();
  try {
    put(path.join(s.scr, 'q-big', 'f'), 'z'.repeat(9000)); const p = J.plan(s.o()), low = (free, gone) => J.lowDisk(p, s.o({ free: () => free }), gone);
    assert.equal(low(60 * 2 ** 30), null);
    const l = low(60 * 2 ** 30 - 1, [s.build]);
    assert.deepEqual(l.largest.map((x) => x.path), [path.join(s.scr, 'q-big'), s.lap]);
    assert.deepEqual([J.sayLowDisk(l, s.o()), J.sayLowDisk(l, s.o({ now: NOW + 0.5 * DAY })), J.sayLowDisk(l, s.o({ now: NOW + 0.9 * DAY }))], [true, false, true]);
    assert.equal(ledger(s).filter((x) => x.low_disk).length, 2);
  } finally { scratch.rm(s.root); }
});

// ---- D849: C: empties itself. The scratch root as an owned folder, a lock that says where its run works, the wait, the first night ----
const lockFile = (s, rec, n = '') => put(path.join(s.data, `heavy-run${n}.lock`), JSON.stringify({ pid: process.pid, token: 't', ...rec }));
/** Two landed, idle worktrees in the scratch root, which is an owned folder here. */
function scratchBox(names = ['q-one', 'q-two']) {
  const s = archiveBox(); s.wtsWas = s.wts; s.wts = s.scr; const w = names.map((n) => repoWithWorktree(s, n, true)); for (const x of w) ageWt(x.wt, 3);
  s.w = w.map((x) => x.wt); s.repos = w.map((x) => x.repo); s.p = (x = {}) => s.o({ worktreesDir: s.wtsWas, worktreesDirs: [s.wtsWas, s.scr], ...x });
  return s;
}
test('D849 the scratch root as an owned folder: a landed, clean, idle worktree in it is removed, its branch kept, and never moved as a folder', async () => {
  const s = scratchBox(); try {
    const p = J.plan(s.p()); assert.deepEqual(paths(p.classes.e), [...s.w].sort()); assert.ok(s.w.every((w) => !p.archive.some((x) => x.path === w)));
    J.apply(p, s.p()); assert.ok(s.w.every((w) => !fs.existsSync(w))); assert.match(git(s.repos[0], 'branch', '--list', 'b-q-one'), /b-q-one/);
  } finally { scratch.rm(s.root); }
});
test('D849 a lock from a folder outside git holds that folder and the paths it was given, and nothing else', () => {
  const s = scratchBox(); try {
    lockFile(s, { tree: '(not in a git tree)', dir: path.join(s.root, 'elsewhere'), on: [path.join(s.w[0], 'tool.js')] });
    const p = J.plan(s.p()); assert.deepEqual(p.kept.e['a heavy-run lock is held in it'], [s.w[0]]); assert.deepEqual(paths(p.classes.e), [s.w[1]]);
  } finally { scratch.rm(s.root); }
});
test('D849 a lock from a folder all of ours is under holds everything, as one that says nothing does', () => {
  const s = scratchBox(); try {
    lockFile(s, { tree: '(not in a git tree)', dir: s.root }); assert.deepEqual(J.plan(s.p()).classes.e, []);
    lockFile(s, { tree: '(not in a git tree)' }); assert.deepEqual(J.plan(s.p()).classes.e, []);
  } finally { scratch.rm(s.root); }
});
test('D849 the lock of a dead run holds nothing, that of a live one does, by heavy-run\'s own judgement', () => {
  const s = scratchBox(); try {
    const old = new Date(Date.now() - 864e5).toISOString(); lockFile(s, { pid: 99999999, started: old });
    assert.deepEqual(J.deadLocks(s.data), ['heavy-run.lock']); assert.equal(J.plan(s.p({ deadLocks: J.deadLocks })).classes.e.length, 2);
    lockFile(s, { started: old }); assert.deepEqual(J.deadLocks(s.data), []); assert.equal(J.plan(s.p({ deadLocks: J.deadLocks })).classes.e.length, 0);
  } finally { scratch.rm(s.root); }
});
test('D849 a night waits for a lock that says nothing and for a timing hold, goes on when they are gone, and gives up in time', async () => {
  const s = scratchBox(); try {
    let t = 0; const clock = () => t, l = lockFile(s, {}), hold = put(path.join(s.data, 'heavy-run.hold'), '{}');
    const r = await J.waitForLocks(s.p(), { clock, sleep: async (ms) => { t += ms; if (t >= 2 * 60e3) fs.rmSync(l, { force: true }); if (t >= 5 * 60e3) fs.rmSync(hold, { force: true }); } });
    assert.deepEqual(r, { waited: 5 * 60e3, why: null });
    t = 0; lockFile(s, {}); const q = await J.waitForLocks(s.p(), { clock, sleep: async (ms) => { t += ms; } }); assert.equal(q.waited, J.LOCK_WAIT); assert.match(q.why, /records no tree/);
  } finally { scratch.rm(s.root); }
});
test('D849 a night that did nothing says why, and one that did something, or had nothing to do, does not', () => {
  const still = 'a heavy-run lock records no tree'; assert.match(J.nothingWhy({ did: 0, still }), /records no tree.*20 minutes/); assert.match(J.nothingWhy({ did: 0, still: null, waiting: {} }), /not been read/);
  assert.equal(J.nothingWhy({ did: 3, still }), null); assert.equal(J.nothingWhy({ did: 0, still: null, waiting: null }), null);
});
test('D849 until the list is read nothing under the scratch root goes and nothing is moved; the other folders go on; after it, all of it goes', async () => {
  const s = scratchBox(['q-one']); try {
    const far = path.join(s.wtsWas, 'far'); git(s.repos[0], 'worktree', 'add', '-q', '-b', 'b-far', far); ageWt(far, 3); ageWt(s.w[0], 3);
    const whole = J.plan(s.p()), n = J.firstNight(whole, s.p()); assert.deepEqual([paths(n.plan.classes.e), n.plan.archive], [[far], []]); assert.deepEqual([n.waiting.remove, n.waiting.move], [1, 2]);
    assert.throws(() => J.markRead('librarian', s.p()), /no list/); const f = J.writeList(whole, s.p()), l = JSON.parse(fs.readFileSync(f, 'utf8'));
    assert.deepEqual(l.remove_worktrees.map((x) => x.path).sort(), [far, s.w[0]].sort()); assert.deepEqual(l.move.map((x) => path.basename(x.path)).sort(), ['Q', 'q-d1-lap']); assert.ok(l.move.every((x) => x.to));
    assert.throws(() => J.markRead('', s.p()), /name/); assert.equal(J.wasRead(s.p()), false); J.markRead('librarian', s.p());
    const after = J.firstNight(whole, s.p()); assert.equal(after.waiting, null); assert.equal(after.plan, whole);
    assert.equal(J.wasRead(s.p({ archiveRoot: path.join(s.root, 'other') })), false, 'read for another archive'); put(path.join(s.data, 'janitor-read.json'), '{ half'); assert.equal(J.wasRead(s.p()), false);
  } finally { scratch.rm(s.root); }
});
test('D849 a list made while a lock says nothing is no list: it says so and cannot be marked read', () => {
  const s = scratchBox(); try {
    const l = lockFile(s, {}), f = J.writeList(J.plan(s.p()), s.p()); assert.match(JSON.parse(fs.readFileSync(f, 'utf8')).locked, /records no tree/); assert.throws(() => J.markRead('librarian', s.p()), /shows nothing/); assert.equal(J.wasRead(s.p()), false);
    fs.rmSync(l); const p = J.plan(s.p()); lockFile(s, {}); J.writeList(p, s.p()); J.markRead('librarian', s.p()); assert.equal(J.wasRead(s.p()), true, 'a lock that came after the plan had decided changes nothing in it');
    const hold = put(path.join(s.data, 'heavy-run.hold'), '{}'); J.writeList(J.plan(s.p()), s.p()); fs.rmSync(hold); assert.throws(() => J.markRead('librarian', s.p()), /shows nothing/);
  } finally { scratch.rm(s.root); }
});
test('D849 in the scratch root: uncommitted, untracked and unlanded work stays, and a worktree with a junction in it stays with what the junction points to', () => {
  const s = scratchBox(['q-dirty', 'q-new', 'q-link']); try {
    fs.writeFileSync(path.join(s.w[0], 'a.txt'), 'changed'); put(path.join(s.w[1], 'only-here.txt')); const his = path.join(s.root, 'his'); put(path.join(his, 'track.json'));
    fs.writeFileSync(path.join(git(s.repos[2], 'rev-parse', '--absolute-git-dir'), 'info', 'exclude'), 'l\n'); fs.symlinkSync(his, path.join(s.w[2], 'l'), 'junction');
    s.wts = s.scr; const un = repoWithWorktree(s, 'q-unlanded', false); for (const w of [s.w[0], s.w[1], un.wt]) ageWt(w, 3); ageGit(s.w[2], 3);
    const p = J.plan(s.p()); assert.deepEqual(p.classes.e, []); assert.deepEqual(p.kept.e['a link inside'], [s.w[2]]); assert.deepEqual(p.kept.e['patches not in main'], [un.wt]); assert.equal(p.kept.e['not clean'].length, 2);
    J.apply({ ...p, classes: { ...p.classes, e: [...s.w, un.wt].map((w) => ({ path: w, root: s.scr, lap: path.basename(w), bytes: 1, newest: 0 })) } }, s.p());
    assert.ok([...s.w, un.wt].every((w) => fs.existsSync(w))); assert.ok(fs.existsSync(path.join(his, 'track.json')), 'the act asks again too');
  } finally { scratch.rm(s.root); }
});
test('D849 a build folder inside a finished folder goes to the archive with it, and does not make it young first', async () => {
  const s = scratchBox(['q-one']); try {
    const p = J.plan(s.p()); assert.deepEqual(p.classes.d, []); J.apply(p, s.p()); const r = await J.archive(p, s.p()); assert.deepEqual([r.n, r.skipped, r.errors], [2, [], []]);
    assert.ok(fs.existsSync(path.join(s.laps, 'q-d1-lap')));
  } finally { scratch.rm(s.root); }
});
test('D849 worktrees are no longer taken away once their time in the night is up', () => {
  const s = scratchBox(); try {
    const r = J.apply(J.plan(s.p()), s.p({ began: 0, clock: () => J.REMOVE_TIME + 1 })); assert.equal(r.done.e.n, 0); assert.ok(s.w.every((w) => fs.existsSync(w))); assert.match(r.skipped[0].why, /no time/);
  } finally { scratch.rm(s.root); }
});
test('D849 a folder of the keeper\'s in the list of owned folders is refused, and said', () => { const notes = []; assert.deepEqual(J.ownedFolders(['C:\\Users\\someone\\Pictures', 'C:\\consonance-scratch'], notes), ['C:\\consonance-scratch']); assert.match(notes[0], /keeper/); });

test('D849 a hand-back worktree is without the evidence folders, commits whole, and is one the janitor knows and removes', () => {
  const s = scratchBox([]); try {
    const { repo } = repoWithWorktree(s, 'home', true); put(path.join(repo, 'exo_memory', 'handback', 'p-old.md')); put(path.join(repo, 'exo_memory', 'handback', 'old_evidence', 'big.jpg')); git(repo, 'add', '-A'); git(repo, 'commit', '-q', '-m', 'old');
    const { dir } = scratch.rec('q-rec', 'q-rec-b', 'main', { repo, root: s.scr }), on = (...x) => fs.existsSync(path.join(dir, 'exo_memory', 'handback', ...x)); assert.deepEqual([on('p-old.md'), on('old_evidence')], [true, false]);
    put(path.join(dir, 'exo_memory', 'handback', 'p-new.md')); git(dir, 'add', 'exo_memory/handback/p-new.md'); git(dir, 'commit', '-q', '-m', 'new', '--', 'exo_memory/handback/p-new.md');
    assert.deepEqual(git(dir, 'diff', '--name-status', 'main', 'HEAD').split('\n'), ['A\texo_memory/handback/p-new.md'], 'what was left out is not taken for deleted');
    git(repo, 'merge', '-q', 'q-rec-b'); ageWt(dir, 3); assert.ok(paths(J.plan(s.p()).classes.e).includes(dir));
    assert.throws(() => scratch.rec('q-rec', 'other', 'main', { repo, root: s.scr }), /there already/); assert.throws(() => scratch.rec('../out', 'other', 'main', { repo, root: s.scr }), /not under/);
  } finally { scratch.rm(s.root); }
});

// ---- D938: A MOVED FOLDER LEAVES A JUNCTION, so no removal may ever reach through one ----
const linked = (s) => { const real = path.join(s.arch, 'laps', 'x-d1-out'), at = path.join(s.scr, 'x-d1-out'); put(path.join(real, 'deep', 'film.mp4'), 'the film'); fs.symlinkSync(real, at, 'junction'); return { at, film: path.join(real, 'deep', 'film.mp4') }; };

test('through a link: removing a junction, or a folder that holds one, by any way the tools remove leaves what it points to whole', () => {
  const s = sandbox();
  try {
    for (const remove of [(at) => fs.rmSync(at, { recursive: true, force: true }), (at) => scratch.rm(at), (at) => scratch.removeLooked(at, () => null), (at) => fs.rmdirSync(at)]) {
      const l = linked(s); remove(l.at);
      assert.equal(fs.existsSync(l.at), false); assert.equal(fs.readFileSync(l.film, 'utf8'), 'the film', String(remove));
    }
    for (const remove of [(at) => fs.rmSync(at, { recursive: true, force: true }), (at) => scratch.rm(at), (at) => scratch.removeLooked(at, () => null)]) {
      const l = linked(s), outer = path.join(s.scr, 'outer'); fs.mkdirSync(outer); fs.renameSync(l.at, path.join(outer, 'in')); remove(outer);
      assert.equal(fs.existsSync(outer), false); assert.equal(fs.readFileSync(l.film, 'utf8'), 'the film', String(remove));
    }
  } finally { scratch.rm(s.root); }
});

test('through a link: a folder the plan would delete whose parent was moved and linked before the act stays, on the archive drive', () => {
  const s = sandbox();
  try {
    const lap = path.join(s.scr, 'x-d1-out'), t = target(path.join(lap, 'target')), real = path.join(s.arch, 'laps', 'x-d1-out'); age(lap, 9);
    const o = s.opts({ worktreesDirs: [s.scr], free: () => 1e13 }), p = J.plan(o); p.archive = [];
    p.classes.d = [{ path: t, root: s.scr, lap: 'x-d1-out', loose: true, bytes: 1, newest: NOW - 9 * DAY, act: 'delete' }];
    fs.mkdirSync(path.dirname(real), { recursive: true }); fs.renameSync(lap, real); fs.symlinkSync(real, lap, 'junction');
    const r = J.apply(p, o);
    assert.equal(r.done.d.n, 0); assert.match(r.errors.map((e) => e.error).join(), /is a link/);
    assert.ok(fs.existsSync(path.join(real, 'target', 'debug', 'deps', 'a.rlib')));
  } finally { scratch.rm(s.root); }
});

// ---- D938: OUTPUT FOLDERS, moved six hours after their last write ----
function outputBox() {
  const s = sandbox(); s.out = path.join(s.scr, 'q-d1-look-out'); s.moved = path.join(s.laps, 'q-d1-look-out');
  put(path.join(s.out, 'last', 'pair.jpg'), 'the picture'); put(path.join(s.out, 'run.log'), 'the figures'); age(s.out, 7 / 24);
  put(path.join(s.data, 'janitor-read.json'), JSON.stringify({ read_by: 'x', sha256: 'x', rules: J.RULES, scratch: s.scr, archive: s.arch })); fs.mkdirSync(s.arch, { recursive: true });
  s.o = (x = {}) => s.opts({ free: () => 1e13, aside: () => null, claudeProjects: path.join(s.root, 'none'), ...x });
  return s;
}

test('outputs: a run held to one folder moves that one alone, and no browser profile; a name that is not to be moved moves nothing', async () => {
  const s = outputBox();
  try {
    const other = path.join(s.scr, 'q-d2-look-out'); put(path.join(other, 'b.txt'), 'other'); age(other, 7 / 24);
    const prof = path.join(s.tmp, 'puppeteer_dev_chrome_profile-Ab12Cd'); put(path.join(prof, 'x'), 'p'); age(prof, 1);
    await assert.rejects(J.outputs(s.o({ one: 'q-d3-look-out' })), /q-d3-look-out is not among/); assert.ok(!fs.lstatSync(s.out).isSymbolicLink());
    const l = await J.outputs(s.o({ one: 'q-d1-look-out' }));
    assert.deepEqual([l.one, l.to_move, l.moved, l.profiles, l.failed], ['q-d1-look-out', 1, 1, 0, undefined]);
    assert.ok(fs.lstatSync(s.out).isSymbolicLink()); assert.ok(!fs.lstatSync(other).isSymbolicLink(), 'the other stays'); assert.ok(fs.existsSync(prof), 'the profile stays');
  } finally { scratch.rm(s.root); }
});

test('outputs: a folder idle six hours is moved though a carry and a thread name it, and its old path still opens', async () => {
  const s = outputBox();
  try {
    put(path.join(s.exo, 'pinned', 'Q.md'), 'Look at `' + s.out + '/last/pair.jpg`.');
    const l = await J.outputs(s.o({ paneText: () => 'ls ' + s.out }));
    assert.deepEqual([l.to_move, l.moved, l.failed], [1, 1, undefined]);
    assert.ok(fs.lstatSync(s.out).isSymbolicLink()); assert.equal(fs.readFileSync(path.join(s.out, 'last', 'pair.jpg'), 'utf8'), 'the picture');
    assert.equal(fs.readFileSync(path.join(s.moved, 'last', 'pair.jpg'), 'utf8'), 'the picture');
    assert.equal((await J.outputs(s.o())).to_move, 0, 'what is moved is not moved again');
  } finally { scratch.rm(s.root); }
});

for (const [what, spoil, why] of [
  ['written to five hours ago', (s) => age(path.join(s.out, 'run.log'), 5 / 24), /young/],
  ['with a link in it', (s) => { fs.symlinkSync(s.exo, path.join(s.out, 'l'), 'junction'); age(s.exo, 1); fs.utimesSync(s.out, new Date(NOW - DAY), new Date(NOW - DAY)); }, /a link inside/],
  ['on hold', (s) => { scratch.hold(s.out, 'the visit reads it'); age(s.out, 1); }, /a hold/],
  ['a run\'s lock is held in', (s) => { put(path.join(s.data, 'heavy-run.lock'), JSON.stringify({ pid: 1, tree: 'x:/else', on: [path.join(s.out, 'last')], token: 't' })); }, /lock/],
]) {
  test('outputs: a folder ' + what + ' stays, and is counted with its reason', async () => {
    const s = outputBox();
    try {
      spoil(s); const l = await J.outputs(s.o());
      assert.equal(l.moved, 0); assert.match(Object.keys(l.stays).join(), why); assert.equal(fs.lstatSync(s.out).isSymbolicLink(), false); assert.equal(fs.existsSync(s.moved), false);
    } finally { scratch.rm(s.root); }
  });
}

test('outputs: a folder a program stands in stays whole, no half copy is left, and a run that moved none of what it had to says it failed', { skip: process.platform !== 'win32' }, async () => {
  const s = outputBox();
  const cp = require('child_process').spawn(process.execPath, ['-e', 'console.log(1); process.stdin.resume().on("end", () => process.exit())'], { cwd: path.join(s.out, 'last'), windowsHide: true });
  try {
    await new Promise((r) => cp.stdout.once('data', r));
    const l = await J.outputs(s.o());
    assert.deepEqual([l.to_move, l.moved], [1, 0]); assert.match(l.failed, /none of 1/); assert.match(l.not_moved[0].why, /open in a program/);
    assert.equal(fs.readFileSync(path.join(s.out, 'run.log'), 'utf8'), 'the figures'); assert.deepEqual(fs.readdirSync(s.laps), []);
  } finally { await new Promise((r) => { cp.once('exit', r); cp.kill(); }); scratch.rm(s.root); }
});

test('outputs: a build left in the folder, whose files are hard links to one another, goes with it whole', async () => {
  const s = outputBox();
  try {
    target(path.join(s.out, 'target')); fs.linkSync(path.join(s.out, 'target', 'debug', 'deps', 'a.rlib'), path.join(s.out, 'target', 'debug', 'a.rlib')); age(s.out, 7 / 24);
    assert.equal((await J.outputs(s.o())).moved, 1);
    for (const f of ['deps/a.rlib', 'a.rlib']) assert.equal(fs.readFileSync(path.join(s.out, 'target', 'debug', f), 'utf8'), 'y'.repeat(1000));
  } finally { scratch.rm(s.root); }
});

test('outputs: when the link cannot be made the folder stands where it stood and the archive holds no copy', async () => {
  const s = outputBox(), was = fs.symlinkSync;
  try {
    fs.symlinkSync = () => { throw new Error('no links here'); };
    const l = await J.outputs(s.o()); fs.symlinkSync = was;
    assert.equal(l.moved, 0); assert.match(l.failed, /none/); assert.equal(fs.readFileSync(path.join(s.out, 'run.log'), 'utf8'), 'the figures'); assert.deepEqual(fs.readdirSync(s.laps), []);
  } finally { fs.symlinkSync = was; scratch.rm(s.root); }
});

test('outputs: a move killed before its link was made is finished by the next run, link and all', async () => {
  const s = outputBox();
  try {
    await J.outputs(s.o()); fs.rmdirSync(s.out);
    const aside = s.out + '.removing-999999999-0a1b2c3d'; put(path.join(aside, 'run.log'), 'the figures');
    await J.outputs(s.o());
    assert.equal(fs.existsSync(aside), false); assert.equal(fs.readFileSync(path.join(s.out, 'run.log'), 'utf8'), 'the figures');
  } finally { scratch.rm(s.root); }
});

test('outputs: a run stands aside for a hold, a lone run that waits, and a game, moves nothing and does not call that a failure', async () => {
  const s = outputBox(), none = () => [];
  try {
    const o = s.o(), hold = put(path.join(s.data, 'heavy-run.hold'), '{}');
    assert.match(J.asideWhy(o, none), /hold/); fs.rmSync(hold);
    const wait = put(path.join(s.data, 'heavy-run.wait-1.lock'), JSON.stringify({ pid: process.pid, exclusive: true }));
    assert.match(J.asideWhy(o, none), /lone run/); fs.writeFileSync(wait, JSON.stringify({ pid: process.pid, exclusive: false })); assert.equal(J.asideWhy(o, none), null);
    assert.match(J.asideWhy(o, () => [{ pid: 1, name: 'acs.exe', win: true, path: '' }]), /a game/); assert.match(J.asideWhy(o, () => null), /could not be read/);
    const l = await J.outputs(s.o({ aside: () => 'a game runs' }));
    assert.deepEqual([l.stood_aside, l.failed, l.moved], ['a game runs', undefined, undefined]); assert.equal(fs.lstatSync(s.out).isSymbolicLink(), false);
  } finally { scratch.rm(s.root); }
});

test('outputs: a run is due three hours after the last that worked, and at once while the drive has under 100 GB', () => {
  const s = outputBox(), H = 36e5, GB = 2 ** 30, say = (x) => fs.appendFileSync(path.join(s.data, 'janitor.jsonl'), JSON.stringify({ run: 'outputs', ...x }) + '\n');
  try {
    const due = (h, free = 200 * GB) => J.outputsDue(s.o({ free: () => free }), NOW + h * H);
    assert.equal(due(0), true); say({ at: new Date(NOW).toISOString() });
    assert.deepEqual([due(2), due(3), due(0.5, 99 * GB)], [false, true, true]);
    say({ at: new Date(NOW + 3 * H).toISOString(), stood_aside: 'a hold' }); assert.equal(due(3.5), true, 'one that stood aside did no work');
  } finally { scratch.rm(s.root); }
});

// ---- D986: finished work leaves C: by itself ----
const GB = 2 ** 30, low = { free: () => 80 * GB };
/** The room's checkout with a graph registered for a lap, one node each; `landed` puts its hand-back in the room. */
function openLap(s, { lap = 'D7', landed = false, at = NOW, packet = '' } = {}) {
  s.room = path.join(s.root, 'room'); const hb = `exo_memory/handback/p-${lap}.md`, pk = `exo_memory/loop/packet_${lap}.md`, g = `exo_memory/loop/graph_${lap}.json`;
  put(path.join(s.room, g), JSON.stringify({ lap, nodes: [{ id: 'n', pane: 'Q', packet: pk, handback: hb }] })); put(path.join(s.room, pk), packet || 'an order'); if (landed) put(path.join(s.room, hb), 'done');
  fs.appendFileSync(path.join(s.data, 'graph-registry.jsonl'), JSON.stringify({ at, by: 'chair', lap, path: g }) + '\n'); return hb;
}
const has = (p, d) => p.archive.some((x) => x.path === d);

test('D986 a folder an open lap\'s order names stays, and goes once the lap\'s hand-back is in the room', () => {
  const s = archiveBox(); try {
    openLap(s, { packet: 'Read `C:/x/q-d1-lap/run.log` first.' }); const o = () => s.o({ room: s.room });
    assert.match(whyKept(J.plan(o()), s.lap), /open lap/); assert.ok(has(J.plan(o()), s.build), 'what it does not name goes');
    openLap(s, { packet: 'Read `C:/x/q-d1-lap/run.log` first.', landed: true }); assert.ok(has(J.plan(o()), s.lap));
  } finally { scratch.rm(s.root); }
});
test('D986 a folder that only a hand-back not yet landed names stays, by its name or the start of it', () => {
  for (const said of ['See C:/x/q-d1-lap.', 'The pictures are in `q-d1-l*`.']) { const s = archiveBox(); try {
    const hb = openLap(s); put(path.join(s.scr, 'z-records', hb), said); assert.match(whyKept(J.plan(s.o({ room: s.room })), s.lap), /open lap/);
  } finally { scratch.rm(s.root); } }
});
test('D986 an open lap keeps a landed worktree and an output folder too, and one that opened after the plan is seen at the act', async () => {
  const s = scratchBox(['q-one']); try {
    const o = s.p({ room: path.join(s.root, 'room') }), p = J.plan(o); assert.deepEqual(paths(p.classes.e), s.w); assert.ok(has(p, s.lap));
    openLap(s, { packet: 'Work in q-one and q-d1-lap.' }); J.apply(p, o); const r = await J.archive(p, o);
    assert.ok(fs.existsSync(s.w[0])); assert.ok(!fs.lstatSync(s.lap).isSymbolicLink()); assert.match(r.skipped.map((x) => x.why).join(), /open lap/); assert.deepEqual(J.plan(o).classes.e, []);
  } finally { scratch.rm(s.root); }
});
test('D986 a list of laps that does not read keeps everything, and a lap registered over a week ago holds nothing', () => {
  const s = archiveBox(); try {
    openLap(s, { packet: 'q-d1-lap', at: NOW - 8 * DAY }); const o = s.o({ room: s.room }); assert.ok(has(J.plan(o), s.lap));
    fs.appendFileSync(path.join(s.data, 'graph-registry.jsonl'), '{ half'); assert.deepEqual(J.plan(o).archive, []); assert.match(whyKept(J.plan(o), s.lap), /could not be read/);
  } finally { scratch.rm(s.root); }
});
test('D986 a clean checkout whose unlanded work is pushed goes after three idle days with its branch kept; one not pushed stays', () => {
  const s = scratchBox([]); try {
    const un = repoWithWorktree(s, 'q-un', false); ageWt(un.wt, 4); const no = J.plan(s.p()); assert.deepEqual([no.classes.e, no.kept.e['patches not in main']], [[], [un.wt]]);
    git(un.repo, 'update-ref', 'refs/remotes/origin/b-q-un', git(un.wt, 'rev-parse', 'HEAD')); ageWt(un.wt, 2.5); assert.deepEqual(J.plan(s.p()).classes.e, [], 'two and a half days is too soon');
    ageWt(un.wt, 4); const p = J.plan(s.p()); assert.deepEqual(paths(p.classes.e), [un.wt]);
    J.apply(p, s.p()); assert.equal(fs.existsSync(un.wt), false); assert.match(git(un.repo, 'branch', '--list', 'b-q-un'), /b-q-un/);
  } finally { scratch.rm(s.root); }
});
test('D986 the half-hour run takes landed checkouts only while the drive is low, and leaves a dirty one', async () => {
  const s = scratchBox(['q-one', 'q-dirty']); try {
    fs.writeFileSync(path.join(s.w[1], 'a.txt'), 'changed'); ageWt(s.w[1], 3); put(path.join(s.data, 'janitor-read.json'), JSON.stringify({ read_by: 'x', sha256: 'x', rules: J.RULES, scratch: s.scr, archive: s.arch }));
    const o = (x) => s.p({ aside: () => null, claudeProjects: null, claudeAttic: null, ...x });
    const l = await J.outputs(o()); assert.ok(fs.existsSync(s.w[0]), 'not low: the night does it'); assert.equal(l.checkouts, 0);
    const m = await J.outputs(o({ free: (p) => (path.resolve(p) === path.resolve(s.scr) ? 80 : 1e4) * GB })); assert.equal(m.checkouts, 1); assert.deepEqual(s.w.map((w) => fs.existsSync(w)), [false, true]);
  } finally { scratch.rm(s.root); }
});
test('D986 each visit to the game goes by itself once it is over, its old path still opening; one not put back stays', async () => {
  const s = outputBox(); try {
    const v = (n, phase) => { const d = path.join(s.scr, 'in-assetto-visits', n); put(path.join(d, 'state.json'), phase); put(path.join(d, 'out', 'a.png'), n); age(d, 1); return d; };
    const over = v('one', '{"phase":"done"}'), open = v('two', '{"phase":"begun"}'), torn = v('three', '{ half');
    await J.outputs(s.o()); assert.equal(fs.readFileSync(path.join(over, 'out', 'a.png'), 'utf8'), 'one'); assert.equal(fs.readFileSync(path.join(s.arch, 'in-assetto-visits', 'one', 'out', 'a.png'), 'utf8'), 'one');
    assert.deepEqual([over, open, torn].map((d) => fs.lstatSync(d).isSymbolicLink()), [true, false, false]);
  } finally { scratch.rm(s.root); }
});
test('D986 a list read under older rules is no longer a reading: nothing goes until this one is read', () => {
  const s = archiveBox(); try {
    J.writeList(J.plan(s.o()), s.o()); J.markRead('librarian', s.o()); assert.equal(J.wasRead(s.o()), true);
    const f = path.join(s.data, 'janitor-read.json'), m = JSON.parse(fs.readFileSync(f, 'utf8')); delete m.rules; fs.writeFileSync(f, JSON.stringify(m)); assert.equal(J.wasRead(s.o()), false);
  } finally { scratch.rm(s.root); }
});

/** His app's folder with four old builds beside the app, and the place for the ways back. */
function appBox() {
  const s = outputBox(); s.app = path.join(s.root, 'app'); s.ways = path.join(s.root, 'ways'); put(path.join(s.app, 't.exe'), 'now');
  s.old = [1, 2, 3, 4].map((n) => { const f = put(path.join(s.app, `t.exe.before-${n}`), 'build ' + n); age(f, 10 - n); return f; });
  s.later = Date.now() + 36e5; s.a = (x = {}) => s.o({ appDir: s.app, waysBack: s.ways, now: s.later, ...x }); return s;
}
test('D986 every old build is on the archive drive and the two newest stay beside the app', () => {
  const s = appBox(); try {
    const r = J.waysBack(s.a()); assert.deepEqual(r.errors, []); assert.deepEqual(fs.readdirSync(s.app).sort(), ['t.exe', 't.exe.before-3', 't.exe.before-4']);
    for (const n of [1, 2, 3, 4]) assert.equal(fs.readFileSync(path.join(s.ways, 'app', `t.exe.before-${n}`), 'utf8'), 'build ' + n);
    assert.deepEqual(J.waysBack(s.a()).copied, 0, 'a second run has nothing to do');
  } finally { scratch.rm(s.root); }
});
test('D986 an old build stays where it is when its copy is damaged, when it was made just now, and when no place is set', () => {
  const s = appBox(); try {
    assert.equal(J.waysBack(s.a({ waysBack: null })).copied, 0); assert.equal(J.waysBack(s.a({ now: Date.now() })).copied, 0, 'it may still be being written');
    const r = J.waysBack(s.a({ afterCopy: (at) => fs.writeFileSync(at, 'torn!!!') })); assert.equal(r.errors.length, 4); assert.equal(fs.readdirSync(s.app).length, 5); assert.deepEqual(fs.readdirSync(path.join(s.ways, 'app')), []);
  } finally { scratch.rm(s.root); }
});
test('D986 another build of the same name is never written over', () => {
  const s = appBox(); try {
    put(path.join(s.ways, 'app', 't.exe.before-1'), 'something else'); J.waysBack(s.a());
    assert.deepEqual(['t.exe.before-1', 't.exe.before-1~2'].map((n) => fs.readFileSync(path.join(s.ways, 'app', n), 'utf8')), ['something else', 'build 1']);
  } finally { scratch.rm(s.root); }
});
test('D986 a world is copied to the ways back whole and stays in the game; a second one of its name goes beside the first', () => {
  const s = appBox(); try {
    const w = path.join(s.root, 'game', 'my_world'); put(path.join(w, 'data', 'a.ini'), 'one'); fs.mkdirSync(path.join(w, 'empty')); const a = J.keepWayBack(w, s.a());
    assert.deepEqual([a, fs.readFileSync(path.join(a, 'data', 'a.ini'), 'utf8'), fs.existsSync(path.join(a, 'empty'))], [path.join(s.ways, 'worlds', 'my_world'), 'one', true]); assert.ok(fs.existsSync(path.join(w, 'data', 'a.ini')));
    put(path.join(w, 'data', 'a.ini'), 'two'); assert.equal(J.keepWayBack(w, s.a()), path.join(s.ways, 'worlds', 'my_world~2')); assert.throws(() => J.keepWayBack(w, s.a({ waysBack: null })), /ways_back_dir/);
  } finally { scratch.rm(s.root); }
});
test('D986 asked where a folder went, the trail names the place of one that was moved, and the way back to a checkout git let go', async () => {
  const s = scratchBox(['q-one']); try {
    const o = s.p(), p = J.plan(o), head = git(s.w[0], 'rev-parse', 'HEAD'); J.apply(p, o); await J.archive(p, o);
    assert.match(J.whereIs('q-d1', o).join('\n'), new RegExp('q-d1-lap.*' + path.join(s.laps, 'q-d1-lap').replace(/\\/g, '\\\\'))); assert.match(J.whereIs('Q-ONE', o).join('\n'), new RegExp('worktree add.*' + head.slice(0, 8))); assert.deepEqual(J.whereIs('q-nothing', o), []);
  } finally { scratch.rm(s.root); }
});
test('D986 the sizes counted beforehand are the true ones, largest first, a link not followed', { skip: process.platform !== 'win32' }, () => {
  const s = archiveBox(); try {
    put(path.join(s.scr, 'big', 'deep', 'a.bin'), Buffer.alloc(50000)); fs.symlinkSync(path.join(s.scr, 'big'), path.join(s.scr, 'q-link'), 'junction');
    const r = J.countSizes(s.o({ countRoots: [s.scr] })); assert.equal(r.largest[0].path, path.join(s.scr, 'big')); assert.equal(r.largest[0].bytes, 50000); assert.equal(r.largest.find((x) => x.path === s.lap).bytes, J.survey(s.lap).bytes); assert.ok(!r.largest.some((x) => /q-link/.test(x.path)));
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(s.data, 'scratch-sizes.json'), 'utf8')).largest, r.largest);
  } finally { scratch.rm(s.root); }
});
test('D986 an open order that names the shared folder keeps every visit in it', () => {
  const s = outputBox(); try {
    const d = path.join(s.scr, 'in-assetto-visits', 'one'); put(path.join(d, 'state.json'), '{"phase":"done"}'); age(d, 1); openLap(s, { packet: 'Look in in-assetto-visits.' });
    assert.match(whyKept(J.plan(s.o({ room: s.room })), d), /open lap/); assert.ok(has(J.plan(s.o({ room: null })), d));
  } finally { scratch.rm(s.root); }
});
test('D986 the ledger names the branch a checkout stood on, not another at the same commit, and the trail\'s command brings it back', () => {
  const s = scratchBox(['q-one']); try {
    git(s.repos[0], 'branch', 'a-earlier-name'); const o = s.p(); J.apply(J.plan(o), o); assert.equal(fs.existsSync(s.w[0]), false);
    assert.equal(ledger(s).find((l) => l.removed_worktree).branch, 'b-q-one'); const [, repo, at, branch] = J.whereIs('q-one', o)[0].match(/git -C "(.+?)" worktree add "(.+?)" (\S+)/);
    git(repo, 'worktree', 'add', at, branch); assert.ok(fs.existsSync(path.join(s.w[0], 'a.txt')));
  } finally { scratch.rm(s.root); }
});
test('D986 git\'s own housekeeping, which rewrites every checkout\'s history file, does not make a checkout young; an entry of today does', () => {
  const s = scratchBox(['q-one']); try {
    const f = path.join(git(s.w[0], 'rev-parse', '--absolute-git-dir'), 'logs', 'HEAD'), wrote = (days) => { fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/> \d+ /g, `> ${Math.floor((NOW - days * DAY) / 1000)} `)); fs.utimesSync(f, new Date(NOW - 36e5), new Date(NOW - 36e5)); };
    wrote(5); assert.deepEqual(paths(J.plan(s.p()).classes.e), s.w);
    wrote(0.2); assert.deepEqual(J.plan(s.p()).kept.e.young, s.w);
    fs.writeFileSync(f, 'not a history\n'); fs.utimesSync(f, new Date(NOW - 36e5), new Date(NOW - 36e5)); assert.deepEqual(J.plan(s.p()).classes.e, [], 'one that does not read counts by its date');
  } finally { scratch.rm(s.root); }
});
