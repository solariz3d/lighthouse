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
 * files: name -> { v: [bytes at each commit], live: an index into v | a string | absent, wired: registered (for Bash, or { event, matcher, at: another
 * path, ...entry keys }), reg: its $register row, row: more $files keys, lib, agent, bak: bytes of a .bak left beside it, dirty: an uncommitted edit
 * in the checkout, movedFrom: the source folder it had before the last commit, from and to:
 * its own source and installed path }. HEAD holds the last v.
 */
function world(files, { mutate = (s) => s, branch = 'main', keep = 'me' } = {}) {
  const repo = tmp('lsi-repo-'), home = tmp('lsi-home-'), names = Object.keys(files);
  const from = (n) => (files[n].from ? files[n].from : files[n].agent ? `dev\\shell\\agents\\${n}` : files[n].lib ? `dev\\shell\\lib\\${n}` : `consonance\\hooks\\${n}`);
  const to = (n) => (files[n].to ? files[n].to : files[n].lib ? `lib\\${n}` : `hooks\\${n}`), live = (n) => path.join(home, '.claude', ...(files[n].agent ? ['agents', n] : ['shell', to(n)]));
  const put = (f, b) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); };
  const git = (...a) => { const r = spawnSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.autocrlf=false', ...a], { encoding: 'utf8', windowsHide: true }); assert.strictEqual(r.status, 0, a.join(' ') + r.stderr); return r.stdout.trim(); };
  const hooks = names.filter((n) => !files[n].agent), installer = path.join(repo, 'dev', 'shell', 'install.ps1');
  const tables = () => {
    let ins = fs.readFileSync(path.join(REAL, 'dev', 'shell', 'install.ps1'), 'utf8').replace(/\r\n/g, '\n');
    ins = block(ins, 'files', hooks.map((n) => ({ From: from(n), To: to(n), Lib: files[n].lib ? true : null, ...files[n].row })));
    ins = block(ins, 'register', hooks.filter((n) => files[n].reg).map((n) => ({ Event: 'PreToolUse', Rel: to(n), Runner: 'node', ...files[n].reg })));
    ins = block(ins, 'agentFiles', names.filter((n) => files[n].agent).map((n) => ({ Src: from(n), Name: n })));
    put(installer, mutate(ins));
  };
  git('init', '-q', '-b', branch);
  tables();
  put(path.join(repo, 'consonance', 'tools', 'landed-live.js'), fs.readFileSync(path.join(__dirname, 'landed-live.js')));
  const last = Math.max(...names.map((n) => files[n].v.length)) - 1;
  for (let i = 0; i <= last; i++) {
    for (const n of names) if (files[n].v[i] != null) {
      const old = files[n].movedFrom && path.join(repo, files[n].movedFrom, n);
      put(old && i < last ? old : path.join(repo, from(n)), files[n].v[i]); if (old && i === last) fs.unlinkSync(old);
    }
    git('add', '-A'); git('commit', '-q', '--allow-empty', '-m', 'c' + i);
  }
  for (const n of names) {
    const f = files[n], b = typeof f.live === 'number' ? f.v[f.live] : f.live;
    if (b != null) put(live(n), b);
    if (f.bak != null) put(live(n) + '.bak-20200101-000000', f.bak);
    if (f.dirty != null) put(path.join(repo, from(n)), f.dirty);
  }
  put(path.join(home, '.claude', 'settings.json'), JSON.stringify({ keep, hooks: names.filter((n) => files[n].wired).reduce((all, n) => {
    const { event = 'PreToolUse', matcher = 'Bash', at = live(n), ...more } = files[n].wired, groups = all[event] = all[event] || [];
    let g = groups.find((x) => x.matcher === matcher); if (!g) groups.push(g = { matcher, hooks: [] });
    g.hooks.push({ type: 'command', command: `"node" "${at === 'checkout' ? path.join(repo, from(n)) : at}"`, timeout: 7, ...more }); return all;
  }, {}) }, null, 2));
  put(path.join(home, '.consonance.json'), JSON.stringify({ machine_tag: 'L' }));
  const w = { repo, home, git, live, read: (n) => { try { return fs.readFileSync(live(n), 'utf8'); } catch (_) { return null; } } };
  w.baks = (f) => fs.readdirSync(path.dirname(f)).filter((x) => x.startsWith(path.basename(f) + '.bak-')).map((x) => path.join(path.dirname(f), x));
  w.settings = path.join(home, '.claude', 'settings.json');
  w.slots = (n) => Object.entries(JSON.parse(fs.readFileSync(w.settings, 'utf8')).hooks).flatMap(([event, gs]) => gs.flatMap((g) => g.hooks.filter((h) => h.command.includes('\\' + n)).map((h) => ({ event, matcher: g.matcher, ...h }))));
  w.land = (bytes = {}) => { for (const n of Object.keys(bytes)) put(path.join(repo, from(n)), bytes[n]); tables(); git('commit', '-q', '-am', 'main moved on'); };
  w.state = path.join(home, 'AppData', 'Local', 'consonance', 'hook-state.json');
  /** a person takes a hook's registration off by hand */
  w.unhook = (n) => { const s = JSON.parse(fs.readFileSync(w.settings, 'utf8')); for (const gs of Object.values(s.hooks)) for (const g of gs) g.hooks = g.hooks.filter((h) => !h.command.includes('\\' + n)); fs.writeFileSync(w.settings, JSON.stringify(s, null, 2)); };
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
    'behind.js': { v: V('behind', "require('../lib/shared.js');\nrequire('../lib/alsoheld.js');\n"), live: 0, wired: true, reg: { Matcher: 'Bash' } },
    'alsoheld.js': { v: V('alsoheld'), live: 0, lib: true, row: { By: 'held.js' } },
    'heldlib.js': { v: V('heldlib'), live: 0, lib: true, row: { By: 'held.js' } },
    'moved.js': { v: V('moved'), live: 0, wired: true, reg: { Matcher: 'Bash' }, movedFrom: 'dev/shell/hooks' },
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
    'edited.js': { v: V('edited', "require('../lib/tied.js');\n"), live: '// edited 1\n// and a line of my own\n', wired: true, reg: { Matcher: 'Bash' } },
    'ahead.js': { v: V('ahead'), live: '// ahead 3, on another branch\n', wired: true, reg: { Matcher: 'Bash' } },
    'putback.js': { v: V('putback'), live: 0, bak: V('putback')[0], wired: true, reg: { Matcher: 'Bash' } },
    'removed.js': { v: V('removed'), bak: V('removed')[0], reg: { Matcher: 'Bash' } },
    'tied.js': { v: V('tied'), live: 0, lib: true, row: { By: 'edited.js' } },
    'twoway.js': { v: V('twoway'), live: 0, wired: true, reg: { Matcher: 'Bash' }, row: { Hold: true } },
    'unhooked.js': { v: V('unhooked'), live: 0, reg: { Matcher: 'Bash' } },
    'twin.js': { v: V('twin'), reg: { Matcher: 'Bash', Conflicts: ['steady.js'] } },
    'devcopy.js': { v: V('devcopy'), wired: { at: 'checkout' }, reg: { Matcher: 'Bash' } },
    'emptied.js': { v: V('emptied'), live: '', wired: true, reg: { Matcher: 'Bash' } },
    'aside.txt.js': { v: ['', '// aside 2\n'], live: 1, wired: true, reg: { Matcher: 'Bash' } },
    'overwritten.js': { v: V('overwritten'), live: V('steady')[0], wired: true, reg: { Matcher: 'Bash' } },
    'needs.js': { v: V('needs', "require('../lib/mended.js');\n"), live: 0, wired: true, reg: { Matcher: 'Bash' } },
    'mended.js': { v: V('mended'), live: '// mended by hand\n', lib: true, row: { By: 'needs.js' } },
    'dirtybehind.js': { v: V('dirtybehind'), live: 0, wired: true, reg: { Matcher: 'Bash' }, dirty: '// dirtybehind 3, not committed\n' },
    'dirtysame.js': { v: V('dirtysame'), live: 1, wired: true, reg: { Matcher: 'Bash' }, dirty: '// dirtysame 3, not committed\n' },
  };
  const w = world(files);
  w.git('stash', '-q'); w.git('checkout', '-q', '-b', 'other');
  fs.writeFileSync(path.join(w.repo, 'consonance', 'hooks', 'ahead.js'), files['ahead.js'].live);
  w.git('commit', '-q', '-am', 'on another branch'); w.git('checkout', '-q', 'main'); w.git('stash', 'pop', '-q');
  // and the checkout's installer has an uncommitted edit: the copy that runs must be HEAD's
  const ins = path.join(w.repo, 'dev', 'shell', 'install.ps1'), s = fs.readFileSync(ins, 'utf8'), at = '    Copy-Item $src $dst -Force\n    Write-Host ("synced ';
  assert.ok(s.includes(at)); fs.writeFileSync(ins, s.replace(at, () => "    [IO.File]::WriteAllText((Join-Path $dest 'uncommitted-installer-ran.txt'), '')\n" + at));
  return { files, w, r: await launch(w) };
})();

