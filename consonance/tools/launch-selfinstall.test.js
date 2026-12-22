// launch-selfinstall.test.js - node --test consonance/tools/launch-selfinstall.test.js
// Each scenario is a made-up repository with real commits, a made-up home, and the REAL install.ps1 with its tables swapped for the fixture's.
// Most run launch-hookcheck.js whole, as a launch does; what it prints is what the dialog would show. The scenarios run side by side.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const REAL = path.join(__dirname, '..', '..');
const tmp = (p) => require('./scratch.js').mkdtemp(p);
const lines = (s) => s.split(/\r?\n/).filter((l) => l.trim());

// ── the fixture ──
const ps = (v) => (v === true ? '$true' : Array.isArray(v) ? `@(${v.map(ps).join(', ')})` : `'${v}'`);
const row = (o) => `  @{ ${Object.entries(o).filter(([, v]) => v != null).map(([k, v]) => `${k} = ${ps(v)}`).join('; ')} }`;
const block = (text, name, rows) => { const out = text.replace(new RegExp(`^\\$${name} = @\\(\\n[\\s\\S]*?^\\)$`, 'm'), () => `$${name} = @(\n${rows.map(row).join('\n')}\n)`); assert.notStrictEqual(out, text, name); return out; };

/**
 * files: name -> { v: [bytes at each commit], live: an index into v | a string | absent, wired, reg: its $register row, row: more $files keys,
 * lib, agent, bak: bytes of a .bak left beside it, dirty: an uncommitted edit in the checkout }. HEAD holds the last v.
 */
function world(files, { mutate = (s) => s, branch = 'main' } = {}) {
  const repo = tmp('lsi-repo-'), home = tmp('lsi-home-'), names = Object.keys(files);
  const from = (n) => (files[n].agent ? `dev\\shell\\agents\\${n}` : files[n].lib ? `dev\\shell\\lib\\${n}` : `consonance\\hooks\\${n}`);
  const to = (n) => (files[n].lib ? `lib\\${n}` : `hooks\\${n}`), live = (n) => path.join(home, '.claude', ...(files[n].agent ? ['agents', n] : ['shell', to(n)]));
  const put = (f, b) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); };
  const git = (...a) => { const r = spawnSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.autocrlf=false', ...a], { encoding: 'utf8', windowsHide: true }); assert.strictEqual(r.status, 0, a.join(' ') + r.stderr); return r.stdout.trim(); };
  const hooks = names.filter((n) => !files[n].agent);
  let ins = fs.readFileSync(path.join(REAL, 'dev', 'shell', 'install.ps1'), 'utf8').replace(/\r\n/g, '\n');
  ins = block(ins, 'files', hooks.map((n) => ({ From: from(n), To: to(n), Lib: files[n].lib ? true : null, ...files[n].row })));
  ins = block(ins, 'register', hooks.filter((n) => files[n].reg).map((n) => ({ Event: 'PreToolUse', Rel: to(n), Runner: 'node', ...files[n].reg })));
  ins = block(ins, 'agentFiles', names.filter((n) => files[n].agent).map((n) => ({ Src: from(n), Name: n })));
  git('init', '-q', '-b', branch);
  put(path.join(repo, 'dev', 'shell', 'install.ps1'), mutate(ins));
  put(path.join(repo, 'consonance', 'tools', 'landed-live.js'), fs.readFileSync(path.join(__dirname, 'landed-live.js')));
  for (let i = 0; i < Math.max(...names.map((n) => files[n].v.length)); i++) {
    for (const n of names) if (files[n].v[i] != null) put(path.join(repo, from(n)), files[n].v[i]);
    git('add', '-A'); git('commit', '-q', '--allow-empty', '-m', 'c' + i);
  }
  for (const n of names) {
    const f = files[n], b = typeof f.live === 'number' ? f.v[f.live] : f.live;
    if (b != null) put(live(n), b);
    if (f.bak != null) put(live(n) + '.bak-20200101-000000', f.bak);
    if (f.dirty != null) put(path.join(repo, from(n)), f.dirty);
  }
  put(path.join(home, '.claude', 'settings.json'), JSON.stringify({ keep: 'me', hooks: { PreToolUse: [{ matcher: 'Bash', hooks: names.filter((n) => files[n].wired).map((n) => ({ type: 'command', command: `"node" "${live(n)}"`, timeout: 7 })) }] } }, null, 2));
  put(path.join(home, '.consonance.json'), JSON.stringify({ machine_tag: 'L' }));
  const w = { repo, home, git, live, read: (n) => { try { return fs.readFileSync(live(n), 'utf8'); } catch (_) { return null; } } };
  w.baks = (f) => fs.readdirSync(path.dirname(f)).filter((x) => x.startsWith(path.basename(f) + '.bak-')).map((x) => path.join(path.dirname(f), x));
  w.settings = path.join(home, '.claude', 'settings.json');
  w.ledger = () => { try { return lines(fs.readFileSync(path.join(home, 'AppData', 'Local', 'consonance', 'hook-installs.jsonl'), 'utf8')).map((l) => JSON.parse(l)); } catch (_) { return []; } };
  return w;
}
function env(home) {
  const e = { ...process.env, USERPROFILE: home, HOME: home, LOCALAPPDATA: path.join(home, 'AppData', 'Local'), CONSONANCE_MACHINE: 'L' };
  for (const k of ['LANDED_REPO', 'LANDED_NOW', 'CONSONANCE_INSTALL_NOW']) delete e[k];
  return e;
}
const node = (args, home) => new Promise((done) => {
  const p = spawn(process.execPath, args, { env: env(home), windowsHide: true }), t0 = Date.now(); let out = '';
  p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
  p.on('close', (code) => done({ code, out: out.trim(), ms: Date.now() - t0 }));
});
const launch = (w) => node([path.join(__dirname, 'launch-hookcheck.js'), '--repo', w.repo], w.home);
const planned = (w) => node([path.join(__dirname, 'launch-selfinstall.js'), '--repo', w.repo], w.home);
/** the one line of a printed text that names this file */
const lineOf = (out, n) => lines(out).find((l) => l.includes('\\' + n) && !l.includes('Installed at this launch')) || '';

