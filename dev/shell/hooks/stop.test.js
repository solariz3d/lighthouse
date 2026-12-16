// stop.test.js - the Stop hook (hooks/stop.js, the one writer of ~/.claude/shell/event_log.jsonl) and its row in dev/shell/install.ps1.
//
// WHY. Two faults, one hook.
//   1  stop.js read `meta.cwd` on whatever JSON.parse returned, and the literal stdin `null` parses to null: the hook threw and exited 1.
//      On null it now exits 0 and writes no row (there is no session to record).
//   2  install.ps1 held the hook `Excluded` under the 2026-09-06 ruling while D and L both registered it on 2026-12-16 (the digest's only
//      event writer), so `-Check` printed EXCLUDED BUT LIVE and the launch's hook check put it on screen. The row keeps `Excluded` (no
//      run registers it) and names D and L in `LiveOn`, so on those two machines live is the ruled state; anywhere else it is still a red.
//
// Nothing here touches the real ~/.claude: the hook writes into a temp CONSONANCE_SHELL_DIR, and the installer runs from a temp copy of
// the repo into a temp USERPROFILE, with the machine named by CONSONANCE_MACHINE (the room's one rule; install-only.test.js does the same).
//
// Run: node --test dev/shell/hooks/stop.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const scratch = require('../../../consonance/tools/scratch.js');
const HOOK = path.join(__dirname, 'stop.js');
const REPO = path.resolve(__dirname, '..', '..', '..');
const tmp = scratch.mkdtemp('stop-test-');
test.after(() => { try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 }); } catch (e) { /* a temp folder Windows still holds */ } });
let seq = 0;

// ---- the hook ----------------------------------------------------------------------------------------------------------------------------
function runHook(input) {
  const shell = path.join(tmp, 'shell' + (++seq));
  const env = { ...process.env, CONSONANCE_SHELL_DIR: shell };
  delete env.CONSONANCE_DREAM;
  const r = spawnSync(process.execPath, [HOOK], { input, encoding: 'utf8', env, timeout: 60000, windowsHide: true });
  const log = path.join(shell, 'event_log.jsonl');
  const rows = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  return { code: r.status, out: r.stdout, err: r.stderr, rows };
}

test('stdin that is the literal null exits 0 and writes no row', () => {
  const r = runHook('null');
  assert.equal(r.code, 0, 'exit code on null stdin; stderr:\n' + r.err);
  assert.equal(r.out, '{}');
  assert.equal(r.rows.length, 0, 'no session_stop row for a null payload');
});

test('a real Stop payload exits 0 and appends one session_stop row carrying its cwd and session id', () => {
  const cwd = path.join(tmp, 'work');
  const r = runHook(JSON.stringify({ cwd, session_id: 'sess-1', transcript_path: path.join(tmp, 't.jsonl') }));
  assert.equal(r.code, 0, r.err);
  assert.equal(r.out, '{}');
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].type, 'session_stop');
  assert.equal(r.rows[0].cwd, cwd);
  assert.equal(r.rows[0].session_id, 'sess-1');
});

test('empty, non-JSON, array and number payloads all exit 0 and print {}', () => {
  for (const input of ['', 'not json', '[]', '5']) {
    const r = runHook(input);
    assert.equal(r.code, 0, JSON.stringify(input) + ' exited ' + r.code + ':\n' + r.err);
    assert.equal(r.out, '{}', JSON.stringify(input));
  }
});