const failed = (async () => {   // HEAD's installer keeps the .bak and then cannot write the file
  const w = world({ 'steady.js': steady, 'behind.js': { v: V('behind'), live: 0, wired: true, reg: { Matcher: 'Bash' } }, 'fresh.js': { v: V('fresh', "require('./behind.js');\n"), reg: { Matcher: 'Read' } } },
    { mutate: (s) => { const a = "    Copy-Item $src $dst -Force\n    Write-Host (\"synced "; assert.ok(s.includes(a)); return s.replace(a, () => "    [IO.File]::WriteAllText($dst, 'half a fi'); throw 'the disk is full'\n" + a); } });
  const r = await launch(w); return { w, r, again: await planned(w) };
})();

const hung = (async () => {
  const w = world({ 'steady.js': steady, 'behind.js': { v: V('behind'), live: 0, wired: true, reg: { Matcher: 'Bash' } } }, { mutate: (s) => s.replace("$ErrorActionPreference = 'Stop'", () => 'Start-Sleep 60') });
  const js = `const S = require(${JSON.stringify(path.join(__dirname, 'launch-selfinstall.js'))}), home = require('os').homedir(); console.log(JSON.stringify(S.install(S.plan({ repo: process.argv[1], home }), { home, until: Date.now() + 2000 })));`;
  return { w, r: await node(['-e', js, w.repo], w.home) };
})();