const V = (n, more = '') => [`// ${n} 1\n${more}`, `// ${n} 2\n${more}`];
const steady = { v: ['// steady\n'], live: 0, wired: true, reg: { Matcher: 'Bash' } };

// ── the scenarios, started together ──
const settled = (async () => {   // everything here is only behind, missing, or ruled off
  const files = {
    'steady.js': steady,
    'behind.js': { v: V('behind', "require('../lib/shared.js');\n"), live: 0, wired: true, reg: { Matcher: 'Bash' } },
    'shared.js': { v: V('shared'), live: 0, lib: true, row: { By: 'behind.js,missing.js' } },
    'missing.js': { v: [null, "// missing 2\nrequire('../lib/shared.js');\n"], reg: { Matcher: 'Read', Timeout: '30' } },
    'reader.md': { v: V('reader'), live: 0, agent: true },
    'ruledlive.js': { v: V('ruledlive'), live: 0, wired: true, reg: { Event: 'Stop', Excluded: 'a ruling', LiveOn: ['L'], LiveOnWhy: 'here' } },
    'held.js': { v: V('held'), live: 0, reg: { Matcher: 'Bash' }, row: { Hold: 'a ruling', HoldOn: ['L'] } },
    'excluded.js': { v: V('excluded'), live: 0, reg: { Event: 'Stop', Excluded: 'a ruling' } },
    'excludedabsent.js': { v: V('excludedabsent'), reg: { Event: 'Stop', Excluded: 'a ruling' } },
    'crlf.js': { v: ['// crlf 1\n', '// crlf 2\n'], live: '// crlf 1\r\n', wired: true, reg: { Matcher: 'Bash' }, bak: '// crlf 1\n' },
  };
  const w = world(files), before = fs.readFileSync(w.settings, 'utf8'), first = await launch(w);
  const after = { settings: JSON.parse(fs.readFileSync(w.settings, 'utf8')), ledger: w.ledger(), read: Object.fromEntries(Object.keys(files).map((n) => [n, w.read(n)])) };
  const second = await launch(w), ledger2 = w.ledger().length, baks2 = w.baks(w.live('behind.js')).length;
  const missingLive = fs.existsSync(w.live('missing.js'));
  // then a person takes two of them back, leaving no .bak behind
  if (baks2) fs.renameSync(w.baks(w.live('behind.js'))[0], w.live('behind.js'));
  if (missingLive) fs.unlinkSync(w.live('missing.js'));
  return { files, w, before, first, after, second, ledger2, baks2, undone: await planned(w) };
})();

