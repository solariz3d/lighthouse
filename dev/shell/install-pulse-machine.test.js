// install-pulse-machine.test.js — L361 (pane C): the pulse is named PER MACHINE in install.ps1's $register.
// D runs the Node pulse (hooks\userprompt-submit.js), L the Python one (userprompt_pulse.py); one $register row for both made D's
// -Check warn on every launch. Each row runs the installer with USERPROFILE and HOME pointed at a scratch folder, the machine pinned
// by CONSONANCE_MACHINE, and Python found in a fixture folder: nothing of the machine's own ~/.claude is read or touched. Windows only.
// Run: node --test dev/shell/install-pulse-machine.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const SCRIPT = path.join(__dirname, 'install.ps1');
const skip = process.platform !== 'win32' ? 'install.ps1 is PowerShell on Windows' : false;
const PULSES = ['userprompt-submit.js', 'userprompt_pulse.py'];

/** A LOCALAPPDATA holding one Python 3.14 (an empty python.exe: the installer only names it), and a PATH with no Python on it. */
function pyEnv(home) {
  const lad = path.join(home, 'lad');
  fs.mkdirSync(path.join(lad, 'Programs', 'Python', 'Python314'), { recursive: true });
  fs.writeFileSync(path.join(lad, 'Programs', 'Python', 'Python314', 'python.exe'), '');
  const p = (process.env.PATH || process.env.Path || '').split(';').filter((x) => x && !/python/i.test(x)).join(';');
  return { LOCALAPPDATA: lad, PATH: p, Path: p };
}
const run = (home, machine, ...args) => {
  const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT, ...args],
    { encoding: 'utf8', env: { ...process.env, USERPROFILE: home, HOME: home, CONSONANCE_MACHINE: machine, ...pyEnv(home) }, timeout: 240000 });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
};
const settingsOf = (home) => JSON.parse(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'));
const leafOf = (cmd) => { const q = [...String(cmd).matchAll(/"([^"]*)"/g)]; return path.basename(q.length ? q[q.length - 1][1] : String(cmd)).toLowerCase(); };
/** The pulse leaves registered on UserPromptSubmit, in order. */
const pulsesOn = (home) => ((settingsOf(home).hooks || {}).UserPromptSubmit || []).flatMap((g) => (g.hooks || []).map((h) => leafOf(h.command))).filter((l) => PULSES.includes(l));
const withHome = (fn) => { const home = require('../../consonance/tools/scratch.js').mkdtemp('pulse-machine-'); try { fn(home); } finally { fs.rmSync(home, { recursive: true, force: true }); } };
/** -Check's findings about the pulse: a live pulse with no $register row, or two pulses live on the event. */
const pulseFindings = (out) => out.split(/\r?\n/).filter((l) => (/userprompt[-_]/i.test(l) && /no `?\$register entry/.test(l)) || /two implementations live on one event/.test(l));

test('row 1: on D a bare install wires the Node pulse, hooks\\userprompt-submit.js, and not the Python one', { skip }, () => withHome((home) => {
  const r = run(home, 'D'); assert.strictEqual(r.code, 0, r.out.slice(-1500));
  assert.deepStrictEqual(pulsesOn(home), ['userprompt-submit.js']);
}));

test('row 2: on L a bare install wires the Python pulse, userprompt_pulse.py, and not the Node one', { skip }, () => withHome((home) => {
  const r = run(home, 'L'); assert.strictEqual(r.code, 0, r.out.slice(-1500));
  assert.deepStrictEqual(pulsesOn(home), ['userprompt_pulse.py']);
}));

test('row 3: a machine the register does not name gets the Python pulse, as every machine did before', { skip }, () => withHome((home) => {
  const r = run(home, 'TEST-NEUTRAL'); assert.strictEqual(r.code, 0, r.out.slice(-1500));
  assert.deepStrictEqual(pulsesOn(home), ['userprompt_pulse.py']);
}));

/** A home whose settings.json wires only the given pulse on UserPromptSubmit, as that machine's live settings do (read-only from D's own, 2026-12-12). */
function seedPulse(home, leaf) {
  const shell = path.join(home, '.claude', 'shell');
  const cmd = leaf === 'userprompt-submit.js' ? 'node "' + path.join(shell, 'hooks', leaf) + '"' : '"python.exe" "' + path.join(shell, leaf) + '"';
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify({ hooks: { UserPromptSubmit: [{ hooks: [{ type: 'command', command: cmd }] }] } }, null, 2));
}

test('row 4: -Check with each machine\'s real pulse live has no pulse finding: D (Node) and L (Python) are both clean', { skip }, () => {
  for (const [m, leaf] of [['D', 'userprompt-submit.js'], ['L', 'userprompt_pulse.py']]) withHome((home) => {
    seedPulse(home, leaf);
    const c = run(home, m, '-Check');
    assert.deepStrictEqual(pulseFindings(c.out), [], `${m}: ` + c.out.slice(-2500));
    assert.match(c.out, /\b0 REGISTERED, NOT DECLARED/, `${m}: nothing live without a declaration`);
  });
});

test('row 5: on D with the Python pulse already live, a bare run adds no second pulse, and -Check names the one that is there', { skip }, () => withHome((home) => {
  assert.strictEqual(run(home, 'L').code, 0);                       // an older run left the Python pulse wired here
  assert.deepStrictEqual(pulsesOn(home), ['userprompt_pulse.py']);
  const r = run(home, 'D');
  assert.deepStrictEqual(pulsesOn(home), ['userprompt_pulse.py'], 'never two pulses: the Node one is refused, not added');
  assert.match(r.out, /REFUSED\s+UserPromptSubmit\s+userprompt-submit\.js/, r.out.slice(-1500));
  const c = run(home, 'D', '-Check');
  assert.ok(pulseFindings(c.out).some((l) => /userprompt_pulse\.py/i.test(l)), 'the Python pulse is live on D with no row for D: a finding\n' + c.out.slice(-2500));
}));