const meddled = (async () => {   // an installer that changes something else in settings.json while it registers a hook
  const w = world({ 'steady.js': steady, 'missing.js': { v: V('missing'), reg: { Matcher: 'Read' } } }, { mutate: (s) => s.replace('$settings.hooks.$ev = $groups\n}', () => "$settings.hooks.$ev = $groups\n  $settings.keep = 'yours'\n}") });
  const before = fs.readFileSync(w.settings, 'utf8'), r = await launch(w); return { w, before, r, again: await planned(w) };
})();
const accents = (async () => { const w = world({ 'steady.js': steady, 'missing.js': { v: V('missing'), reg: { Matcher: 'Read' } } }, { keep: 'café <b> & \'c\'' }); return { w, r: await launch(w) }; })();

const rewired = (async () => {   // one launch, then the manifest changes on main and a person changes this machine, then another launch
  const files = {
    'steady.js': steady,
    'rematch.js': { v: V('rematch'), live: 1, wired: { timeout: 10 }, reg: { Matcher: 'Bash' } },
    'patient.js': { v: V('patient'), live: 1, wired: { timeout: 99 }, reg: { Matcher: 'Bash' } },
    'stepback.js': { v: V('stepback'), live: 1, wired: true, reg: { Matcher: 'Bash' } },
    'late.js': { v: V('late'), live: 1 },
    'own.js': { v: V('own'), live: 1, wired: { onFailure: 'block', timeout: 10 }, reg: { Matcher: 'Bash' } },
    'handmoved.js': { v: V('handmoved'), live: 1, wired: true, reg: { Matcher: 'Bash' } },
    'takenout.js': { v: V('takenout'), live: 1, wired: true, reg: { Matcher: 'Bash' } },
    'unhooked.js': { v: V('unhooked'), live: 1, wired: true, reg: { Matcher: 'Bash' } },
  };
  const w = world(files), first = await launch(w);
  for (const n of ['rematch.js', 'patient.js', 'own.js', 'late.js']) files[n].reg = { Matcher: 'Read' };
  w.land();
  const s = JSON.parse(fs.readFileSync(w.settings, 'utf8')), g = s.hooks.PreToolUse[0], cmd = (n) => g.hooks.find((h) => h.command.includes('\\' + n));
  s.hooks.PreToolUse.push({ matcher: 'Write', hooks: [cmd('handmoved.js')] }); g.hooks = g.hooks.filter((h) => ![cmd('handmoved.js'), cmd('takenout.js'), cmd('unhooked.js')].includes(h));
  fs.writeFileSync(w.settings, JSON.stringify(s, null, 2)); fs.unlinkSync(w.live('takenout.js')); fs.writeFileSync(w.live('stepback.js'), files['stepback.js'].v[0]);
  return { w, first, second: await launch(w), third: await launch(w) };
})();