const left = (async () => {   // a person's hand is on each of these, beside one that is only behind
  const files = {
    'steady.js': steady,
    'behind.js': { v: V('behind'), live: 0, wired: true, reg: { Matcher: 'Bash' } },
    'edited.js': { v: V('edited'), live: '// edited 1\n// and a line of my own\n', wired: true, reg: { Matcher: 'Bash' } },
    'ahead.js': { v: V('ahead'), live: '// ahead 3, on another branch\n', wired: true, reg: { Matcher: 'Bash' } },
    'putback.js': { v: V('putback'), live: 0, bak: V('putback')[0], wired: true, reg: { Matcher: 'Bash' } },
    'removed.js': { v: V('removed'), bak: V('removed')[0], reg: { Matcher: 'Bash' } },
    'needs.js': { v: V('needs', "require('../lib/mended.js');\n"), live: 0, wired: true, reg: { Matcher: 'Bash' } },
    'mended.js': { v: V('mended'), live: '// mended by hand\n', lib: true, row: { By: 'needs.js' } },
    'dirtybehind.js': { v: V('dirtybehind'), live: 0, wired: true, reg: { Matcher: 'Bash' }, dirty: '// dirtybehind 3, not committed\n' },
    'dirtysame.js': { v: V('dirtysame'), live: 1, wired: true, reg: { Matcher: 'Bash' }, dirty: '// dirtysame 3, not committed\n' },
  };
  const w = world(files);
  w.git('stash', '-q'); w.git('checkout', '-q', '-b', 'other');
  fs.writeFileSync(path.join(w.repo, 'consonance', 'hooks', 'ahead.js'), files['ahead.js'].live);
  w.git('commit', '-q', '-am', 'on another branch'); w.git('checkout', '-q', 'main'); w.git('stash', 'pop', '-q');
  return { files, w, r: await launch(w) };
})();

const failed = (async () => {   // HEAD's installer keeps the .bak and then cannot write the file
  const w = world({ 'steady.js': steady, 'behind.js': { v: V('behind'), live: 0, wired: true, reg: { Matcher: 'Bash' } } },
    { mutate: (s) => { const a = "    Copy-Item $src $dst -Force\n    Write-Host (\"synced "; assert.ok(s.includes(a)); return s.replace(a, () => "    [IO.File]::WriteAllText($dst, 'half a fi'); throw 'the disk is full'\n" + a); } });
  const r = await launch(w); return { w, r, again: await planned(w) };
})();

const hung = (async () => {
  const w = world({ 'steady.js': steady, 'behind.js': { v: V('behind'), live: 0, wired: true, reg: { Matcher: 'Bash' } } }, { mutate: (s) => s.replace("$ErrorActionPreference = 'Stop'", () => 'Start-Sleep 60') });
  const js = `const S = require(${JSON.stringify(path.join(__dirname, 'launch-selfinstall.js'))}), home = require('os').homedir(); console.log(JSON.stringify(S.install(S.plan({ repo: process.argv[1], home }), { home, until: Date.now() + 2000 })));`;
  return { w, r: await node(['-e', js, w.repo], w.home) };
})();

const fresh = (async () => { const w = world({ 'behind.js': { v: V('behind'), reg: { Matcher: 'Bash' } } }), before = fs.readFileSync(w.settings, 'utf8'); return { w, before, r: await launch(w) }; })();
const offMain = (async () => { const w = world({ 'steady.js': steady, 'behind.js': { v: V('behind'), live: 0, wired: true, reg: { Matcher: 'Bash' } } }, { branch: 'a-feature' }); return { w, r: await launch(w) }; })();
const noSettings = (async () => { const w = world({ 'steady.js': steady, 'behind.js': { v: V('behind'), live: 0, wired: true, reg: { Matcher: 'Bash' } } }); fs.writeFileSync(w.settings, '{ not json'); return { w, r: await launch(w) }; })();

