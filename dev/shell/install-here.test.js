// install-here.test.js - what dev/shell/install.ps1 does for the file every hook loads (here.js), for the five hooks that ran on one machine and that no
// install wired, and for a machine where node is not found. Every run has a made-up home; nothing of the machine's own ~/.claude is touched. Windows only.
// Run: node --test dev/shell/install-here.test.js
'use strict';
const { test, describe, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const L = require('../../consonance/tools/landed-live.js');

const REPO = path.join(__dirname, '..', '..'), SCRIPT = path.join(__dirname, 'install.ps1'), SOURCE = path.join(__dirname, 'lib', 'here.js');
const skip = process.platform !== 'win32' ? 'install.ps1 is PowerShell on Windows' : false;
const root = require('../../consonance/tools/scratch.js').mkdtemp('install-here-');
after(() => fs.rmSync(root, { recursive: true, force: true }));
let seq = 0;
function home(settings) {
  const h = path.join(root, 'h' + (++seq)); fs.mkdirSync(path.join(h, '.claude'), { recursive: true });
  if (settings) fs.writeFileSync(path.join(h, '.claude', 'settings.json'), JSON.stringify(settings, null, 2));
  return h;
}
const install = (h, args = [], { machine = 'STRANGER', env = {} } = {}) => new Promise((done, fail) => {
  const e = { ...process.env, USERPROFILE: h, HOME: h, CONSONANCE_MACHINE: machine };
  for (const k of Object.keys(env)) for (const had of Object.keys(e)) if (had.toLowerCase() === k.toLowerCase()) delete e[had];
  const c = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT, ...args], { env: { ...e, ...env }, windowsHide: true, timeout: 180000 }); let out = '';
  c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { out += d; }); c.on('error', fail); c.on('close', (code) => done({ code, out }));
});
const at = (h, to) => path.join(h, '.claude', 'shell', to), raw = (h) => fs.readFileSync(path.join(h, '.claude', 'settings.json'), 'utf8');
/** Every registration of this file name in the home: [{ event, matcher, entry }]. */
const wired = (h, leaf) => L.commands(h).filter((c) => c.path.split(/[\\/]/).pop() === leaf);
const PLACES = ['here.js', 'hooks\\here.js', 'lib\\here.js'];
const FIVE = { 'transcript-watch.js': 'UserPromptSubmit', 'sessionstart-ambient.js': 'SessionStart', 'dream-watch.js': 'UserPromptSubmit', 'ferry-watch.js': 'UserPromptSubmit', 'board-digest.js': 'UserPromptSubmit' };
const count = (h) => Object.fromEntries(Object.keys(FIVE).map((f) => [f, wired(h, f).map((c) => c.event)]));
const once = Object.fromEntries(Object.entries(FIVE).map(([f, ev]) => [f, [ev]]));

// ── the list itself ──
const man = L.readManifest(REPO), leafOf = (p) => String(p).split(/[\\/]/).pop();
test('here.js is listed before every file that loads it, so an install that stops half way never leaves a hook without it', () => {
  const rows = man.files.map((f) => f.To), needs = man.files.filter((f) => L.requiresOf(fs.readFileSync(path.join(REPO, f.From), 'utf8'), f.To).some((r) => leafOf(r) === 'here.js') && leafOf(f.To) !== 'here.js');
  assert.ok(needs.length > 20, String(needs.length));
  assert.deepStrictEqual(needs.filter((f) => rows.indexOf(f.To) < Math.max(...PLACES.map((p) => rows.indexOf(p)))).map((f) => f.To), []);
});
test('each here.js row names every file that loads that copy of it', () => {
  for (const place of PLACES) {
    const by = String(man.files.find((f) => f.To === place).By).split(',');
    const load = man.files.filter((f) => leafOf(f.To) !== 'here.js' && L.requiresOf(fs.readFileSync(path.join(REPO, f.From), 'utf8'), f.To).includes(place)).map((f) => leafOf(f.To));
    assert.deepStrictEqual(load.filter((f) => !by.includes(f)), [], place);
  }
});
test('a hook\'s time limit at the host is longer than the limit it gives its own child', () => {
  const t = fs.readFileSync(path.join(__dirname, 'hooks', 'precompact.js'), 'utf8'), child = Number(/timeout: (\d+)/.exec(t)[1]) / 1000;
  const row = man.register.find((r) => leafOf(r.Rel) === 'precompact.js');
  assert.ok(Number(row.Timeout || 10) > child, `the host stops it at ${row.Timeout || 10} s, its checkpoint may take ${child} s`);
});