const stumble = (async () => {   // a launch where the files go in and the registrations are refused, then one where nothing is wrong any more
  let meddle = false; const files = { 'steady.js': steady, 'both.js': { v: V('both'), live: 1, wired: { timeout: 10 }, reg: { Matcher: 'Bash' } }, 'late.js': { v: V('late'), live: 1 } };
  const w = world(files, { mutate: (s) => (meddle ? s.replace('$settings.hooks.$ev = $groups\n}', () => "$settings.hooks.$ev = $groups\n  $settings.keep = 'yours'\n}") : s) }); await launch(w);
  meddle = true; files['both.js'].reg = files['late.js'].reg = { Matcher: 'Read' }; w.land({ 'both.js': '// both 3\n' });
  const second = await launch(w), at2 = { ledger: w.ledger(), slots: w.slots('both.js').map((c) => c.matcher), read: w.read('both.js'), baks: w.baks(w.settings) };
  meddle = false; w.land(); return { w, second, at2, third: await launch(w) };
})();

const lost = (async () => {   // the record of the last launch is cut short, then gone, after a person took a hook out
  const w = world({ 'steady.js': steady, 'behind.js': { v: V('behind'), live: 0, wired: true, reg: { Matcher: 'Bash' } }, 'takenout.js': { v: V('takenout'), live: 1, wired: true, reg: { Matcher: 'Bash' } } });
  await launch(w); w.unhook('takenout.js'); fs.unlinkSync(w.live('takenout.js'));
  fs.writeFileSync(w.state, fs.readFileSync(w.state, 'utf8').slice(0, 60)); const cut = await launch(w), next = await planned(w);
  fs.unlinkSync(w.state); return { w, cut, next, gone: await planned(w) };
})();

const backAndForth = (async () => {   // the checkout goes back past the commit that declared a hook, and forward again
  const files = { 'steady.js': steady, 'x.js': { v: V('x'), live: 1, wired: true } }, w = world(files); files['x.js'].reg = { Matcher: 'Bash' }; w.land(); const sha = w.git('rev-parse', 'HEAD');
  await launch(w); w.unhook('x.js'); w.git('reset', '-q', '--hard', 'HEAD~1'); await launch(w); w.git('reset', '-q', '--hard', sha); return { w, r: await launch(w) };
})();

// one library, the same source installed in two folders, and a hook in each that starts to load it at the commit that adds it
const HERE = { lib: true, from: 'dev\\shell\\lib\\here.js' }, loads = (n) => ['// ' + n + ' 1\n', '// ' + n + " 2\nrequire('./here.js');\n"];
const pairFiles = (flat = {}, inner = {}) => ({
  'steady.js': steady,
  'here-flat': { ...HERE, v: [null, '// here 2\n', '// here 3\n'], to: 'here.js', row: { By: 'flat.js' }, ...flat }, 'here-inner': { ...HERE, v: [null, '// here 2\n', '// here 3\n'], to: 'hooks\\here.js', row: { By: 'inner.js' }, ...inner },
  'flat.js': { v: loads('flat'), live: 0, wired: true, reg: { Matcher: 'Bash' }, to: 'flat.js' }, 'inner.js': { v: loads('inner'), live: 0, wired: true, reg: { Matcher: 'Bash' } },
});
const pair = (async () => { const w = world(pairFiles()); return { w, r: await launch(w) }; })();
const pairFails = (async () => {   // the installer stops at the library
  let broken = true; const w = world(pairFiles(), { mutate: (s) => (broken ? s.replace('      Copy-Item $src $dst -Force\n', () => "      if ($f.To -like '*here.js') { throw 'disk full' }\n      Copy-Item $src $dst -Force\n") : s) }), r = await launch(w);
  const after = ['flat.js', 'inner.js', 'here-flat', 'here-inner'].map(w.read); broken = false; w.land(); return { r, after, w, next: await launch(w) };
})();
const pairEdited = (async () => { const w = world(pairFiles({ live: '// here, changed by a person\n' }, { live: 1 })); return { w, r: await launch(w) }; })();

