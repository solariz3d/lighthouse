'use strict';
// leftovers.test.js — node --test consonance/tools/leftovers.test.js. D450 part 3: the counts of what runs leave on the machine. On real
// throwaway repositories (never the room's or the keeper's): registered worktrees are counted per repo, app-* entries in Downloads that no
// repo has registered are named, fake roots are named, and only our own long-running processes are listed. The tab-proxy count is never a
// bare 0: a 0 is printed as UNCALIBRATED unless a control proxy was seen to raise the count. The window reader, the control and the process
// list are injected (the boundary); git and the file system are real.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const L = require('./leftovers.js');
const scratch = require('./scratch.js');

const git = (cwd, ...args) => { const r = spawnSync('git', args, { cwd, encoding: 'utf8' }); if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`); return r.stdout.trim(); };
const put = (p, text = 'x') => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); return p; };
const repoAt = (dir) => { fs.mkdirSync(dir, { recursive: true }); git(dir, 'init', '-q', '-b', 'main'); put(path.join(dir, 'a.txt')); git(dir, 'add', 'a.txt'); git(dir, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'base'); return dir; };

/** Downloads with its repo and two of its worktrees, a second repo whose one worktree also lives in Downloads, and three leftovers. */
function fixture() {
  const root = scratch.mkdtemp('leftovers-test-');
  const downloads = path.join(root, 'Downloads'), drive = path.join(root, 'drive');
  const main = repoAt(path.join(downloads, 'app-main'));
  const other = repoAt(path.join(root, 'Desktop', 'app-main'));
  git(main, 'worktree', 'add', '-q', '-b', 'a', path.join(downloads, 'app-wt-a'));
  git(main, 'worktree', 'add', '-q', '-b', 'b', path.join(downloads, 'app-wt-b'));
  git(other, 'worktree', 'add', '-q', '-b', 'd', path.join(downloads, 'app-wt-d'));
  fs.mkdirSync(path.join(downloads, 'app-old'));                                    // a folder no repo registers
  put(path.join(downloads, 'app-notes.txt'));                                       // a loose file
  put(path.join(downloads, 'app-gone', '.git'), 'gitdir: ' + path.join(main, '.git', 'worktrees', 'removed-long-ago'));   // a dangling .git file
  fs.mkdirSync(path.join(downloads, 'unrelated'));
  fs.mkdirSync(path.join(drive, 'fake-ac1'), { recursive: true }); fs.mkdirSync(path.join(drive, 'fakeish'));
  const now = Date.parse('2026-10-24T22:00:00Z'), ago = (min) => now - min * 60000;
  // AMENDED D454 part 2 (pane C): pids 12 and 14 ran from the original room's lighthouse folder, which is no longer ours unless given;
  // they now run from a given repo, so the age rule (12) and the infrastructure rule (14) are still what keeps them off the list.
  const procs = [
    { pid: 11, ppid: 1, name: 'tail.exe', started: ago(60 * 24 * 10), cmd: 'tail -n +1 -F /c/users/x/appdata/local/temp/claude/c--consonance-instances-sibling-07b8a48f/s/tasks/b1.output' },
    { pid: 12, ppid: 1, name: 'node.exe', started: ago(5), cmd: `node ${path.join(main, 'consonance', 'tools', 'js-suite.js')}` },
    // D454 part 2: the command lines carry no drive letter (portable-paths); they are strings the rules read, never paths opened
    { pid: 13, ppid: 1, name: 'claude.exe', started: ago(60 * 24 * 3), cmd: '/users/x/.local/bin/claude.exe --resume 1 --mcp-config /data/mcp.json' },
    // AMENDED D757 (pane O): pid 14 was the stick-waiter, which went with the USB mode; the world-sense server keeps the infrastructure rule pinned.
    { pid: 14, ppid: 1, name: 'node.exe', started: ago(60 * 24 * 3), cmd: `node ${path.join(main, 'world-sense', 'server.js')}` },
    { pid: 15, ppid: 1, name: 'chrome.exe', started: ago(60 * 5), cmd: '"/program files/google/chrome/application/chrome.exe"' },
    { pid: 16, ppid: 1, name: 'chrome.exe', started: ago(60 * 5), cmd: 'chrome.exe --headless=new --mute-audio --user-data-dir=/users/x/appdata/local/temp/appsnd-1' },
    { pid: 17, ppid: 1, name: 'conhost.exe', started: ago(60 * 24 * 3), cmd: '/windows/system32/conhost.exe --headless --width 120 --height 34' },
  ];
  return { root, downloads, drive, main, other, now, procs };
}
// AMENDED D454 part 2 (pane C): the strays folder and its prefix are now given (`strays`), not read from <home>/Downloads; the rule
// changed so the tool fits a machine that has neither the keeper's repos nor a Downloads folder. The counts asserted below are unchanged.
const run = (f, windows, control) => L.survey({
  strays: { dir: f.downloads, prefix: 'app-' },
  repos: [{ label: 'Downloads', dir: f.main }, { label: 'Desktop', dir: f.other }],
  roots: [f.drive], now: f.now, minAgeMin: 120,
  readWindows: () => windows, makeControl: () => control, listProcesses: () => f.procs,
});

test('the counts: worktrees per repo, unregistered app-* entries, fake roots, our long-running processes, and a proxy count it has read', () => {
  const f = fixture();
  try {
    const o = run(f, { proxies: 2, titles: { 'zz-headless-test': 2 }, trays: 1 }, null);
    assert.deepEqual(o.worktrees.map((w) => [w.label, w.linked]), [['Downloads', 2], ['Desktop', 1]]);
    assert.deepEqual(o.strays.map((s) => s.name), ['app-gone', 'app-notes.txt', 'app-old']);
    assert.deepEqual(o.fakeRoots.map((p) => path.basename(p)), ['fake-ac1']);
    assert.deepEqual(o.processes.map((p) => p.pid), [11, 16]);                 // the 10-day tail and the 5-hour headless Chrome; not the seat, the world-sense server, his Chrome, a seat's pseudo-console or the 5-minute suite
    assert.equal(o.processes[0].seat, 'sibling-07b8a48f');
    assert.deepEqual([o.proxies.state, o.proxies.count], ['CALIBRATED', 2]);
    assert.match(L.report(o), /tab proxies\s+2 /);
  } finally { scratch.rm(f.root); }
});

test('a stick-waiter left running from the removed USB mode is listed like any long-running process of ours, not passed as infrastructure', () => {
  const f = fixture();
  try {
    f.procs.push({ pid: 18, ppid: 1, name: 'node.exe', started: f.now - 60 * 24 * 3 * 60000, cmd: `node ${path.join(f.main, 'dev', 'stick-waiter.js')} --data x --app-pid 9` });
    const o = run(f, { proxies: 2, titles: {}, trays: 1 }, null);
    assert.deepEqual(o.processes.map((p) => p.pid), [11, 18, 16]);
  } finally { scratch.rm(f.root); }
});

test('a proxy read of 0 is printed as UNCALIBRATED, never as 0, when no control proxy raised the count', () => {
  const f = fixture();
  try {
    const o = run(f, { proxies: 0, titles: {}, trays: 1 }, { before: 0, during: 0, after: 0 });
    assert.deepEqual([o.proxies.state, o.proxies.count], ['UNCALIBRATED', null]);
    const text = L.report(o);
    assert.match(text, /tab proxies\s+UNCALIBRATED/);
    assert.doesNotMatch(text, /tab proxies\s+0\b/);
  } finally { scratch.rm(f.root); }
});

test('a proxy read of 0 from an enumerator that cannot see the taskbar says it is blind', () => {
  const f = fixture();
  try {
    const o = run(f, { proxies: 0, titles: {}, trays: 0 }, { before: 0, during: 0, after: 0 });
    assert.equal(o.proxies.state, 'UNCALIBRATED');
    assert.match(L.report(o), /tab proxies\s+UNCALIBRATED \(read 0, and the window enumerator saw no taskbar window\)/);
  } finally { scratch.rm(f.root); }
});

test('a proxy read of 0 counts once a control proxy was seen to raise the count and leave again', () => {
  const f = fixture();
  try {
    const o = run(f, { proxies: 0, titles: {}, trays: 1 }, { before: 0, during: 1, after: 0 });
    assert.deepEqual([o.proxies.state, o.proxies.count], ['CALIBRATED', 0]);
    assert.match(L.report(o), /tab proxies\s+0 \(calibrated: a control proxy raised the count 0 → 1 → 0\)/);
  } finally { scratch.rm(f.root); }
});

// D454 part 2 (pane C): the consumer ships this tool to machines that have none of the original room's paths.
const noConfigHome = () => scratch.mkdtemp('leftovers-home-');   // a home with no ~/.consonance.json
const cfgHome = (cfg) => { const h = noConfigHome(); fs.writeFileSync(path.join(h, '.consonance.json'), '﻿' + JSON.stringify(cfg)); return h; };

test('with no repos and no strays folder given, it counts its own repository and says the stray scan was not run, naming nothing of the original machine', () => {
  const home = noConfigHome();
  const o = L.survey({ home, roots: [], now: Date.parse('2026-10-24T22:00:00Z'), readWindows: () => ({ proxies: 0, titles: {}, trays: 1 }),
    makeControl: () => ({ before: 0, during: 0, after: 0 }), listProcesses: () => [] });
  const own = path.resolve(__dirname, '..', '..');
  assert.deepEqual(o.worktrees.map((w) => path.resolve(w.dir)), [own]);
  assert.notEqual(o.worktrees[0].linked, null, 'its own repository could not be read: ' + o.worktrees[0].error);
  assert.equal(o.strays, null);
  const text = L.report(o);
  assert.match(text, /strays\s+not scanned \(give --strays <folder> --prefix <name>-\)/);
  assert.doesNotMatch(text, /t180|Downloads/i);
  scratch.rm(home);
});

// D454 part 2, the cold read's 1C.5: the repo roots and the strays come from config when no flag gives them
test('the leftovers key of ~/.consonance.json supplies the repos, the names-only repos and the strays, and what is passed in wins over it', () => {
  const f = fixture();
  const home = cfgHome({ leftovers: { repos: [f.main], repo_names: [f.other], strays: { dir: f.downloads, prefix: 'app-' } } });
  try {
    const base = { home, roots: [], now: f.now, readWindows: () => ({ proxies: 1, titles: {}, trays: 1 }), makeControl: () => null, listProcesses: () => [] };
    const o = L.survey(base);
    assert.deepEqual(o.worktrees.map((w) => [path.resolve(w.dir), w.linked]), [[path.resolve(f.main), 2], [path.resolve(f.other), 1]]);
    assert.deepEqual(o.strays.map((s) => s.name), ['app-gone', 'app-notes.txt', 'app-old']);
    assert.deepEqual(L.configFrom(home).repos.map((r) => !!r.namesOnly), [false, true], 'repo_names did not come through as names-only');
    // each passed value alone, so the config is read for the other
    const r = L.survey({ ...base, repos: [{ label: 'x', dir: f.other }] });
    assert.deepEqual(r.worktrees.map((w) => path.resolve(w.dir)), [path.resolve(f.other)], 'a passed repo list did not replace the config');
    // the configured strays scan still runs; main and its two worktrees are strays now, because no given repo registers them
    assert.deepEqual(r.strays.map((x) => x.name), ['app-gone', 'app-main', 'app-notes.txt', 'app-old', 'app-wt-a', 'app-wt-b'], 'the configured strays were lost when only repos were passed');
    const s = L.survey({ ...base, strays: null });
    assert.equal(s.strays, null, 'strays: null passed in did not switch the configured scan off');
    assert.equal(s.worktrees.length, 2, 'the configured repos were lost when only strays were passed');
  } finally { scratch.rm(f.root); scratch.rm(home); }
});

test('a leftovers key of the wrong shape is refused by name, and an unreadable config falls back to the neutral default', () => {
  for (const bad of [{ leftovers: 'yes' }, { leftovers: { repos: 'one' } }, { leftovers: { strays: { dir: 'x' } } }]) {
    const home = cfgHome(bad);
    try { assert.throws(() => L.configFrom(home), /~\/\.consonance\.json "leftovers"/, JSON.stringify(bad)); } finally { scratch.rm(home); }
  }
  const home = noConfigHome();
  try {
    fs.writeFileSync(path.join(home, '.consonance.json'), '{ not json');
    assert.deepEqual(L.configFrom(home), {});
  } finally { scratch.rm(home); }
});

test('a process counts as ours when it runs in a given repo, one of its registered worktrees, the strays folder or the scratch root, and not in a folder it was not given', () => {
  const f = fixture();
  // the fixture itself lives under the scratch root, which is ours by rule; move the root for this survey so the other rules are what decide
  const was = process.env.CONSONANCE_SCRATCH, elsewhere = path.join(os.tmpdir(), 'leftovers-test-not-the-scratch-root');   // never created: only a name
  process.env.CONSONANCE_SCRATCH = elsewhere;
  try {
    const old = Date.parse('2026-10-24T10:00:00Z');
    const p = (pid, cmd) => ({ pid, ppid: 1, name: 'node.exe', started: old, cmd });
    f.procs = [p(21, `node ${path.join(f.downloads, 'app-wt-a', 'serve.js')}`), p(22, `node ${path.join(f.other, 'x.js')}`),
      p(23, `node ${path.join(f.downloads, 'app-old', 'y.js')}`), p(24, 'node /users/x/projects/elsewhere/z.js'),
      p(25, 'node /users/x/desktop/lighthouse/consonance/tools/js-suite.js'), p(26, `node ${path.join(elsewhere, 'run-1', 'w.js')}`),
      p(27, `node ${path.join(f.downloads, 'unrelated', 'v.js')}`)];
    assert.deepEqual(run(f, { proxies: 1, titles: {}, trays: 1 }, null).processes.map((x) => x.pid).sort(), [21, 22, 23, 26]);
  } finally { if (was === undefined) delete process.env.CONSONANCE_SCRATCH; else process.env.CONSONANCE_SCRATCH = was; scratch.rm(f.root); }
});

test('a names-only repo is counted from the names in its worktrees folder, and none of its worktree entries is opened', () => {
  const f = fixture();
  try {
    const opened = [], real = fs.readFileSync;
    fs.readFileSync = function (p, ...rest) { opened.push(String(p)); return real.call(fs, p, ...rest); };
    let o;
    try {
      o = L.survey({ repos: [{ label: 'Downloads', dir: f.main }, { label: 'Desktop', dir: f.other, namesOnly: true }], roots: [], now: f.now,
        readWindows: () => ({ proxies: 1, titles: {}, trays: 1 }), makeControl: () => null, listProcesses: () => [] });
    } finally { fs.readFileSync = real; }
    assert.deepEqual(o.worktrees.map((w) => [w.label, w.linked]), [['Downloads', 2], ['Desktop', 1]]);
    const inside = path.join(f.other, '.git', 'worktrees').toLowerCase();
    assert.deepEqual(opened.filter((p) => p.toLowerCase().startsWith(inside)), [], 'a file inside the names-only repo\'s worktrees folder was opened');
    assert.ok(opened.some((p) => p.toLowerCase().startsWith(path.join(f.main, '.git', 'worktrees').toLowerCase())), 'the control: the other repo\'s entries are read');
  } finally { scratch.rm(f.root); }
});

test('a repo given as one of its own linked worktrees (.git is a file there) counts the main repository\'s registered worktrees', () => {
  const f = fixture();
  try {
    const o = L.survey({ repos: [{ label: 'wt', dir: path.join(f.downloads, 'app-wt-a') }], strays: { dir: f.downloads, prefix: 'app-' }, roots: [], now: f.now,
      readWindows: () => ({ proxies: 1, titles: {}, trays: 1 }), makeControl: () => null, listProcesses: () => [] });
    assert.deepEqual(o.worktrees.map((w) => [w.label, w.linked]), [['wt', 2]]);
    assert.deepEqual(o.strays.map((s) => s.name), ['app-gone', 'app-main', 'app-notes.txt', 'app-old', 'app-wt-d']);   // main and d belong to repos not given
  } finally { scratch.rm(f.root); }
});

test('a PowerShell JSON line with a raw control character inside a string still parses, and the character is kept', () => {
  // D454 part 2: on 2026-10-25 a live process's command line carried one, Windows PowerShell 5.1's ConvertTo-Json left it raw, and the run died
  const raw = '{"rows":[{"pid":5,"cmd":"node a.js \u0007 \u001b[0m x"}],"n":1}';
  assert.throws(() => JSON.parse(raw));
  assert.deepEqual(L.parsePsLine(raw), { rows: [{ pid: 5, cmd: 'node a.js \u0007 \u001b[0m x' }], n: 1 });
  assert.throws(() => L.parsePsLine('not json'), /JSON/);
});

test('the CLI refuses a flag it does not know and --strays without --prefix, and says why', () => {
  const tool = path.join(__dirname, 'leftovers.js');
  for (const [args, why] of [[['--downloads', 'x'], /unknown flag --downloads/], [['--strays', 'x'], /--strays needs --prefix/]]) {
    const r = spawnSync(process.execPath, [tool, ...args], { encoding: 'utf8' });
    assert.equal(r.status, 1, args.join(' '));
    assert.match(r.stderr, why);
  }
});

// D504 item 3 (pane E): headless browser roots whose parent is gone, by profile prefix; --reap-browsers ends only the t180 ones, read-only without it.
// The process list and the kill are injected (the boundary); the pids are made up and nothing is ended.
const REPO_DIR = path.resolve(__dirname, "..", "..");   // its worktrees are counted by name only
const BROWSERS = [
  { pid: 100, ppid: 1, name: 'node.exe', started: 1, cmd: 'node --test app/test/menubar-page.test.js' },
  { pid: 101, ppid: 100, name: 'chrome.exe', started: 2, cmd: 'chrome.exe --headless=new --mute-audio --remote-debugging-port=5 --user-data-dir=c:\\users\\x\\appdata\\local\\temp\\t180menu-aB3dE9 --no-first-run about:blank' },
  { pid: 102, ppid: 999, name: 'chrome.exe', started: 3, cmd: 'chrome.exe --headless=new --mute-audio --remote-debugging-port=6 --user-data-dir=c:\\users\\x\\appdata\\local\\temp\\t180drag-Zz9yX1 --no-first-run about:blank' },
  { pid: 103, ppid: 102, name: 'chrome.exe', started: 4, cmd: 'chrome.exe --type=renderer --user-data-dir=c:\\users\\x\\appdata\\local\\temp\\t180drag-Zz9yX1' },
  { pid: 104, ppid: 998, name: 'chrome.exe', started: 5, cmd: 'chrome.exe --headless=new --user-data-dir="c:\\users\\x\\appdata\\local\\temp\\t180drag-Qq1wE2" about:blank' },
  { pid: 105, ppid: 997, name: 'chrome.exe', started: 6, cmd: 'chrome.exe --headless=new --user-data-dir=c:\\users\\x\\appdata\\local\\temp\\appsnd-1 about:blank' },
  { pid: 106, ppid: 996, name: 'chrome.exe', started: 7, cmd: '"c:\\program files\\google\\chrome\\application\\chrome.exe" --user-data-dir=c:\\users\\x\\appdata\\local\\temp\\t180menu-Ab1234' },
  { pid: 107, ppid: 995, name: 'conhost.exe', started: 8, cmd: 'conhost.exe --headless --width 120' },
];

test('orphan browsers: a headless browser root whose parent is gone is listed by profile prefix; its renderers, a root with a live parent, a windowed Chrome and a pseudo-console are not', () => {
  const o = L.orphanBrowsers(BROWSERS);
  assert.deepEqual(o.map((b) => b.pid), [102, 104, 105]);
  assert.deepEqual(o.map((b) => b.profile), ['t180drag-', 't180drag-', 'appsnd-']);
  assert.deepEqual(o.map((b) => b.t180), [true, true, false]);
  const r = L.report({ ...L.survey({ repos: [{ label: 'x', dir: REPO_DIR }], strays: null, roots: [], now: 10, readWindows: () => ({ proxies: 1, titles: {}, trays: 1 }), listProcesses: () => BROWSERS }) });
  assert.match(r, /orphan browsers\s+3 headless roots whose parent is gone: t180drag- 2, appsnd- 1/);
});

test('orphan browsers: none is printed as 0, and the report says it is read-only', () => {
  const o = L.survey({ repos: [{ label: 'x', dir: REPO_DIR }], strays: null, roots: [], now: 10, readWindows: () => ({ proxies: 1, titles: {}, trays: 1 }), listProcesses: () => BROWSERS.slice(0, 2) });
  assert.deepEqual(o.orphanBrowsers, []);
  assert.match(L.report(o), /orphan browsers\s+0 headless roots whose parent is gone\n/);
  assert.match(L.report(o), /· read-only/);
});

test('--reap-browsers ends only t180 orphans, each still the same process when it is ended, and says what it ended', () => {
  const ended = [];
  const out = L.reapBrowsers({ listProcesses: () => BROWSERS, kill: (pid) => { ended.push(pid); return { ok: true }; } });
  assert.deepEqual(ended, [102, 104], 'the two t180 orphans; not appsnd-, not a root whose parent lives');
  assert.deepEqual(out.map((x) => [x.pid, x.profile, x.ended]), [[102, 't180drag-', true], [104, 't180drag-', true]]);
});

test('--reap-browsers leaves a pid that is no longer the same process (gone, or started again since the survey) and a kill that fails is said', () => {
  let n = 0;
  const lists = [BROWSERS, BROWSERS.map((p) => (p.pid === 102 ? { ...p, started: 99 } : p)).filter((p) => p.pid !== 104 || false)];
  const ended = [];
  const out = L.reapBrowsers({ listProcesses: () => lists[Math.min(n++, 1)], kill: (pid) => { ended.push(pid); return { ok: false, why: 'access denied' }; } });
  assert.deepEqual(ended, [], 'neither is ended: 102 started again, 104 is gone');
  assert.deepEqual(out.map((x) => [x.pid, x.ended, x.why]), [[102, false, 'no longer the same process'], [104, false, 'no longer the same process']]);
  const out2 = L.reapBrowsers({ listProcesses: () => BROWSERS, kill: () => ({ ok: false, why: 'access denied' }) });
  assert.deepEqual(out2.map((x) => [x.pid, x.ended, x.why]), [[102, false, 'access denied'], [104, false, 'access denied']]);
});

test('the CLI is read-only without --reap-browsers: a survey ends nothing', () => {
  const ended = [];
  L.survey({ repos: [{ label: 'x', dir: REPO_DIR }], strays: null, roots: [], now: 10, readWindows: () => ({ proxies: 1, titles: {}, trays: 1 }), listProcesses: () => BROWSERS, kill: (pid) => { ended.push(pid); return { ok: true }; } });
  assert.deepEqual(ended, []);
});

// L363 part C (D714): a held folder is left on purpose, so it is not a stray: it is listed apart, with its reason, and the stray count leaves it out
// (exo_memory/third_place/plan_sealed_scratch_2026-12-13.md §3 C). A hold nested inside a stray holds it too.
test('a held app-* folder is listed as held with its reason, not as a stray; a hold nested inside one holds it too', () => {
  const f = fixture();
  try {
    scratch.hold(path.join(f.downloads, 'app-old'), 'a repro the next lap needs');
    const nested = path.join(f.downloads, 'app-gone', 'deep', 'run1'); fs.mkdirSync(nested, { recursive: true });
    scratch.hold(nested, 'restore read NOT THE SAME');
    const o = run(f, { proxies: 2, titles: {}, trays: 1 }, null);
    assert.deepEqual(o.strays.map((s) => s.name), ['app-notes.txt']);
    assert.deepEqual(o.held.map((s) => [s.name, s.why]), [['app-gone', 'restore read NOT THE SAME'], ['app-old', 'a repro the next lap needs']]);
    assert.match(L.report(o), /held \(left on purpose\)\s+2: app-gone \(restore read NOT THE SAME\), app-old \(a repro the next lap needs\)/);
  } finally { scratch.rm(f.root); }
});

test('an orphan of ours (its parent gone, or its parent pid now a younger process) is listed from 15 min; a parented one still waits for --min-age', () => {
  // L302: two bash shells from a seat's shell snapshot, their parent session gone, were 99 min old at the survey and the 120-min line missed them
  const now = Date.parse('2026-12-06T08:00:07Z'), ago = (min) => now - min * 60000;
  const cmd = 'bash -c source /users/x/.claude/shell-snapshots/snapshot-bash-1.sh && eval find / -iname x.lua';
  const procs = [
    { pid: 40, ppid: 1, name: 'claude.exe', started: ago(600), cmd: 'claude.exe' },                    // a live session (infrastructure)
    { pid: 22496, ppid: 30132, name: 'bash.exe', started: ago(99), cmd },                              // parent gone: listed
    { pid: 32532, ppid: 22496, name: 'bash.exe', started: ago(99), cmd },                              // parent is the orphan above, alive: waits
    { pid: 41, ppid: 40, name: 'bash.exe', started: ago(99), cmd },                                    // a live session's shell: waits for 120
    { pid: 42, ppid: 9, name: 'bash.exe', started: ago(10), cmd },                                     // an orphan of 10 min: not yet
    { pid: 9, ppid: 1, name: 'node.exe', started: ago(5), cmd: 'node unrelated.js' },                  // pid 9 is now a younger process
    { pid: 43, ppid: 9, name: 'bash.exe', started: ago(30), cmd },                                     // so 43's parent is gone: listed
    { pid: 44, ppid: 777, name: 'notepad.exe', started: ago(99), cmd: 'notepad.exe c:\\users\\x\\notes.txt' },   // not ours: never
  ];
  const got = L.ourLongRunning(procs, now, 120);
  assert.deepEqual(got.map((p) => [p.pid, p.orphan]), [[22496, true], [43, true]]);
  assert.deepEqual(L.ourLongRunning(procs, now, 5).map((p) => p.pid).sort((a, b) => a - b), [42, 43, 22496, 32532, 41].sort((a, b) => a - b));
  const report = L.report({ at: new Date(now).toISOString(), minAgeMin: 120, strays: null, held: null, proxies: { state: 'UNCALIBRATED' }, worktrees: [], fakeRoots: [], processes: got, orphanBrowsers: [] });
  assert.match(report, /older than 120 min, or 15 min when its parent is gone/);
  assert.match(report, /pid 22496 .*\(parent gone\)/);
});