// ---- the installer row -------------------------------------------------------------------------------------------------------------------
// A throwaway repo: the source directories the manifest draws from, any single file a row names outside them, and the script.
function mkRepo() {
  const root = path.join(tmp, 'repo' + (++seq));
  for (const rel of ['dev/shell/lib', 'dev/shell/hooks', 'consonance/hooks', 'dev/shell/agents']) {
    const from = path.join(REPO, ...rel.split('/')), to = path.join(root, ...rel.split('/'));
    fs.mkdirSync(to, { recursive: true });
    for (const e of fs.readdirSync(from, { withFileTypes: true })) if (e.isFile()) fs.copyFileSync(path.join(from, e.name), path.join(to, e.name));
  }
  const body = fs.readFileSync(path.join(REPO, 'dev', 'shell', 'install.ps1'), 'utf8');
  for (const m of body.matchAll(/^\s*@\{\s*From\s*=\s*'([^']+)'/gm)) {
    const rel = m[1].split('\\').join(path.sep), from = path.join(REPO, rel), to = path.join(root, rel);
    if (!fs.existsSync(to) && fs.existsSync(from)) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); }
  }
  const script = path.join(root, 'dev', 'shell', 'install.ps1');
  fs.writeFileSync(script, body);
  return script;
}
function mkHome() {
  const home = path.join(tmp, 'home' + (++seq));
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify({ hooks: {} }, null, 2));
  return home;
}
function install(script, home, args, machine) {
  const env = { ...process.env, USERPROFILE: home, CONSONANCE_MACHINE: machine };
  const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, ...args], { encoding: 'utf8', env, timeout: 180000, windowsHide: true });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}
const settingsPath = (home) => path.join(home, '.claude', 'settings.json');
function stopCommands(home) {
  const s = JSON.parse(fs.readFileSync(settingsPath(home), 'utf8'));
  return [].concat(s.hooks.Stop || []).flatMap((g) => [].concat(g.hooks || [])).map((h) => h.command || '').filter((c) => /[\\/]stop\.js/i.test(c));
}
// Register hooks\stop.js on Stop by hand, the way D and L did on 2026-12-16.
function wireStop(home) {
  const s = JSON.parse(fs.readFileSync(settingsPath(home), 'utf8'));
  s.hooks.Stop = [].concat(s.hooks.Stop || []);
  if (!s.hooks.Stop.length) s.hooks.Stop.push({ hooks: [] });
  s.hooks.Stop[0].hooks = [].concat(s.hooks.Stop[0].hooks || [])
    .concat([{ type: 'command', command: '"node" "' + path.join(home, '.claude', 'shell', 'hooks', 'stop.js') + '"' }]);
  fs.writeFileSync(settingsPath(home), JSON.stringify(s, null, 2));
}
// The -Check line block that names hooks\stop.js, with the state header above it.
const stopExcludedButLive = (out) => /EXCLUDED BUT LIVE[\s\S]*?\n\s+Stop\s+hooks\\stop\.js/.test(out);
const stopRuledLive = (out) => /LIVE HERE BY RULING[^\n]*\n(?:\s+[^\n]*\n)*?\s+Stop\s+hooks\\stop\.js/.test(out);

for (const machine of ['D', 'L']) {
  test(`on ${machine}, stop.js registered reads LIVE HERE BY RULING and -Check is green`, () => {
    const script = mkRepo(), home = mkHome();
    install(script, home, [], machine);
    wireStop(home);
    const r = install(script, home, ['-Check'], machine);
    assert.ok(!stopExcludedButLive(r.out), 'stop.js must not read EXCLUDED BUT LIVE on ' + machine + ':\n' + r.out);
    assert.ok(stopRuledLive(r.out), 'stop.js must be listed as live here by ruling:\n' + r.out);
    assert.equal(r.code, 0, '-Check must be green:\n' + r.out);
  });
}

test('on any other machine, stop.js registered is still EXCLUDED BUT LIVE and -Check is red', () => {
  const script = mkRepo(), home = mkHome();
  install(script, home, [], 'TEST-NEUTRAL');
  wireStop(home);
  const r = install(script, home, ['-Check'], 'TEST-NEUTRAL');
  assert.ok(stopExcludedButLive(r.out), 'the 09-06 exclusion still governs a machine the row does not name:\n' + r.out);
  assert.notEqual(r.code, 0);
});

test('on D, a bare run still does not register stop.js, and -Check says to wire it by hand', () => {
  const script = mkRepo(), home = mkHome();
  install(script, home, [], 'D');
  assert.deepEqual(stopCommands(home), [], 'no write path registers an Excluded entry');
  const r = install(script, home, ['-Check'], 'D');
  assert.ok(/RULED LIVE HERE, NOT REGISTERED[^\n]*\n(?:\s+[^\n]*\n)*?\s+Stop\s+hooks\\stop\.js/.test(r.out), 'absent on D is named:\n' + r.out);
  assert.notEqual(r.code, 0);
});