// ── 1: behind, or declared and missing ──
test('a launch that finds only behind and missing files prints nothing, so no dialog appears', async () => {
  const { first } = await settled; assert.strictEqual(first.out, ''); assert.strictEqual(first.code, 0);
});
test('every file that was only behind holds HEAD\'s bytes after the launch: a hook, its library, an agent definition, and one a ruling keeps live here', async () => {
  const { files, after } = await settled;
  for (const n of ['behind.js', 'shared.js', 'reader.md', 'ruledlive.js', 'crlf.js']) assert.strictEqual(after.read[n], files[n].v[1], n);
});
test('a declared hook that was missing is installed and registered with its own matcher and timeout', async () => {
  const { files, after, w } = await settled; assert.strictEqual(after.read['missing.js'], files['missing.js'].v[1]);
  const g = after.settings.hooks.PreToolUse.find((x) => x.matcher === 'Read'); assert.ok(g, JSON.stringify(after.settings));
  assert.ok(g.hooks[0].command.endsWith(`"${w.live('missing.js')}"`), g.hooks[0].command); assert.strictEqual(g.hooks[0].timeout, 30);
});
test('the next launch finds nothing to do: it prints nothing, keeps no new .bak and writes no row', async () => {
  const { second, ledger2, baks2 } = await settled; assert.deepStrictEqual([second.out, ledger2, baks2], ['', 1, 1]);
});

