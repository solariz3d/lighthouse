'use strict';
// The visit's own state file, held shut by another program for a moment (a virus scanner, an index), as it is written: the visit goes on.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path'), { spawn } = require('child_process'), scratch = require('../../../tools/scratch.js');
const { setState, readState } = require('./visit.js');
/** another program that has the file open and lets nobody replace it, for so many ms */
const shut = (file, ms) => new Promise((ok, no) => { const p = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', `$f=[IO.File]::Open($env:HELD,'Open','Read','Read'); [Console]::Out.WriteLine('held'); Start-Sleep -Milliseconds ${ms}; $f.Close()`], { windowsHide: true, env: { ...process.env, HELD: file } }), over = new Promise((q) => p.on('close', q)); p.on('error', no); p.stdout.once('data', () => ok({ over })); });
test('a state file that is held shut for a moment is written all the same', async () => {
  const dir = scratch.mkdtemp('in-assetto-state-'); setState(dir, { phase: 'begun', visitor: 1 }); const held = await shut(path.join(dir, 'state.json'), 700);
  setState(dir, { phase: 'done' }); assert.deepStrictEqual(readState(dir), { phase: 'done', visitor: 1 }); await held.over;
});
