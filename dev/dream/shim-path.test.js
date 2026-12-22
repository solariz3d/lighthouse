// shim-path.test.js - the .vbs that each scheduled task starts, when a folder on its path has a letter outside plain English.
// The installers register a task, so they are not run: this takes the lines that build and write the shim out of each one, runs those with made-up
// paths, then runs the shim itself. Windows only. Run: node --test dev/dream/shim-path.test.js
'use strict';
const { test, describe, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const skip = process.platform !== 'win32' ? 'the shims are run by Windows Script Host' : false;
const root = require('../../consonance/tools/scratch.js').mkdtemp('shim-path-');
after(() => fs.rmSync(root, { recursive: true, force: true }));
const run = (file, args) => new Promise((done, fail) => {
  const c = spawn(file, args, { windowsHide: true, timeout: 60000 }); let out = '';
  c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { out += d; }); c.on('error', fail); c.on('close', (code) => done({ code, out }));
});
const BOM = '\ufeff', quote = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const NODE_RUNNER = "require('fs').writeFileSync(require('path').join(__dirname, 'ran.txt'), 'yes'); process.exit(7);";
const PS_RUNNER = "[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'ran.txt'), 'yes'); exit 7";
const INSTALLERS = {
  'dev/dream/install_dream.ps1': { file: 'runner.ps1', body: BOM + PS_RUNNER, vars: (f) => ({ script: f }) },
  'dev/headwatch/install_headwatch.ps1': { file: 'runner.js', body: NODE_RUNNER, vars: (f) => ({ runner: f, node: process.execPath }) },
  'dev/vantage/install_vantage.ps1': { file: 'runner.js', body: NODE_RUNNER, vars: (f) => ({ runner: f, node: process.execPath }) },
};

describe('the scheduled tasks\' shims', { skip, concurrency: 6 }, () => {
  let n = 0;
  for (const [installer, { file, body, vars }] of Object.entries(INSTALLERS)) {
    const src = fs.readFileSync(path.join(__dirname, '..', '..', installer), 'utf8');
    const lines = /^\$vbsBody = @"[\s\S]*?^\[System\.IO\.File\]::WriteAllText\(\$vbs[^\r\n]*/m.exec(src);
    for (const folder of ['plain', 'n\u00e9 \u65e5']) {
      test(`${path.basename(installer)}: the shim starts its runner and gives back its exit code from a folder called "${folder}"`, async () => {
        assert.ok(lines, 'the lines that write the shim were not found');
        const w = path.join(root, String(++n), folder); fs.mkdirSync(w, { recursive: true });
        const runner = path.join(w, file), vbs = path.join(w, 'shim.vbs'), log = path.join(w, 'launch.log'), write = path.join(root, `write${n}.ps1`);
        fs.writeFileSync(runner, body);
        const set = Object.entries({ ...vars(runner), vbs, launchLog: log }).map(([k, v]) => `$${k} = ${quote(v)}`).join('\n');
        fs.writeFileSync(write, BOM + set + '\n' + lines[0] + '\n');
        const made = await run('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', write]);
        assert.ok(fs.existsSync(vbs), made.out);
        const r = await run('cscript', ['//B', '//Nologo', vbs]);
        assert.deepStrictEqual([fs.existsSync(path.join(w, 'ran.txt')), r.code], [true, 7], r.out);
        assert.match(fs.readFileSync(log, 'latin1'), /launch\r\n.*exit 7/, 'the launch log is not beside it');
      });
    }
  }
});