// ── 2: a person's hand ──
test('a file edited by hand is not overwritten, and the dialog names it and says so', async () => {
  const { files, w, r } = await left; assert.strictEqual(w.read('edited.js'), files['edited.js'].live); assert.match(lineOf(r.out, 'edited.js'), /edited by hand here/, r.out);
});
test('a file from another branch, or newer than this checkout, is not overwritten: its bytes are in the repository but not in HEAD\'s history', async () => {
  const { files, w, r } = await left; assert.strictEqual(w.read('ahead.js'), files['ahead.js'].live); assert.match(lineOf(r.out, 'ahead.js'), /not a version in this checkout's history/, r.out);
});
test('an older version copied back from its .bak stays, and is reported', async () => {
  const { files, w, r } = await left; assert.strictEqual(w.read('putback.js'), files['putback.js'].v[0]); assert.match(lineOf(r.out, 'putback.js'), /put back by hand/, r.out);
});
test('a file somebody removed is not put back, and is reported', async () => {
  const { w, r } = await left; assert.strictEqual(w.read('removed.js'), null); assert.match(lineOf(r.out, 'removed.js'), /has been removed/, r.out);
});
test('with no .bak left, the ledger is enough to know that a file was put back or removed by hand', async () => {
  const { undone } = await settled; assert.match(lineOf(undone.out, 'behind.js'), /^leave .*put back by hand/, undone.out); assert.match(lineOf(undone.out, 'missing.js'), /^leave .*has been removed/, undone.out);
});
test('a hook that requires a hand-edited library is left with it, and both are reported', async () => {
  const { files, w, r } = await left; assert.strictEqual(w.read('needs.js'), files['needs.js'].v[0]); assert.strictEqual(w.read('mended.js'), files['mended.js'].live);
  assert.match(lineOf(r.out, 'needs.js'), /goes in together with lib\\mended\.js/, r.out);
});
test('one file left by hand does not hold back another that is only behind, and the dialog says what went in', async () => {
  const { files, w, r } = await left; assert.strictEqual(w.read('behind.js'), files['behind.js'].v[1]); assert.match(r.out, /Installed at this launch: .*hooks\\behind\.js/, r.out);
  assert.strictEqual(lineOf(r.out, 'behind.js'), '', r.out);
});

// ── 3: rulings ──
test('a file on hold for this machine keeps its bytes and is not registered', async () => {
  const { files, after } = await settled; assert.strictEqual(after.read['held.js'], files['held.js'].v[0]); assert.ok(!JSON.stringify(after.settings).includes('held.js'));
});
test('an excluded file keeps its bytes, is not registered, and an absent one is not brought in', async () => {
  const { files, after } = await settled; assert.strictEqual(after.read['excluded.js'], files['excluded.js'].v[0]); assert.strictEqual(after.read['excludedabsent.js'], null);
  assert.ok(!JSON.stringify(after.settings).includes('excluded'));
});

// ── 4: the way back ──
test('every replaced file keeps its old bytes in a .bak', async () => {
  const { files, after } = await settled; const got = Object.fromEntries(after.ledger[0].installed.map((f) => [path.basename(f.file), f.bak]));
  for (const n of ['shared.js', 'reader.md', 'ruledlive.js']) assert.strictEqual(fs.readFileSync(got[n], 'utf8'), files[n].v[0], n);
});
test('settings.json keeps a .bak of itself when a hook is registered, and everything else in it stays', async () => {
  const { w, before, after } = await settled; assert.deepStrictEqual(w.baks(w.settings), [after.ledger[0].settings_bak]); assert.strictEqual(fs.readFileSync(after.ledger[0].settings_bak, 'utf8'), before);
  assert.strictEqual(after.settings.keep, 'me'); assert.strictEqual(after.settings.hooks.PreToolUse.find((g) => g.matcher === 'Bash').hooks[0].timeout, 7);
});
test('settings.json is not touched when files are only behind', async () => { const { w } = await left; assert.deepStrictEqual(w.baks(w.settings), []); });

// ── 5: a failure ──
test('an install that fails is reported, and the launch\'s tool still exits 0', async () => {
  const { r } = await failed; assert.strictEqual(r.code, 0); assert.match(r.out, /installing hooks\\behind\.js: the installer exited 1/, r.out);
});
test('a failed install leaves the file as it was found, and the next launch tries again', async () => {
  const { w, again } = await failed; assert.strictEqual(w.read('behind.js'), V('behind')[0]); assert.deepStrictEqual(w.baks(w.live('behind.js')), []); assert.match(lineOf(again.out, 'behind.js'), /^install /, again.out);
});
test('an installer that hangs is stopped at its time limit and said to have been', async () => {
  const { r, w } = await hung; assert.match(r.out, /"failed":\[\{"file":"hooks\\\\behind\.js","why":"the installer: ETIMEDOUT/, r.out); assert.ok(r.ms < 20000, `${r.ms} ms`); assert.strictEqual(w.read('behind.js'), V('behind')[0]);
});

// ── 6: the ledger ──
test('one ledger row says which machine and commit, and what each file was and is now', async () => {
  const { w, after } = await settled; const [r] = after.ledger; assert.deepStrictEqual([after.ledger.length, r.machine, r.head, r.failed], [1, 'L', w.git('rev-parse', 'HEAD'), []]);
  assert.deepStrictEqual(r.installed.map((f) => f.file).sort(), ['agents\\reader.md', 'hooks\\behind.js', 'hooks\\crlf.js', 'hooks\\missing.js', 'hooks\\ruledlive.js', 'lib\\shared.js']);
  const f = r.installed.find((x) => x.file === 'hooks\\behind.js'); assert.deepStrictEqual([f.was, f.now], [w.git('rev-parse', 'HEAD~1:' + f.from), w.git('rev-parse', 'HEAD:' + f.from)]);
});

// ── 7: committed bytes only ──
test('a file with an uncommitted edit in the checkout is installed as HEAD holds it, never as the checkout does', async () => {
  const { files, w } = await left; assert.strictEqual(w.read('dirtybehind.js'), files['dirtybehind.js'].v[1]);
});
test('an uncommitted edit to a file that is already live changes nothing here, and the dialog says why it is listed', async () => {
  const { files, w, r } = await left; assert.strictEqual(w.read('dirtysame.js'), files['dirtysame.js'].v[1]); assert.match(lineOf(r.out, 'dirtysame.js'), /uncommitted edit/, r.out);
});

// ── when nothing at all may be installed ──
test('a home where no hook of this repository runs yet is left alone: a first install stays a person\'s act', async () => {
  const { w, before, r } = await fresh; assert.strictEqual(fs.readFileSync(w.settings, 'utf8'), before); assert.strictEqual(w.read('behind.js'), null); assert.match(r.out, /Nothing could be installed: no hook of this repository runs here yet/, r.out);
});
test('a checkout that is not on main installs nothing: committed is not landed', async () => {
  const { w, r } = await offMain; assert.strictEqual(w.read('behind.js'), V('behind')[0]); assert.match(r.out, /Nothing could be installed: the checkout is on a-feature, not main/, r.out);
});
test('a settings.json that does not parse stops the install and stays as it is', async () => {
  const { w, r } = await noSettings; assert.strictEqual(w.read('behind.js'), V('behind')[0]); assert.strictEqual(fs.readFileSync(w.settings, 'utf8'), '{ not json'); assert.match(r.out, /settings\.json is missing or not JSON/, r.out);
});