const waited = (async () => {   // a new hook waits for a library a person changed here; then the library is put back to main's
  const w = world({ 'steady.js': steady, 'mended.js': { v: V('mended'), lib: true, live: '// mended here by a person\n' }, 'newcomer.js': { v: V('newcomer', "require('../lib/mended.js');\n"), reg: { Matcher: 'Read' } } });
  const first = await launch(w), said = await planned(w); fs.writeFileSync(w.live('mended.js'), V('mended')[1]);
  return { w, first, said, r: await launch(w) };
})();

const slowGit = (async () => {   // git.exe is a copy of node, which runs the script named by git's own first word: one that sleeps
  const w = world({ 'steady.js': steady }), bin = tmp('lsi-bin-'); fs.copyFileSync(process.execPath, path.join(bin, 'git.exe')); fs.writeFileSync(path.join(bin, 'symbolic-ref'), 'setTimeout(() => {}, 60000)');
  const js = `process.chdir(process.argv[2]); process.env.PATH = process.argv[2] + ';' + process.env.PATH; try { require(${JSON.stringify(path.join(__dirname, 'launch-selfinstall.js'))}).plan({ repo: process.argv[1], home: require('os').homedir(), until: Date.now() + 1500 }); } catch (e) { console.log(e.message); }`;
  return node(['-e', js, w.repo, bin], w.home);
})();

const fresh = (async () => { const w = world({ 'behind.js': { v: V('behind'), reg: { Matcher: 'Bash' } } }), before = fs.readFileSync(w.settings, 'utf8'); return { w, before, r: await launch(w) }; })();
const offMain = (async () => { const w = world({ 'steady.js': steady, 'behind.js': { v: V('behind'), live: 0, wired: true, reg: { Matcher: 'Bash' } } }, { branch: 'a-feature' }); return { w, r: await launch(w) }; })();
const noSettings = (async () => { const w = world({ 'steady.js': steady, 'behind.js': { v: V('behind'), live: 0, wired: true, reg: { Matcher: 'Bash' } } }); fs.writeFileSync(w.settings, '{ not json'); return { w, r: await launch(w) }; })();