describe('install.ps1 runs', { skip, concurrency: Math.max(1, Math.min(6, os.availableParallelism())) }, () => {
  test('a fresh home gets here.js in all three folders and the five hooks once each, and -Check then exits 0', async () => {
    const h = home(), r = await install(h);
    assert.strictEqual(r.code, 0, r.out.slice(-2000));
    for (const p of PLACES) assert.ok(fs.readFileSync(at(h, p)).equals(fs.readFileSync(SOURCE)), p);
    assert.deepStrictEqual(count(h), once);
    assert.strictEqual(wired(h, 'precompact.js')[0].entry.timeout, 40);
    const c = await install(h, ['-Check']);
    assert.strictEqual(c.code, 0, c.out.slice(-3500));
  });

  test('a machine that already runs the five by hand gets none of them twice', async () => {
    const node = process.execPath, h = home(), hand = {};
    for (const [f, ev] of Object.entries(FIVE)) (hand[ev] = hand[ev] || []).push({ hooks: [{ type: 'command', command: `"${node}" "${at(h, f)}"`, timeout: 10 }] });
    fs.writeFileSync(path.join(h, '.claude', 'settings.json'), JSON.stringify({ hooks: hand }));
    const r = await install(h, [], { machine: 'L' });
    assert.strictEqual(r.code, 0, r.out.slice(-2000)); assert.deepStrictEqual(count(h), once);
    const before = raw(h); await install(h, [], { machine: 'L' });
    assert.strictEqual(raw(h), before, 'a second run writes nothing');
  });

  test('on D, where a ruling keeps them off, none of the five is registered', async () => {
    const h = home(), r = await install(h, [], { machine: 'D' });
    assert.strictEqual(r.code, 0, r.out.slice(-2000)); assert.ok(L.commands(h).length > 10, 'control: the others are');
    assert.deepStrictEqual(Object.values(count(h)).flat(), []);
  });

  test('-Only of one hook brings the here.js it loads when that is missing, and nothing else', async () => {
    const h = home({}), r = await install(h, ['-Only', 'ask-ending.js']);
    assert.strictEqual(r.code, 0, r.out.slice(-2000));
    assert.deepStrictEqual(fs.readdirSync(path.join(h, '.claude', 'shell'), { recursive: true }).map(String).filter((f) => f.endsWith('.js')).sort(), ['hooks\\ask-ending.js', 'hooks\\here.js']);
    assert.match(r.out, /hooks\\here\.js comes too/);
  });

  test('-Only of one hook leaves a here.js that differs as it is, and says so', async () => {
    const h = home({}), mine = '// changed here by a person\n'; fs.mkdirSync(path.dirname(at(h, 'hooks\\here.js')), { recursive: true }); fs.writeFileSync(at(h, 'hooks\\here.js'), mine);
    const r = await install(h, ['-Only', 'ask-ending.js']);
    assert.strictEqual(r.code, 0, r.out.slice(-2000)); assert.strictEqual(fs.readFileSync(at(h, 'hooks\\here.js'), 'utf8'), mine);
    assert.match(r.out, /hooks\\here\.js, which ask-ending\.js needs, is not the repository's copy/);
  });

  test('where node is not found, no registration is written: a hook that works keeps its command, and the run fails and says why', async () => {
    const h = home({ hooks: { PreToolUse: [{ matcher: 'Bash|PowerShell', hooks: [{ type: 'command', command: `"${process.execPath}" "C:\\x\\push-gate.js"`, timeout: 10 }] }] } }), before = raw(h);
    const sys = process.env.SystemRoot || 'C:\\Windows', r = await install(h, [], { env: { PATH: [path.join(sys, 'System32'), sys, path.join(sys, 'System32', 'WindowsPowerShell', 'v1.0')].join(';') } });
    assert.strictEqual(raw(h), before); assert.strictEqual(r.code, 1, r.out.slice(-1500)); assert.match(r.out, /node was not found on PATH/);
  });

  test('where Python is not found, the Python hook is left out and said, and the others go in', async () => {
    const h = home(), sys = process.env.SystemRoot || 'C:\\Windows';
    const r = await install(h, [], { env: { PATH: [path.dirname(process.execPath), path.join(sys, 'System32'), sys, path.join(sys, 'System32', 'WindowsPowerShell', 'v1.0')].join(';'), LOCALAPPDATA: path.join(h, 'none') } });
    assert.deepStrictEqual(wired(h, 'userprompt_pulse.py'), []); assert.match(r.out, /userprompt_pulse\.py\s+no python\.exe was found/); assert.deepStrictEqual(count(h), once);
  });

  test('a time limit the list raises reaches an entry this script wrote at 10 s, and leaves one a person set', async () => {
    const entry = (h, timeout) => ({ hooks: { PreCompact: [{ hooks: [{ type: 'command', command: `"${process.execPath}" "${at(h, 'hooks\\precompact.js')}"`, timeout }] }] } });
    const got = await Promise.all([10, 25].map(async (t) => { const h = home(); fs.writeFileSync(path.join(h, '.claude', 'settings.json'), JSON.stringify(entry(h, t))); await install(h, ['-Only', 'precompact.js']); return wired(h, 'precompact.js').map((c) => c.entry.timeout); }));
    assert.deepStrictEqual(got, [[40], [25]]);
  });
});
