'use strict';
// Installing leads-lock.js with dev/shell/install.ps1 -Only, into a made-up home: it is registered, and the settings.json it is merged into keeps
// every character. The installer reads that file and writes it back, and Windows PowerShell 5.1 reads a file as ANSI unless it is told otherwise,
// so an accented letter came back as two others. Nothing of the machine's own ~/.claude is touched. Windows only (PowerShell).
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { MATCHER } = require('./leads-lock.js');

const SCRIPT = path.join(__dirname, '..', '..', 'dev', 'shell', 'install.ps1');
const skip = process.platform !== 'win32' ? 'install.ps1 is PowerShell on Windows' : false;
const TEXT = 'café — naïve “quoted” Ünïcode 日本語 😀';

for (const [how, mark] of [['', ''], [' that starts with a byte order mark', '\uFEFF']]) {
  test(`registering a hook keeps every character of a settings.json${how}`, { skip }, () => {
    const home = require('../tools/scratch.js').mkdtemp('leads-install-');
    try {
      const file = path.join(home, '.claude', 'settings.json');
      fs.mkdirSync(path.dirname(file));
      fs.writeFileSync(file, mark + JSON.stringify({ note: TEXT, env: { 'clé': TEXT }, hooks: { Stop: [{ hooks: [{ type: 'command', command: `node "/opt/${TEXT}/mine.js"` }] }] } }, null, 2));
      const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT, '-Only', 'leads-lock.js'], { encoding: 'utf8', timeout: 100000, env: { ...process.env, USERPROFILE: home, HOME: home } });
      assert.strictEqual(r.status, 0, (r.stdout + r.stderr).slice(-2000));
      const s = JSON.parse(fs.readFileSync(file, 'utf8'));
      const mine = (s.hooks.PreToolUse || []).filter((g) => g.hooks.some((h) => JSON.stringify(h).includes('leads-lock.js')));
      assert.deepStrictEqual(mine.map((g) => g.matcher), [MATCHER], 'the hook was registered, so the file was written back');
      assert.deepStrictEqual([s.note, s.env['clé'], s.hooks.Stop[0].hooks[0].command], [TEXT, TEXT, `node "/opt/${TEXT}/mine.js"`]);
    } finally { fs.rmSync(home, { recursive: true, force: true }); }
  });
}