// ── 1: behind, or declared and missing ──
test('a launch that finds only behind and missing files prints nothing, so no dialog appears', async () => {
  const { first } = await settled; assert.strictEqual(first.out, ''); assert.strictEqual(first.code, 0);
});
test('every file that was only behind holds HEAD\'s bytes after the launch: a hook, its libraries, one whose source moved, an agent definition, and one a ruling keeps live here', async () => {
  const { files, after } = await settled;
  for (const n of ['behind.js', 'shared.js', 'alsoheld.js', 'moved.js', 'reader.md', 'ruledlive.js', 'crlf.js']) assert.strictEqual(after.read[n], files[n].v[1], n);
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
test('a file on hold for this machine keeps its bytes and is not registered, and so does the library only it uses', async () => {
  const { files, after } = await settled; assert.strictEqual(after.read['held.js'], files['held.js'].v[0]); assert.strictEqual(after.read['heldlib.js'], files['heldlib.js'].v[0]); assert.ok(!JSON.stringify(after.settings).includes('held.js'));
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
  assert.deepStrictEqual(r.installed.map((f) => f.file).sort(), ['agents\\reader.md', 'hooks\\behind.js', 'hooks\\crlf.js', 'hooks\\missing.js', 'hooks\\moved.js', 'hooks\\ruledlive.js', 'lib\\alsoheld.js', 'lib\\shared.js']);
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

// ── registrations ──
test('a matcher that changed on main since the last launch reaches this machine at the next one', async () => {
  const { w, first } = await rewired; assert.strictEqual(first.out, ''); assert.deepStrictEqual(w.slots('rematch.js').map((c) => [c.event, c.matcher]), [['PreToolUse', 'Read']]);
});
test('a registration that arrived on main for a file already here goes in', async () => {
  const { w } = await rewired; assert.deepStrictEqual(w.slots('late.js').map((c) => c.matcher), ['Read']);
});
test('a registration a person changed, or that carries a timeout or a setting of its own, stays as it is, and each launch says what main declares', async () => {
  const { w, second, third } = await rewired; assert.deepStrictEqual(w.slots('handmoved.js').map((c) => c.matcher), ['Write']); assert.deepStrictEqual(w.slots('own.js').map((c) => [c.matcher, c.onFailure]), [['Bash', 'block']]);
  assert.deepStrictEqual(w.slots('patient.js').map((c) => [c.matcher, c.timeout]), [['Bash', 99]]);
  for (const r of [second, third]) for (const n of ['handmoved.js', 'own.js', 'patient.js']) assert.match(r.out, new RegExp(`NOT AS DECLARED +hooks.${n} +\\(registered on PreToolUse for \\w+; main declares PreToolUse for \\w+\\)`), r.out);
});
test('a hook a person took out whole after a launch stays out, with no .bak and no row to say it was ever here', async () => {
  const { w, second, third } = await rewired; assert.strictEqual(w.read('takenout.js'), null); assert.deepStrictEqual(w.slots('takenout.js'), []);
  for (const r of [second, third]) assert.match(lineOf(r.out, 'takenout.js'), /has been removed/, r.out);
});
test('a hook a person unregistered and kept is not registered again: its file is brought level and the dialog names it', async () => {
  const a = await rewired; assert.deepStrictEqual(a.w.slots('unhooked.js'), []); assert.match(a.third.out, /DECLARED, NOT REGISTERED PreToolUse hooks\\unhooked\.js/, a.third.out);
  const b = await left; assert.deepStrictEqual(b.w.slots('unhooked.js'), []); assert.strictEqual(b.w.read('unhooked.js'), b.files['unhooked.js'].v[1]);
});
test('a hook a person registered from another copy is not pointed back at the installed one', async () => {
  const { w, r } = await left; assert.deepStrictEqual(w.slots('devcopy.js').map((c) => c.command), [`"node" "${path.join(w.repo, 'consonance', 'hooks', 'devcopy.js')}"`]); assert.match(lineOf(r.out, 'devcopy.js'), /registered here from/, r.out);
});
test('a hook whose twin already runs on the same event is not brought in beside it', async () => {
  const { w, r } = await left; assert.strictEqual(w.read('twin.js'), null); assert.match(lineOf(r.out, 'twin.js'), /steady\.js runs here on the same event/, r.out);
});
test('a hook a person emptied to switch it off, or overwrote with some other committed text, is not refilled', async () => {
  const { files, w, r } = await left; for (const n of ['emptied.js', 'overwritten.js']) { assert.strictEqual(w.read(n), files[n].live, n); assert.notStrictEqual(lineOf(r.out, n), '', n + r.out); }
});
test('an older version somebody put back is left at every launch after it, with only the record of the last launch to go by', async () => {
  const { w, second, third } = await rewired; assert.strictEqual(w.read('stepback.js'), V('stepback')[0]); assert.deepStrictEqual(w.baks(w.live('stepback.js')), []);
  for (const r of [second, third]) assert.match(lineOf(r.out, 'stepback.js'), /put back by hand/, r.out);
});
test('when the record of the last launch is damaged or gone, a missing hook is not brought in, and that is said', async () => {
  const { w, cut, next, gone } = await lost; assert.strictEqual(w.read('takenout.js'), null); assert.deepStrictEqual(w.slots('takenout.js'), []);
  assert.match(lineOf(cut.out, 'takenout.js'), /the record .* cannot be read/, cut.out); assert.match(lineOf(next.out, 'takenout.js'), /^leave .*has been removed/, next.out); assert.match(lineOf(gone.out, 'takenout.js'), /^leave .*cannot be read/, gone.out);
});
test('a hook a person unregistered stays off when the checkout goes back past its commit and forward again', async () => {
  const { w, r } = await backAndForth; assert.deepStrictEqual(w.slots('x.js'), [], r.out); assert.match(r.out, /DECLARED, NOT REGISTERED PreToolUse hooks\\x\.js/, r.out);
});
test('a file that went in while its registration did not is recorded as installed, and the registration as failed', async () => {
  const { second, at2 } = await stumble; const [row] = at2.ledger; assert.strictEqual(at2.read, '// both 3\n'); assert.deepStrictEqual([row.installed.map((f) => [f.file, f.registered]), row.failed.map((f) => f.file).sort()], [[['hooks\\both.js', false]], ['hooks\\both.js', 'hooks\\late.js']]);
  assert.match(second.out, /Installed at this launch: hooks\\both\.js/, second.out); assert.deepStrictEqual(at2.slots, ['Bash']); assert.deepStrictEqual(at2.baks, [], 'a refused registration leaves no .bak behind');
});
test('a registration that failed at one launch goes in at the next one that can', async () => {
  const { w, third } = await stumble; assert.strictEqual(third.out, ''); assert.deepStrictEqual([w.slots('both.js').map((c) => c.matcher), w.slots('late.js').map((c) => c.matcher)], [['Read'], ['Read']]);
});
test('when registering a hook changes anything else in settings.json, settings.json is put back whole, the hook stays out, and the next launch tries again', async () => {
  const { w, before, r, again } = await meddled; assert.strictEqual(fs.readFileSync(w.settings, 'utf8'), before); assert.strictEqual(w.read('missing.js'), null);
  assert.match(r.out, /installing hooks\\missing\.js: registering it changed something else in settings\.json/, r.out); assert.match(lineOf(again.out, 'missing.js'), /^install /, again.out);
});
test('text in settings.json that is not plain ASCII is never garbled: the hook goes in beside it, or stays out and is reported', async () => {
  const { w, r } = await accents; assert.strictEqual(JSON.parse(fs.readFileSync(w.settings, 'utf8')).keep, 'café <b> & \'c\''); assert.strictEqual(w.slots('missing.js').length === 1, r.out === '', r.out);
});

// ── the rest of the rules ──
test('a library that a hand-edited hook requires is left with it', async () => {
  const { files, w, r } = await left; assert.strictEqual(w.read('tied.js'), files['tied.js'].v[0]); assert.match(lineOf(r.out, 'tied.js'), /goes in together with hooks\\edited\.js/, r.out);
});
test('a file marked as a two-way conflict is left without an attempt', async () => { const { files, w, r } = await left; assert.strictEqual(w.read('twoway.js'), files['twoway.js'].v[0]); assert.doesNotMatch(r.out, /installing hooks\\twoway/); });
test('the installer that runs is HEAD\'s, not the checkout\'s uncommitted one', async () => { const { w } = await left; assert.ok(!fs.existsSync(path.join(w.home, '.claude', 'shell', 'uncommitted-installer-ran.txt'))); });
test('when a file fails to go in, no new hook is registered beside it, and that is said', async () => {
  const { w, r } = await failed; assert.strictEqual(w.read('fresh.js'), null); assert.deepStrictEqual(w.slots('fresh.js'), []); assert.match(r.out, /installing hooks\\fresh\.js: not tried/, r.out);
});
test('a git that hangs is stopped at the time limit', async () => { const r = await slowGit; assert.match(r.out, /git symbolic-ref: ETIMEDOUT/, r.out); assert.ok(r.ms < 8000, `${r.ms} ms`); });

test('a new hook held back only by a library somebody changed was never here: it is not called removed, and it goes in once the library is level', async () => {
  const { w, first, said, r } = await waited;
  assert.match(lineOf(first.out, 'newcomer.js'), /goes in together with lib\\mended\.js/, first.out); assert.doesNotMatch(said.out, /newcomer\.js.*removed/, said.out);
  assert.strictEqual(w.read('newcomer.js'), V('newcomer', "require('../lib/mended.js');\n")[1], r.out); assert.strictEqual(w.slots('newcomer.js').length, 1);
});

// ── one library installed in two folders ──
test('a library that is new on main and the hooks that load it reach the machine in one launch, in both folders', async () => {
  const { w, r } = await pair; assert.strictEqual(r.out, ''); assert.deepStrictEqual(['here-flat', 'here-inner', 'flat.js', 'inner.js'].map(w.read), ['// here 3\n', '// here 3\n', loads('flat')[1], loads('inner')[1]]);
});
test('when that library does not go in, no hook that loads it does, and the next launch brings them all', async () => {
  const { r, after, w, next } = await pairFails; assert.deepStrictEqual(after, [loads('flat')[0], loads('inner')[0], null, null], r.out); assert.match(r.out, /here\.js/);
  assert.deepStrictEqual(['here-flat', 'here-inner', 'flat.js', 'inner.js'].map(w.read), ['// here 3\n', '// here 3\n', loads('flat')[1], loads('inner')[1]], next.out);
});
test('a copy of it a person changed is not written over because the copy in the other folder is behind, and nothing that loads either goes in', async () => {
  const { w, r } = await pairEdited; assert.strictEqual(w.read('here-flat'), '// here, changed by a person\n', r.out);
  assert.deepStrictEqual(['here-inner', 'flat.js', 'inner.js'].map(w.read), ['// here 2\n', loads('flat')[0], loads('inner')[0]], r.out); assert.match(r.out, /edited by hand here/);
});
